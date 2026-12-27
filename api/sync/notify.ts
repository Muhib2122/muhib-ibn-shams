/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  isValidEmail,
  resolveAdminBaseUrl,
  resolveSiteBaseUrl,
  signSyncActionToken,
} from './_lib/security.js';
import {
  getConfiguredEmailProvider,
  sendSyncConfirmationEmail,
  type SyncEmailProposalSummary,
} from './_lib/email.js';
import { applyStoreCors } from '../store/_blobStore.js';

interface VercelReq {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  end?: () => void;
  setHeader: (name: string, value: string) => void;
}

interface IncomingProposal {
  id: string;
  source: string;
  targetSection: string;
  title: string;
  summary: string;
  diffFields?: string[];
}

export default async function handler(req: VercelReq, res: VercelRes) {
  applyStoreCors(req, res);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    const r = res.status(204);
    return r.end ? r.end() : r.json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    const to = String(body.to || process.env.SYNC_CONFIRMATION_EMAIL || '').trim();
    const isTest = Boolean(body.isTest);
    const rawProposals = Array.isArray(body.proposals) ? body.proposals : [];

    if (!to || !isValidEmail(to)) {
      return res.status(400).json({ error: 'A valid notification email address is required.' });
    }

    const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
    const baseUrl = resolveSiteBaseUrl(originHeader);
    const adminBaseUrl = resolveAdminBaseUrl(originHeader);

    const list: IncomingProposal[] = isTest
      ? [
          {
            id: 'test-proposal',
            source: 'linkedin',
            targetSection: 'research',
            title: 'Test Sync Confirmation (Safe Preview)',
            summary:
              'Your email confirmation workflow for LinkedIn & ResearchGate auto-sync is wired correctly. Clicking Approve/Reject will open the safe confirmation screen.',
            diffFields: ['title', 'authors', 'publicationDate'],
          },
        ]
      : rawProposals
          .filter((item): item is IncomingProposal => {
            if (!item || typeof item !== 'object') return false;
            const rec = item as Record<string, unknown>;
            return typeof rec.id === 'string' && typeof rec.title === 'string';
          })
          .slice(0, 10);

    if (list.length === 0) {
      return res.status(400).json({ error: 'At least one proposal is required to send confirmation email.' });
    }

    const summaries: SyncEmailProposalSummary[] = list.map((p) => {
      const approveTok = signSyncActionToken({
        proposalId: p.id,
        source: p.source || 'linkedin',
        targetSection: p.targetSection || 'research',
        title: p.title.slice(0, 120),
        action: 'approve',
      });
      const rejectTok = signSyncActionToken({
        proposalId: p.id,
        source: p.source || 'linkedin',
        targetSection: p.targetSection || 'research',
        title: p.title.slice(0, 120),
        action: 'reject',
      });

      return {
        id: p.id,
        source: p.source || 'sync',
        targetSection: p.targetSection || 'profile',
        title: p.title,
        summary: p.summary || 'Pending update awaiting confirmation.',
        diffFields: Array.isArray(p.diffFields) ? p.diffFields.map(String) : undefined,
        approveUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(approveTok)}`,
        rejectUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(rejectTok)}`,
        reviewCenterUrl: `${adminBaseUrl}/admin/sync`,
      };
    });

    const result = await sendSyncConfirmationEmail({
      to,
      isTest,
      subject: isTest
        ? '[Portfolio Sync] Test Email Confirmation'
        : `[Portfolio Sync] Confirm ${summaries.length} pending update${summaries.length > 1 ? 's' : ''}`,
      proposals: summaries,
    });

    return res.status(200).json({
      ok: result.status !== 'failed',
      emailProvider: getConfiguredEmailProvider(),
      result,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to process email notification.',
    });
  }
}
