/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Cpu,
  Zap,
  Sun,
  CheckCircle2,
  Compass,
  Flame,
  ExternalLink,
  Pin,
  TrendingUp,
  ThumbsUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveThemeMode } from '../../utils/themeUtils';
import {
  Hero3DParallaxFrame,
  OrbitalProjectCard,
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';
import {
  SectionExtraBlocks,
  useSectionCustomization,
} from './SectionStudioRenderer';
import RealProjectCover from '../ui/RealProjectCover';
import EngineeringStudioCanvas from '../3d/EngineeringStudioCanvas';
import type { PublicStudioContextValue } from './PublicLayout';
import {
  dedupeKey,
  isPlaceholderOrAiImage,
  normalizeRealMediaUrl,
} from '../../utils/mediaUrl';

export default function Home() {
  const { hero, profile, projects, research, services, highlights, resume, siteSettings } =
    usePortfolio();
  const studio = useOutletContext<PublicStudioContextValue | undefined>();
  const {
    custom: homeCustom,
    headingStyle,
    headingEffectClass,
    subheadingStyle,
    subheadingEffectClass,
    bodyStyle,
    bodyEffectClass,
  } = useSectionCustomization('home');

  const publishedProjects = projects.filter((p) => p.published);
  const featuredProjects =
    publishedProjects.filter((p) => p.featured).slice(0, 3).length > 0
      ? publishedProjects.filter((p) => p.featured).slice(0, 3)
      : publishedProjects.slice(0, 3);
  const publishedServices = services.filter((s) => s.published);
  const publishedResearch = research.filter((r) => r.published);

  // Exclude Highlights that already appear verbatim in Featured Projects or Research Publications right below on Home
  const featuredProjectKeys = featuredProjects.map((p) => dedupeKey(p.title));
  const researchKeys = publishedResearch.map((r) => dedupeKey(r.title));

  const distinctHighlights = [...highlights]
    .filter((h) => {
      if (!h.published) return false;
      const hk = dedupeKey(h.title);
      if (featuredProjectKeys.some((pk) => hk.includes('facebot') && pk.includes('facebot'))) {
        return false;
      }
      if (featuredProjectKeys.some((pk) => hk.includes('solar tracker') && pk.includes('solar tracking'))) {
        return false;
      }
      if (researchKeys.length > 0 && (hk.includes('oil crisis') || h.category === 'Research Highlight')) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (a.order || 99) - (b.order || 99);
    })
    .slice(0, 3);

  const featuredHighlights =
    distinctHighlights.length > 0
      ? distinctHighlights
      : highlights.filter((h) => h.published).slice(0, 3);

  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';

  const portraitSrc = hero?.profileImage || profile?.profileImage;
  const primaryRoute =
    hero?.primaryCtaLink && hero.primaryCtaLink.startsWith('/')
      ? hero.primaryCtaLink
      : '/projects';

  return (
    <div className="relative overflow-hidden">
      {/* Calm Two-Column Architectural Hero with Dedicated Interactive 3D Window */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20 space-y-12">
        <Hero3DParallaxFrame>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Bio & Actions */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-5 text-center lg:text-left"
            >
              <div className="flex flex-col sm:flex-row lg:justify-start justify-center items-center gap-3.5">
                {portraitSrc && (
                  <motion.div
                    whileHover={{ scale: 1.06, rotateZ: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#e4c8b2] p-0.5 bg-[#fffbf6] shrink-0"
                    style={{
                      boxShadow:
                        '0 14px 28px -10px rgba(74, 53, 38, 0.24), inset 0 1px 0 rgba(255,255,255,0.9)',
                    }}
                  >
                    <img
                      src={portraitSrc}
                      alt={profile?.fullName || 'Muhib Ibn Shams'}
                      className="w-full h-full object-cover rounded-[14px]"
                    />
                  </motion.div>
                )}

                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[var(--app-surface)] border border-[var(--accent-border)] text-[var(--accent-primary)] text-xs font-medium tracking-wide">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>
                    {homeCustom?.customKicker?.trim() ||
                      'AIUB EEE Undergraduate · Renewable Energy & IoT'}
                  </span>
                </div>
              </div>

              <h1
                className={`text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-tight text-[var(--app-heading)] ${headingEffectClass}`}
                style={{ fontFamily: "'Fraunces', Georgia, serif", ...headingStyle }}
              >
                {homeCustom?.customHeading?.trim() ||
                  hero?.headline ||
                  profile?.fullName ||
                  'Muhib Ibn Shams'}
              </h1>

              <p
                className={`text-base sm:text-lg font-medium text-[var(--accent-primary)] tracking-tight ${subheadingEffectClass}`}
                style={subheadingStyle}
              >
                {homeCustom?.customSubheading?.trim() ||
                  hero?.subtitle ||
                  profile?.professionalTitle ||
                  'Electrical & Electronic Engineering Student'}
              </p>

              <p
                className={`max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-[var(--app-text)] leading-relaxed font-light ${bodyEffectClass}`}
                style={bodyStyle}
              >
                {hero?.description ||
                  profile?.shortBio ||
                  'Specializing in Renewable Energy Systems, Intelligent Power Grids, Solar PV, and Embedded IoT Solutions.'}
              </p>

              {homeCustom?.sectionBannerImage && (
                <div className="pt-1">
                  <figure className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-lg">
                    <img
                      src={homeCustom.sectionBannerImage}
                      alt={homeCustom.sectionBannerCaption || 'Featured Showcase'}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[260px] object-cover"
                    />
                    {homeCustom.sectionBannerCaption && (
                      <figcaption className="px-4 py-2 text-xs font-mono text-[var(--app-muted)] border-t border-[var(--app-border)]">
                        {homeCustom.sectionBannerCaption}
                      </figcaption>
                    )}
                  </figure>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-3 pt-1">
                <Link
                  to={primaryRoute}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl peaceful-btn-primary text-sm font-semibold keep-white"
                >
                  <span>{hero?.primaryCtaText || 'Explore Projects'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {resume?.published !== false && (
                  <Link
                    to="/resume"
                    className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-heading)] border border-[var(--app-border-strong)] text-sm font-semibold transition-all"
                  >
                    <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
                    <span>{hero?.secondaryCtaText || 'Resume (PDF)'}</span>
                  </Link>
                )}

                <Link
                  to="/user-panel"
                  className={`w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                    isDay
                      ? 'bg-[#e7f0eb]/92 hover:bg-[#d8e7df] text-[#356152] border-[#9bbcaf]'
                      : 'bg-[#2a3832]/90 hover:bg-[#35463f] text-[#b4d6c8] border-[#4f7f6e]/50'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>3D Studio</span>
                </Link>
              </div>
            </motion.div>

            {/* Right Framed Interactive 3D Engineering Stage (Clear & Unobscured) */}
            {studio?.show3d && (
              <div className="lg:col-span-6">
                <EngineeringStudioCanvas
                  activeModel={studio.activeModel}
                  onSelectModel={studio.setActiveModel}
                  autoShuffle={studio.autoShuffle}
                  onToggleAutoShuffle={studio.toggleAutoShuffle}
                  inspectMode={studio.inspectMode}
                  onToggleInspectMode={studio.toggleInspectMode}
                  heightClass="h-[360px] sm:h-[420px] lg:h-[465px]"
                />
              </div>
            )}
          </div>
        </Hero3DParallaxFrame>

        {/* Clean Key Stats Grid (Zero overlap with 3D controls) */}
        <Stagger3DGrid className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stagger3DItem>
            <Tilt3DCard maxTilt={6} accentColor="#d17b56">
              <div className="peaceful-card-3d h-full p-5 sm:p-6 rounded-2xl text-center sm:text-left">
                <span className="block text-xl sm:text-2xl font-bold text-[var(--accent-primary)] whitespace-nowrap">
                  B.Sc. EEE
                </span>
                <span className="text-xs text-[var(--app-muted)] mt-1 block">
                  {profile?.cgpa || 'CGPA: 3.30 / 4.00'}
                </span>
              </div>
            </Tilt3DCard>
          </Stagger3DItem>

          <Stagger3DItem>
            <Tilt3DCard maxTilt={6} accentColor="#4f7f6e">
              <div className="peaceful-card-3d h-full p-5 sm:p-6 rounded-2xl text-center sm:text-left">
                <span className="block text-xl sm:text-2xl font-bold text-[var(--accent-secondary)]">
                  SSRN Preprint
                </span>
                <span className="text-xs text-[var(--app-muted)] font-mono mt-1 block">
                  Renewable Energy · 2026
                </span>
              </div>
            </Tilt3DCard>
          </Stagger3DItem>

          <Stagger3DItem>
            <Tilt3DCard maxTilt={6} accentColor="#d17b56">
              <div className="peaceful-card-3d h-full p-5 sm:p-6 rounded-2xl text-center sm:text-left">
                <span className="block text-2xl sm:text-3xl font-bold text-[var(--accent-primary)]">
                  {publishedProjects.length}
                </span>
                <span className="text-xs text-[var(--app-muted)] font-mono mt-1 block">
                  Hardware &amp; Web Projects
                </span>
              </div>
            </Tilt3DCard>
          </Stagger3DItem>

          <Stagger3DItem>
            <Tilt3DCard maxTilt={6} accentColor="#4f7f6e">
              <div className="peaceful-card-3d h-full p-5 sm:p-6 rounded-2xl text-center sm:text-left">
                <span className="block text-2xl sm:text-3xl font-bold text-[var(--accent-secondary)]">
                  AIUB
                </span>
                <span className="text-xs text-[var(--app-muted)] font-mono mt-1 block">
                  Dept. of EEE · Dhaka
                </span>
              </div>
            </Tilt3DCard>
          </Stagger3DItem>
        </Stagger3DGrid>
      </section>

      {/* Core Engineering Focus Section */}
      <section className="py-16 border-t border-[var(--app-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2.5 mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)]">
              Disciplines
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--app-heading)]">
              Core Engineering Focus
            </h2>
            <p className="text-[var(--app-text)] max-w-2xl mx-auto text-sm sm:text-base">
              Bridging embedded hardware prototyping, power system simulation, and clean web applications.
            </p>
          </div>

          <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {(publishedServices.length > 0 ? publishedServices : []).map((srv, idx) => {
              const Icon =
                srv.icon?.toLowerCase() === 'sun'
                  ? Sun
                  : srv.icon?.toLowerCase() === 'zap'
                  ? Zap
                  : Cpu;
              return (
                <Stagger3DItem key={srv.id || srv.title || idx}>
                  <Tilt3DCard
                    maxTilt={6}
                    accentColor={idx % 2 === 0 ? '#d17b56' : '#4f7f6e'}
                  >
                    <div className="peaceful-card-3d h-full p-7 rounded-3xl space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-primary)]">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-semibold text-[var(--app-heading)]">
                        {srv.title}
                      </h3>
                      <p className="text-[var(--app-text)] text-sm leading-relaxed">
                        {srv.description}
                      </p>
                      {srv.features && srv.features.length > 0 && (
                        <ul className="space-y-1.5 pt-3 border-t border-[var(--app-border)]">
                          {srv.features.map((feat, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-center gap-2 text-xs font-mono text-[var(--app-muted)]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-secondary)] flex-shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Tilt3DCard>
                </Stagger3DItem>
              );
            })}
          </Stagger3DGrid>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-3">
          <div>
            <span className="text-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider">
              Selected Builds
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--app-heading)] mt-1">
              Featured Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center space-x-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>All {publishedProjects.length} Projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {featuredProjects.map((project, pIdx) => (
            <Stagger3DItem key={project.id || project.slug}>
              <OrbitalProjectCard
                accentColor={pIdx === 1 ? '#4f7f6e' : '#d17b56'}
              >
                <div className="peaceful-card-3d h-full rounded-3xl overflow-hidden flex flex-col group">
                  <RealProjectCover
                    src={project.coverImage}
                    alt={project.title}
                    category={project.category}
                    heightClass="h-52"
                    hideOverlayBadge
                  />

                  <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span className="inline-block text-[11px] font-mono text-[var(--accent-secondary)]">
                        {project.category}
                      </span>
                      <h3 className="text-lg font-semibold text-[var(--app-heading)] group-hover:text-[var(--accent-primary)] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-[var(--app-text)] text-sm line-clamp-3 leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--app-border)] flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 2).map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-mono text-[var(--app-muted)] bg-[var(--app-surface-muted)] px-2 py-0.5 rounded-md"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </OrbitalProjectCard>
            </Stagger3DItem>
          ))}
        </Stagger3DGrid>
      </section>

      {/* Distinct Career Highlights Section (Non-duplicated milestones) */}
      {featuredHighlights.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" />
                <span>LinkedIn &amp; Career Spotlight</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--app-heading)] mt-1">
                Highlights
              </h2>
            </div>
            <Link
              to="/highlights"
              className="inline-flex items-center space-x-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>View All Highlights</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredHighlights.map((hl, idx) => {
              const realMedia =
                hl.mediaImage && !isPlaceholderOrAiImage(hl.mediaImage)
                  ? normalizeRealMediaUrl(hl.mediaImage)
                  : '';
              return (
                <Stagger3DItem key={hl.id || hl.title || idx}>
                  <Tilt3DCard
                    maxTilt={6}
                    accentColor={idx % 2 === 0 ? '#d17b56' : '#4f7f6e'}
                  >
                    <article className="peaceful-card-3d h-full rounded-3xl overflow-hidden flex flex-col">
                      {realMedia && (
                        <RealProjectCover
                          src={realMedia}
                          alt={hl.title}
                          category={hl.category}
                          heightClass="h-44"
                          hideOverlayBadge
                        />
                      )}
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-border)]">
                              {hl.pinned && <Pin className="w-3 h-3" />}
                              <span>{hl.category}</span>
                            </span>
                            <span className="text-[var(--app-muted)]">{hl.publishedDate}</span>
                          </div>
                          <h3 className="text-lg font-semibold text-[var(--app-heading)] leading-snug">
                            {hl.title}
                          </h3>
                          <p className="text-sm text-[var(--app-text)] line-clamp-3 leading-relaxed">
                            {hl.summary || hl.postText}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[var(--app-border)] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-mono">
                            {hl.impressions && (
                              <span className="inline-flex items-center gap-1 text-[var(--accent-secondary)]">
                                <TrendingUp className="w-3.5 h-3.5" />
                                <span>{hl.impressions}</span>
                              </span>
                            )}
                            {typeof hl.reactions === 'number' && (
                              <span className="inline-flex items-center gap-1 text-[var(--app-muted)]">
                                <ThumbsUp className="w-3 h-3" />
                                <span>{hl.reactions}</span>
                              </span>
                            )}
                            {!hl.impressions && typeof hl.reactions !== 'number' && (
                              <span className="text-[var(--app-muted)] truncate max-w-[160px]">
                                {hl.sourceLabel}
                              </span>
                            )}
                          </div>

                          {hl.sourceUrl ? (
                            <a
                              href={hl.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <Link
                              to="/highlights"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                            >
                              <span>Read</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </Tilt3DCard>
                </Stagger3DItem>
              );
            })}
          </Stagger3DGrid>
        </section>
      )}

      {/* Admin Custom Extra Blocks for Home */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <SectionExtraBlocks sectionKey="home" />
      </div>

      {/* Research & Publications Preview */}
      {publishedResearch.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
          <div className="flex items-center justify-between mb-10 gap-3">
            <div>
              <span className="text-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider">
                Academic Work
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--app-heading)] mt-1">
                Research Publication
              </h2>
            </div>
            <Link
              to="/research"
              className="inline-flex items-center space-x-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>View Details</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <Stagger3DGrid className="grid grid-cols-1 gap-6">
            {publishedResearch.slice(0, 2).map((res, idx) => (
              <Stagger3DItem key={res.id || res.title || idx}>
                <Tilt3DCard maxTilt={4}>
                  <div className="peaceful-card-3d p-7 sm:p-8 rounded-3xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-mono bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/25">
                        {res.researchArea}
                      </span>
                      <span className="text-xs font-mono text-[var(--app-muted)]">
                        {res.publicationDate}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--app-heading)]">
                      {res.title}
                    </h3>
                    <p className="text-[var(--app-text)] text-sm leading-relaxed">
                      {res.abstract}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--app-border)] text-xs font-mono text-[var(--app-muted)]">
                      <span>Authors: {res.authors}</span>
                      <span className="text-[var(--accent-primary)]">
                        {res.journalOrConference}
                      </span>
                    </div>
                  </div>
                </Tilt3DCard>
              </Stagger3DItem>
            ))}
          </Stagger3DGrid>
        </section>
      )}
    </div>
  );
}
