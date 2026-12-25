/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Cpu, Download, Compass } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveAccentHex, resolveThemeMode } from '../../utils/themeUtils';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { siteSettings, resume } = usePortfolio();

  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';
  const accentHex = resolveAccentHex(siteSettings);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Highlights', path: '/highlights' },
    { label: 'Education', path: '/education' },
    { label: 'Skills', path: '/skills' },
    { label: 'Projects', path: '/projects' },
    { label: 'Research', path: '/research' },
    { label: 'Experience', path: '/experience' },
    { label: 'Achievements', path: '/achievements' },
    { label: 'Contact', path: '/contact' },
  ];

  const isUserHub = location.pathname === '/user-panel';

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${
        isDay
          ? 'bg-[#fbf5ee]/90 border-[#e2d4c5]'
          : themeMode === 'black'
          ? 'bg-[#110f0e]/92 border-[#2e2824]'
          : 'bg-[#1b1714]/90 border-[#38302a]'
      }`}
      style={{
        boxShadow: isDay
          ? '0 8px 28px -18px rgba(74, 53, 38, 0.2)'
          : '0 10px 30px -18px rgba(0, 0, 0, 0.5)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-20 gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group shrink-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2 keep-white"
              style={{
                background: `linear-gradient(145deg, ${accentHex}, #4f7f6e)`,
                boxShadow:
                  '0 10px 22px -10px rgba(184, 99, 63, 0.48), inset 0 1px 0 rgba(255, 245, 236, 0.45)',
              }}
            >
              <Cpu className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span
                className="font-bold text-base tracking-tight transition-colors whitespace-nowrap"
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  color: isDay ? '#2b241f' : '#faf2e8',
                }}
              >
                {siteSettings?.logoText || 'MIS.EEE'}
              </span>
              <span
                className="hidden 2xl:block text-[11px] whitespace-nowrap"
                style={{ color: isDay ? '#7f7368' : '#a49587' }}
              >
                AIUB EEE Studio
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
                  className={`px-2.5 py-1.5 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)] border border-[var(--accent-border)]'
                      : isDay
                      ? 'text-[#5d534a] hover:text-[#2b241f] hover:bg-[#f2e8dc]/80'
                      : 'text-[#cfc4b8] hover:text-[#faf2e8] hover:bg-[#2f2823]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Resume (PDF) & Interactive 3D Studio (No Admin Links) */}
          <div className="hidden sm:flex items-center space-x-2 shrink-0">
            {resume?.published !== false && (
              <Link
                to="/resume"
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
                  isDay
                    ? 'bg-[#fffbf6] text-[#3f3730] hover:bg-[#f4ebe1] border-[#dfd0c0]'
                    : 'bg-[#26201c] text-[#eae0d5] hover:bg-[#322a25] border-[#3d342e]'
                }`}
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                <span>Resume</span>
              </Link>
            )}

            {/* Visitor 3D Studio button */}
            <Link
              to="/user-panel"
              className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                isUserHub
                  ? 'peaceful-btn-primary keep-white'
                  : 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-border)] hover:bg-[var(--accent-primary)] hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">3D Studio</span>
              <span className="2xl:hidden">Studio</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center space-x-2 shrink-0">
            <Link
              to="/user-panel"
              className={`sm:hidden p-2 rounded-lg border ${
                isUserHub
                  ? 'peaceful-btn-primary keep-white'
                  : 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-border)]'
              }`}
              title="3D Studio"
            >
              <Compass className="w-5 h-5" />
            </Link>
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
            isDay ? 'bg-[#fbf5ee] border-[#e2d4c5]' : 'bg-[#1b1714] border-[#38302a]'
          }`}
        >
          {/* Mobile 3D Studio shortcut */}
          <div className="pb-2 border-b border-gray-800/30">
            <Link
              to="/user-panel"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl peaceful-btn-primary text-sm font-semibold keep-white"
            >
              <Compass className="w-4 h-4" />
              <span>Interactive 3D Studio</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  location.pathname === link.path
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-border)]'
                    : isDay
                    ? 'text-[#564c44] hover:bg-[#f2e8dc]'
                    : 'text-gray-300 hover:bg-gray-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {resume?.published !== false && (
            <Link
              to="/resume"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-xl border mt-2 ${
                isDay
                  ? 'bg-[#fffbf6] text-[#2b241f] border-[#dfd0c0]'
                  : 'bg-gray-900 text-gray-200 border-gray-800'
              }`}
            >
              <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
              <span>Resume (PDF)</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
