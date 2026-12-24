/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import nodemailer from 'nodemailer';
import { escapeHtml, isValidEmail, resolveAdminBaseUrl } from './sync/_lib/security.js';
import { getConfiguredEmailProvider } from './sync/_lib/email.js';
import {
  BLOB_PATHS,
  isBlobConfigured,
  readBlobJson,
  writeBlobJson,
} from './store/_blobStore.js';

interface VercelReq {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end?: () => void;
}

function getHeader(req: VercelReq, name: string): string {
  const raw = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return String(raw || '').trim();
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(204).end?.() ?? res.status(200).json({ ok: true });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    // Silent honeypot for spam bots
    if (body.website && String(body.website).trim().length > 0) {
      return res.status(200).json({ ok: true, status: 'sent' });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 180);
    const subject = String(body.subject || '').trim().slice(0, 180) || 'New Portfolio Inquiry';
    const message = String(body.message || '').trim().slice(0, 4000);

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const recipient = (process.env.SYNC_CONFIRMATION_EMAIL || 'aiub58muhib@gmail.com').trim();
    const provider = getConfiguredEmailProvider();
    const adminBaseUrl = resolveAdminBaseUrl(getHeader(req, 'origin'));
    const country = getHeader(req, 'x-vercel-ip-country') || 'Unknown';
    const ip = (getHeader(req, 'x-forwarded-for') || '').split(',')[0].trim() || 'Unknown';
    const sentAt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#fbf5ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2b241f;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;border-radius:18px;overflow:hidden;border:1px solid #e2d4c5;background:#fffbf6;">
      <tr>
        <td style="padding:24px 28px;background:#241e1b;color:#faf2e8;border-bottom:3px solid #d17b56;">
          <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#e09876;font-weight:700;">
            Portfolio Contact Message
          </div>
          <h1 style="margin:6px 0 0;font-size:21px;font-weight:700;">${escapeHtml(subject)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 12px;">
            <strong>From:</strong> ${escapeHtml(name)} &lt;<a href="mailto:${escapeHtml(email)}" style="color:#b8633f;">${escapeHtml(email)}</a>&gt;<br/>
            <strong>Time (BST):</strong> ${escapeHtml(sentAt)}<br/>
            <strong>Location / IP:</strong> ${escapeHtml(country)} · ${escapeHtml(ip)}
          </p>
          <div style="padding:16px 18px;border-radius:12px;background:#f7eee3;border:1px solid #e6d7c8;white-space:pre-wrap;color:#2b241f;">${escapeHtml(message)}</div>
          <p style="margin:18px 0 0;font-size:12px;color:#7f7368;">
            Reply directly to this email to respond to ${escapeHtml(name)}. View all messages in your <a href="${escapeHtml(adminBaseUrl)}/admin/messages" style="color:#4f7f6e;font-weight:600;">Admin Messages</a> inbox.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

    const text = [
      `New Portfolio Message`,
      `Subject: ${subject}`,
      `From: ${name} <${email}>`,
      `Time (BST): ${sentAt}`,
      `Location / IP: ${country} · ${ip}`,
      '',
      message,
      '',
      `Admin Inbox: ${adminBaseUrl}/admin/messages`,
    ].join('\n');

    let savedToBlob = false;
    let messageId: string | undefined;
    if (isBlobConfigured()) {
      try {
        const existing = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.messages, []);
        messageId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const entry = {
          id: messageId,
          name,
          email,
          subject,
          message,
          country,
          ip,
          read: false,
          archived: false,
          createdAt: new Date().toISOString(),
        };
        const next = [entry, ...existing].slice(0, 200);
        savedToBlob = await writeBlobJson(BLOB_PATHS.messages, next);
      } catch (blobErr) {
        console.warn('[CONTACT BLOB SAVE WARNING]', blobErr);
      }
    }

    if (provider === 'resend') {
      const apiKey = process.env.RESEND_API_KEY!.trim();
      const from = process.env.SYNC_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          reply_to: email,
          subject: `[Portfolio Message] ${subject} — from ${name}`,
          html,
          text,
        }),
      });
      if (!r.ok) {
        const errBody = await r.text();
        if (savedToBlob) {
          return res.status(200).json({
            ok: true,
            status: 'saved_only',
            saved: true,
            id: messageId,
            provider: 'resend',
            warning: `Email failed (HTTP ${r.status}), but message is safely saved in Admin Inbox.`,
          });
        }
        return res.status(502).json({
          ok: false,
          saved: false,
          provider: 'resend',
          error: `Resend HTTP ${r.status}: ${errBody.slice(0, 200)}`,
        });
      }
      return res.status(200).json({
        ok: true,
        status: 'sent',
        saved: savedToBlob,
        id: messageId,
        provider: 'resend',
      });
    }

    if (provider === 'smtp') {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER!.trim(),
          pass: process.env.SMTP_PASS!.trim(),
        },
      });
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim(),
          to: recipient,
          replyTo: email,
          subject: `[Portfolio Message] ${subject} — from ${name}`,
          html,
          text,
        });
        return res.status(200).json({
          ok: true,
          status: 'sent',
          saved: savedToBlob,
          id: messageId,
          provider: 'smtp',
        });
      } catch (smtpErr) {
        if (savedToBlob) {
          return res.status(200).json({
            ok: true,
            status: 'saved_only',
            saved: true,
            id: messageId,
            provider: 'smtp',
            warning: smtpErr instanceof Error ? smtpErr.message : 'SMTP delivery failed.',
          });
        }
        throw smtpErr;
      }
    }

    console.log('[CONTACT EMAIL DRY-RUN]', { to: recipient, from: email, subject, savedToBlob });
    return res.status(200).json({
      ok: true,
      status: savedToBlob ? 'saved_only' : 'logged',
      saved: savedToBlob,
      id: messageId,
      provider: 'none',
      note: 'No email provider configured.',
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to deliver contact message.',
    });
  }
}
