/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Shield, Cpu, Download, Compass } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveAccentHex, resolveThemeMode } from '../../utils/themeUtils';
import { APP_PANEL_MODE, getAdminDashboardHref } from '../../utils/panelUrls';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { siteSettings, resume, isAdmin } = usePortfolio();

  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';
  const accentHex = resolveAccentHex(siteSettings);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Education', path: '/education' },
    { label: 'Skills', path: '/skills' },
    { label: 'Projects', path: '/projects' },
    { label: 'Research', path: '/research' },
    { label: 'Experience', path: '/experience' },
    { label: 'Achievements', path: '/achievements' },
    { label: 'Contact', path: '/contact' },
  ];

  const isUserHub = location.pathname === '/user-panel';
  const isExternalAdmin = APP_PANEL_MODE === 'public';
  const adminTarget = isExternalAdmin
    ? getAdminDashboardHref()
    : isAdmin
    ? '/admin/dashboard'
    : '/admin/login';

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        isDay
          ? 'bg-white/95 border-slate-200'
          : themeMode === 'black'
          ? 'bg-black/95 border-zinc-800/80'
          : 'bg-gray-950/94 border-gray-800/70'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-20 gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group shrink-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform keep-white"
              style={{
                background: `linear-gradient(135deg, ${accentHex}, #06b6d4)`,
              }}
            >
              <Cpu className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-base tracking-tight text-white group-hover:text-blue-400 transition-colors whitespace-nowrap">
                {siteSettings?.logoText || 'MIS.EEE'}
              </span>
              <span className="hidden 2xl:block text-[11px] text-gray-400 font-mono whitespace-nowrap">
                AIUB EEE Portfolio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center space-x-0.5 min-w-0">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-2 py-1.5 rounded-lg text-[13px] font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-blue-500 bg-blue-500/10 border border-blue-500/20'
                      : isDay
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Explicit 2-Panel Switcher (User Panel | Admin Panel) + Resume */}
          <div className="hidden sm:flex items-center space-x-2 shrink-0">
            {resume?.published !== false && (
              <Link
                to="/cv"
                className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
                  isDay
                    ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-300'
                    : 'bg-gray-900 text-gray-200 hover:bg-gray-800 hover:text-white border-gray-800'
                }`}
              >
                <Download className="w-3.5 h-3.5 text-blue-500" />
                <span>CV</span>
              </Link>
            )}

            {/* 2-Panel Switcher */}
            <div
              className={`inline-flex items-center p-0.5 rounded-xl border shrink-0 ${
                isDay
                  ? 'bg-slate-100 border-slate-300'
                  : 'bg-gray-900 border-gray-800'
              }`}
              role="navigation"
              aria-label="Panel Switcher"
            >
              <Link
                to="/user-panel"
                className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isUserHub
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 keep-white'
                    : 'bg-blue-600/15 text-blue-500 hover:bg-blue-600/25'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden 2xl:inline">User Panel</span>
                <span className="2xl:hidden">User</span>
              </Link>
              {isExternalAdmin ? (
                <a
                  href={adminTarget}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isDay
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span className="hidden 2xl:inline">Admin Panel</span>
                  <span className="2xl:hidden">Admin</span>
                </a>
              ) : (
                <Link
                  to={adminTarget}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isDay
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span className="hidden 2xl:inline">Admin Panel</span>
                  <span className="2xl:hidden">Admin</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center space-x-2 shrink-0">
            <Link
              to="/user-panel"
              className={`sm:hidden p-2 rounded-lg border ${
                isUserHub
                  ? 'bg-blue-600 text-white border-blue-500 keep-white'
                  : 'bg-blue-600/15 text-blue-500 border-blue-500/30'
              }`}
              title="User Panel"
            >
              <Compass className="w-5 h-5" />
            </Link>
            {isExternalAdmin ? (
              <a
                href={adminTarget}
                className="sm:hidden p-2 rounded-lg bg-gray-900 text-gray-300 border border-gray-800"
                title="Admin Panel"
              >
                <Shield className="w-5 h-5" />
              </a>
            ) : (
              <Link
                to={adminTarget}
                className="sm:hidden p-2 rounded-lg bg-gray-900 text-gray-300 border border-gray-800"
                title="Admin Panel"
              >
                <Shield className="w-5 h-5" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown */}
      {isOpen && (
        <div
          className={`xl:hidden border-b px-4 pt-3 pb-6 space-y-2 ${
            isDay ? 'bg-white border-slate-200' : 'bg-gray-950/98 border-gray-800'
          }`}
        >
          {/* Mobile 2-Panel Switcher */}
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-gray-800/40">
            <Link
              to="/user-panel"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold keep-white"
            >
              <Compass className="w-4 h-4" />
              <span>User Panel</span>
            </Link>
            {isExternalAdmin ? (
              <a
                href={adminTarget}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl border text-sm font-semibold ${
                  isDay
                    ? 'bg-slate-100 text-slate-800 border-slate-300'
                    : 'bg-gray-900 text-gray-200 border-gray-800'
                }`}
              >
                <Shield className="w-4 h-4 text-blue-500" />
                <span>Admin Panel</span>
              </a>
            ) : (
              <Link
                to={adminTarget}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl border text-sm font-semibold ${
                  isDay
                    ? 'bg-slate-100 text-slate-800 border-slate-300'
                    : 'bg-gray-900 text-gray-200 border-gray-800'
                }`}
              >
                <Shield className="w-4 h-4 text-blue-500" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  location.pathname === link.path
                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    : isDay
                    ? 'text-slate-700 hover:bg-slate-100'
                    : 'text-gray-300 hover:bg-gray-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {resume?.published !== false && (
            <Link
              to="/cv"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-xl border mt-2 ${
                isDay
                  ? 'bg-slate-100 text-slate-800 border-slate-200'
                  : 'bg-gray-900 text-gray-200 border-gray-800'
              }`}
            >
              <Download className="w-4 h-4 text-blue-500" />
              <span>Live CV / PDF</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
