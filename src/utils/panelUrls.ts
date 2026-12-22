/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppPanelMode = 'all' | 'public' | 'admin';

const rawMode = String(import.meta.env.VITE_APP_PANEL || 'all').trim().toLowerCase();

export const APP_PANEL_MODE: AppPanelMode =
  rawMode === 'admin'
    ? 'admin'
    : rawMode === 'public' || rawMode === 'user-panel'
    ? 'public'
    : 'all';

export const PUBLIC_PANEL_URL = String(
  import.meta.env.VITE_PUBLIC_PANEL_URL || 'https://muhib-ibn-shams.vercel.app'
)
  .trim()
  .replace(/\/+$/, '');

export const ADMIN_PANEL_URL = String(
  import.meta.env.VITE_ADMIN_PANEL_URL || 'https://muhib-ibn-shams-admin.vercel.app'
)
  .trim()
  .replace(/\/+$/, '');

export function isSplitPanelMode(): boolean {
  return APP_PANEL_MODE === 'public' || APP_PANEL_MODE === 'admin';
}

export function getAdminDashboardHref(): string {
  return APP_PANEL_MODE === 'public' ? `${ADMIN_PANEL_URL}/admin/dashboard` : '/admin/dashboard';
}

export function getPublicHomeHref(): string {
  return APP_PANEL_MODE === 'admin' ? `${PUBLIC_PANEL_URL}/` : '/';
}

export function getPublicUserPanelHref(): string {
  return APP_PANEL_MODE === 'admin' ? `${PUBLIC_PANEL_URL}/user-panel` : '/user-panel';
}

export function getPublicCvHref(): string {
  return APP_PANEL_MODE === 'admin' ? `${PUBLIC_PANEL_URL}/cv` : '/cv';
}
