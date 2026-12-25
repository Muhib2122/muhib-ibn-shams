/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Sparkles,
  GraduationCap,
  Cpu,
  Briefcase,
  FileText,
  Award,
  BookOpen,
  Mail,
  Share2,
  Globe,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
  Layers,
  Search,
  Sun,
  Moon,
  Contrast,
  Bot,
  Trophy,
  Wrench,
  Compass,
  Table2,
  RefreshCw,
  Eye,
  Flame,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useChatbotContextSync } from '../../services/chatbotSyncService';
import { useLiveCvSync } from '../../services/cvSyncService';
import { resolveThemeMode, ThemeMode } from '../../utils/themeUtils';
import {
  APP_PANEL_MODE,
  getPublicHomeHref,
  getPublicUserPanelHref,
} from '../../utils/panelUrls';

export default function AdminLayout() {
  const { user, logoutAdmin, siteSettings, updateSiteSettings, messages, syncProposals, viewers } = usePortfolio();
  const { isSyncing, contextVersion, forceSync } = useChatbotContextSync();
  const { cvDigest } = useLiveCvSync();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  const themeMode = resolveThemeMode(siteSettings);
  const unreadCount = messages.filter((m) => !m.read).length;
  const pendingSyncCount = syncProposals.filter((p) => p.status === 'pending').length;
  const uniqueViewerCount = new Set(viewers.map((v) => v.sessionId || v.id)).size;

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login');
  };

  const handleQuickTheme = async (mode: ThemeMode) => {
    await updateSiteSettings({ themeMode: mode });
  };

  const navItems = [
    { label: 'Dashboard Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Viewers', path: '/admin/viewers', icon: Eye, badge: uniqueViewerCount },
    { label: 'Section & Excel Studio', path: '/admin/sections', icon: Table2 },
    { label: 'Appearance & Settings', path: '/admin/settings', icon: Settings },
    { label: 'Profile & Bio', path: '/admin/profile', icon: User },
    { label: 'Hero & 3D Banner', path: '/admin/hero', icon: Sparkles },
    { label: 'Projects CMS', path: '/admin/projects', icon: Layers },
    { label: 'Skills & Tools', path: '/admin/skills', icon: Cpu },
    { label: 'Education', path: '/admin/education', icon: GraduationCap },
    { label: 'Research & Papers', path: '/admin/research', icon: BookOpen },
    { label: 'Experience', path: '/admin/experience', icon: Briefcase },
    { label: 'Certificates', path: '/admin/certificates', icon: Award },
    { label: 'Achievements', path: '/admin/achievements', icon: Trophy },
    { label: 'Highlights & Posts', path: '/admin/highlights', icon: Flame },
    { label: 'Services Offered', path: '/admin/services', icon: Wrench },
    { label: 'Resume (Auto PDF)', path: '/admin/resume', icon: FileText },
    { label: 'LinkedIn & RG Sync', path: '/admin/sync', icon: RefreshCw, badge: pendingSyncCount },
    { label: 'Contact Messages', path: '/admin/messages', icon: Mail, badge: unreadCount },
    { label: 'Social Links', path: '/admin/social-links', icon: Share2 },
    { label: 'Google Sites Import', path: '/admin/import', icon: Globe },
  ];

  const filteredNav = navSearch.trim()
    ? navItems.filter((n) => n.label.toLowerCase().includes(navSearch.toLowerCase()))
    : navItems;

  return (
    <div className="min-h-screen theme-shell text-gray-100 flex">
      {/* Sidebar for Desktop & Mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center space-x-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-bold keep-white"
              style={{
                background: 'linear-gradient(145deg, #d88764 0%, #4f7f6e 100%)',
                boxShadow: '0 10px 22px -10px rgba(184, 99, 63, 0.48), inset 0 1px 0 rgba(255,245,236,0.45)',
              }}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base text-white block" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Admin Studio
              </span>
              <span className="text-xs text-[var(--accent-primary)]">Muhib Ibn Shams</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Quick Section Filter */}
        <div className="px-4 pt-4 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Jump to any CMS tool..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-gray-200 focus:outline-none"
            />
          </div>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'peaceful-btn-primary keep-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#c47169] text-white keep-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer User Info */}
        <div className="p-4 border-t border-gray-800 bg-gray-950/50 space-y-3">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center font-bold text-sm border border-[var(--accent-border)]">
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <span className="block text-xs font-semibold text-white truncate">
                {user?.email || 'Administrator'}
              </span>
              <span className="block text-[10px] text-[var(--accent-secondary)]">
                Live Portfolio & CV Sync
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-[#c47169]/12 hover:bg-[#c47169]/22 text-[#c47169] border border-[#c47169]/25 text-sm font-semibold transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-40 h-20 bg-gray-900/95 backdrop-blur-md border-b border-gray-800 px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-white hidden sm:block" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Portfolio Sanctuary
              </h1>
              <span className="text-[11px] text-gray-400 hidden md:block">
                Edits sync peacefully to your live portfolio, CV PDF & assistant
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Quick Morning / Dusk / Obsidian Theme Switcher */}
            <div
              className="inline-flex items-center p-1 rounded-2xl bg-gray-950 border border-gray-800"
              title="Switch Peaceful Theme Atmosphere"
            >
              <button
                type="button"
                onClick={() => handleQuickTheme('day')}
                className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  themeMode === 'day'
                    ? 'peaceful-btn-primary keep-white'
                    : 'text-gray-400 hover:text-white'
                }`}
                title="Morning Peach (Light)"
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Peach</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickTheme('dark')}
                className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  themeMode === 'dark'
                    ? 'bg-[#4f7f6e] text-white keep-white'
                    : 'text-gray-400 hover:text-white'
                }`}
                title="Evening Cedar (Dark)"
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Dusk</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickTheme('black')}
                className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  themeMode === 'black'
                    ? 'bg-[#2b241f] text-white keep-white'
                    : 'text-gray-400 hover:text-white'
                }`}
                title="Quiet Night (Deep)"
              >
                <Contrast className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Quiet</span>
              </button>
            </div>

            {/* Live CV Sync Pill */}
            <Link
              to="/admin/resume"
              className="hidden lg:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-mono transition-colors"
              title={`Live Auto-Synced CV PDF Digest: ${cvDigest}`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>CV {cvDigest}</span>
            </Link>

            {/* Chatbot Live Sync Pill */}
            <button
              type="button"
              onClick={() => void forceSync()}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono transition-colors"
              title={`AI Context Digest: ${contextVersion}`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{isSyncing ? 'Syncing Bot...' : 'Bot Synced'}</span>
            </button>

            {/* 2-Panel Switcher: User Panel | Admin Panel */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-gray-950 border border-gray-800 shrink-0"
              role="navigation"
              aria-label="Panel Switcher"
            >
              {APP_PANEL_MODE === 'admin' ? (
                <a
                  href={getPublicUserPanelHref()}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white hover:bg-gray-800 transition-colors whitespace-nowrap"
                  title="Open Separate 3D User Panel Website"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>User Panel</span>
                </a>
              ) : (
                <Link
                  to="/user-panel"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white hover:bg-gray-800 transition-colors whitespace-nowrap"
                  title="Switch to 3D Interactive User Panel"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>User Panel</span>
                </Link>
              )}
              <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-sm keep-white whitespace-nowrap">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </span>
            </div>

            {APP_PANEL_MODE === 'admin' ? (
              <a
                href={getPublicHomeHref()}
                className="hidden xl:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-950 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 text-xs font-semibold transition-all whitespace-nowrap"
                title="Open Public Portfolio Website"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                <span>Public Site</span>
              </a>
            ) : (
              <Link
                to="/"
                className="hidden xl:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-950 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 text-xs font-semibold transition-all whitespace-nowrap"
                title="Open Public Home Page"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                <span>Home</span>
              </Link>
            )}
          </div>
        </header>

        {/* Outlet */}
        <main className="flex-grow p-4 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
