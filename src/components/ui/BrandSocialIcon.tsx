/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Globe, Mail } from 'lucide-react';

interface BrandSocialIconProps {
  platform: string;
  url?: string;
  className?: string;
}

export interface BrandVisualMeta {
  key: 'linkedin' | 'github' | 'researchgate' | 'x' | 'googlesites' | 'email' | 'website';
  subtitle: string;
  badgeBgClass: string;
  iconColorClass: string;
}

export function getBrandVisualMeta(platform: string, url = ''): BrandVisualMeta {
  const p = String(platform || '').toLowerCase();
  const u = String(url || '').toLowerCase();

  if (p.includes('linkedin') || u.includes('linkedin.com')) {
    return {
      key: 'linkedin',
      subtitle: 'linkedin.com/in/muhib-ibn-shams-main',
      badgeBgClass: 'bg-[#0A66C2]/10 border-[#0A66C2]/22',
      iconColorClass: 'text-[#0A66C2] dark:text-[#60a5fa]',
    };
  }
  if (p.includes('github') || u.includes('github.com')) {
    return {
      key: 'github',
      subtitle: 'github.com/Muhib2122',
      badgeBgClass: 'bg-[var(--app-surface-muted)] border-[var(--app-border-strong)]',
      iconColorClass: 'text-[var(--app-heading)]',
    };
  }
  if (p.includes('researchgate') || u.includes('researchgate.net')) {
    return {
      key: 'researchgate',
      subtitle: 'researchgate.net/profile/Muhib-Shams',
      badgeBgClass: 'bg-[#00CCBB]/12 border-[#008C80]/25',
      iconColorClass: 'text-[#008C80] dark:text-[#2dd4bf]',
    };
  }
  if (p === 'x' || p.includes('x (twitter)') || p.includes('twitter') || u.includes('x.com') || u.includes('twitter.com')) {
    return {
      key: 'x',
      subtitle: 'x.com/muhibibnshams',
      badgeBgClass: 'bg-[var(--app-surface-muted)] border-[var(--app-border-strong)]',
      iconColorClass: 'text-[var(--app-heading)]',
    };
  }
  if (p.includes('google') || u.includes('sites.google.com')) {
    return {
      key: 'googlesites',
      subtitle: 'sites.google.com · E-Portfolio',
      badgeBgClass: 'bg-[#4f7f6e]/12 border-[#4f7f6e]/28',
      iconColorClass: 'text-[var(--accent-secondary)]',
    };
  }
  if (p.includes('mail') || u.startsWith('mailto:')) {
    return {
      key: 'email',
      subtitle: 'aiub58muhib@gmail.com',
      badgeBgClass: 'bg-[var(--accent-soft)] border-[var(--accent-border)]',
      iconColorClass: 'text-[var(--accent-primary)]',
    };
  }
  const cleanHost = u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'External Link';
  return {
    key: 'website',
    subtitle: cleanHost,
    badgeBgClass: 'bg-[var(--accent-soft)] border-[var(--accent-border)]',
    iconColorClass: 'text-[var(--accent-primary)]',
  };
}

export default function BrandSocialIcon({
  platform,
  url = '',
  className = 'w-5 h-5',
}: BrandSocialIconProps) {
  const { key } = getBrandVisualMeta(platform, url);

  if (key === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }

  if (key === 'github') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );
  }

  if (key === 'researchgate') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19.586 0H4.414A4.414 4.414 0 0 0 0 4.414v15.172A4.414 4.414 0 0 0 4.414 24h15.172A4.414 4.414 0 0 0 24 19.586V4.414A4.414 4.414 0 0 0 19.586 0zm-7.53 17.61c-.784 0-1.396-.337-2.067-1.158-.63-.771-1.32-1.825-2.008-3.043-.391.016-.757.016-1.07.016v2.753c0 .812.142 1.08.996 1.152v.431H4.53v-.431c.765-.072.893-.34.893-1.152V8.842c0-.821-.128-1.081-.893-1.164v-.431h3.588c1.908 0 3.095.885 3.095 2.411 0 1.257-.771 2.138-1.999 2.576.621 1.055 1.32 2.149 2.029 3.058.591.751 1.045 1.088 1.545 1.178v.431c-.219.048-.517.09-.732.09zm5.477-9.106c-.645-.483-1.448-.76-2.299-.76-2.049 0-3.329 1.491-3.329 3.553 0 2.078 1.19 3.562 3.195 3.562.681 0 1.34-.161 1.671-.416v-2.07c0-.765-.135-.93-.995-1.008v-.406h3.225v.406c-.575.072-.689.266-.689.992v2.459a5.88 5.88 0 0 1-2.999.78c-2.732 0-4.761-1.964-4.761-4.66 0-2.696 2.093-4.668 4.864-4.668 1.21 0 2.226.359 2.948.725l-.361 1.509h-.47zM7.723 8.133c-.336 0-.591.028-.808.081v3.788c.269.019.501.027.711.027 1.261 0 2.049-.744 2.049-1.959 0-1.266-.705-1.937-1.952-1.937z" />
      </svg>
    );
  }

  if (key === 'x') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }

  if (key === 'googlesites') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3.5" />
        <path d="M3 8.5h18" />
        <rect x="6.5" y="11.5" width="5" height="6" rx="1" fill="currentColor" stroke="none" opacity="0.22" />
        <path d="M14 12.5h4M14 16h3" />
      </svg>
    );
  }

  if (key === 'email') {
    return <Mail className={className} aria-hidden="true" />;
  }

  return <Globe className={className} aria-hidden="true" />;
}
