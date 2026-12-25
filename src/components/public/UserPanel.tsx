/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Check,
  Copy,
  Cpu,
  Download,
  Eye,
  GraduationCap,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Moon,
  Contrast,
  ArrowRight,
  BookOpen,
  Briefcase,
  Award,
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
  resolveThemeMode,
  ThemeMode,
} from '../../utils/themeUtils';
import {
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';
import {
  SectionExtraBlocks,
  useSectionCustomization,
} from './SectionStudioRenderer';
import type { PublicStudioContextValue } from './PublicLayout';
import EngineeringStudioCanvas from '../3d/EngineeringStudioCanvas';

const MODEL_CATEGORIES: Array<'All' | EngineeringModelCategory> = [
  'All',
  'Renewable',
  'Power & Grid',
  'Embedded & IoT',
  'Robotics & EV',
  'RF & Space',
  'Lab & Quantum',
];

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

  const [selectedCategory, setSelectedCategory] = useState<
    'All' | EngineeringModelCategory
  >('All');
  const [sceneSearch, setSceneSearch] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [localThemeOverride, setLocalThemeOverride] = useState<
    ThemeMode | null
  >(null);

  const adminTheme = resolveThemeMode(siteSettings);
  const effectiveTheme = localThemeOverride ?? adminTheme;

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
        themeColor: '#d17b56',
      }),
      themeMode: localThemeOverride,
    });
  }, [localThemeOverride, siteSettings]);

  const handleResetTheme = () => {
    setLocalThemeOverride(null);
    applySiteThemeToDocument(siteSettings);
  };

  const handleCopyEmail = () => {
    const email = profile?.email || 'aiub58muhib@gmail.com';
    navigator.clipboard?.writeText(email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2600);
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
      {/* Top 3D User Panel Command Hero + Live Interactive 3D Stage */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch"
      >
        <div className="lg:col-span-6">
          <Tilt3DCard maxTilt={4}>
            <div className="peaceful-card-3d h-full p-7 sm:p-9 rounded-3xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] text-xs font-medium tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {panelCustom?.customKicker?.trim() ||
                        'Interactive 3D Portfolio Studio'}
                    </span>
                  </span>
                  <span className="text-xs font-mono text-[var(--app-muted)]">
                    {ENGINEERING_MODELS.findIndex((m) => m.id === activeModel) + 1} /{' '}
                    {ENGINEERING_MODELS.length}
                  </span>
                </div>

                <h1
                  className={`text-3xl sm:text-4xl font-semibold text-[var(--app-heading)] tracking-tight ${headingEffectClass}`}
                  style={{ fontFamily: "'Fraunces', Georgia, serif", ...headingStyle }}
                >
                  {panelCustom?.customHeading?.trim() ||
                    `${profile?.fullName || 'Muhib Ibn Shams'} · 3D Studio`}
                </h1>
                <p
                  className={`text-sm sm:text-base text-[var(--app-text)] font-light leading-relaxed ${subheadingEffectClass}`}
                  style={subheadingStyle}
                >
                  {panelCustom?.customSubheading?.trim() ||
                    `Rotate, zoom, and inspect all ${ENGINEERING_MODELS.length} interactive 3D engineering models or switch viewing atmosphere below.`}
                </p>

                {panelCustom?.sectionBannerImage && (
                  <figure className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-solid)]">
                    <img
                      src={panelCustom.sectionBannerImage}
                      alt={
                        panelCustom.sectionBannerCaption ||
                        'User Panel visual banner'
                      }
                      referrerPolicy="no-referrer"
                      className="w-full max-h-52 object-cover"
                    />
                    {panelCustom.sectionBannerCaption && (
                      <figcaption className="px-4 py-2 text-xs font-mono text-[var(--app-muted)] border-t border-[var(--app-border)]">
                        {panelCustom.sectionBannerCaption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>

              {/* Active 3D Apparatus Info & Viewing Theme Preview */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase text-[var(--accent-primary)]">
                      {activeSceneMeta.category} · {activeSceneMeta.tag}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeSceneMeta.accentColor }}
                    />
                  </div>
                  <div className="text-base font-semibold text-[var(--app-heading)]">
                    {activeSceneMeta.label}
                  </div>
                  <p className="text-xs text-[var(--app-muted)] leading-relaxed">
                    {activeSceneMeta.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--app-muted)]">
                    <span className="flex items-center gap-1.5 uppercase">
                      <Sliders className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      <span>Viewer Theme Preview</span>
                    </span>
                    {localThemeOverride && (
                      <button
                        type="button"
                        onClick={handleResetTheme}
                        className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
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
                              ? 'peaceful-btn-primary keep-white border-transparent'
                              : 'bg-[var(--app-surface-solid)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--accent-primary)]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => studio?.setInspectMode(true)}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl peaceful-btn-primary text-sm font-semibold keep-white"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Fullscreen 3D View</span>
                  </button>

                  {resume?.published !== false && (
                    <Link
                      to="/resume"
                      className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-[var(--app-surface-solid)] hover:bg-[var(--app-surface-muted)] border border-[var(--app-border-strong)] text-[var(--app-heading)] text-sm font-medium transition-colors"
                    >
                      <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
                      <span>Resume (PDF)</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-[var(--app-surface-solid)] hover:bg-[var(--app-surface-muted)] border border-[var(--app-border-strong)] text-[var(--app-heading)] text-sm font-medium transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-4 h-4 text-[var(--accent-secondary)]" />
                        <span className="text-[var(--accent-secondary)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>

        {/* Dedicated Embedded Interactive 3D Viewport */}
        <div className="lg:col-span-6 flex items-stretch">
          {studio ? (
            <EngineeringStudioCanvas
              activeModel={studio.activeModel}
              onSelectModel={studio.setActiveModel}
              autoShuffle={studio.autoShuffle}
              onToggleAutoShuffle={studio.toggleAutoShuffle}
              inspectMode={studio.inspectMode}
              onToggleInspectMode={studio.toggleInspectMode}
              heightClass="h-full min-h-[380px] sm:min-h-[430px]"
            />
          ) : null}
        </div>
      </motion.section>

      {/* Quick Portfolio Sections 3D Grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider">
              Quick Navigation
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--app-heading)] mt-1">
              Explore Portfolio Modules
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--app-muted)] hidden sm:inline">
            AIUB · B.Sc. in EEE (2024–2028)
          </span>
        </div>

        <Stagger3DGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickNavLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Stagger3DItem key={item.path}>
                <Tilt3DCard maxTilt={7}>
                  <Link
                    to={item.path}
                    className="peaceful-card-3d h-full p-5 rounded-2xl flex flex-col justify-between space-y-4 group"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[var(--accent-primary)]" />
                      <ArrowRight className="w-4 h-4 text-[var(--app-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--app-heading)] group-hover:text-[var(--accent-primary)] transition-colors">
                        {item.label}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--app-muted)] mt-0.5">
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

      {/* Interactive 24-Scene 3D Engineering Explorer */}
      <section className="space-y-6 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[var(--accent-secondary)] font-mono text-xs uppercase tracking-wider">
              24 Real-Time Procedural WebGL Apparatus
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold text-[var(--app-heading)] mt-1">
              3D Engineering Scene Explorer (24 Models)
            </h2>
            <p className="text-sm text-[var(--app-text)] mt-1 max-w-2xl">
              Select any apparatus below to load it onto the interactive 3D stage above, or click the eye icon to inspect fullscreen.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--app-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={sceneSearch}
              onChange={(e) => setSceneSearch(e.target.value)}
              placeholder="Search 24 3D models..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--app-surface-solid)] border border-[var(--app-border-strong)] text-sm text-[var(--app-heading)] placeholder-[var(--app-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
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
                className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all border ${
                  selected
                    ? 'peaceful-btn-primary keep-white border-transparent'
                    : 'bg-[var(--app-surface-solid)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--accent-primary)]'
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
                  maxTilt={6}
                  accentColor={scene.accentColor}
                >
                  <div
                    className={`peaceful-card-3d h-full p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                      isActive
                        ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-border)]'
                        : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-[var(--app-muted)]">
                          #{String(globalIdx).padStart(2, '0')} · {scene.tag}
                        </span>
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: scene.accentColor }}
                        />
                      </div>

                      <h3 className="text-base font-semibold text-[var(--app-heading)] leading-snug">
                        {scene.label}
                      </h3>
                      <p className="text-xs text-[var(--app-text)] leading-relaxed">
                        {scene.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--app-border)]">
                      <span className="text-[10px] font-mono text-[var(--app-muted)] uppercase">
                        {scene.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => studio?.setActiveModel(scene.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                            isActive
                              ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border-[#4f7f6e]/35'
                              : 'bg-[var(--accent-soft)] hover:bg-[var(--accent-primary)] hover:text-white text-[var(--accent-primary)] border-[var(--accent-border)]'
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
                          className="p-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--accent-soft)] border border-[var(--app-border)] text-[var(--app-heading)] transition-colors"
                          title={`Inspect ${scene.label} in Fullscreen 3D`}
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

      <SectionExtraBlocks sectionKey="user-panel" />
    </div>
  );
}
