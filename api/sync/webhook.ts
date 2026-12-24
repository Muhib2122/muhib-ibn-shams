/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  resolveAdminBaseUrl,
  resolveSiteBaseUrl,
  signSyncActionToken,
  verifyBearerSecret,
} from './_lib/security.js';
import { sendSyncConfirmationEmail } from './_lib/email.js';

interface VercelReq {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

/**
 * Authenticated webhook endpoint for Zapier / Make / n8n / GitHub Actions
 * to push new LinkedIn or ResearchGate updates. Always requires email confirmation
 * before publishing to the live portfolio or CV PDF.
 */
export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedSecret = process.env.SYNC_WEBHOOK_SECRET?.trim();
  if (!expectedSecret) {
    return res.status(503).json({
      error: 'SYNC_WEBHOOK_SECRET is not configured in Vercel environment.',
    });
  }

  const authHeader = Array.isArray(req.headers?.authorization)
    ? req.headers?.authorization[0]
    : req.headers?.authorization;
  if (!verifyBearerSecret(authHeader, expectedSecret)) {
    return res.status(401).json({ error: 'Unauthorized webhook request.' });
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    const source = body.source === 'researchgate' ? 'researchgate' : 'linkedin';
    const targetSection = String(body.targetSection || (source === 'researchgate' ? 'research' : 'experience'));
    const title = String(body.title || '').trim();
    const summary = String(body.summary || `New update received from ${source} webhook.`).trim();
    const proposedData =
      body.data && typeof body.data === 'object' ? (body.data as Record<string, unknown>) : null;

    if (!title || !proposedData) {
      return res.status(400).json({ error: 'Both "title" and "data" object are required.' });
    }

    const proposalId = `wh-${source}-${Date.now()}`;
    const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
    const baseUrl = resolveSiteBaseUrl(originHeader);
    const adminBaseUrl = resolveAdminBaseUrl(originHeader);
    const to = String(body.notificationEmail || process.env.SYNC_CONFIRMATION_EMAIL || '').trim();

    const approveTok = signSyncActionToken({
      proposalId,
      source,
      targetSection,
      title: title.slice(0, 120),
      action: 'approve',
    });
    const rejectTok = signSyncActionToken({
      proposalId,
      source,
      targetSection,
      title: title.slice(0, 120),
      action: 'reject',
    });

    const emailResult = await sendSyncConfirmationEmail({
      to,
      subject: `[Portfolio Sync] Webhook update from ${source}: ${title.slice(0, 60)}`,
      proposals: [
        {
          id: proposalId,
          source,
          targetSection,
          title,
          summary,
          diffFields: Object.keys(proposedData),
          approveUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(approveTok)}`,
          rejectUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(rejectTok)}`,
          reviewCenterUrl: `${adminBaseUrl}/admin/sync`,
        },
      ],
    });

    return res.status(200).json({
      ok: true,
      proposalId,
      status: 'pending_email_confirmation',
      emailResult,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Webhook processing failed.',
    });
  }
}
