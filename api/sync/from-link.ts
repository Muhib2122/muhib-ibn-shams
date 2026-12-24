/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  resolveAdminBaseUrl,
  resolveSiteBaseUrl,
  signSyncActionToken,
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

interface LinkProposal {
  id: string;
  source: 'linkedin' | 'researchgate' | 'orcid' | 'crossref' | 'manual';
  targetSection: 'research' | 'projects' | 'experience' | 'profile';
  action: 'create' | 'update';
  title: string;
  summary: string;
  externalId: string;
  sourceUrl: string;
  proposedData: Record<string, unknown>;
  diffFields: string[];
}

function isSafePublicUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^169\.254\./.test(host)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html: string, key: string): string {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, 'i'),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return stripTags(m[1]);
  }
  return '';
}

function extractDoi(input: string): string | null {
  const m = decodeURIComponent(input).match(/\b(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)\b/i);
  return m?.[1]?.replace(/[.,;)\]]+$/, '') || null;
}

async function fetchCrossRefByDoi(doi: string, originalUrl: string): Promise<LinkProposal | null> {
  try {
    const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'MuhibPortfolioSync/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      message?: {
        title?: string[];
        abstract?: string;
        author?: Array<{ given?: string; family?: string }>;
        'container-title'?: string[];
        published?: { 'date-parts'?: number[][] };
        URL?: string;
      };
    };
    const msg = json.message;
    const title = msg?.title?.[0]?.trim();
    if (!title) return null;
    const authors = (msg?.author || [])
      .map((a) => [a.given, a.family].filter(Boolean).join(' ').trim())
      .filter(Boolean)
      .join(', ');
    const venue = msg?.['container-title']?.[0] || 'CrossRef / Scholarly Publication';
    const parts = msg?.published?.['date-parts']?.[0] || [];
    const pubDate = parts.length > 0 ? parts.slice(0, 2).map((n) => String(n).padStart(2, '0')).join('-') : '';
    const abstract = msg?.abstract ? stripTags(msg.abstract).slice(0, 1200) : `Imported from DOI ${doi} (${venue}).`;

    return {
      id: `doi-${doi.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 56)}`,
      source: originalUrl.toLowerCase().includes('researchgate') ? 'researchgate' : 'crossref',
      targetSection: 'research',
      action: 'create',
      title,
      summary: `Fetched via CrossRef DOI metadata (${venue}${pubDate ? `, ${pubDate}` : ''}).`,
      externalId: `doi:${doi.toLowerCase()}`,
      sourceUrl: msg?.URL || `https://doi.org/${doi}`,
      proposedData: {
        title,
        abstract,
        researchArea: 'Electrical & Electronic Engineering',
        authors: authors || 'Muhib Ibn Shams',
        journalOrConference: venue,
        publicationDate: pubDate,
        doi,
        externalUrl: msg?.URL || originalUrl,
        pdfUrl: '',
        published: true,
        order: 99,
      },
      diffFields: ['title', 'authors', 'journalOrConference', 'publicationDate', 'doi', 'abstract'],
    };
  } catch {
    return null;
  }
}

async function fetchArxiv(arxivId: string, originalUrl: string): Promise<LinkProposal | null> {
  try {
    const res = await fetch(`https://export.arxiv.org/api/query?id_list=${encodeURIComponent(arxivId)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const xml = await res.text();
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/i);
    if (!entryMatch) return null;
    const entry = entryMatch[1];
    const title = stripTags(entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
    const summary = stripTags(entry.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] || '');
    const published = (entry.match(/<published>([\s\S]*?)<\/published>/i)?.[1] || '').slice(0, 10);
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/gi)].map((m) => stripTags(m[1])).join(', ');
    if (!title) return null;

    return {
      id: `arxiv-${arxivId.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      source: 'researchgate',
      targetSection: 'research',
      action: 'create',
      title,
      summary: `Fetched from arXiv (${published || 'preprint'}).`,
      externalId: `arxiv:${arxivId}`,
      sourceUrl: originalUrl,
      proposedData: {
        title,
        abstract: summary.slice(0, 1500),
        researchArea: 'Electrical & Electronic Engineering',
        authors: authors || 'Muhib Ibn Shams',
        journalOrConference: 'arXiv Preprint',
        publicationDate: published,
        doi: '',
        externalUrl: originalUrl,
        pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
        published: true,
        order: 99,
      },
      diffFields: ['title', 'authors', 'abstract', 'publicationDate', 'pdfUrl'],
    };
  } catch {
    return null;
  }
}

async function fetchGitHubRepo(owner: string, repo: string): Promise<LinkProposal | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MuhibPortfolioSync/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      name?: string;
      full_name?: string;
      description?: string;
      homepage?: string;
      html_url?: string;
      language?: string;
      topics?: string[];
      stargazers_count?: number;
    };
    if (!data.name) return null;
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'github-project';
    const techs = [data.language, ...(data.topics || [])].filter(Boolean).slice(0, 8) as string[];
    const desc = data.description || `Engineering repository ${data.full_name} synced from GitHub.`;

    return {
      id: `gh-${slug}-${Date.now().toString(36)}`,
      source: 'linkedin',
      targetSection: 'projects',
      action: 'create',
      title: data.name,
      summary: `Synced from GitHub repository ${data.full_name}${data.stargazers_count ? ` (★ ${data.stargazers_count})` : ''}.`,
      externalId: `github:${data.full_name}`,
      sourceUrl: data.html_url || `https://github.com/${owner}/${repo}`,
      proposedData: {
        title: data.name,
        slug,
        shortDescription: desc.slice(0, 220),
        fullDescription: desc,
        coverImage: '/images/solar-telemetry.jpg',
        galleryImages: [],
        category: 'Embedded & Engineering',
        technologies: techs.length ? techs : ['Engineering'],
        hardwareComponents: [],
        softwareTools: techs,
        objectives: '',
        implementationDetails: '',
        results: '',
        githubUrl: data.html_url || '',
        liveDemoUrl: data.homepage || '',
        videoUrl: '',
        featured: false,
        published: true,
        order: 99,
      },
      diffFields: ['title', 'shortDescription', 'technologies', 'githubUrl', 'liveDemoUrl'],
    };
  } catch {
    return null;
  }
}

async function fetchOrcidFromUrl(orcidId: string): Promise<LinkProposal[]> {
  try {
    const res = await fetch(`https://pub.orcid.org/v3.0/${orcidId}/works`, {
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
    const out: LinkProposal[] = [];
    for (const grp of (data.group || []).slice(0, 5)) {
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
      const journal = ws?.['journal-title']?.value || 'ORCID Publication';
      const externalUrl = ws?.url?.value || (doi ? `https://doi.org/${doi}` : `https://orcid.org/${orcidId}`);
      out.push({
        id: `orcid-${orcidId}-${ws?.['put-code'] || Date.now()}`,
        source: 'orcid',
        targetSection: 'research',
        action: 'create',
        title,
        summary: `Fetched via ORCID (${journal}${year ? `, ${year}` : ''}).`,
        externalId: `orcid:${orcidId}:${ws?.['put-code'] || title}`,
        sourceUrl: externalUrl,
        proposedData: {
          title,
          abstract: `Published work discovered from ORCID (${orcidId}) in ${journal}.`,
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

async function fetchOpenGraphProposal(urlObj: URL, targetHint?: string): Promise<{ proposal: LinkProposal | null; blockedReason?: string }> {
  const host = urlObj.hostname.toLowerCase();
  const isLinkedIn = host.includes('linkedin.com');
  const isRg = host.includes('researchgate.net');

  try {
    const res = await fetch(urlObj.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioSyncBot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(7000),
    });

    if (res.status === 403 || res.status === 401 || res.status === 999 || res.status === 429) {
      return {
        proposal: null,
        blockedReason: isLinkedIn
          ? 'LinkedIn blocks automated bots (login/auth wall). Paste the post title & text into the Quick Post box below — we will queue it and email you confirmation immediately!'
          : isRg
          ? 'ResearchGate blocks automated HTML scraping. Paste the DOI link, BibTeX entry, or title/summary into the Quick Draft box below!'
          : `Site returned HTTP ${res.status} and blocked automated reading.`,
      };
    }
    if (!res.ok) {
      return { proposal: null, blockedReason: `URL returned HTTP ${res.status}.` };
    }

    const html = (await res.text()).slice(0, 280_000);
    // Detect LinkedIn login redirect wall
    if (isLinkedIn && /authwall|sign in to linkedin|join linkedin/i.test(html) && !extractMeta(html, 'og:description')) {
      return {
        proposal: null,
        blockedReason: 'LinkedIn redirected to a login wall. Paste the post title & text in the Quick Post box right below to sync & get confirmation email!',
      };
    }

    const title =
      extractMeta(html, 'og:title') ||
      extractMeta(html, 'twitter:title') ||
      stripTags(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    const description =
      extractMeta(html, 'og:description') ||
      extractMeta(html, 'description') ||
      extractMeta(html, 'twitter:description');
    const pubDate = (extractMeta(html, 'article:published_time') || '').slice(0, 10);

    if (!title) {
      return { proposal: null, blockedReason: 'No readable title/OpenGraph metadata found at this link.' };
    }

    const section: LinkProposal['targetSection'] =
      targetHint === 'research' || isRg
        ? 'research'
        : targetHint === 'experience'
        ? 'experience'
        : 'projects';
    const source: LinkProposal['source'] = isLinkedIn
      ? 'linkedin'
      : isRg
      ? 'researchgate'
      : 'manual';
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'synced-item';

    const proposedData: Record<string, unknown> =
      section === 'research'
        ? {
            title: title.slice(0, 180),
            abstract: description || `Imported from ${urlObj.hostname}.`,
            researchArea: 'Electrical & Electronic Engineering',
            authors: 'Muhib Ibn Shams',
            journalOrConference: isRg ? 'ResearchGate' : urlObj.hostname,
            publicationDate: pubDate,
            doi: extractDoi(html) || '',
            externalUrl: urlObj.toString(),
            pdfUrl: '',
            published: true,
            order: 99,
          }
        : section === 'experience'
        ? {
            position: title.slice(0, 120),
            organization: isLinkedIn ? 'LinkedIn Update' : urlObj.hostname,
            employmentType: 'Update',
            startDate: pubDate || new Date().toISOString().slice(0, 7),
            endDate: 'Present',
            current: true,
            description: description || `Imported from ${urlObj.toString()}`,
            responsibilities: [],
            order: 99,
            published: true,
          }
        : {
            title: title.slice(0, 140),
            slug,
            shortDescription: (description || `Synced from ${urlObj.hostname}`).slice(0, 220),
            fullDescription: description || `Synced from ${urlObj.toString()}`,
            coverImage: '/images/solar-telemetry.jpg',
            galleryImages: [],
            category: isLinkedIn ? 'LinkedIn Post' : 'Engineering',
            technologies: [],
            hardwareComponents: [],
            softwareTools: [],
            objectives: '',
            implementationDetails: '',
            results: '',
            githubUrl: '',
            liveDemoUrl: urlObj.toString(),
            videoUrl: '',
            featured: false,
            published: true,
            order: 99,
          };

    return {
      proposal: {
        id: `link-${slug.slice(0, 32)}-${Date.now().toString(36)}`,
        source,
        targetSection: section,
        action: 'create',
        title: title.slice(0, 180),
        summary: `Extracted from ${urlObj.hostname}${description ? `: ${description.slice(0, 120)}` : ''}`,
        externalId: urlObj.toString().slice(0, 200),
        sourceUrl: urlObj.toString(),
        proposedData,
        diffFields: Object.keys(proposedData),
      },
    };
  } catch (err) {
    return {
      proposal: null,
      blockedReason: err instanceof Error ? err.message : 'Failed to fetch URL.',
    };
  }
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    const rawUrl = String(body.url || '').trim();
    const targetHint = String(body.targetSection || '').trim();
    const manualTitle = String(body.manualTitle || '').trim();
    const manualText = String(body.manualText || '').trim();
    const sendEmail = body.sendEmail !== false;
    const notificationEmail = String(
      body.notificationEmail || process.env.SYNC_CONFIRMATION_EMAIL || 'aiub58muhib@gmail.com'
    ).trim();

    let proposals: LinkProposal[] = [];
    let blockedReason = '';

    // Mode A: Manual Quick Post / Update Draft (always succeeds even if LinkedIn/RG blocks bots!)
    if (manualTitle || manualText) {
      const title = (manualTitle || manualText.slice(0, 80)).trim();
      const desc = manualText || manualTitle;
      const safeUrl = rawUrl && isSafePublicUrl(rawUrl) ? rawUrl : '';
      const isLinkedIn = safeUrl.toLowerCase().includes('linkedin') || targetHint === 'experience';
      const isRg = safeUrl.toLowerCase().includes('researchgate') || targetHint === 'research';
      const section: LinkProposal['targetSection'] = isRg
        ? 'research'
        : isLinkedIn
        ? 'experience'
        : 'projects';
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'post-update';

      const proposedData: Record<string, unknown> =
        section === 'research'
          ? {
              title,
              abstract: desc,
              researchArea: 'Electrical & Electronic Engineering',
              authors: 'Muhib Ibn Shams',
              journalOrConference: 'ResearchGate / Portfolio Post',
              publicationDate: new Date().toISOString().slice(0, 10),
              doi: extractDoi(safeUrl || desc) || '',
              externalUrl: safeUrl,
              pdfUrl: '',
              published: true,
              order: 99,
            }
          : section === 'experience'
          ? {
              position: title.slice(0, 120),
              organization: isLinkedIn ? 'LinkedIn Post' : 'Career Milestone',
              employmentType: 'Update',
              startDate: new Date().toISOString().slice(0, 7),
              endDate: 'Present',
              current: true,
              description: desc,
              responsibilities: [],
              order: 99,
              published: true,
            }
          : {
              title,
              slug,
              shortDescription: desc.slice(0, 220),
              fullDescription: desc,
              coverImage: '/images/solar-telemetry.jpg',
              galleryImages: [],
              category: 'Update / Post',
              technologies: [],
              hardwareComponents: [],
              softwareTools: [],
              objectives: '',
              implementationDetails: '',
              results: '',
              githubUrl: '',
              liveDemoUrl: safeUrl,
              videoUrl: '',
              featured: false,
              published: true,
              order: 99,
            };

      proposals.push({
        id: `post-${slug.slice(0, 28)}-${Date.now().toString(36)}`,
        source: isRg ? 'researchgate' : isLinkedIn ? 'linkedin' : 'manual',
        targetSection: section,
        action: 'create',
        title,
        summary: desc.slice(0, 180),
        externalId: `manual:${slug}:${Date.now()}`,
        sourceUrl: safeUrl,
        proposedData,
        diffFields: Object.keys(proposedData),
      });
    } else {
      // Mode B: Sync directly from pasted URL / Link
      const urlObj = isSafePublicUrl(rawUrl);
      if (!urlObj) {
        return res.status(400).json({
          ok: false,
          error: 'Please enter a valid public http/https link (DOI, arXiv, ORCID, GitHub, LinkedIn, or ResearchGate).',
        });
      }

      const host = urlObj.hostname.toLowerCase();
      const doi = extractDoi(rawUrl);
      const arxivMatch = rawUrl.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]+\.[0-9]+(?:v\d+)?)/i);
      const orcidMatch = rawUrl.match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
      const ghMatch = host === 'github.com' ? urlObj.pathname.match(/^\/([^/]+)\/([^/]+)\/?/) : null;

      if (arxivMatch) {
        const p = await fetchArxiv(arxivMatch[1], rawUrl);
        if (p) proposals.push(p);
      } else if (doi) {
        const p = await fetchCrossRefByDoi(doi, rawUrl);
        if (p) proposals.push(p);
      } else if (orcidMatch) {
        proposals = await fetchOrcidFromUrl(orcidMatch[1]);
      } else if (ghMatch && !['topics', 'settings', 'orgs', 'explore'].includes(ghMatch[1])) {
        const p = await fetchGitHubRepo(ghMatch[1], ghMatch[2].replace(/\.git$/i, ''));
        if (p) proposals.push(p);
      }

      if (proposals.length === 0) {
        const og = await fetchOpenGraphProposal(urlObj, targetHint);
        if (og.proposal) proposals.push(og.proposal);
        else blockedReason = og.blockedReason || 'Could not extract details from that link.';
      }
    }

    if (proposals.length === 0) {
      return res.status(200).json({
        ok: false,
        emailProvider: getConfiguredEmailProvider(),
        proposals: [],
        blockedReason,
        error: blockedReason || 'No readable details found at this link.',
      });
    }

    const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
    const baseUrl = resolveSiteBaseUrl(originHeader);
    const adminBaseUrl = resolveAdminBaseUrl(originHeader);

    let emailResult: { status: string; provider: string; error?: string } = {
      status: 'skipped',
      provider: getConfiguredEmailProvider(),
    };

    if (sendEmail && notificationEmail) {
      const summaries: SyncEmailProposalSummary[] = proposals.slice(0, 6).map((item) => {
        const approveTok = signSyncActionToken({
          proposalId: item.id,
          source: item.source,
          targetSection: item.targetSection,
          title: item.title.slice(0, 120),
          action: 'approve',
        });
        const rejectTok = signSyncActionToken({
          proposalId: item.id,
          source: item.source,
          targetSection: item.targetSection,
          title: item.title.slice(0, 120),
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
        subject: `[Portfolio Sync] Confirm update: ${proposals[0].title.slice(0, 60)}`,
        proposals: summaries,
      });
    }

    return res.status(200).json({
      ok: true,
      emailProvider: getConfiguredEmailProvider(),
      emailResult,
      proposals,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to process link sync.',
    });
  }
}
