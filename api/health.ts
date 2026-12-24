/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const emailProvider = process.env.RESEND_API_KEY?.trim()
    ? 'resend'
    : process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
    ? 'smtp'
    : 'none';

  res.status(200).json({
    ok: true,
    runtime: 'vercel',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    emailConfigured: emailProvider !== 'none',
    emailProvider,
    blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
    timestamp: new Date().toISOString(),
  });
}
