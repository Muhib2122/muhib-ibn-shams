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
import {
  getConfiguredEmailProvider,
  sendSyncConfirmationEmail,
  type SyncEmailProposalSummary,
} from './_lib/email.js';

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

interface DetectedCandidate {
  id: string;
  source: 'orcid' | 'crossref' | 'researchgate' | 'linkedin';
  targetSection: 'research' | 'experience' | 'profile';
  action: 'create' | 'update';
  title: string;
  summary: string;
  externalId: string;
  sourceUrl?: string;
  proposedData: Record<string, unknown>;
  diffFields: string[];
}

async function fetchOrcidWorks(orcidId: string): Promise<DetectedCandidate[]> {
  const cleanId = orcidId.trim().replace(/^https?:\/\/orcid\.org\//i, '');
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(cleanId)) return [];

  try {
    const res = await fetch(`https://pub.orcid.org/v3.0/${cleanId}/works`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      group?: Array<{
        'work-summary'?: Array<{
          'put-code'?: number;
          title?: { title?: { value?: string } };
          'journal-title'?: { value?: string };
          'publication-date'?: { year?: { value?: string }; month?: { value?: string } };
          'external-ids'?: { 'external-id'?: Array<{ 'external-id-type'?: string; 'external-id-value'?: string }> };
          url?: { value?: string };
        }>;
      }>;
    };

    const out: DetectedCandidate[] = [];
    for (const grp of (data.group || []).slice(0, 10)) {
      const ws = grp['work-summary']?.[0];
      const title = ws?.title?.title?.value?.trim();
      if (!title) continue;
      const year = ws?.['publication-date']?.year?.value || '';
      const month = ws?.['publication-date']?.month?.value || '';
      const pubDate = year ? (month ? `${year}-${month}` : year) : '';
      const doiObj = ws?.['external-ids']?.['external-id']?.find(
        (id) => id['external-id-type']?.toLowerCase() === 'doi'
      );
      const doi = doiObj?.['external-id-value'] || '';
      const journal = ws?.['journal-title']?.value || 'ORCID / Academic Publication';
      const externalUrl = ws?.url?.value || (doi ? `https://doi.org/${doi}` : `https://orcid.org/${cleanId}`);
      const extId = `orcid-${cleanId}-${ws?.['put-code'] || title.slice(0, 24)}`;

      out.push({
        id: extId.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        source: 'orcid',
        targetSection: 'research',
        action: 'create',
        title,
        summary: `Discovered via ORCID public API (${journal}${year ? `, ${year}` : ''}).`,
        externalId: extId,
        sourceUrl: externalUrl,
        proposedData: {
          title,
          abstract: `Published work discovered from ORCID (${cleanId}) in ${journal}. Edit abstract anytime in Research CMS.`,
          researchArea: 'Electrical & Electronic Engineering',
          authors: 'Muhib Ibn Shams',
          journalOrConference: journal,
          publicationDate: pubDate,
          doi,
          externalUrl,
          pdfUrl: '',
          published: true,
          order: 99,
        },
        diffFields: ['title', 'journalOrConference', 'publicationDate', 'doi', 'externalUrl'],
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchOpenAlexWorks(authorQuery: string): Promise<DetectedCandidate[]> {
  const query = authorQuery.trim();
  if (!query || query.length < 4) return [];

  try {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=5&sort=publication_date:desc`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'MuhibPortfolioSync/1.0 (https://github.com/Muhib2122/muhib-ibn-shams)',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        id?: string;
        title?: string;
        publication_date?: string;
        doi?: string;
        primary_location?: { source?: { display_name?: string }; landing_page_url?: string };
        authorships?: Array<{ author?: { display_name?: string } }>;
      }>;
    };

    const nameNeedle = query.toLowerCase().split(/\s+/)[0];
    const out: DetectedCandidate[] = [];
    for (const work of data.results || []) {
      const title = work.title?.trim();
      if (!title) continue;
      const authors = (work.authorships || [])
        .map((a) => a.author?.display_name || '')
        .filter(Boolean);
      const authorMatch = authors.some((a) => a.toLowerCase().includes(nameNeedle));
      if (!authorMatch) continue;

      const doi = (work.doi || '').replace(/^https?:\/\/doi\.org\//i, '');
      const venue = work.primary_location?.source?.display_name || 'OpenAlex / Research Index';
      const externalUrl = work.primary_location?.landing_page_url || work.doi || work.id || '';
      const extId = `rg-oa-${(work.id || title).split('/').pop() || Date.now()}`;

      out.push({
        id: extId.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 64),
        source: 'researchgate',
        targetSection: 'research',
        action: 'create',
        title,
        summary: `Scholarly paper matched author "${query}" (${venue}${work.publication_date ? `, ${work.publication_date}` : ''}).`,
        externalId: extId,
        sourceUrl: externalUrl,
        proposedData: {
          title,
          abstract: `Academic paper detected via open scholarly index (${venue}). Please verify author match before approving.`,
          researchArea: 'Electrical & Electronic Engineering',
          authors: authors.join(', ') || query,
          journalOrConference: venue,
          publicationDate: work.publication_date || '',
          doi,
          externalUrl,
          pdfUrl: '',
          published: true,
          order: 99,
        },
        diffFields: ['title', 'authors', 'journalOrConference', 'publicationDate', 'doi', 'externalUrl'],
      });
    }
    return out;
  } catch {
    return [];
  }
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // If GET (cron trigger), verify CRON_SECRET when configured
  if (req.method === 'GET' && process.env.CRON_SECRET?.trim()) {
    const authHeader = Array.isArray(req.headers?.authorization)
      ? req.headers?.authorization[0]
      : req.headers?.authorization;
    if (!verifyBearerSecret(authHeader, process.env.CRON_SECRET)) {
      return res.status(401).json({ error: 'Unauthorized cron request.' });
    }
  }

  const body =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : req.body ?? {};

  const orcidId = String(body.orcidId || process.env.ORCID_ID || '').trim();
  const authorQuery = String(body.authorQuery || process.env.RESEARCH_AUTHOR_QUERY || '').trim();
  const linkedinUrl = String(body.linkedinUrl || process.env.LINKEDIN_PROFILE_URL || '').trim();
  const researchgateUrl = String(body.researchgateUrl || process.env.RESEARCHGATE_PROFILE_URL || '').trim();
  const notificationEmail = String(
    body.notificationEmail || process.env.SYNC_CONFIRMATION_EMAIL || ''
  ).trim();
  const sendEmail = Boolean(body.sendEmail ?? (req.method === 'GET'));

  const existingTitles = new Set<string>(
    Array.isArray(body.existingResearchTitles)
      ? body.existingResearchTitles.map((t) => String(t).trim().toLowerCase())
      : []
  );

  const [orcidResults, openAlexResults] = await Promise.all([
    orcidId ? fetchOrcidWorks(orcidId) : Promise.resolve([]),
    authorQuery ? fetchOpenAlexWorks(authorQuery) : Promise.resolve([]),
  ]);

  const seen = new Set<string>();
  const detected: DetectedCandidate[] = [];
  for (const item of [...orcidResults, ...openAlexResults]) {
    const key = item.title.trim().toLowerCase();
    if (seen.has(key) || existingTitles.has(key)) continue;
    seen.add(key);
    detected.push(item);
  }

  const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
  const baseUrl = resolveSiteBaseUrl(originHeader);
  const adminBaseUrl = resolveAdminBaseUrl(originHeader);

  let emailResult: { status: string; provider: string; error?: string } = {
    status: 'skipped',
    provider: getConfiguredEmailProvider(),
  };

  if (sendEmail && detected.length > 0 && notificationEmail) {
    const summaries: SyncEmailProposalSummary[] = detected.slice(0, 8).map((item) => {
      const approveTok = signSyncActionToken({
        proposalId: item.id,
        source: item.source,
        targetSection: item.targetSection,
        title: item.title,
        action: 'approve',
      });
      const rejectTok = signSyncActionToken({
        proposalId: item.id,
        source: item.source,
        targetSection: item.targetSection,
        title: item.title,
        action: 'reject',
      });
      return {
        id: item.id,
        source: item.source,
        targetSection: item.targetSection,
        title: item.title,
        summary: item.summary,
        diffFields: item.diffFields,
        approveUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(approveTok)}`,
        rejectUrl: `${baseUrl}/api/sync/confirm?token=${encodeURIComponent(rejectTok)}`,
        reviewCenterUrl: `${adminBaseUrl}/admin/sync`,
      };
    });

    emailResult = await sendSyncConfirmationEmail({
      to: notificationEmail,
      subject: `[Portfolio Sync] ${detected.length} new update${detected.length > 1 ? 's' : ''} awaiting your confirmation`,
      proposals: summaries,
    });
  }

  return res.status(200).json({
    ok: true,
    checkedAt: new Date().toISOString(),
    emailProvider: getConfiguredEmailProvider(),
    emailResult,
    connectors: {
      orcid: { configured: Boolean(orcidId), found: orcidResults.length },
      researchgate: {
        configured: Boolean(researchgateUrl || authorQuery),
        mode: authorQuery ? 'openalex-scholarly-plus-bibtex' : 'bibtex-import',
        found: openAlexResults.length,
        note: 'ResearchGate blocks direct automated HTML scraping; BibTeX export import + open ORCID/OpenAlex scholarly lookup are enabled.',
      },
      linkedin: {
        configured: Boolean(linkedinUrl),
        mode: process.env.SYNC_WEBHOOK_SECRET?.trim() ? 'webhook-plus-csv-export' : 'csv-export',
        note: 'LinkedIn blocks automated profile scraping; official LinkedIn Data Export CSV import + authenticated webhook (/api/sync/webhook) are supported.',
      },
    },
    proposals: detected,
  });
}
