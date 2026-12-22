/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User } from 'firebase/auth';

const DEFAULT_ADMIN_EMAILS = ['aiub.muhib@gmail.com'];

export function getAllowedAdminEmails(): string[] {
  const configured = (import.meta.env.VITE_ADMIN_EMAILS || '') as string;
  const parsed = configured
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return parsed.length > 0
    ? Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...parsed]))
    : DEFAULT_ADMIN_EMAILS;
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  if (!user.emailVerified) return false;
  const email = user.email.trim().toLowerCase();
  return getAllowedAdminEmails().includes(email);
}
