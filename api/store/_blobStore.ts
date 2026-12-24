/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { get, put } from '@vercel/blob';

const ALLOWED_ORIGINS = [
  'https://muhib-ibn-shams.vercel.app',
  'https://muhib-ibn-shams-admin.vercel.app',
];

const DEFAULT_ADMIN_EMAILS = ['aiub58muhib@gmail.com'];
const FIREBASE_WEB_API_KEY =
  process.env.FIREBASE_WEB_API_KEY?.trim() || 'AIzaSyD1H7dvXQwiE0yFmk-5vU9sHWEv1Xsijtk';

export const BLOB_PATHS = {
  messages: 'portfolio/messages.json',
  viewers: 'portfolio/viewers.json',
  syncSettings: 'portfolio/sync-settings.json',
  syncProposals: 'portfolio/sync-proposals.json',
  cmsSnapshot: 'portfolio/cms-snapshot.json',
} as const;

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function applyStoreCors(req: any, res: any): void {
  const originRaw = req?.headers?.origin ?? req?.headers?.Origin ?? '';
  const origin = Array.isArray(originRaw) ? String(originRaw[0] || '') : String(originRaw || '');
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (ALLOWED_ORIGINS.includes(origin) || isLocal) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGINS[0]);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
}

export async function readBlobJson<T>(pathname: string, fallback: T): Promise<T> {
  if (!isBlobConfigured()) return fallback;
  try {
    const result = await get(pathname, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return fallback;
    const text = await new Response(result.stream).text();
    if (!text.trim()) return fallback;
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

export async function writeBlobJson<T>(pathname: string, value: T): Promise<boolean> {
  if (!isBlobConfigured()) return false;
  await put(pathname, JSON.stringify(value), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
  });
  return true;
}

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.VITE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || '';
  const parsed = raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_ADMIN_EMAILS;
}

export async function verifyAdminFirebaseToken(req: any): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const authRaw = req?.headers?.authorization ?? req?.headers?.Authorization ?? '';
  const authHeader = Array.isArray(authRaw) ? String(authRaw[0] || '') : String(authRaw || '');
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) {
    return { ok: false, error: 'Missing Authorization Bearer token.' };
  }
  const idToken = match[1].trim();

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!resp.ok) {
      return { ok: false, error: 'Invalid or expired Firebase ID token.' };
    }
    const data = (await resp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    const email = String(user?.email || '').trim().toLowerCase();
    if (!email || !user?.emailVerified) {
      return { ok: false, error: 'Admin account email must be verified.' };
    }
    if (!getAllowedAdminEmails().includes(email)) {
      return { ok: false, error: 'Account is not authorized for admin access.' };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, error: 'Could not verify authentication token.' };
  }
}

export function extractEdgeGeo(req: any) {
  const getHeader = (name: string): string => {
    const raw = req?.headers?.[name] ?? req?.headers?.[name.toLowerCase()];
    if (Array.isArray(raw)) return String(raw[0] || '').trim();
    return String(raw || '').trim();
  };

  const forwarded = getHeader('x-forwarded-for');
  const realIp = getHeader('x-real-ip');
  const ip = ((forwarded ? forwarded.split(',')[0].trim() : realIp) || 'Unknown').slice(0, 64);

  const country = (getHeader('x-vercel-ip-country') || 'XX').toUpperCase().slice(0, 8);
  let countryName = country === 'XX' ? 'Unknown' : country;
  if (country.length === 2 && country !== 'XX') {
    try {
      countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(country) || country;
    } catch {
      countryName = country;
    }
  }

  let city = getHeader('x-vercel-ip-city');
  try {
    city = decodeURIComponent(city);
  } catch {
    // Keep raw
  }
  city = city.slice(0, 100) || 'Unknown';
  const region = getHeader('x-vercel-ip-country-region').slice(0, 64);
  const ua = getHeader('user-agent').slice(0, 280);
  const lower = ua.toLowerCase();

  let device = 'Desktop';
  if (/ipad|tablet|playbook|silk/.test(lower)) device = 'Tablet';
  else if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/.test(lower)) device = 'Mobile';
  else if (/bot|crawler|spider|slurp|headless|lighthouse|vercel-screenshot/.test(lower)) device = 'Bot';

  let browser = 'Unknown';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
  else if (/samsungbrowser/i.test(ua)) browser = 'Samsung Browser';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua)) browser = 'Safari';

  let os = 'Unknown';
  if (/windows nt/i.test(ua)) os = 'Windows';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { ip, country, countryName, city, region, device, browser, os, userAgent: ua };
}
