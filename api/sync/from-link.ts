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

type SupportedSection =
  | 'highlights'
  | 'research'
  | 'projects'
  | 'experience'
  | 'certificates'
  | 'achievements'
  | 'education'
  | 'skills';

type SupportedSource =
  | 'linkedin'
  | 'researchgate'
  | 'orcid'
  | 'crossref'
  | 'github'
  | 'youtube'
  | 'npm'
  | 'huggingface'
  | 'manual';

interface LinkProposal {
  id: string;
  source: SupportedSource;
  targetSection: SupportedSection;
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

function resolveSafeImageUrl(raw: string | undefined, base?: URL): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  const driveMatch = val.match(
    /(?:drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=|thumbnail\?(?:.*&)?id=)|docs\.google\.com\/.*\/d\/)([a-zA-Z0-9_-]{15,})/i
  );
  if (driveMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w1600`;
  }
  try {
    const resolved = base ? new URL(val, base) : new URL(val);
    if (!isSafePublicUrl(resolved.toString())) return '';
    return resolved.toString();
  } catch {
    return '';
  }
}

function stripTags(html: string): string {
  let text = html.replace(/<[^>]+>/g, ' ');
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

function extractJsonLd(html: string): {
  title?: string;
  description?: string;
  image?: string;
  datePublished?: string;
  author?: string;
  keywords?: string[];
} {
  const matches = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of matches) {
    try {
      const raw = JSON.parse(m[1].trim());
      const nodes = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.['@graph'])
        ? raw['@graph']
        : [raw];
      for (const node of nodes) {
        if (!node || typeof node !== 'object') continue;
        const n = node as Record<string, unknown>;
        const title = String(n.headline || n.name || '').trim();
        if (!title) continue;
        let image = '';
        if (typeof n.image === 'string') image = n.image;
        else if (Array.isArray(n.image) && typeof n.image[0] === 'string') image = n.image[0];
        else if (n.image && typeof n.image === 'object' && typeof (n.image as any).url === 'string') {
          image = (n.image as any).url;
        }
        let author = '';
        if (typeof n.author === 'string') author = n.author;
        else if (Array.isArray(n.author)) {
          author = n.author
            .map((a) => (typeof a === 'string' ? a : String((a as any)?.name || '')))
            .filter(Boolean)
            .join(', ');
        } else if (n.author && typeof n.author === 'object') {
          author = String((n.author as any).name || '');
        }
        const keywords = Array.isArray(n.keywords)
          ? n.keywords.map(String).filter(Boolean).slice(0, 8)
          : typeof n.keywords === 'string'
          ? n.keywords
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 8)
          : [];
        return {
          title: title.slice(0, 180),
          description: typeof n.description === 'string' ? stripTags(n.description).slice(0, 1200) : undefined,
          image: image || undefined,
          datePublished: typeof n.datePublished === 'string' ? n.datePublished.slice(0, 10) : undefined,
          author: author || undefined,
          keywords: keywords.length ? keywords : undefined,
        };
      }
    } catch {
      // Skip malformed JSON-LD block
    }
  }
  return {};
}

function extractDoi(input: string): string | null {
  try {
    const m = decodeURIComponent(input).match(/\b(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)\b/i);
    return m?.[1]?.replace(/[.,;)\]]+$/, '') || null;
  } catch {
    const m = input.match(/\b(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)\b/i);
    return m?.[1]?.replace(/[.,;)\]]+$/, '') || null;
  }
}

function normalizeSection(hint: string, fallback: SupportedSection): SupportedSection {
  const allowed: SupportedSection[] = [
    'highlights',
    'research',
    'projects',
    'experience',
    'certificates',
    'achievements',
    'education',
    'skills',
  ];
  return allowed.includes(hint as SupportedSection) ? (hint as SupportedSection) : fallback;
}

function inferSectionFromText(title: string, desc: string, host = ''): SupportedSection {
  const combined = `${title} ${desc} ${host}`.toLowerCase();
  if (/researchgate|arxiv|doi\.org|ieee|springer|sciencedirect|journal|conference|paper|publication/.test(combined)) {
    return 'research';
  }
  if (/certificate|certification|coursera|udemy|credential|badge|completed course|verified badge/.test(combined)) {
    return 'certificates';
  }
  if (/award|winner|champion|runner.?up|hackathon|dean.?s list|scholarship|honor|prize/.test(combined)) {
    return 'achievements';
  }
  if (/b\.sc|m\.sc|university|degree|graduated|admission|diploma|enrolled/.test(combined)) {
    return 'education';
  }
  if (/linkedin/.test(host)) {
    return 'highlights';
  }
  return 'projects';
}

function buildSectionPayload(opts: {
  section: SupportedSection;
  title: string;
  description: string;
  sourceUrl: string;
  imageUrl?: string;
  pubDate?: string;
  author?: string;
  organization?: string;
  category?: string;
  tags?: string[];
  doi?: string;
  pdfUrl?: string;
  githubUrl?: string;
  videoUrl?: string;
  liveDemoUrl?: string;
}): Record<string, unknown> {
  const title = opts.title.slice(0, 180);
  const desc = opts.description.slice(0, 2000);
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'synced-item';
  const dateStr = opts.pubDate || new Date().toISOString().slice(0, 10);
  const tags = (opts.tags || []).filter(Boolean).slice(0, 8);

  switch (opts.section) {
    case 'research':
      return {
        title,
        abstract: desc || `Imported from ${opts.sourceUrl || 'link'}.`,
        researchArea: 'Electrical & Electronic Engineering',
        authors: opts.author || 'Muhib Ibn Shams',
        journalOrConference: opts.organization || 'Publication',
        publicationDate: dateStr,
        doi: opts.doi || extractDoi(`${opts.sourceUrl} ${desc}`) || '',
        externalUrl: opts.sourceUrl,
        pdfUrl: opts.pdfUrl || '',
        published: true,
        order: 99,
      };
    case 'certificates':
      return {
        title,
        issuingOrganization: opts.organization || 'Credential Issuer',
        issueDate: dateStr.slice(0, 7),
        certificateImage: opts.imageUrl || '',
        verificationUrl: opts.sourceUrl,
        description: desc,
        order: 99,
        published: true,
      };
    case 'achievements':
      return {
        title,
        organization: opts.organization || 'Recognition',
        date: dateStr.slice(0, 7),
        description: desc,
        badgeImage: opts.imageUrl || '',
        order: 99,
        published: true,
      };
    case 'education':
      return {
        institution: opts.organization || 'University / Institution',
        degree: title,
        department: '',
        startDate: dateStr.slice(0, 7),
        endDate: 'Present',
        current: true,
        description: desc,
        achievements: tags,
        order: 99,
        published: true,
      };
    case 'skills':
      return {
        name: title.slice(0, 60),
        category: 'Electrical Engineering',
        description: desc.slice(0, 320),
        icon: 'Cpu',
        proficiencyLabel: 'Proficient',
        order: 99,
        published: true,
      };
    case 'highlights':
      return {
        title: title.slice(0, 120),
        summary: desc.slice(0, 220),
        postText: desc,
        category: 'LinkedIn Post',
        sourceLabel: opts.organization || 'LinkedIn Highlight',
        sourceUrl: opts.sourceUrl,
        mediaImage: opts.imageUrl || '',
        publishedDate: dateStr.slice(0, 10),
        tags: tags.length > 0 ? tags : ['LinkedIn', 'Engineering'],
        pinned: true,
        featured: true,
        published: true,
        order: 99,
      };
    case 'experience':
      return {
        position: title.slice(0, 120),
        organization: opts.organization || 'LinkedIn Update',
        employmentType: 'Update',
        startDate: dateStr.slice(0, 7),
        endDate: 'Present',
        current: true,
        description: desc,
        skillsGained: tags,
        order: 99,
        published: true,
      };
    case 'projects':
    default:
      return {
        title: title.slice(0, 140),
        slug,
        shortDescription: (desc || `Synced from ${opts.sourceUrl}`).slice(0, 220),
        fullDescription: desc || `Synced from ${opts.sourceUrl}`,
        coverImage: opts.imageUrl || '',
        galleryImages: [],
        category: opts.category || 'Engineering',
        technologies: tags,
        hardwareComponents: [],
        softwareTools: tags,
        objectives: '',
        implementationDetails: '',
        results: '',
        githubUrl: opts.githubUrl || '',
        liveDemoUrl: opts.liveDemoUrl ?? opts.sourceUrl,
        videoUrl: opts.videoUrl || '',
        featured: false,
        published: true,
        order: 99,
      };
  }
}

async function fetchCrossRefByDoi(
  doi: string,
  originalUrl: string,
  targetHint: string
): Promise<LinkProposal | null> {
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
    const title = msg?.title?.[0] ? stripTags(msg.title[0]) : '';
    if (!title) return null;
    const authors = (msg?.author || [])
      .map((a) => [a.given, a.family].filter(Boolean).join(' ').trim())
      .filter(Boolean)
      .join(', ');
    const venue = msg?.['container-title']?.[0] || 'CrossRef / Scholarly Publication';
    const parts = msg?.published?.['date-parts']?.[0] || [];
    const pubDate =
      parts.length > 0 ? parts.slice(0, 2).map((n) => String(n).padStart(2, '0')).join('-') : '';
    const abstract = msg?.abstract
      ? stripTags(msg.abstract).slice(0, 1400)
      : `Imported from DOI ${doi} (${venue}).`;
    const section = normalizeSection(targetHint, 'research');
    const proposedData = buildSectionPayload({
      section,
      title,
      description: abstract,
      sourceUrl: msg?.URL || `https://doi.org/${doi}`,
      pubDate,
      author: authors || 'Muhib Ibn Shams',
      organization: venue,
      doi,
    });

    return {
      id: `doi-${doi.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`,
      source: originalUrl.toLowerCase().includes('researchgate') ? 'researchgate' : 'crossref',
      targetSection: section,
      action: 'create',
      title,
      summary: `Fetched via CrossRef DOI metadata (${venue}${pubDate ? `, ${pubDate}` : ''}).`,
      externalId: `doi:${doi.toLowerCase()}`,
      sourceUrl: msg?.URL || `https://doi.org/${doi}`,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchArxiv(
  arxivId: string,
  originalUrl: string,
  targetHint: string
): Promise<LinkProposal | null> {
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
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/gi)]
      .map((m) => stripTags(m[1]))
      .join(', ');
    if (!title) return null;
    const section = normalizeSection(targetHint, 'research');
    const proposedData = buildSectionPayload({
      section,
      title,
      description: summary.slice(0, 1500),
      sourceUrl: originalUrl,
      pubDate: published,
      author: authors || 'Muhib Ibn Shams',
      organization: 'arXiv Preprint',
      pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
    });

    return {
      id: `arxiv-${arxivId.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      source: 'researchgate',
      targetSection: section,
      action: 'create',
      title,
      summary: `Fetched from arXiv (${published || 'preprint'}).`,
      externalId: `arxiv:${arxivId}`,
      sourceUrl: originalUrl,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchYouTube(rawUrl: string, targetHint: string): Promise<LinkProposal | null> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`;
    const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    const title = String(data.title || '').trim();
    if (!title) return null;
    const section = normalizeSection(targetHint, 'projects');
    const thumb = resolveSafeImageUrl(data.thumbnail_url);
    const proposedData = buildSectionPayload({
      section,
      title,
      description: data.author_name
        ? `Video presentation / demo published by ${data.author_name} on YouTube.`
        : 'Video demo synced from YouTube.',
      sourceUrl: rawUrl,
      imageUrl: thumb,
      organization: data.author_name || 'YouTube',
      category: 'Video Demo',
      tags: ['YouTube', 'Demo'],
      videoUrl: rawUrl,
      liveDemoUrl: rawUrl,
    });
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'video';
    return {
      id: `yt-${slug}-${Date.now().toString(36)}`,
      source: 'youtube',
      targetSection: section,
      action: 'create',
      title,
      summary: `Fetched from YouTube${data.author_name ? ` by ${data.author_name}` : ''} (with thumbnail).`,
      externalId: `youtube:${rawUrl.slice(0, 140)}`,
      sourceUrl: rawUrl,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchNpmPackage(pkgName: string, rawUrl: string, targetHint: string): Promise<LinkProposal | null> {
  try {
    const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(pkgName)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      name?: string;
      description?: string;
      keywords?: string[];
      homepage?: string;
      repository?: { url?: string } | string;
      'dist-tags'?: { latest?: string };
    };
    if (!data.name) return null;
    const repoRaw =
      typeof data.repository === 'string' ? data.repository : data.repository?.url || '';
    const githubUrl = repoRaw
      .replace(/^git\+/i, '')
      .replace(/^git:\/\//i, 'https://')
      .replace(/\.git$/i, '');
    const version = data['dist-tags']?.latest ? `v${data['dist-tags'].latest}` : '';
    const section = normalizeSection(targetHint, 'projects');
    const proposedData = buildSectionPayload({
      section,
      title: `${data.name}${version ? ` (${version})` : ''}`,
      description: data.description || `Published npm package ${data.name}.`,
      sourceUrl: rawUrl,
      organization: 'npm Registry',
      category: 'Open Source / npm',
      tags: ['npm', 'JavaScript', ...(data.keywords || [])].slice(0, 8),
      githubUrl: /^https?:\/\//i.test(githubUrl) ? githubUrl : '',
      liveDemoUrl: data.homepage || rawUrl,
    });
    return {
      id: `npm-${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      source: 'npm',
      targetSection: section,
      action: 'create',
      title: data.name,
      summary: `Fetched npm package ${data.name}${version ? ` (${version})` : ''}.`,
      externalId: `npm:${data.name}`,
      sourceUrl: rawUrl,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchHuggingFace(
  kind: 'models' | 'datasets' | 'spaces',
  repoId: string,
  rawUrl: string,
  targetHint: string
): Promise<LinkProposal | null> {
  try {
    const res = await fetch(`https://huggingface.co/api/${kind}/${repoId}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      pipeline_tag?: string;
      tags?: string[];
      likes?: number;
      cardData?: { short_description?: string; title?: string };
    };
    const title = data.cardData?.title || data.id || repoId;
    const tags = [data.pipeline_tag, ...(data.tags || [])]
      .filter((t): t is string => typeof t === 'string' && t.length > 0 && t.length <= 28)
      .slice(0, 8);
    const desc =
      data.cardData?.short_description ||
      `Hugging Face ${kind.slice(0, -1)} repository (${repoId})${data.pipeline_tag ? ` for ${data.pipeline_tag}` : ''}.`;
    const section = normalizeSection(targetHint, 'projects');
    const proposedData = buildSectionPayload({
      section,
      title,
      description: desc,
      sourceUrl: rawUrl,
      organization: 'Hugging Face',
      category: `AI / ${kind.slice(0, -1)}`,
      tags: tags.length ? tags : ['Hugging Face', 'ML'],
      liveDemoUrl: rawUrl,
    });
    return {
      id: `hf-${repoId.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString(36)}`,
      source: 'huggingface',
      targetSection: section,
      action: 'create',
      title,
      summary: `Fetched from Hugging Face ${kind} (${repoId}${data.likes ? `, ♥ ${data.likes}` : ''}).`,
      externalId: `hf:${kind}:${repoId}`,
      sourceUrl: rawUrl,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchGitHubRepo(
  owner: string,
  repo: string,
  targetHint: string
): Promise<LinkProposal | null> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MuhibPortfolioSync/1.0' },
        signal: AbortSignal.timeout(8000),
      }
    );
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
    const slug =
      data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'github-project';
    const techs = [data.language, ...(data.topics || [])].filter(Boolean).slice(0, 8) as string[];
    const title = data.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const desc = data.description || `Engineering repository ${data.full_name} synced from GitHub.`;
    const coverImg = data.full_name
      ? `https://opengraph.githubassets.com/1/${data.full_name}`
      : '';
    const section = normalizeSection(targetHint, 'projects');
    const proposedData = buildSectionPayload({
      section,
      title,
      description: desc,
      sourceUrl: data.html_url || `https://github.com/${owner}/${repo}`,
      imageUrl: coverImg,
      organization: 'GitHub',
      category: techs.some((t) => /esp32|arduino|c\+\+|iot/i.test(t))
        ? 'Embedded & Engineering'
        : 'Engineering & Software',
      tags: techs.length ? techs : ['Engineering'],
      githubUrl: data.html_url || '',
      liveDemoUrl: data.homepage || '',
    });

    return {
      id: `gh-${slug}-${Date.now().toString(36)}`,
      source: 'github',
      targetSection: section,
      action: 'create',
      title,
      summary: `Synced from GitHub repository ${data.full_name}${data.stargazers_count ? ` (★ ${data.stargazers_count})` : ''}.`,
      externalId: `github:${data.full_name}`,
      sourceUrl: data.html_url || `https://github.com/${owner}/${repo}`,
      proposedData,
      diffFields: Object.keys(proposedData),
    };
  } catch {
    return null;
  }
}

async function fetchGitHubProfileRepos(
  owner: string,
  targetHint: string
): Promise<LinkProposal[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(owner)}/repos?sort=updated&per_page=6&type=owner`,
      {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MuhibPortfolioSync/1.0' },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return [];
    const repos = (await res.json()) as Array<{
      name?: string;
      full_name?: string;
      description?: string;
      homepage?: string;
      html_url?: string;
      language?: string;
      topics?: string[];
      fork?: boolean;
      stargazers_count?: number;
    }>;

    const section = normalizeSection(targetHint, 'projects');
    const out: LinkProposal[] = [];
    for (const data of repos) {
      if (!data.name || data.fork) continue;
      if (data.name.toLowerCase() === 'muhib-ibn-shams') continue;
      const slug =
        data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'github-project';
      const title = data.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const techs = [data.language, ...(data.topics || [])].filter(Boolean).slice(0, 8) as string[];
      const desc = data.description || `Engineering repository ${data.full_name} synced from GitHub.`;
      const coverImg = data.full_name ? `https://opengraph.githubassets.com/1/${data.full_name}` : '';
      const proposedData = buildSectionPayload({
        section,
        title,
        description: desc,
        sourceUrl: data.html_url || `https://github.com/${owner}/${data.name}`,
        imageUrl: coverImg,
        organization: 'GitHub',
        category: techs.some((t) => /esp32|arduino|c\+\+|iot/i.test(t))
          ? 'Embedded & Engineering'
          : 'Engineering & Software',
        tags: techs.length ? techs : ['Engineering'],
        githubUrl: data.html_url || '',
        liveDemoUrl: data.homepage || '',
      });
      out.push({
        id: `gh-${slug}-${Date.now().toString(36)}`,
        source: 'github',
        targetSection: section,
        action: 'create',
        title,
        summary: `GitHub repo ${data.full_name}${data.language ? ` (${data.language})` : ''}${
          data.stargazers_count ? ` · ★ ${data.stargazers_count}` : ''
        }.`,
        externalId: `github:${data.full_name}`,
        sourceUrl: data.html_url || `https://github.com/${owner}/${data.name}`,
        proposedData,
        diffFields: Object.keys(proposedData),
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchOrcidFromUrl(orcidId: string, targetHint: string): Promise<LinkProposal[]> {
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
          'external-ids'?: {
            'external-id'?: Array<{ 'external-id-type'?: string; 'external-id-value'?: string }>;
          };
          url?: { value?: string };
        }>;
      }>;
    };
    const section = normalizeSection(targetHint, 'research');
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
      const externalUrl =
        ws?.url?.value || (doi ? `https://doi.org/${doi}` : `https://orcid.org/${orcidId}`);
      const proposedData = buildSectionPayload({
        section,
        title,
        description: `Published work discovered from ORCID (${orcidId}) in ${journal}.`,
        sourceUrl: externalUrl,
        pubDate,
        author: 'Muhib Ibn Shams',
        organization: journal,
        doi,
      });

      out.push({
        id: `orcid-${orcidId}-${ws?.['put-code'] || Date.now()}`,
        source: 'orcid',
        targetSection: section,
        action: 'create',
        title,
        summary: `Fetched via ORCID (${journal}${year ? `, ${year}` : ''}).`,
        externalId: `orcid:${orcidId}:${ws?.['put-code'] || title}`,
        sourceUrl: externalUrl,
        proposedData,
        diffFields: Object.keys(proposedData),
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchOpenGraphProposal(
  urlObj: URL,
  targetHint: string
): Promise<{ proposal: LinkProposal | null; blockedReason?: string }> {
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
          ? 'LinkedIn blocks automated bots (login/auth wall). Use the Quick Post Draft box beside it — OR connect our Free Daily RSS / Webhook pipeline in Sync Settings so LinkedIn updates arrive automatically every day!'
          : isRg
          ? 'ResearchGate blocks automated HTML scraping. Paste the DOI link, BibTeX entry, or title/summary into the Quick Post Draft box!'
          : `Site returned HTTP ${res.status} and blocked automated reading.`,
      };
    }
    if (!res.ok) {
      return { proposal: null, blockedReason: `URL returned HTTP ${res.status}.` };
    }

    const html = (await res.text()).slice(0, 320_000);
    if (
      isLinkedIn &&
      /authwall|sign in to linkedin|join linkedin/i.test(html) &&
      !extractMeta(html, 'og:description')
    ) {
      return {
        proposal: null,
        blockedReason:
          'LinkedIn redirected to a login wall. Use Quick Post Draft or connect the Free Daily RSS / Webhook feed below!',
      };
    }

    const ld = extractJsonLd(html);
    const citationTitle = extractMeta(html, 'citation_title');
    const citationAuthors = [
      ...html.matchAll(/<meta[^>]+name=["']citation_author["'][^>]+content=["']([^"']+)["']/gi),
    ]
      .map((m) => stripTags(m[1]))
      .filter(Boolean)
      .join(', ');
    const citationJournal =
      extractMeta(html, 'citation_journal_title') ||
      extractMeta(html, 'citation_conference_title');
    const citationDate = (
      extractMeta(html, 'citation_publication_date') ||
      extractMeta(html, 'citation_date')
    ).replace(/\//g, '-');
    const citationDoi = extractMeta(html, 'citation_doi');
    const citationPdf = extractMeta(html, 'citation_pdf_url');

    const title =
      citationTitle ||
      extractMeta(html, 'og:title') ||
      extractMeta(html, 'twitter:title') ||
      ld.title ||
      stripTags(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    const description =
      extractMeta(html, 'og:description') ||
      ld.description ||
      extractMeta(html, 'description') ||
      extractMeta(html, 'twitter:description');
    const rawImage =
      extractMeta(html, 'og:image') ||
      extractMeta(html, 'twitter:image') ||
      extractMeta(html, 'twitter:image:src') ||
      ld.image;
    const imageUrl = resolveSafeImageUrl(rawImage, urlObj);
    const pubDate = (
      citationDate ||
      extractMeta(html, 'article:published_time') ||
      ld.datePublished ||
      ''
    ).slice(0, 10);
    const siteName = citationJournal || extractMeta(html, 'og:site_name') || urlObj.hostname;

    if (!title) {
      return {
        proposal: null,
        blockedReason: 'No readable title/OpenGraph metadata found at this link.',
      };
    }

    const section = normalizeSection(
      targetHint,
      citationTitle ? 'research' : inferSectionFromText(title, description, host)
    );
    const source: SupportedSource = isLinkedIn
      ? 'linkedin'
      : isRg
      ? 'researchgate'
      : 'manual';
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'synced-item';

    const proposedData = buildSectionPayload({
      section,
      title,
      description,
      sourceUrl: urlObj.toString(),
      imageUrl,
      pubDate,
      author: citationAuthors || ld.author || 'Muhib Ibn Shams',
      organization: isRg ? 'ResearchGate' : siteName,
      category: isLinkedIn ? 'LinkedIn Post' : 'Engineering',
      tags: ld.keywords,
      doi: citationDoi || extractDoi(html) || '',
      pdfUrl: citationPdf ? resolveSafeImageUrl(citationPdf, urlObj) || citationPdf : '',
    });

    return {
      proposal: {
        id: `link-${slug}-${Date.now().toString(36)}`,
        source,
        targetSection: section,
        action: 'create',
        title: title.slice(0, 180),
        summary: `Extracted from ${siteName}${imageUrl ? ' (with cover image)' : ''}${
          description ? `: ${description.slice(0, 100)}` : ''
        }`,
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

function normalizeSmartUrlToken(rawToken: string): string {
  const clean = rawToken.trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  // Bare DOI -> https://doi.org/...
  if (/^10\.\d{4,9}\/\S+$/i.test(clean)) {
    return `https://doi.org/${clean}`;
  }
  // Bare arXiv ID -> https://arxiv.org/abs/...
  const arxivBare = clean.match(/^(?:arxiv:)?([0-9]{4}\.[0-9]{4,5}(?:v\d+)?)$/i);
  if (arxivBare?.[1]) {
    return `https://arxiv.org/abs/${arxivBare[1]}`;
  }
  // Bare ORCID -> https://orcid.org/...
  if (/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(clean)) {
    return `https://orcid.org/${clean}`;
  }
  // Bare GitHub owner/repo
  if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(clean)) {
    return `https://github.com/${clean}`;
  }
  // Bare domain without scheme
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(clean)) {
    return `https://${clean}`;
  }
  return clean;
}

function parseSmartManualInput(opts: {
  manualTitle: string;
  manualText: string;
  rawUrl: string;
  manualImage: string;
  targetHint: string;
}): LinkProposal {
  const text = opts.manualText.trim();
  const urlInText = text.match(/https?:\/\/[^\s)]+/i)?.[0] || '';
  const candidateUrl = opts.rawUrl || urlInText;
  const safeUrl = candidateUrl && isSafePublicUrl(candidateUrl) ? candidateUrl : '';
  const resolvedDriveFromUrl = resolveSafeImageUrl(safeUrl);
  const imageUrl =
    opts.manualImage ||
    (/lh3\.googleusercontent\.com\/d\//i.test(resolvedDriveFromUrl) ? resolvedDriveFromUrl : '');

  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const derivedTitle = (opts.manualTitle || lines[0] || text.slice(0, 80) || 'Portfolio Update')
    .replace(/^[-•*\s]+/, '')
    .slice(0, 140)
    .trim();
  const desc = text || derivedTitle;

  const tags = Array.from(
    new Set(
      (desc.match(/#([A-Za-z0-9_]+)/g) || [])
        .map((t) => t.replace(/^#/, ''))
        .filter(Boolean)
    )
  ).slice(0, 8);

  const impressionsMatch = desc.match(/([\d,]+)\s*(?:impressions?|views?|reach)/i);
  const reactionsMatch = desc.match(/([\d,]+)\s*(?:reactions?|likes?)/i);
  const commentsMatch = desc.match(/([\d,]+)\s*comments?/i);
  const repostsMatch = desc.match(/([\d,]+)\s*(?:reposts?|shares?)/i);
  const issuerMatch = desc.match(/(?:issued by|from|organization|authority)\s*[:-]\s*([^\n,|]{2,60})/i);
  const credIdMatch = desc.match(/(?:credential\s*id|license(?:\s*number)?)\s*[:-]\s*([A-Za-z0-9_-]{3,40})/i);

  const isLinkedIn = safeUrl.toLowerCase().includes('linkedin');
  const isRg = safeUrl.toLowerCase().includes('researchgate');
  const inferred = inferSectionFromText(derivedTitle, desc, safeUrl);
  const section = normalizeSection(opts.targetHint, inferred);
  const slug =
    derivedTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'post-update';

  const proposedData = buildSectionPayload({
    section,
    title: derivedTitle,
    description: desc,
    sourceUrl: safeUrl,
    imageUrl,
    organization:
      issuerMatch?.[1]?.trim() ||
      (isRg ? 'ResearchGate' : isLinkedIn ? 'LinkedIn Post' : 'Portfolio Update'),
    category: 'Update / Post',
    tags,
    doi: extractDoi(`${safeUrl} ${desc}`) || '',
  });

  if (section === 'highlights') {
    if (impressionsMatch?.[1]) proposedData.impressions = impressionsMatch[1];
    if (reactionsMatch?.[1]) proposedData.reactions = Number(reactionsMatch[1].replace(/,/g, ''));
    if (commentsMatch?.[1]) proposedData.comments = Number(commentsMatch[1].replace(/,/g, ''));
    if (repostsMatch?.[1]) proposedData.reposts = Number(repostsMatch[1].replace(/,/g, ''));
    if (impressionsMatch?.[1]) proposedData.pinned = true;
  }

  if (section === 'certificates' && credIdMatch?.[1] && !String(proposedData.description || '').includes(credIdMatch[1])) {
    proposedData.description = `Credential ID: ${credIdMatch[1]}. ${String(proposedData.description || '')}`.trim();
  }

  return {
    id: `post-${slug}-${Date.now().toString(36)}`,
    source: isRg ? 'researchgate' : isLinkedIn ? 'linkedin' : 'manual',
    targetSection: section,
    action: 'create',
    title: derivedTitle,
    summary: `${desc.slice(0, 140)}${tags.length ? ` · #${tags.slice(0, 3).join(' #')}` : ''}`,
    externalId: `manual:${slug}:${Date.now()}`,
    sourceUrl: safeUrl,
    proposedData,
    diffFields: Object.keys(proposedData),
  };
}

async function resolveSingleUrl(rawUrl: string, targetHint: string): Promise<{
  proposals: LinkProposal[];
  blockedReason: string;
}> {
  const proposals: LinkProposal[] = [];
  let blockedReason = '';

  const normalizedUrl = normalizeSmartUrlToken(rawUrl);
  const urlObj = isSafePublicUrl(normalizedUrl);
  if (!urlObj) {
    return {
      proposals: [],
      blockedReason:
        'Please enter a valid public link, DOI (10.xxxx/...), arXiv ID, ORCID iD, or GitHub owner/repo.',
    };
  }

  const host = urlObj.hostname.toLowerCase();
  const resolvedDriveImg = resolveSafeImageUrl(urlObj.toString());
  const isDirectDriveFile = /lh3\.googleusercontent\.com\/d\//i.test(resolvedDriveImg);

  const doi = extractDoi(normalizedUrl);
  const arxivMatch = normalizedUrl.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]+\.[0-9]+(?:v\d+)?)/i);
  const orcidMatch = normalizedUrl.match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
  const ytMatch = host.includes('youtube.com') || host === 'youtu.be';
  const npmMatch = host.endsWith('npmjs.com')
    ? urlObj.pathname.match(/^\/package\/((?:@[^/]+\/)?[^/?#]+)/)
    : null;
  const hfDatasetMatch = host.endsWith('huggingface.co')
    ? urlObj.pathname.match(/^\/(datasets|spaces)\/([^/]+\/[^/?#]+)/)
    : null;
  const hfModelMatch =
    host.endsWith('huggingface.co') && !hfDatasetMatch
      ? urlObj.pathname.match(/^\/([^/]+\/[^/?#]+)/)
      : null;
  const ghRepoMatch =
    host === 'github.com' ? urlObj.pathname.match(/^\/([^/]+)\/([^/]+)\/?/) : null;
  const ghUserMatch =
    host === 'github.com' && !ghRepoMatch
      ? urlObj.pathname.match(/^\/([a-zA-Z0-9-]+)\/?$/)
      : null;

  if (arxivMatch) {
    const p = await fetchArxiv(arxivMatch[1], normalizedUrl, targetHint);
    if (p) proposals.push(p);
  } else if (doi) {
    const p = await fetchCrossRefByDoi(doi, normalizedUrl, targetHint);
    if (p) proposals.push(p);
  } else if (orcidMatch) {
    const items = await fetchOrcidFromUrl(orcidMatch[1], targetHint);
    proposals.push(...items);
  } else if (ytMatch) {
    const p = await fetchYouTube(normalizedUrl, targetHint);
    if (p) proposals.push(p);
  } else if (npmMatch) {
    const p = await fetchNpmPackage(decodeURIComponent(npmMatch[1]), normalizedUrl, targetHint);
    if (p) proposals.push(p);
  } else if (hfDatasetMatch) {
    const p = await fetchHuggingFace(
      hfDatasetMatch[1] as 'datasets' | 'spaces',
      hfDatasetMatch[2],
      normalizedUrl,
      targetHint
    );
    if (p) proposals.push(p);
  } else if (hfModelMatch && !['models', 'docs', 'blog', 'posts', 'pricing'].includes(hfModelMatch[1])) {
    const p = await fetchHuggingFace('models', hfModelMatch[1], normalizedUrl, targetHint);
    if (p) proposals.push(p);
  } else if (ghRepoMatch && !['topics', 'settings', 'orgs', 'explore'].includes(ghRepoMatch[1])) {
    const p = await fetchGitHubRepo(ghRepoMatch[1], ghRepoMatch[2].replace(/\.git$/i, ''), targetHint);
    if (p) proposals.push(p);
  } else if (ghUserMatch && !['topics', 'settings', 'orgs', 'explore', 'features'].includes(ghUserMatch[1])) {
    const items = await fetchGitHubProfileRepos(ghUserMatch[1], targetHint);
    proposals.push(...items);
  } else if (isDirectDriveFile) {
    const section = normalizeSection(targetHint, 'certificates');
    const proposedData = buildSectionPayload({
      section,
      title: 'Google Drive Visual Credential',
      description: `Direct verified image resolved from Google Drive (${urlObj.toString()}). Edit title/details before approving.`,
      sourceUrl: urlObj.toString(),
      imageUrl: resolvedDriveImg,
      organization: 'Google Drive',
    });
    proposals.push({
      id: `drive-${Date.now().toString(36)}`,
      source: 'manual',
      targetSection: section,
      action: 'create',
      title: 'Google Drive Visual Asset',
      summary: 'Resolved direct Google Drive image preview for your portfolio or certificate.',
      externalId: urlObj.toString().slice(0, 200),
      sourceUrl: urlObj.toString(),
      proposedData,
      diffFields: Object.keys(proposedData),
    });
  }

  if (proposals.length === 0) {
    const og = await fetchOpenGraphProposal(urlObj, targetHint);
    if (og.proposal) proposals.push(og.proposal);
    else blockedReason = og.blockedReason || 'Could not extract details from that link.';
  }

  return { proposals, blockedReason };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  applyStoreCors(req, res);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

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

    const rawUrlInput = String(body.url || '').trim();
    const rawUrlList = Array.isArray(body.urls)
      ? body.urls.map((u) => String(u).trim()).filter(Boolean)
      : rawUrlInput
          .split(/[\n\r]+/)
          .map((u) => u.trim())
          .filter(Boolean);

    const targetHint = String(body.targetSection || '').trim();
    const manualTitle = String(body.manualTitle || '').trim();
    const manualText = String(body.manualText || '').trim();
    const manualImage = resolveSafeImageUrl(String(body.imageUrl || ''));
    const previewOnly = body.previewOnly === true;
    const sendEmail = !previewOnly && body.sendEmail !== false;
    const notificationEmail = String(
      body.notificationEmail || process.env.SYNC_CONFIRMATION_EMAIL || 'aiub58muhib@gmail.com'
    ).trim();

    let proposals: LinkProposal[] = [];
    let blockedReason = '';

    // Mode A: Smart Raw Input / Quick Post Draft
    if (manualTitle || manualText) {
      proposals.push(
        parseSmartManualInput({
          manualTitle,
          manualText,
          rawUrl: rawUrlInput,
          manualImage,
          targetHint,
        })
      );
    } else if (rawUrlList.length > 0) {
      // Mode B: Rich Single or Batch Sync from ANY public URL / bare DOI / arXiv / GitHub
      const batch = rawUrlList.slice(0, 6);
      const settled = await Promise.all(batch.map((u) => resolveSingleUrl(u, targetHint)));
      const seenExt = new Set<string>();
      for (const item of settled) {
        for (const p of item.proposals) {
          const key = (p.externalId || p.title).toLowerCase();
          if (seenExt.has(key)) continue;
          seenExt.add(key);
          proposals.push(p);
        }
        if (!blockedReason && item.blockedReason) blockedReason = item.blockedReason;
      }
    } else {
      return res.status(400).json({
        ok: false,
        error:
          'Provide at least one public link, DOI, arXiv ID, GitHub repo, or paste text in the Quick Sync box.',
      });
    }

    if (proposals.length === 0) {
      return res.status(200).json({
        ok: false,
        emailProvider: getConfiguredEmailProvider(),
        proposals: [],
        blockedReason,
        error: blockedReason || 'No readable details found at this input.',
      });
    }

    const originHeader = Array.isArray(req.headers?.origin)
      ? req.headers?.origin[0]
      : req.headers?.origin;
    const baseUrl = resolveSiteBaseUrl(originHeader);
    const adminBaseUrl = resolveAdminBaseUrl(originHeader);

    let emailResult: { status: string; provider: string; error?: string } = {
      status: previewOnly ? 'preview' : 'skipped',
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
      previewOnly,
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
