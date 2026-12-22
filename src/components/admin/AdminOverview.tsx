/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { useChatbotContextSync } from '../../services/chatbotSyncService';
import {
  Layers,
  Cpu,
  BookOpen,
  Award,
  Mail,
  ArrowRight,
  Database,
  RefreshCw,
  User,
  Sparkles,
  GraduationCap,
  Briefcase,
  Trophy,
  Wrench,
  FileText,
  Share2,
  Settings,
  Bot,
  Palette,
} from 'lucide-react';
import { StatusBanner, FeedbackState } from './AdminFeedback';
import { resolveThemeMode, ACCENT_PALETTES } from '../../utils/themeUtils';
import { useLiveCvSync } from '../../services/cvSyncService';

export default function AdminOverview() {
  const {
    profile,
    projects,
    skills,
    research,
    education,
    experience,
    certificates,
    achievements,
    services,
    socialLinks,
    messages,
    siteSettings,
    syncProposals,
    seedDataNow,
  } = usePortfolio();
  const { contextVersion, lastSyncedAt, forceSync, isSyncing } = useChatbotContextSync();
  const { cvDigest } = useLiveCvSync();

  const [confirmSeed, setConfirmSeed] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const publishedProjects = projects.filter((p) => p.published).length;
  const draftProjects = projects.filter((p) => !p.published).length;
  const unreadMessages = messages.filter((m) => !m.read).length;
  const pendingSyncs = syncProposals.filter((p) => p.status === 'pending').length;

  const themeMode = resolveThemeMode(siteSettings);
  const accentLabel =
    ACCENT_PALETTES[siteSettings?.accentColor || 'blue']?.label || 'Custom';

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDataNow();
      setFeedback({ type: 'success', message: 'Database seeded/verified with portfolio defaults.' });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to seed database. Check Firebase permissions.' });
    } finally {
      setSeeding(false);
      setConfirmSeed(false);
    }
  };

  const cmsModules = [
    { label: 'Profile & Bio', count: profile?.fullName || 'Set', path: '/admin/profile', icon: User },
    { label: 'Hero & 3D Banner', count: 'Active', path: '/admin/hero', icon: Sparkles },
    { label: 'Projects CMS', count: `${projects.length} items`, path: '/admin/projects', icon: Layers },
    { label: 'Skills & Tools', count: `${skills.length} items`, path: '/admin/skills', icon: Cpu },
    { label: 'Education', count: `${education.length} items`, path: '/admin/education', icon: GraduationCap },
    { label: 'Research & Papers', count: `${research.length} items`, path: '/admin/research', icon: BookOpen },
    { label: 'Experience', count: `${experience.length} items`, path: '/admin/experience', icon: Briefcase },
    { label: 'Certificates', count: `${certificates.length} items`, path: '/admin/certificates', icon: Award },
    { label: 'Achievements', count: `${achievements.length} items`, path: '/admin/achievements', icon: Trophy },
    { label: 'Services Offered', count: `${services.length} items`, path: '/admin/services', icon: Wrench },
    { label: 'Resume / Live CV', count: `Synced (${cvDigest})`, path: '/admin/resume', icon: FileText },
    { label: 'LinkedIn & RG Sync', count: `${pendingSyncs} pending`, path: '/admin/sync', icon: RefreshCw },
    { label: 'Social Links', count: `${socialLinks.length} links`, path: '/admin/social-links', icon: Share2 },
    { label: 'Contact Messages', count: `${messages.length} (${unreadMessages} new)`, path: '/admin/messages', icon: Mail },
    { label: 'Appearance & Settings', count: `${themeMode.toUpperCase()}`, path: '/admin/settings', icon: Palette },
    { label: 'Google Sites Import', count: 'Sync Tool', path: '/admin/import', icon: Database },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
            Full-Control Workspace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Dashboard Overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void forceSync()}
            disabled={isSyncing}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/30 text-sm font-semibold transition-all"
          >
            <Bot className="w-4 h-4" />
            <span>{isSyncing ? 'Syncing AI...' : 'Sync AI Chatbot Now'}</span>
          </button>

          {confirmSeed ? (
            <div className="inline-flex items-center gap-2 bg-gray-900 border border-amber-500/40 rounded-xl px-3 py-1.5">
              <span className="text-xs text-amber-300 font-mono">Restore defaults?</span>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold keep-white"
              >
                {seeding ? 'Seeding...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmSeed(false)}
                className="px-2.5 py-1 rounded-lg bg-gray-800 text-gray-300 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSeed(true)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 text-sm font-semibold transition-all shadow-sm"
            >
              <RefreshCw className="w-4 h-4 text-blue-400" />
              <span>Seed / Verify Defaults</span>
            </button>
          )}
        </div>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-mono text-gray-400">Projects</span>
            <Layers className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-3xl font-extrabold text-white block">{projects.length}</span>
          <span className="text-xs font-mono text-gray-400 block">
            <span className="text-emerald-400">{publishedProjects} Published</span> •{' '}
            <span className="text-amber-400">{draftProjects} Drafts</span>
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-mono text-gray-400">Active Theme & Style</span>
            <Palette className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-2xl font-extrabold text-white uppercase block">{themeMode} Mode</span>
          <span className="text-xs font-mono text-gray-400 block">
            {accentLabel} • {siteSettings?.textScale || 'standard'} text • {siteSettings?.fontStyle || 'modern'}
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-mono text-gray-400">AI Chatbot Sync</span>
            <Bot className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-2xl font-extrabold text-emerald-400 font-mono block">
            {contextVersion}
          </span>
          <span className="text-xs font-mono text-gray-400 block truncate">
            Synced: {new Date(lastSyncedAt).toLocaleTimeString()}
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-mono text-gray-400">Inbox Messages</span>
            <Mail className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-3xl font-extrabold text-white block">{unreadMessages}</span>
          <span className="text-xs font-mono text-gray-400 block">
            {messages.length} Total Inquiries
          </span>
        </div>
      </div>

      {/* Complete 15-Module Direct Access Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">All Portfolio Sections & Controls</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Edit, add, upload pictures, or delete records across every single section.
            </p>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex items-center space-x-1.5 text-xs font-mono text-blue-400 hover:underline"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Customize Theme, Font & 3D</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cmsModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.path}
                to={mod.path}
                className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 hover:border-blue-500/50 transition-all group flex flex-col justify-between space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">{mod.label}</h3>
                  <span className="text-xs font-mono text-gray-400 block mt-0.5 truncate">
                    {mod.count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
