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
