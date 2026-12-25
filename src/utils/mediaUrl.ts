/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const BLOCKED_AI_LOCAL_PATHS = new Set([
  '/images/solar-telemetry.jpg',
  '/images/smart-microgrid.jpg',
  '/images/research-energy-bd.jpg',
]);

/**
 * Extracts a Google Drive file ID from common share/view/download URL formats.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const url = String(rawUrl || '').trim();
  if (!url) return null;
  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{15,})/i,
    /drive\.google\.com\/open\?(?:.*&)?id=([a-zA-Z0-9_-]{15,})/i,
    /drive\.google\.com\/uc\?(?:.*&)?id=([a-zA-Z0-9_-]{15,})/i,
    /drive\.google\.com\/thumbnail\?(?:.*&)?id=([a-zA-Z0-9_-]{15,})/i,
    /docs\.google\.com\/.*\/d\/([a-zA-Z0-9_-]{15,})/i,
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{15,})/i,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

/**
 * Normalizes real photo URLs from Google Drive, Google Sites, LinkedIn, ResearchGate,
 * or direct image hosts so they render cleanly in browsers without login walls.
 */
export function normalizeRealMediaUrl(rawUrl?: string | null): string {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  if (url.startsWith('data:image/')) return url;
  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    // Google's direct public image CDN endpoint for Drive files shared with "Anyone with link"
    return `https://lh3.googleusercontent.com/d/${driveId}=w1600`;
  }
  return url;
}

/**
 * Returns true if the URL points to a deprecated AI-generated local asset
 * or a known generic Unsplash placeholder stock image.
 */
export function isPlaceholderOrAiImage(rawUrl?: string | null): boolean {
  const url = String(rawUrl || '').trim();
  if (!url) return false;
  if (BLOCKED_AI_LOCAL_PATHS.has(url)) return true;
  if (/^https?:\/\/images\.unsplash\.com\//i.test(url)) return true;
  return false;
}

/**
 * Decodes common HTML entities (such as &nbsp; from CrossRef/SSRN titles)
 * into clean display text.
 */
export function decodeHtmlEntities(input: unknown): string {
  let text = String(input ?? '');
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

/**
 * Normalizes text for strict deduplication comparisons.
 */
export function dedupeKey(value: unknown): string {
  return decodeHtmlEntities(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Canonical normalization helpers so LinkedIn CSV / URL syncs update existing entries
 * instead of creating near-duplicate records with slightly different wording.
 */
export function canonicalCertificateKeys(title: unknown, verificationUrl?: string | null, imageUrl?: string | null): string[] {
  const keys: string[] = [];
  const rawTitle = decodeHtmlEntities(title);
  const exactKey = dedupeKey(rawTitle);
  if (exactKey) keys.push(`ct:${exactKey}`);

  // Strip common prefix/suffix noise like "Webinar on ...", "(Webinar)", "(Participation Credential)", trailing years
  const stripped = dedupeKey(
    rawTitle
      .replace(/^webinar\s+on\s+/i, '')
      .replace(/\(\s*(webinar|participation\s*credential)\s*\)/gi, '')
      .replace(/["'“”]/g, '')
  );
  if (stripped) keys.push(`cs:${stripped}`);
  if (stripped.startsWith('national career conference')) {
    // Distinguish Mastering Soft Skills (specific session) from generic NCC participation cards
    if (!stripped.includes('mastering soft skills')) {
      keys.push('cert_alias:ncc_main');
    }
  }

  const vDrive = verificationUrl ? extractGoogleDriveFileId(verificationUrl) : null;
  if (vDrive) keys.push(`drive:${vDrive}`);
  const iDrive = imageUrl ? extractGoogleDriveFileId(imageUrl) : null;
  if (iDrive) keys.push(`drive:${iDrive}`);

  const cleanUrl = String(verificationUrl || '').trim().toLowerCase();
  if (cleanUrl && !vDrive) keys.push(`url:${cleanUrl}`);

  return Array.from(new Set(keys));
}

export function canonicalEducationKeys(degree: unknown, institution: unknown): string[] {
  const instNorm = dedupeKey(institution)
    .replace(/\baiub\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const instAlias = instNorm.includes('american international university')
    ? 'aiub'
    : instNorm.includes('police lines school')
    ? 'plscr'
    : instNorm;

  const degNorm = dedupeKey(degree);
  let levelAlias = degNorm;
  if (
    degNorm.includes('bachelor of science') ||
    degNorm.includes('b sc') ||
    degNorm.includes('bsc') ||
    degNorm === 'bs'
  ) {
    levelAlias = 'bsc_eee';
  } else if (degNorm.includes('higher secondary') || degNorm === 'hsc' || degNorm.startsWith('hsc ')) {
    levelAlias = 'hsc';
  } else if (degNorm.includes('secondary school') || degNorm === 'ssc' || degNorm.startsWith('ssc ')) {
    levelAlias = 'ssc';
  }

  const keys: string[] = [];
  if (instAlias && levelAlias) keys.push(`edu:${instAlias}|${levelAlias}`);
  if (degNorm && instNorm) keys.push(`eduraw:${degNorm}|${instNorm}`);
  return Array.from(new Set(keys));
}

export function canonicalExperienceKeys(position: unknown, organization: unknown): string[] {
  const orgNorm = dedupeKey(organization);
  const posNorm = dedupeKey(position);
  const orgAlias = orgNorm.includes('butex') || orgNorm.includes('bangladesh university of textiles')
    ? 'butex_convocation'
    : orgNorm.includes('plscr') || orgNorm.includes('police lines school')
    ? 'plscr_org'
    : orgNorm.includes('cryptocurrency exchange')
    ? 'crypto_support'
    : orgNorm;

  const keys: string[] = [];
  if (posNorm && orgNorm) keys.push(`exp:${posNorm}|${orgNorm}`);
  if (orgAlias === 'butex_convocation') keys.push('exp_alias:butex_1st_convocation');
  if (orgAlias === 'crypto_support' && posNorm.includes('customer support')) keys.push('exp_alias:crypto_csa');
  if (orgAlias === 'plscr_org' && posNorm.includes('discipline')) keys.push('exp_alias:plscr_discipline');
  return Array.from(new Set(keys));
}

export function canonicalSkillKey(name: unknown): string {
  const k = dedupeKey(name);
  if (!k) return '';
  if (k === 'matlab' || k === 'simulink' || k === 'matlab simulink') return 'skill:matlab_simulink';
  if (k === 'autocad' || k.startsWith('autocad electrical')) return 'skill:autocad';
  if (k === 'arduino' || k === 'arduino ide' || k === 'internet of things iot' || k === 'tinkercad' || k === 'autodesk tinkercad' || k.startsWith('arduino esp32')) {
    if (k.includes('tinkercad')) return 'skill:tinkercad';
    return 'skill:arduino_esp32_iot';
  }
  if (k === 'load flow' || k === 'fault analysis' || k === 'power system analysis' || k.startsWith('power system load flow')) {
    return 'skill:power_systems_fault_loadflow';
  }
  if (k.includes('very large scale integration') || k === 'vlsi') return 'skill:vlsi';
  if (k === 'microsoft office' || k === 'ms office') return 'skill:ms_office';
  if (k.startsWith('event management') || k === 'crew supervision') return 'skill:event_ops';
  return `skill:${k}`;
}

export function canonicalProjectKeys(title: unknown, slug?: unknown, githubUrl?: unknown, liveDemoUrl?: unknown): string[] {
  const keys: string[] = [];
  const t = dedupeKey(title);
  const s = String(slug || '').trim().toLowerCase();
  if (s) keys.push(`slug:${s}`);
  if (t) keys.push(`t:${t}`);

  // Group known LinkedIn short aliases with their canonical full project cards
  if (t.includes('solar tracking')) keys.push('proj_alias:arduino_solar_tracker');
  if ((t.includes('9 bus') && t.includes('fault')) || t === 'load flow' || t === '9 bus load flow analysis') {
    keys.push('proj_alias:nine_bus_simulink');
  }
  if (t.includes('facebot')) keys.push('proj_alias:facebot');
  if (t.includes('acash')) keys.push('proj_alias:acash');
  if (t.includes('aladdin')) keys.push('proj_alias:aladdin');
  if (t.includes('wholesome shop')) keys.push('proj_alias:wholesome');
  if (t.includes('temperature') && t.includes('data logger')) keys.push('proj_alias:temp_light_logger');
  if (t.includes('multiplexer') && t.includes('data logger')) keys.push('proj_alias:mux_logger');

  const gUrl = String(githubUrl || '').trim().toLowerCase();
  if (gUrl && gUrl !== 'https://github.com/muhib2122') keys.push(`gh:${gUrl}`);
  const lUrl = String(liveDemoUrl || '').trim().toLowerCase();
  if (lUrl && !lUrl.includes('drive.google.com/drive/folders') && !lUrl.includes('sites.google.com')) {
    keys.push(`live:${lUrl}`);
  }
  return Array.from(new Set(keys));
}

export function canonicalHighlightKeys(title: unknown, sourceUrl?: unknown): string[] {
  const keys: string[] = [];
  const t = dedupeKey(title);
  if (t) keys.push(`hl_title:${t}`);
  const cleanUrl = String(sourceUrl || '').trim().toLowerCase().split('?')[0];
  if (cleanUrl && cleanUrl !== 'https://www.linkedin.com/in/muhib-ibn-shams-main') {
    keys.push(`hl_url:${cleanUrl}`);
  }
  const driveId = sourceUrl ? extractGoogleDriveFileId(String(sourceUrl)) : null;
  if (driveId) keys.push(`hl_drive:${driveId.toLowerCase()}`);
  return Array.from(new Set(keys));
}
