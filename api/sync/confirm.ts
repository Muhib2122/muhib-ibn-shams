/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  escapeHtml,
  resolveAdminBaseUrl,
  verifySyncActionToken,
} from './_lib/security.js';

interface VercelReq {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  send: (body: string) => void;
  setHeader: (name: string, value: string) => void;
  redirect?: (status: number, url: string) => void;
}

function parseFormToken(req: VercelReq): string {
  const qToken = Array.isArray(req.query?.token) ? req.query?.token[0] : req.query?.token;
  if (qToken) return qToken;
  if (typeof req.body === 'string') {
    const params = new URLSearchParams(req.body);
    return params.get('token') || '';
  }
  if (req.body && typeof req.body === 'object' && typeof req.body.token === 'string') {
    return req.body.token;
  }
  return '';
}

function renderHtmlPage(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#fbf5ee;color:#2b241f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:480px;width:100%;background:#fffbf6;border:1px solid #e2d4c5;border-radius:22px;padding:32px;box-shadow:0 24px 50px -22px rgba(74,53,38,0.22);">
      ${bodyHtml}
    </div>
  </body>
</html>`;
}

export default function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const originHeader = Array.isArray(req.headers?.origin) ? req.headers?.origin[0] : req.headers?.origin;
  const adminBaseUrl = resolveAdminBaseUrl(originHeader);
  const adminSyncUrl = `${adminBaseUrl}/admin/sync`;

  const token = parseFormToken(req);
  const payload = token ? verifySyncActionToken(token) : null;

  if (!payload) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(400).send(
      renderHtmlPage(
        'Invalid or Expired Confirmation Link',
        `<div style="text-align:center;">
          <div style="font-size:11px;font-family:monospace;color:#b45309;text-transform:uppercase;letter-spacing:0.08em;">Link Invalid or Expired</div>
          <h1 style="font-size:22px;margin:10px 0 8px;color:#2b241f;">Cannot Verify Sync Action</h1>
          <p style="font-size:14px;color:#564c44;line-height:1.6;">This confirmation link is invalid or older than 72 hours. Please open your Admin Sync Center to review pending updates safely.</p>
          <a href="${escapeHtml(adminSyncUrl)}" style="display:inline-block;margin-top:20px;padding:12px 22px;border-radius:12px;background:#d17b56;color:#fffbf6;font-weight:600;text-decoration:none;font-size:14px;">Open Admin Sync Center</a>
        </div>`
      )
    );
  }

  const isApprove = payload.action === 'approve';

  // GET renders a safe interstitial confirmation button so email scanners/prefetchers never auto-execute the action.
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(
      renderHtmlPage(
        isApprove ? 'Confirm Portfolio Sync' : 'Confirm Reject Update',
        `<div>
          <div style="font-size:11px;font-family:monospace;color:${isApprove ? '#4f7f6e' : '#b91c1c'};text-transform:uppercase;letter-spacing:0.08em;">
            ${escapeHtml(payload.source)} &rarr; ${escapeHtml(payload.targetSection)}
          </div>
          <h1 style="font-size:22px;margin:8px 0 10px;color:#2b241f;">
            ${isApprove ? 'Approve &amp; Sync This Update?' : 'Reject This Sync Update?'}
          </h1>
          <div style="padding:14px 16px;border-radius:12px;background:#f7eee3;border:1px solid #e2d4c5;margin-bottom:18px;">
            <div style="font-weight:700;font-size:15px;color:#2b241f;">${escapeHtml(payload.title)}</div>
          </div>
          <p style="font-size:13px;color:#564c44;line-height:1.55;margin:0 0 22px;">
            ${
              isApprove
                ? 'Press confirm below to proceed to your Admin Sync Center and apply this update to your live portfolio, assistant, and CV PDF.'
                : 'Press confirm below to mark this proposal as rejected so it will not appear on your portfolio or CV PDF.'
            }
          </p>
          <form method="POST" action="/api/sync/confirm">
            <input type="hidden" name="token" value="${escapeHtml(token)}" />
            <button type="submit" style="width:100%;padding:14px;border:0;border-radius:12px;background:${isApprove ? '#4f7f6e' : '#b91c1c'};color:#fff;font-size:14px;font-weight:700;cursor:pointer;">
              ${isApprove ? 'Yes, Continue to Apply Update' : 'Yes, Reject This Update'}
            </button>
          </form>
          <a href="${escapeHtml(adminSyncUrl)}" style="display:block;text-align:center;margin-top:14px;color:#7f7368;font-size:12px;text-decoration:none;">Cancel &amp; go to Admin Sync Center</a>
        </div>`
      )
    );
  }

  // POST completes verification and redirects into authenticated Admin Sync Center to commit atomically to Firestore.
  if (req.method === 'POST') {
    const targetUrl = `${adminSyncUrl}?proposal=${encodeURIComponent(
      payload.proposalId
    )}&decision=${encodeURIComponent(payload.action)}&verified=1`;
    res.setHeader('Location', targetUrl);
    if (res.redirect) {
      return res.redirect(303, targetUrl);
    }
    return res.status(303).send(`Redirecting to ${escapeHtml(targetUrl)}`);
  }

  return res.status(405).send('Method not allowed');
}
