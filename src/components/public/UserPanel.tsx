/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Box,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Cpu,
  Download,
  Eye,
  GraduationCap,
  Layers,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  Moon,
  Contrast,
  ArrowRight,
  BookOpen,
  Briefcase,
  Award,
  Shield,
  Sliders,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  ENGINEERING_MODELS,
  EngineeringModelCategory,
  EngineeringModelId,
} from '../../three/types';
import {
  applySiteThemeToDocument,
  resolveAccentHex,
  resolveThemeMode,
  ThemeMode,
} from '../../utils/themeUtils';
import {
  OrbitalProjectCard,
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';
import {
  SectionExtraBlocks,
  useSectionCustomization,
} from './SectionStudioRenderer';
import type { PublicStudioContextValue } from './PublicLayout';

const MODEL_CATEGORIES: Array<'All' | EngineeringModelCategory> = [
  'All',
  'Renewable',
  'Power & Grid',
  'Embedded & IoT',
  'Robotics & EV',
  'RF & Space',
  'Lab & Quantum',
];

const BOOKMARKS_KEY = 'portfolio_user_panel_bookmarks_v1';

export default function UserPanel() {
  const {
    profile,
    projects,
    skills,
    research,
    education,
    achievements,
    resume,
    siteSettings,
    isAdmin,
  } = usePortfolio();

  const studio = useOutletContext<PublicStudioContextValue | undefined>();
  const {
    custom: panelCustom,
    headingStyle,
    headingEffectClass,
    subheadingStyle,
    subheadingEffectClass,
  } = useSectionCustomization('user-panel');
  const activeModel: EngineeringModelId = studio?.activeModel ?? 'microgrid_hub';
  const autoShuffle = studio?.autoShuffle ?? true;

  const [selectedCategory, setSelectedCategory] = useState<
    'All' | EngineeringModelCategory
  >('All');
  const [sceneSearch, setSceneSearch] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [localThemeOverride, setLocalThemeOverride] = useState<
    ThemeMode | null
  >(null);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const adminTheme = resolveThemeMode(siteSettings);
  const effectiveTheme = localThemeOverride ?? adminTheme;
  const accentHex = resolveAccentHex(siteSettings);

  useEffect(() => {
    if (!localThemeOverride) return;
    applySiteThemeToDocument({
      ...(siteSettings || {
        siteName: '',
        logoText: '',
        footerText: '',
        seoTitle: '',
        seoDescription: '',
        maintenanceMode: false,
        themeColor: '#3b82f6',
      }),
      themeMode: localThemeOverride,
    });
  }, [localThemeOverride, siteSettings]);

  const handleResetTheme = () => {
    setLocalThemeOverride(null);
    applySiteThemeToDocument(siteSettings);
  };

  const toggleBookmark = (slug: string) => {
    setBookmarkedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleCopyEmail = () => {
    const email = profile?.email || 'aiub.muhib@gmail.com';
    navigator.clipboard?.writeText(email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2600);
  };

  const handleRandomScene = () => {
    if (!studio) return;
    const candidates = ENGINEERING_MODELS.filter((m) => m.id !== activeModel);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) studio.setActiveModel(pick.id);
  };

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published),
    [projects]
  );
  const publishedSkills = useMemo(
    () => skills.filter((s) => s.published),
    [skills]
  );
  const publishedResearch = useMemo(
    () => research.filter((r) => r.published),
    [research]
  );

  const filteredScenes = useMemo(() => {
    const q = sceneSearch.trim().toLowerCase();
    return ENGINEERING_MODELS.filter((m) => {
      const matchCat =
        selectedCategory === 'All' || m.category === selectedCategory;
      const matchSearch =
        !q ||
        m.label.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, sceneSearch]);

  const activeSceneMeta =
    ENGINEERING_MODELS.find((m) => m.id === activeModel) ||
    ENGINEERING_MODELS[0];

  const bookmarkedProjects = useMemo(
    () => publishedProjects.filter((p) => bookmarkedSlugs.includes(p.slug)),
    [publishedProjects, bookmarkedSlugs]
  );

  const quickNavLinks = [
    {
      label: 'Engineering Projects',
      count: `${publishedProjects.length} Builds`,
      path: '/projects',
      icon: Layers,
      accent: 'text-blue-400',
    },
    {
      label: 'Technical Skills',
      count: `${publishedSkills.length} Tools`,
      path: '/skills',
      icon: Cpu,
      accent: 'text-cyan-400',
    },
    {
      label: 'Research Papers',
      count: `${publishedResearch.length} Papers`,
      path: '/research',
      icon: BookOpen,
      accent: 'text-emerald-400',
    },
    {
      label: 'Academic Education',
      count: `${education.filter((e) => e.published).length} Degrees`,
      path: '/education',
      icon: GraduationCap,
      accent: 'text-amber-400',
    },
    {
      label: 'Experience & Labs',
      count: 'Timeline',
      path: '/experience',
      icon: Briefcase,
      accent: 'text-violet-400',
    },
    {
      label: 'Achievements',
      count: `${achievements.filter((a) => a.published).length} Honors`,
      path: '/achievements',
      icon: Award,
      accent: 'text-rose-400',
    },
  ];

  return (
    <div className="relative py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Top 3D User Panel Command Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-8">
          <Tilt3DCard maxTilt={5}>
            <div className="portfolio-card h-full p-7 sm:p-10 rounded-3xl bg-gray-950/90 border border-gray-800 shadow-2xl flex flex-col justify-between space-y-7">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-mono uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {panelCustom?.customKicker?.trim() ||
                        'Interactive 3D User Panel'}
                    </span>
                  </span>
                  {import.meta.env.VITE_APP_PANEL === 'public' || import.meta.env.VITE_APP_PANEL === 'user-panel' ? (
                    <a
                      href={`${String(import.meta.env.VITE_ADMIN_PANEL_URL || 'https://muhib-ibn-shams-admin.vercel.app').replace(/\/+$/, '')}/admin/dashboard`}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/50 text-xs font-mono text-gray-300 hover:text-white transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-blue-400" />
                      <span>Open Admin Site</span>
                    </a>
                  ) : (
                    <Link
                      to={isAdmin ? '/admin/dashboard' : '/admin/login'}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/50 text-xs font-mono text-gray-300 hover:text-white transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-blue-400" />
                      <span>Switch to Admin Panel</span>
                    </Link>
                  )}
                </div>

                <h1
                  className={`text-3xl sm:text-5xl font-extrabold text-white tracking-tight ${headingEffectClass}`}
                  style={headingStyle}
                >
                  {panelCustom?.customHeading?.trim() ||
                    `${profile?.fullName || 'Muhib Ibn Shams'} · User Workspace`}
                </h1>
                <p
                  className={`text-base sm:text-lg text-gray-300 font-light max-w-2xl leading-relaxed ${subheadingEffectClass}`}
                  style={subheadingStyle}
                >
                  {panelCustom?.customSubheading?.trim() ||
                    `Explore all ${ENGINEERING_MODELS.length} real-time animated 3D engineering models, inspect hardware builds, bookmark favorite projects, and customize your viewing atmosphere smoothly.`}
                </p>

                {panelCustom?.sectionBannerImage && (
                  <figure className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
                    <img
                      src={panelCustom.sectionBannerImage}
                      alt={
                        panelCustom.sectionBannerCaption ||
                        'User Panel visual banner'
                      }
                      referrerPolicy="no-referrer"
                      className="w-full max-h-60 object-cover"
                    />
                    {panelCustom.sectionBannerCaption && (
                      <figcaption className="px-4 py-2 text-xs font-mono text-gray-400 border-t border-gray-800">
                        {panelCustom.sectionBannerCaption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => studio?.setInspectMode(true)}
                  className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl text-white font-semibold shadow-lg transition-transform hover:-translate-y-0.5 keep-white"
                  style={{
                    background: `linear-gradient(90deg, ${accentHex}, #06b6d4)`,
                  }}
                >
                  <Eye className="w-4 h-4" />
                  <span>Full 3D Stage Inspect</span>
                </button>

                {resume?.published !== false && (
                  <Link
                    to="/cv"
                    className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 font-medium transition-colors"
                  >
                    <Download className="w-4 h-4 text-blue-400" />
                    <span>Live CV / PDF</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 font-medium transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-cyan-400" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <Link
                  to="/contact"
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 font-medium transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-400" />
                  <span>Contact</span>
                </Link>
              </div>
            </div>
          </Tilt3DCard>
        </div>

        {/* Live 3D Stage Telemetry & Viewing Comfort Card */}
        <div className="lg:col-span-4">
          <Tilt3DCard maxTilt={6} glowColor="rgba(16, 185, 129, 0.16)">
            <div className="portfolio-card h-full p-6 sm:p-7 rounded-3xl bg-gray-950/90 border border-gray-800 shadow-2xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Box className="w-4 h-4" />
                    <span>Live 3D Stage</span>
                  </span>
                  <span className="text-xs font-mono text-gray-400">
                    {ENGINEERING_MODELS.findIndex((m) => m.id === activeModel) +
                      1}{' '}
                    / {ENGINEERING_MODELS.length}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase text-blue-400">
                      {activeSceneMeta.category} · {activeSceneMeta.tag}
                    </span>
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: activeSceneMeta.accentColor }}
                    />
                  </div>
                  <div className="text-lg font-bold text-white">
                    {activeSceneMeta.label}
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {activeSceneMeta.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleRandomScene}
                    className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-mono transition-colors"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => studio?.setAutoShuffle(!autoShuffle)}
                    className={`flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border text-xs font-mono transition-colors ${
                      autoShuffle
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                        : 'bg-gray-900 border-gray-800 text-gray-300 hover:text-white'
                    }`}
                  >
                    {autoShuffle ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Auto: ON</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Auto: OFF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Visitor Local Viewing Theme Control */}
              <div className="pt-4 border-t border-gray-800 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                  <span className="flex items-center gap-1.5 uppercase">
                    <Sliders className="w-3.5 h-3.5 text-blue-400" />
                    <span>Viewer Theme Preview</span>
                  </span>
                  {localThemeOverride && (
                    <button
                      type="button"
                      onClick={handleResetTheme}
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'day' as ThemeMode, label: 'Day', icon: Sun },
                    { id: 'dark' as ThemeMode, label: 'Dark', icon: Moon },
                    {
                      id: 'black' as ThemeMode,
                      label: 'Black',
                      icon: Contrast,
                    },
                  ].map((mode) => {
                    const Icon = mode.icon;
                    const active = effectiveTheme === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setLocalThemeOverride(mode.id)}
                        className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500 keep-white'
                            : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </motion.section>

      {/* Quick Portfolio Sections 3D Grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
              Quick Navigation
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Explore Portfolio Modules
            </h2>
          </div>
          <span className="text-xs font-mono text-gray-400 hidden sm:inline">
            CGPA {profile?.cgpa || '3.78'} · {profile?.completedCredits || '128+'} Credits
          </span>
        </div>

        <Stagger3DGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickNavLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Stagger3DItem key={item.path}>
                <Tilt3DCard maxTilt={9}>
                  <Link
                    to={item.path}
                    className="portfolio-card h-full p-5 rounded-2xl bg-gray-950/90 border border-gray-800 hover:border-blue-500/50 transition-colors flex flex-col justify-between space-y-4 group"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-5 h-5 ${item.accent}`} />
                      <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                        {item.label}
                      </div>
                      <div className="text-[11px] font-mono text-gray-400 mt-0.5">
                        {item.count}
                      </div>
                    </div>
                  </Link>
                </Tilt3DCard>
              </Stagger3DItem>
            );
          })}
        </Stagger3DGrid>
      </section>

      {/* Interactive 24-Scene 3D Engineering Background Studio Explorer */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-cyan-400 font-mono text-xs uppercase tracking-wider">
              24 Real-Time Procedural WebGL Apparatus
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
              3D Engineering Scene Explorer (24 Models)
            </h2>
            <p className="text-sm text-gray-400 mt-1 max-w-2xl">
              Click any engineering apparatus card below to transition the
              live 3D background stage immediately with smooth damped motion.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={sceneSearch}
              onChange={(e) => setSceneSearch(e.target.value)}
              placeholder="Search 24 3D models..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950/90 border border-gray-800 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {MODEL_CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? ENGINEERING_MODELS.length
                : ENGINEERING_MODELS.filter((m) => m.category === cat).length;
            const selected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all ${
                  selected
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 keep-white'
                    : 'bg-gray-950/85 text-gray-300 border border-gray-800 hover:border-blue-500/40'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* 24 Animated 3D Model Cards */}
        <Stagger3DGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredScenes.map((scene) => {
            const globalIdx =
              ENGINEERING_MODELS.findIndex((m) => m.id === scene.id) + 1;
            const isActive = scene.id === activeModel;
            return (
              <Stagger3DItem key={scene.id}>
                <Tilt3DCard
                  maxTilt={8}
                  glowColor={`${scene.accentColor}26`}
                >
                  <div
                    className={`portfolio-card h-full p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                      isActive
                        ? 'bg-blue-950/55 border-blue-500 ring-1 ring-blue-500/40 shadow-xl'
                        : 'bg-gray-950/90 border-gray-800 hover:border-blue-500/45'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-gray-400">
                          #{String(globalIdx).padStart(2, '0')} · {scene.tag}
                        </span>
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: scene.accentColor }}
                        />
                      </div>

                      <h3 className="text-base font-bold text-white leading-snug">
                        {scene.label}
                      </h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        {scene.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-800/80">
                      <span className="text-[10px] font-mono text-gray-500 uppercase">
                        {scene.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => studio?.setActiveModel(scene.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                            isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-blue-600/20 hover:bg-blue-600/35 text-blue-400 border border-blue-500/30'
                          }`}
                        >
                          {isActive ? 'Active' : 'Load 3D'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            studio?.setActiveModel(scene.id);
                            studio?.setInspectMode(true);
                          }}
                          className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 hover:text-white transition-colors"
                          title={`Inspect ${scene.label} in Full 3D`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </Stagger3DItem>
            );
          })}
        </Stagger3DGrid>
      </section>

      {/* Interactive Project Bookmarks Shelf */}
      <section className="space-y-6 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-emerald-400 font-mono text-xs uppercase tracking-wider">
              Personal Saved Shortlist
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Bookmark Engineering Projects ({bookmarkedProjects.length} Saved)
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center space-x-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300"
          >
            <span>Open Full Projects Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {publishedProjects.slice(0, 6).map((project, pIdx) => {
            const isSaved = bookmarkedSlugs.includes(project.slug);
            return (
              <Stagger3DItem key={project.id || project.slug}>
                <OrbitalProjectCard
                  accentColor={pIdx % 2 === 0 ? '#38bdf8' : '#10b981'}
                  secondaryColor={pIdx % 2 === 0 ? '#22d3ee' : '#34d399'}
                >
                  <div className="portfolio-card h-full rounded-3xl bg-gray-950/92 border border-gray-800 hover:border-blue-500/45 overflow-hidden flex flex-col justify-between shadow-xl">
                    <div className="p-6 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {project.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(project.slug)}
                          className={`p-2 rounded-xl border transition-colors ${
                            isSaved
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                              : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                          }`}
                          title={
                            isSaved
                              ? 'Remove from Saved Projects'
                              : 'Save Project to Shortlist'
                          }
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <h3 className="text-lg font-bold text-white">
                        {project.title}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="px-6 py-4 border-t border-gray-800/80 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-gray-400">
                        {project.technologies.slice(0, 2).join(' · ')}
                      </span>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-400 hover:text-blue-300"
                      >
                        <span>Inspect & Roadmap</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </OrbitalProjectCard>
              </Stagger3DItem>
            );
          })}
        </Stagger3DGrid>
      </section>

      <SectionExtraBlocks sectionKey="user-panel" />
    </div>
  );
}
