/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Globe, Github, Linkedin, Mail, ArrowUpRight, BookOpen } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveAccentHex, resolveThemeMode } from '../../utils/themeUtils';

export default function Footer() {
  const { siteSettings, profile, socialLinks } = usePortfolio();
  const currentYear = new Date().getFullYear();
  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';
  const accentHex = resolveAccentHex(siteSettings);

  const visibleLinks = socialLinks.filter((l) => l.published !== false);

  return (
    <footer
      className={`border-t pt-16 pb-24 transition-colors ${
        isDay
          ? 'bg-white/95 border-slate-200 text-slate-600'
          : themeMode === 'black'
          ? 'bg-black/95 border-zinc-800/80 text-gray-400'
          : 'bg-gray-950/90 border-gray-800/80 text-gray-400'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b ${
            isDay ? 'border-slate-200' : 'border-gray-800/60'
          }`}
        >
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg keep-white"
                style={{
                  background: `linear-gradient(135deg, ${accentHex}, #06b6d4)`,
                }}
              >
                <Cpu className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-white">
                {profile?.fullName || 'Muhib Ibn Shams'}
              </span>
            </div>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              {siteSettings?.footerText ||
                'Electrical & Electronic Engineering undergraduate at AIUB specializing in Renewable Energy Systems, Intelligent Power Grids, and Embedded Systems.'}
            </p>
            {profile?.googleSitesUrl && (
              <a
                href={profile.googleSitesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-xs text-blue-500 hover:text-blue-400 font-mono bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Original Google Sites Portfolio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-[var(--accent-primary)] transition-colors">About Me</Link></li>
              <li><Link to="/highlights" className="hover:text-[var(--accent-primary)] transition-colors">Highlights</Link></li>
              <li><Link to="/education" className="hover:text-[var(--accent-primary)] transition-colors">Education</Link></li>
              <li><Link to="/skills" className="hover:text-[var(--accent-primary)] transition-colors">Technical Skills</Link></li>
              <li><Link to="/projects" className="hover:text-[var(--accent-primary)] transition-colors">Engineering Projects</Link></li>
              <li><Link to="/research" className="hover:text-[var(--accent-primary)] transition-colors">Research Publications</Link></li>
              <li><Link to="/resume" className="hover:text-[var(--accent-primary)] transition-colors">Resume (PDF)</Link></li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">
              Connect
            </h3>
            <p className="text-sm mb-4">{profile?.email || 'aiub58muhib@gmail.com'}</p>
            <div className="flex items-center flex-wrap gap-3">
              {visibleLinks.map((link) => (
                <a
                  key={link.id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                    isDay
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 hover:border-blue-500'
                      : 'bg-gray-900 border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 hover:border-blue-500/50'
                  }`}
                  title={link.platform}
                >
                  {link.platform.toLowerCase().includes('github') ? (
                    <Github className="w-4 h-4" />
                  ) : link.platform.toLowerCase().includes('linkedin') ? (
                    <Linkedin className="w-4 h-4" />
                  ) : link.platform.toLowerCase().includes('mail') ? (
                    <Mail className="w-4 h-4" />
                  ) : link.platform.toLowerCase().includes('research') ? (
                    <BookOpen className="w-4 h-4" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {currentYear} {profile?.fullName || 'Muhib Ibn Shams'}. All rights reserved.</p>
          <p className="mt-4 sm:mt-0 font-mono">
            {profile?.university || 'American International University-Bangladesh (AIUB)'} • EEE
          </p>
        </div>
      </div>
    </footer>
  );
}
