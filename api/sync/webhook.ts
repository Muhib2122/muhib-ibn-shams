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
import {
  BLOB_PATHS,
  isBlobConfigured,
  readBlobJson,
  writeBlobJson,
} from '../store/_blobStore.js';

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

const ALLOWED_SECTIONS = [
  'profile',
  'experience',
  'education',
  'skills',
  'research',
  'certificates',
  'achievements',
  'projects',
] as const;

function buildFallbackData(
  section: string,
  title: string,
  summary: string,
  sourceUrl: string,
  imageUrl: string,
  source: string
): Record<string, unknown> {
  const dateStr = new Date().toISOString().slice(0, 10);
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'webhook-item';

  switch (section) {
    case 'research':
      return {
        title,
        abstract: summary,
        researchArea: 'Electrical & Electronic Engineering',
        authors: 'Muhib Ibn Shams',
        journalOrConference: source === 'researchgate' ? 'ResearchGate' : 'Publication',
        publicationDate: dateStr,
        doi: '',
        externalUrl: sourceUrl,
        pdfUrl: '',
        published: true,
        order: 99,
      };
    case 'certificates':
      return {
        title,
        issuingOrganization: source === 'linkedin' ? 'LinkedIn' : 'Certification',
        issueDate: dateStr.slice(0, 7),
        certificateImage: imageUrl,
        verificationUrl: sourceUrl,
        description: summary,
        order: 99,
        published: true,
      };
    case 'achievements':
      return {
        title,
        organization: source === 'linkedin' ? 'LinkedIn Highlight' : 'Achievement',
        date: dateStr.slice(0, 7),
        description: summary,
        badgeImage: imageUrl,
        order: 99,
        published: true,
      };
    case 'projects':
      return {
        title,
        slug,
        shortDescription: summary.slice(0, 220),
        fullDescription: summary,
        coverImage: imageUrl || '/images/solar-telemetry.jpg',
        galleryImages: [],
        category: source === 'linkedin' ? 'LinkedIn Post' : 'Engineering',
        technologies: [],
        hardwareComponents: [],
        softwareTools: [],
        objectives: '',
        implementationDetails: '',
        results: '',
        githubUrl: '',
        liveDemoUrl: sourceUrl,
        videoUrl: '',
        featured: false,
        published: true,
        order: 99,
      };
    default:
      return {
        position: title.slice(0, 120),
        organization: source === 'linkedin' ? 'LinkedIn Update' : 'Career Milestone',
        employmentType: 'Update',
        startDate: dateStr.slice(0, 7),
        endDate: 'Present',
        current: true,
        description: summary,
        skillsGained: [],
        order: 99,
        published: true,
      };
  }
}

/**
 * Authenticated webhook endpoint for Zapier / Make.com / IFTTT / n8n / GitHub Actions
 * to push new LinkedIn or ResearchGate updates automatically.
 * Saves directly to private Vercel Blob Pending Confirmations and ALWAYS sends an
 * email confirmation to aiub58muhib@gmail.com before publishing live.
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

    const rawSource = String(body.source || 'linkedin').toLowerCase();
    const source =
      rawSource === 'researchgate'
        ? 'researchgate'
        : rawSource === 'rss'
        ? 'rss'
        : 'linkedin';
    const rawSection = String(body.targetSection || (source === 'researchgate' ? 'research' : 'experience')).toLowerCase();
    const targetSection = (ALLOWED_SECTIONS as readonly string[]).includes(rawSection)
      ? rawSection
      : source === 'researchgate'
      ? 'research'
      : 'experience';

    const title = String(body.title || body.headline || '').trim().slice(0, 180);
    const summary = String(
      body.summary || body.description || body.text || body.content || `New update received from ${source} webhook.`
    )
      .trim()
      .slice(0, 2000);
    const sourceUrl = String(body.url || body.sourceUrl || body.link || '').trim().slice(0, 500);
    const imageUrl = String(body.imageUrl || body.image || body.coverImage || '').trim().slice(0, 500);

    const proposedData =
      body.data && typeof body.data === 'object'
        ? (body.data as Record<string, unknown>)
        : buildFallbackData(targetSection, title, summary, sourceUrl, imageUrl, source);

    if (!title) {
      return res.status(400).json({ error: '"title" (or "headline") is required.' });
    }

    const proposalId = `wh-${source}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const externalId = String(body.externalId || sourceUrl || `wh:${source}:${title.toLowerCase().slice(0, 80)}`);

    const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
    const baseUrl = resolveSiteBaseUrl(originHeader);
    const adminBaseUrl = resolveAdminBaseUrl(originHeader);
    const to = String(body.notificationEmail || process.env.SYNC_CONFIRMATION_EMAIL || 'aiub58muhib@gmail.com').trim();

    // Persist directly to free private Vercel Blob so it appears automatically in Admin Sync Center
    let savedToBlob = false;
    let duplicateSkipped = false;
    if (isBlobConfigured()) {
      const existing = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []);
      const isDup = existing.some(
        (p) =>
          (externalId && String(p.externalId || '').toLowerCase() === externalId.toLowerCase()) ||
          String(p.title || '').trim().toLowerCase() === title.toLowerCase()
      );
      if (isDup) {
        duplicateSkipped = true;
      } else {
        const entry = {
          id: proposalId,
          source,
          targetSection,
          action: 'create',
          title,
          summary: summary.slice(0, 240),
          externalId,
          sourceUrl,
          beforeData: null,
          proposedData,
          diffFields: Object.keys(proposedData),
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        savedToBlob = await writeBlobJson(BLOB_PATHS.syncProposals, [entry, ...existing].slice(0, 200));
      }
    }

    if (duplicateSkipped) {
      return res.status(200).json({
        ok: true,
        status: 'duplicate_skipped',
        savedToBlob: false,
      });
    }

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
      subject: `[Portfolio Sync] Confirm ${source} update: ${title.slice(0, 60)}`,
      proposals: [
        {
          id: proposalId,
          source,
          targetSection,
          title,
          summary: summary.slice(0, 200),
          diffFields: Object.keys(proposedData),
          approveUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(approveTok)}`,
          rejectUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(rejectTok)}`,
          reviewCenterUrl: `${adminBaseUrl}/admin/sync`,
        },
      ],
    });

    // Record email status on the saved Blob proposal
    if (savedToBlob && isBlobConfigured()) {
      try {
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []);
        const updated = list.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                emailSentAt: emailResult.status === 'sent' ? new Date().toISOString() : undefined,
                emailStatus: emailResult.status,
                emailError: emailResult.error,
              }
            : p
        );
        await writeBlobJson(BLOB_PATHS.syncProposals, updated);
      } catch {
        // Non-fatal
      }
    }

    return res.status(200).json({
      ok: true,
      proposalId,
      savedToBlob,
      status: 'pending_email_confirmation',
      emailResult,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Webhook processing failed.',
    });
  }
}
