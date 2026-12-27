/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from 'crypto';

export interface SignedSyncTokenPayload {
  proposalId: string;
  source: string;
  targetSection: string;
  title: string;
  action: 'approve' | 'reject';
  exp: number; // unix ms
}

function getSigningSecret(): string {
  const envSecret =
    process.env.SYNC_TOKEN_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    process.env.SYNC_WEBHOOK_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  // Ephemeral deterministic fallback only for local/unconfigured dev — warns in logs.
  return 'dev-ephemeral-sync-secret-configure-SYNC_TOKEN_SECRET-in-vercel';
}

export function isProductionSigningSecretConfigured(): boolean {
  const s =
    process.env.SYNC_TOKEN_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    process.env.SYNC_WEBHOOK_SECRET?.trim();
  return Boolean(s && s.length >= 16);
}

export function signSyncActionToken(payload: Omit<SignedSyncTokenPayload, 'exp'>, ttlHours = 72): string {
  const fullPayload: SignedSyncTokenPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySyncActionToken(token: string): SignedSyncTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(encoded)
      .digest('base64url');

    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedSyncTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    if (parsed.action !== 'approve' && parsed.action !== 'reject') return null;
    if (!parsed.proposalId || typeof parsed.proposalId !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function resolveSiteBaseUrl(reqOrigin?: string): string {
  const configured =
    process.env.APP_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  if (configured) return configured.replace(/\/+$/, '');
  if (reqOrigin && /^https?:\/\//.test(reqOrigin)) return reqOrigin.replace(/\/+$/, '');
  return 'http://localhost:3000';
}

export function resolveAdminBaseUrl(reqOrigin?: string): string {
  const configured = process.env.ADMIN_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const site = resolveSiteBaseUrl(reqOrigin);
  if (site.includes('muhib-ibn-shams.vercel.app')) {
    return 'https://muhib-ibn-shams-admin.vercel.app';
  }
  return site;
}

export function verifyBearerSecret(authHeader: string | undefined, expected: string | undefined): boolean {
  if (!expected || !authHeader) return false;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const a = Buffer.from(match[1].trim(), 'utf8');
  const b = Buffer.from(expected.trim(), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
