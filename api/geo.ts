/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const REGION_NAMES = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' });
  } catch {
    return null;
  }
})();

function getHeader(req: any, name: string): string {
  const raw = req?.headers?.[name] ?? req?.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return String(raw || '').trim();
}

function parseUserAgent(ua: string): { device: string; browser: string; os: string } {
  const lower = ua.toLowerCase();

  let device = 'Desktop';
  if (/ipad|tablet|playbook|silk/.test(lower)) {
    device = 'Tablet';
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/.test(lower)) {
    device = 'Mobile';
  } else if (/bot|crawler|spider|slurp|headless|lighthouse|vercel-screenshot/.test(lower)) {
    device = 'Bot';
  }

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

  return { device, browser, os };
}

function safeDecode(value: string): string {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const forwarded = getHeader(req, 'x-forwarded-for');
  const realIp = getHeader(req, 'x-real-ip');
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : realIp || req?.socket?.remoteAddress || 'Unknown';
  const ip = rawIp.slice(0, 64) || 'Unknown';

  const countryCode = (getHeader(req, 'x-vercel-ip-country') || 'XX').toUpperCase().slice(0, 8);
  let countryName = countryCode === 'XX' ? 'Unknown' : countryCode;
  if (countryCode.length === 2 && countryCode !== 'XX' && REGION_NAMES) {
    try {
      countryName = REGION_NAMES.of(countryCode) || countryCode;
    } catch {
      countryName = countryCode;
    }
  }

  const city = safeDecode(getHeader(req, 'x-vercel-ip-city')).slice(0, 100);
  const region = safeDecode(getHeader(req, 'x-vercel-ip-country-region')).slice(0, 64);
  const userAgent = getHeader(req, 'user-agent').slice(0, 280);
  const { device, browser, os } = parseUserAgent(userAgent);
  const now = new Date();

  let localTimeBd = now.toISOString();
  try {
    localTimeBd = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(now);
  } catch {
    // Fallback to ISO timestamp
  }

  return res.status(200).json({
    ip,
    country: countryCode,
    countryName,
    city: city || 'Unknown',
    region,
    device,
    browser,
    os,
    userAgent,
    serverTime: now.toISOString(),
    localTimeBd,
  });
}
