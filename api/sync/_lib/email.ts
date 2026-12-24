/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import nodemailer from 'nodemailer';
import { escapeHtml, isValidEmail } from './security.js';

export interface SyncEmailProposalSummary {
  id: string;
  source: string;
  targetSection: string;
  title: string;
  summary: string;
  diffFields?: string[];
  approveUrl: string;
  rejectUrl: string;
  reviewCenterUrl: string;
}

export interface EmailSendResult {
  status: 'sent' | 'logged' | 'failed';
  provider: 'resend' | 'smtp' | 'none';
  error?: string;
}

export function getConfiguredEmailProvider(): 'resend' | 'smtp' | 'none' {
  if (process.env.RESEND_API_KEY?.trim()) return 'resend';
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return 'smtp';
  }
  return 'none';
}

export async function sendSyncConfirmationEmail(opts: {
  to: string;
  subject: string;
  proposals: SyncEmailProposalSummary[];
  isTest?: boolean;
}): Promise<EmailSendResult> {
  const provider = getConfiguredEmailProvider();
  const recipient = (opts.to || process.env.SYNC_CONFIRMATION_EMAIL || '').trim();

  if (!recipient || !isValidEmail(recipient)) {
    return {
      status: 'failed',
      provider,
      error: 'No valid notification email configured (set SYNC_CONFIRMATION_EMAIL).',
    };
  }

  const rowsHtml = opts.proposals
    .map(
      (p) => `
      <tr>
        <td style="padding:16px;border-bottom:1px solid #e2e8f0;background:#ffffff;">
          <div style="font-size:11px;font-family:monospace;text-transform:uppercase;color:#2563eb;font-weight:700;margin-bottom:4px;">
            ${escapeHtml(p.source)} &rarr; ${escapeHtml(p.targetSection)}
          </div>
          <div style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:4px;">
            ${escapeHtml(p.title)}
          </div>
          <div style="font-size:13px;color:#475569;line-height:1.5;margin-bottom:12px;">
            ${escapeHtml(p.summary)}
            ${p.diffFields?.length ? `<br/><span style="font-size:11px;color:#64748b;font-family:monospace;">Fields: ${escapeHtml(p.diffFields.slice(0, 8).join(', '))}</span>` : ''}
          </div>
          <div>
            <a href="${escapeHtml(p.approveUrl)}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#16a34a;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;margin-right:8px;">
              Approve &amp; Sync to Portfolio + CV
            </a>
            <a href="${escapeHtml(p.rejectUrl)}" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#fee2e2;color:#b91c1c;font-size:13px;font-weight:700;text-decoration:none;">
              Reject
            </a>
          </div>
        </td>
      </tr>`
    )
    .join('');

  const reviewUrl = opts.proposals[0]?.reviewCenterUrl || '';

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;background:#ffffff;">
        <tr>
          <td style="padding:24px 28px;background:#0f172a;color:#ffffff;">
            <div style="font-size:11px;font-family:monospace;color:#38bdf8;letter-spacing:0.08em;text-transform:uppercase;">
              Muhib Ibn Shams • Portfolio Auto-Sync
            </div>
            <h1 style="margin:6px 0 0;font-size:22px;font-weight:800;line-height:1.25;">
              ${opts.isTest ? 'Test Confirmation Email' : 'Confirmation Required for Profile Sync'}
            </h1>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 28px;background:#eff6ff;border-bottom:1px solid #bfdbfe;color:#1e3a8a;font-size:13px;line-height:1.5;">
            <strong>Nothing has been published yet.</strong> Review the detected LinkedIn / ResearchGate update${opts.proposals.length > 1 ? 's' : ''} below. Once you approve, your live portfolio, AI Chatbot, and auto-generated CV PDF will update automatically.
          </td>
        </tr>
        ${rowsHtml}
        <tr>
          <td style="padding:20px 28px;background:#f8fafc;color:#475569;font-size:12px;">
            ${reviewUrl ? `<p style="margin:0 0 8px;">Or review all pending updates in your <a href="${escapeHtml(reviewUrl)}" style="color:#2563eb;font-weight:600;">Admin Sync Center</a>.</p>` : ''}
            <p style="margin:0;color:#94a3b8;">Confirmation links expire in 72 hours. If you did not request this, click Reject or ignore this email.</p>
          </td>
        </tr>
      </table>
    </body>
  </html>`;

  const text = [
    opts.isTest ? 'TEST CONFIRMATION EMAIL' : 'CONFIRMATION REQUIRED FOR PORTFOLIO SYNC',
    'Nothing has been changed on your live portfolio or CV PDF yet.',
    '',
    ...opts.proposals.map(
      (p) =>
        `[${p.source.toUpperCase()} -> ${p.targetSection}] ${p.title}\n${p.summary}\nApprove: ${p.approveUrl}\nReject: ${p.rejectUrl}\n`
    ),
    reviewUrl ? `Admin Sync Center: ${reviewUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (provider === 'resend') {
    try {
      const apiKey = process.env.RESEND_API_KEY!.trim();
      const from = process.env.SYNC_FROM_EMAIL?.trim() || 'Portfolio Sync <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject: opts.subject,
          html,
          text,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text();
        return { status: 'failed', provider: 'resend', error: `Resend HTTP ${res.status}: ${errBody.slice(0, 200)}` };
      }
      return { status: 'sent', provider: 'resend' };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'resend',
        error: err instanceof Error ? err.message : 'Resend send failed',
      };
    }
  }

  if (provider === 'smtp') {
    try {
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
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim(),
        to: recipient,
        subject: opts.subject,
        html,
        text,
      });
      return { status: 'sent', provider: 'smtp' };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'smtp',
        error: err instanceof Error ? err.message : 'SMTP send failed',
      };
    }
  }

  // No email provider configured yet — graceful logged mode
  console.log('[SYNC EMAIL DRY-RUN]', { to: recipient, subject: opts.subject, count: opts.proposals.length });
  return {
    status: 'logged',
    provider: 'none',
    error: 'Email provider not configured yet. Add RESEND_API_KEY (or SMTP_HOST/SMTP_USER/SMTP_PASS) in Vercel Environment Variables to deliver real emails.',
  };
}
