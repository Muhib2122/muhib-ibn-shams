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
import {
  applyStoreCors,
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
  end?: () => void;
  setHeader: (name: string, value: string) => void;
}

interface DetectedCandidate {
  id: string;
  source: 'orcid' | 'crossref' | 'researchgate' | 'linkedin' | 'rss' | 'github';
  targetSection:
    | 'research'
    | 'experience'
    | 'profile'
    | 'projects'
    | 'certificates'
    | 'achievements';
  action: 'create' | 'update';
  title: string;
  summary: string;
  externalId: string;
  sourceUrl?: string;
  proposedData: Record<string, unknown>;
  diffFields: string[];
}

function stripTags(html: string): string {
  let text = html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ');
  for (let i = 0; i < 2; i++) {
    const next = text
      .replace(/&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#160;/g, ' ')
      .replace(/&#x0*a0;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'");
    if (next === text) break;
    text = next;
  }
  return text.replace(/\s+/g, ' ').trim();
}

function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return !(
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^169\.254\./.test(host)
    );
  } catch {
    return false;
  }
}

function classifyRssSection(
  title: string,
  desc: string,
  link: string
): DetectedCandidate['targetSection'] {
  const text = `${title} ${desc} ${link}`.toLowerCase();
  if (/certificate|certification|coursera|udemy|credential|badge|completed course/.test(text)) {
    return 'certificates';
  }
  if (/award|winner|champion|hackathon|runner.?up|dean.?s list|scholarship|honor|prize/.test(text)) {
    return 'achievements';
  }
  if (/researchgate|arxiv|doi\.org|ieee|springer|journal|conference|paper|publication/.test(text)) {
    return 'research';
  }
  if (/github\.com|built|launched|open.?source|project|prototype|demo|app/.test(text)) {
    return 'projects';
  }
  return 'experience';
}

function buildRssPayload(
  section: DetectedCandidate['targetSection'],
  title: string,
  desc: string,
  link: string,
  dateStr: string,
  imageUrl: string,
  isLinkedIn: boolean
): Record<string, unknown> {
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'feed-item';
  const cleanDate = dateStr || new Date().toISOString().slice(0, 10);

  switch (section) {
    case 'research':
      return {
        title,
        abstract: desc,
        researchArea: 'Electrical & Electronic Engineering',
        authors: 'Muhib Ibn Shams',
        journalOrConference: isLinkedIn ? 'LinkedIn / Research Update' : 'RSS Publication',
        publicationDate: cleanDate.slice(0, 10),
        doi: '',
        externalUrl: link,
        pdfUrl: '',
        published: true,
        order: 99,
      };
    case 'certificates':
      return {
        title,
        issuingOrganization: isLinkedIn ? 'LinkedIn Update' : 'Certification',
        issueDate: cleanDate.slice(0, 7),
        certificateImage: imageUrl,
        verificationUrl: link,
        description: desc,
        order: 99,
        published: true,
      };
    case 'achievements':
      return {
        title,
        organization: isLinkedIn ? 'LinkedIn Update' : 'Achievement',
        date: cleanDate.slice(0, 7),
        description: desc,
        badgeImage: imageUrl,
        order: 99,
        published: true,
      };
    case 'projects':
      return {
        title,
        slug,
        shortDescription: desc.slice(0, 220),
        fullDescription: desc,
        coverImage: imageUrl || '',
        galleryImages: [],
        category: isLinkedIn ? 'LinkedIn Post' : 'Engineering',
        technologies: [],
        hardwareComponents: [],
        softwareTools: [],
        objectives: '',
        implementationDetails: '',
        results: '',
        githubUrl: link.includes('github.com') ? link : '',
        liveDemoUrl: link,
        videoUrl: '',
        featured: false,
        published: true,
        order: 99,
      };
    default:
      return {
        position: title.slice(0, 120),
        organization: isLinkedIn ? 'LinkedIn Post' : 'Activity Feed',
        employmentType: 'Update',
        startDate: cleanDate.slice(0, 7),
        endDate: 'Present',
        current: true,
        description: desc,
        skillsGained: [],
        order: 99,
        published: true,
      };
  }
}

async function fetchRssFeedItems(feedUrl: string): Promise<DetectedCandidate[]> {
  if (!isSafePublicUrl(feedUrl)) return [];
  try {
    const res = await fetch(feedUrl, {
      headers: {
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
        'User-Agent': 'MuhibPortfolioSync/1.0',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return [];
    const xml = (await res.text()).slice(0, 450_000);

    const blocks = [
      ...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi),
      ...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi),
    ]
      .map((m) => m[0])
      .slice(0, 6);

    const out: DetectedCandidate[] = [];
    for (const block of blocks) {
      const title = stripTags(block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').slice(0, 180);
      if (!title) continue;
      const rawDesc =
        block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i)?.[1] ||
        block.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1] ||
        block.match(/<content\b[^>]*>([\s\S]*?)<\/content>/i)?.[1] ||
        '';
      const imgMatch = rawDesc.match(/<img[^>]+src=["']([^"']+)["']/i) ||
        block.match(/<(?:media:content|enclosure)[^>]+url=["']([^"']+)["']/i);
      const imageUrl = imgMatch?.[1] && isSafePublicUrl(imgMatch[1]) ? imgMatch[1] : '';
      const desc = stripTags(rawDesc).slice(0, 1200) || title;

      const linkAttr = block.match(/<link[^>]+href=["']([^"']+)["']/i)?.[1];
      const linkText = stripTags(block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] || '');
      const linkCandidate = (linkAttr || linkText || '').trim();
      const link = isSafePublicUrl(linkCandidate) ? linkCandidate : '';

      const pubRaw = stripTags(
        block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ||
          block.match(/<updated\b[^>]*>([\s\S]*?)<\/updated>/i)?.[1] ||
          block.match(/<published\b[^>]*>([\s\S]*?)<\/published>/i)?.[1] ||
          ''
      );
      const parsedDate = pubRaw ? new Date(pubRaw) : null;
      const dateStr =
        parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);

      const isLinkedIn = /linkedin/i.test(`${feedUrl} ${link} ${title}`);
      const section = classifyRssSection(title, desc, link);
      const safeKey = (link || title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40);
      const id = `rss-${safeKey}-${dateStr}`;
      const proposedData = buildRssPayload(section, title, desc, link, dateStr, imageUrl, isLinkedIn);

      out.push({
        id,
        source: isLinkedIn ? 'linkedin' : 'rss',
        targetSection: section,
        action: 'create',
        title,
        summary: `Auto-detected from ${isLinkedIn ? 'LinkedIn RSS feed' : 'RSS feed'}${
          imageUrl ? ' (with image)' : ''
        }: ${desc.slice(0, 110)}`,
        externalId: `rss:${link || title.toLowerCase().slice(0, 80)}`,
        sourceUrl: link,
        proposedData,
        diffFields: Object.keys(proposedData),
      });
    }
    return out;
  } catch {
    return [];
  }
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
          'external-ids'?: {
            'external-id'?: Array<{ 'external-id-type'?: string; 'external-id-value'?: string }>;
          };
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
      const externalUrl =
        ws?.url?.value || (doi ? `https://doi.org/${doi}` : `https://orcid.org/${cleanId}`);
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

function reconstructOpenAlexAbstract(inverted?: Record<string, number[]>): string {
  if (!inverted || typeof inverted !== 'object') return '';
  const words: string[] = [];
  for (const [word, positions] of Object.entries(inverted)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (typeof pos === 'number' && pos >= 0 && pos < 500) {
        words[pos] = word;
      }
    }
  }
  return words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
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
        abstract_inverted_index?: Record<string, number[]>;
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
      const realAbstract = reconstructOpenAlexAbstract(work.abstract_inverted_index);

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
          abstract:
            realAbstract ||
            `Academic paper detected via open scholarly index (${venue}). Please verify author match before approving.`,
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
        diffFields: ['title', 'abstract', 'authors', 'journalOrConference', 'publicationDate', 'doi', 'externalUrl'],
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchGitHubUserRepos(username: string): Promise<DetectedCandidate[]> {
  const cleanUser = username
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/.*$/, '');
  if (!cleanUser || !/^[a-zA-Z0-9-]{1,39}$/.test(cleanUser)) return [];

  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=8&type=owner`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'MuhibPortfolioSync/1.0',
        },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return [];

    const repos = (await res.json()) as Array<{
      id?: number;
      name?: string;
      full_name?: string;
      description?: string;
      html_url?: string;
      homepage?: string;
      language?: string;
      topics?: string[];
      fork?: boolean;
      stargazers_count?: number;
      pushed_at?: string;
    }>;

    const out: DetectedCandidate[] = [];
    for (const repo of repos) {
      if (!repo.name || repo.fork) continue;
      // Skip the portfolio site repository itself
      if (repo.name.toLowerCase() === 'muhib-ibn-shams') continue;

      const slug =
        repo.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `gh-${repo.id}`;
      const techs = [repo.language, ...(repo.topics || [])]
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 8);
      const rawTitle = repo.name
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const desc =
        repo.description?.trim() ||
        `Open-source engineering repository (${repo.full_name}) pushed to GitHub.`;
      const coverUrl = repo.full_name
        ? `https://opengraph.githubassets.com/1/${repo.full_name}`
        : '';

      out.push({
        id: `gh-repo-${slug}`,
        source: 'github',
        targetSection: 'projects',
        action: 'create',
        title: rawTitle,
        summary: `GitHub repo ${repo.full_name}${repo.language ? ` (${repo.language})` : ''}${
          repo.stargazers_count ? ` · ★ ${repo.stargazers_count}` : ''
        }`,
        externalId: `github:${repo.full_name || repo.name}`,
        sourceUrl: repo.html_url || `https://github.com/${cleanUser}/${repo.name}`,
        proposedData: {
          title: rawTitle,
          slug,
          shortDescription: desc.slice(0, 220),
          fullDescription: desc,
          coverImage: coverUrl,
          galleryImages: [],
          category: techs.some((t) => /esp32|arduino|c\+\+|iot/i.test(t))
            ? 'Embedded & IoT'
            : 'Engineering & Software',
          technologies: techs.length ? techs : ['GitHub', 'Engineering'],
          hardwareComponents: [],
          softwareTools: techs,
          objectives: '',
          implementationDetails: '',
          results: '',
          githubUrl: repo.html_url || '',
          liveDemoUrl: repo.homepage || '',
          videoUrl: '',
          featured: false,
          published: true,
          order: 99,
        },
        diffFields: ['title', 'shortDescription', 'technologies', 'githubUrl', 'liveDemoUrl'],
      });
    }
    return out;
  } catch {
    return [];
  }
}

export default async function handler(req: VercelReq, res: VercelRes) {
  applyStoreCors(req, res);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    const r = res.status(204);
    return r.end ? r.end() : r.json({ ok: true });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // If GET (daily Vercel cron trigger), verify CRON_SECRET when configured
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

  // Read saved syncSettings & snapshot from private Vercel Blob so daily cron knows user's RSS / ORCID / GitHub / live items
  const savedSettings = isBlobConfigured()
    ? await readBlobJson<Record<string, unknown> | null>(BLOB_PATHS.syncSettings, null)
    : null;
  const existingProposals = isBlobConfigured()
    ? await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, [])
    : [];
  const liveSnapshot = isBlobConfigured()
    ? await readBlobJson<Record<string, unknown> | null>(BLOB_PATHS.cmsSnapshot, null)
    : null;

  const orcidId = String(body.orcidId || savedSettings?.orcidId || process.env.ORCID_ID || '').trim();
  const githubUsername = String(
    body.githubUsername ?? savedSettings?.githubUsername ?? process.env.GITHUB_USERNAME ?? 'Muhib2122'
  ).trim();
  const authorQuery = String(
    body.authorQuery || savedSettings?.authorQuery || process.env.RESEARCH_AUTHOR_QUERY || ''
  ).trim();
  const linkedinUrl = String(
    body.linkedinUrl || savedSettings?.linkedinUrl || process.env.LINKEDIN_PROFILE_URL || ''
  ).trim();
  const researchgateUrl = String(
    body.researchgateUrl || savedSettings?.researchgateUrl || process.env.RESEARCHGATE_PROFILE_URL || ''
  ).trim();
  const rssFeedUrl = String(
    body.rssFeedUrl || savedSettings?.rssFeedUrl || process.env.LINKEDIN_RSS_URL || ''
  ).trim();
  const notificationEmail = String(
    body.notificationEmail ||
      savedSettings?.notificationEmail ||
      process.env.SYNC_CONFIRMATION_EMAIL ||
      'aiub58muhib@gmail.com'
  ).trim();
  const sendEmail = Boolean(body.sendEmail ?? req.method === 'GET');

  const existingTitles = new Set<string>(
    Array.isArray(body.existingResearchTitles)
      ? body.existingResearchTitles.map((t) => String(t).trim().toLowerCase())
      : []
  );
  if (Array.isArray(body.existingProjectTitles)) {
    body.existingProjectTitles.forEach((t) => existingTitles.add(String(t).trim().toLowerCase()));
  }
  const existingGithubUrls = new Set<string>(
    Array.isArray(body.existingGithubUrls)
      ? body.existingGithubUrls.map((u) => String(u).trim().toLowerCase().replace(/\/+$/, ''))
      : []
  );
  if (liveSnapshot && typeof liveSnapshot === 'object') {
    const snapProjects = Array.isArray((liveSnapshot as any).projects) ? (liveSnapshot as any).projects : [];
    const snapResearch = Array.isArray((liveSnapshot as any).research) ? (liveSnapshot as any).research : [];
    for (const p of snapProjects) {
      if (p?.title) existingTitles.add(String(p.title).trim().toLowerCase());
      if (p?.slug) existingTitles.add(String(p.slug).trim().toLowerCase().replace(/-/g, ' '));
      if (p?.githubUrl) existingGithubUrls.add(String(p.githubUrl).trim().toLowerCase().replace(/\/+$/, ''));
    }
    for (const r of snapResearch) {
      if (r?.title) existingTitles.add(String(r.title).trim().toLowerCase());
    }
  }

  const existingProposalKeys = new Set<string>();
  for (const p of existingProposals) {
    if (p.externalId) existingProposalKeys.add(String(p.externalId).toLowerCase());
    if (p.title) existingProposalKeys.add(String(p.title).trim().toLowerCase());
  }

  const [orcidResults, openAlexResults, rssResults, githubResults] = await Promise.all([
    orcidId ? fetchOrcidWorks(orcidId) : Promise.resolve([]),
    authorQuery ? fetchOpenAlexWorks(authorQuery) : Promise.resolve([]),
    rssFeedUrl ? fetchRssFeedItems(rssFeedUrl) : Promise.resolve([]),
    githubUsername ? fetchGitHubUserRepos(githubUsername) : Promise.resolve([]),
  ]);

  const seen = new Set<string>();
  const detected: DetectedCandidate[] = [];
  for (const item of [...rssResults, ...githubResults, ...orcidResults, ...openAlexResults]) {
    const titleKey = item.title.trim().toLowerCase();
    const extKey = item.externalId.toLowerCase();
    const cleanSource = (item.sourceUrl || '').trim().toLowerCase().replace(/\/+$/, '');
    if (
      seen.has(titleKey) ||
      existingTitles.has(titleKey) ||
      (cleanSource && existingGithubUrls.has(cleanSource)) ||
      existingProposalKeys.has(titleKey) ||
      existingProposalKeys.has(extKey)
    ) {
      continue;
    }
    seen.add(titleKey);
    detected.push(item);
  }

  const originHeader = Array.isArray(req.headers?.origin)
    ? req.headers?.origin[0]
    : req.headers?.origin;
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
      subject: `[Portfolio Sync] ${detected.length} new update${detected.length > 1 ? 's' : ''} awaiting your confirmation`,
      proposals: summaries,
    });
  }

  // Persist newly detected items & check metadata directly to private Vercel Blob when configured (e.g. daily cron)
  const checkedAt = new Date().toISOString();
  let savedToBlob = false;
  if (isBlobConfigured() && req.method === 'GET') {
    if (detected.length > 0) {
      const newEntries = detected.map((item) => ({
        ...item,
        beforeData: null,
        status: 'pending',
        emailSentAt: emailResult.status === 'sent' ? checkedAt : undefined,
        emailStatus: emailResult.status,
        emailError: emailResult.error,
        createdAt: checkedAt,
      }));
      savedToBlob = await writeBlobJson(
        BLOB_PATHS.syncProposals,
        [...newEntries, ...existingProposals].slice(0, 200)
      );
    }
    const summaryText =
      detected.length > 0
        ? `Daily auto-check found ${detected.length} new item${detected.length > 1 ? 's' : ''} (GitHub: ${githubResults.length}, RSS: ${rssResults.length}, ORCID: ${orcidResults.length}, OpenAlex: ${openAlexResults.length}).`
        : `Daily auto-check complete: 0 new updates (GitHub: ${githubResults.length}, RSS: ${rssResults.length}, ORCID: ${orcidResults.length}, OpenAlex: ${openAlexResults.length}).`;
    await writeBlobJson(BLOB_PATHS.syncSettings, {
      enabled: true,
      linkedinUrl,
      researchgateUrl,
      orcidId,
      githubUsername,
      authorQuery,
      rssFeedUrl,
      notificationEmail,
      schedule: 'daily',
      requireEmailConfirmation: true,
      ...(savedSettings || {}),
      lastCheckedAt: checkedAt,
      lastCheckSummary: summaryText,
      updatedAt: checkedAt,
    });
  }

  return res.status(200).json({
    ok: true,
    checkedAt,
    savedToBlob,
    emailProvider: getConfiguredEmailProvider(),
    emailResult,
    connectors: {
      github: { configured: Boolean(githubUsername), found: githubResults.length, handle: githubUsername },
      rss: { configured: Boolean(rssFeedUrl), found: rssResults.length },
      orcid: { configured: Boolean(orcidId), found: orcidResults.length },
      researchgate: {
        configured: Boolean(researchgateUrl || authorQuery),
        mode: authorQuery ? 'openalex-scholarly-plus-bibtex' : 'bibtex-import',
        found: openAlexResults.length,
      },
      linkedin: {
        configured: Boolean(linkedinUrl || rssFeedUrl),
        mode: rssFeedUrl
          ? 'daily-rss-plus-webhook-plus-csv'
          : process.env.SYNC_WEBHOOK_SECRET?.trim()
          ? 'webhook-plus-csv-export'
          : 'csv-export',
      },
    },
    proposals: detected,
  });
}
