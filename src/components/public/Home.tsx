/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Compass,
  Download,
  ExternalLink,
  Maximize2,
  ShieldCheck,
  Shuffle,
  Sparkles,
  User,
} from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveThemeMode } from '../../utils/themeUtils';
import { Tilt3DCard } from '../ui/Motion3DPrimitives';
import HeroParticleStage, {
  HERO_TRIO_PRESETS,
  getHeroTrioMeta,
} from '../3d/HeroParticleStage';
import EngineeringRoom3D from '../3d/EngineeringRoom3D';
import EngineeringStudioCanvas from '../3d/EngineeringStudioCanvas';
import ArchPortal3DZoom from './ArchPortal3DZoom';
import Showcase3DDeck from './Showcase3DDeck';
import InteractiveStackPhysics from './InteractiveStackPhysics';
import OrbitalJourneyDial from './OrbitalJourneyDial';
import StayClose3DShowcase from './StayClose3DShowcase';
import {
  SectionExtraBlocks,
  useSectionCustomization,
} from './SectionStudioRenderer';
import type { PublicStudioContextValue } from './PublicLayout';
import { isPlaceholderOrAiImage, normalizeRealMediaUrl } from '../../utils/mediaUrl';

export default function Home() {
  const {
    hero,
    profile,
    projects,
    skills,
    education,
    experience,
    research,
    certificates,
    achievements,
    socialLinks,
    resume,
    siteSettings,
  } = usePortfolio();

  const studio = useOutletContext<PublicStudioContextValue | undefined>();
  const prefersReduced = useReducedMotion();
  const [heroView, setHeroView] = useState<'portrait' | '3d'>('portrait');
  const [trioIdx, setTrioIdx] = useState<number>(0);
  const [activeCredTab, setActiveCredTab] = useState<'certificates' | 'research'>('certificates');
  const [previewCertIdx, setPreviewCertIdx] = useState<number>(0);

  useEffect(() => {
    if (prefersReduced || studio?.autoShuffle === false) return;
    const intervalMs = Math.max(5, Math.min(45, siteSettings?.shuffleIntervalSec || 8)) * 1000;
    const timer = window.setInterval(() => {
      setTrioIdx((prev) => (prev + 1) % HERO_TRIO_PRESETS.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [prefersReduced, studio?.autoShuffle, siteSettings?.shuffleIntervalSec]);

  const activeTrioMeta = getHeroTrioMeta(trioIdx);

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
    publishedProjects.filter((p) => p.featured).length >= 4
      ? publishedProjects.filter((p) => p.featured)
      : publishedProjects;
  const publishedSkills = skills.filter((s) => s.published);
  const publishedEdu = education.filter((e) => e.published);
  const publishedExp = experience.filter((e) => e.published);
  const publishedResearch = research.filter((r) => r.published);
  const publishedCerts = certificates.filter((c) => c.published);
  const publishedAch = achievements.filter((a) => a.published);
  const visibleSocialLinks = socialLinks.filter((l) => l.published !== false);

  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';

  const portraitSrc = hero?.profileImage || profile?.profileImage || '/images/muhib-profile.jpg';
  const primaryRoute =
    hero?.primaryCtaLink && hero.primaryCtaLink.startsWith('/')
      ? hero.primaryCtaLink
      : '/projects';

  // Floating Hero preview thumbnails for 3D Z-depth mouse parallax (Video 1)
  const floatCardOneImg = publishedProjects[0]?.coverImage
    ? normalizeRealMediaUrl(publishedProjects[0].coverImage)
    : '/images/real/facebot-web-real.png';
  const floatCardTwoImg = publishedProjects[1]?.coverImage
    ? normalizeRealMediaUrl(publishedProjects[1].coverImage)
    : '/images/real/solar-tracker-aiub.jpg';

  const pxRaw = useMotionValue(0);
  const pyRaw = useMotionValue(0);
  const pxSpring = useSpring(pxRaw, { stiffness: 120, damping: 24 });
  const pySpring = useSpring(pyRaw, { stiffness: 120, damping: 24 });

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    pxRaw.set(nx * 24);
    pyRaw.set(ny * 18);
  };

  const activeCert =
    publishedCerts[Math.min(previewCertIdx, Math.max(0, publishedCerts.length - 1))];
  const activeCertImg =
    activeCert && !isPlaceholderOrAiImage(activeCert.certificateImage)
      ? normalizeRealMediaUrl(activeCert.certificateImage)
      : '';

  return (
    <div className="relative overflow-x-clip">
      {/* ===================================================================
          CHAPTER 01 — WebGL Three.js Particle Horizon + 3D Depth Portrait Hero
         =================================================================== */}
      <section
        onPointerMove={handleHeroPointerMove}
        className="relative min-h-[82vh] flex items-center overflow-hidden"
      >
        {/* True Three.js 3D Engineering Trio (Wind Turbine, EV Car, Solar PV Tracker...) */}
        <HeroParticleStage trioIndex={trioIdx} />

        {/* Subtle editorial scrim so Hero typography remains sharp over 3D silhouettes */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1] ${
            isDay
              ? 'bg-gradient-to-r from-[#fbf5ee]/82 via-[#fbf5ee]/45 to-transparent'
              : 'bg-gradient-to-r from-[#161311]/82 via-[#161311]/45 to-transparent'
          }`}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Identity */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--app-surface)]/92 backdrop-blur-md border border-[var(--accent-border)] text-[var(--accent-primary)] text-xs font-mono tracking-wider uppercase shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {homeCustom?.customKicker?.trim() ||
                    'Dhaka, Bangladesh · AIUB EEE · 3D Studio'}
                </span>
              </div>

              <h1
                className={`text-4xl sm:text-6xl xl:text-[4.3rem] font-semibold tracking-tight leading-[1.06] text-[var(--app-heading)] ${headingEffectClass}`}
                style={{ fontFamily: "'Fraunces', Georgia, serif", ...headingStyle }}
              >
                {homeCustom?.customHeading?.trim() ? (
                  homeCustom.customHeading.trim()
                ) : (
                  <>
                    Electrical &amp; Web{' '}
                    <em className="italic font-normal text-[var(--accent-primary)]">
                      Systems Builder.
                    </em>
                  </>
                )}
              </h1>

              <p
                className={`text-base sm:text-lg font-medium text-[var(--accent-secondary)] ${subheadingEffectClass}`}
                style={subheadingStyle}
              >
                {homeCustom?.customSubheading?.trim() ||
                  hero?.subtitle ||
                  profile?.professionalTitle}
              </p>

              <p
                className={`max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-[var(--app-text)] leading-relaxed font-light ${bodyEffectClass}`}
                style={bodyStyle}
              >
                {hero?.description ||
                  profile?.shortBio ||
                  'Designing Arduino/ESP32 hardware prototypes, 9-bus Simulink studies, and calm full-stack web apps.'}
              </p>

              {homeCustom?.sectionBannerImage && (
                <figure className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-md">
                  <img
                    src={homeCustom.sectionBannerImage}
                    alt={homeCustom.sectionBannerCaption || 'Featured Showcase'}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[240px] object-cover"
                  />
                  {homeCustom.sectionBannerCaption && (
                    <figcaption className="px-4 py-2 text-xs font-mono text-[var(--app-muted)] border-t border-[var(--app-border)]">
                      {homeCustom.sectionBannerCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-3 pt-1">
                <Link
                  to={primaryRoute}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full peaceful-btn-primary text-sm font-semibold keep-white"
                >
                  <span>{hero?.primaryCtaText || 'Explore Work'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                {resume?.published !== false && (
                  <Link
                    to="/resume"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[var(--app-surface)]/92 backdrop-blur-md hover:bg-[var(--app-surface-muted)] text-[var(--app-heading)] border border-[var(--app-border-strong)] text-sm font-semibold transition-all"
                  >
                    <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
                    <span>{hero?.secondaryCtaText || 'Resume (PDF)'}</span>
                  </Link>
                )}

                <Link
                  to="/user-panel"
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border text-sm font-semibold transition-all ${
                    isDay
                      ? 'bg-[#e7f0eb]/92 hover:bg-[#d8e7df] text-[#356152] border-[#9bbcaf]'
                      : 'bg-[#2a3832]/90 hover:bg-[#35463f] text-[#b4d6c8] border-[#4f7f6e]/50'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>3D Studio</span>
                </Link>
              </div>

              {/* Compact Live 3D Backdrop Model Trio Pill (Solar, EV Car, Wind Turbine... across 24 Models) */}
              <div className="pt-1 flex justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() => setTrioIdx((prev) => (prev + 1) % HERO_TRIO_PRESETS.length)}
                  className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] hover:border-[var(--accent-primary)] text-[11px] font-mono text-[var(--app-muted)] transition-colors cursor-pointer"
                  title="Cycle 3D background Trio across all 24 engineering models"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span className="text-[var(--app-heading)] font-semibold">
                    3D Backdrop:
                  </span>
                  <span>
                    {activeTrioMeta.map((m) => m.label).join(' · ')}
                  </span>
                  <span className="text-[10px] text-[var(--accent-secondary)]">
                    ({trioIdx + 1}/{HERO_TRIO_PRESETS.length})
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Right 3D Portrait Depth Stage OR 24-Model Apparatus Toggle */}
            <div className="lg:col-span-6 space-y-3.5">
              {studio?.show3d && (
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--app-surface)]/92 backdrop-blur-md border border-[var(--app-border)]">
                    <button
                      type="button"
                      onClick={() => setHeroView('portrait')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        heroView === 'portrait'
                          ? 'peaceful-btn-primary keep-white'
                          : 'text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Portrait</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroView('3d')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        heroView === '3d'
                          ? 'peaceful-btn-primary keep-white'
                          : 'text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D Apparatus</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => studio.setInspectMode(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)]/92 backdrop-blur-md hover:border-[var(--accent-primary)] text-xs font-mono text-[var(--app-heading)] transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    <span>3D View</span>
                  </button>
                </div>
              )}

              {heroView === '3d' && studio?.show3d ? (
                <EngineeringStudioCanvas
                  activeModel={studio.activeModel}
                  onSelectModel={studio.setActiveModel}
                  autoShuffle={studio.autoShuffle}
                  onToggleAutoShuffle={studio.toggleAutoShuffle}
                  inspectMode={studio.inspectMode}
                  onToggleInspectMode={studio.toggleInspectMode}
                  heightClass="h-[380px] sm:h-[440px]"
                />
              ) : (
                <div
                  className="relative h-[380px] sm:h-[440px] flex items-center justify-center"
                  style={{ perspective: '1400px' }}
                >
                  {/* Floating Left Card tilted in true 3D space */}
                  {!prefersReduced && (
                    <motion.div
                      style={{
                        x: pxSpring,
                        y: pySpring,
                        rotateY: 16,
                        rotateZ: -7,
                        transformStyle: 'preserve-3d',
                      }}
                      className="hidden sm:block absolute left-0 top-6 w-44 h-32 rounded-2xl overflow-hidden border border-[var(--app-border-strong)] shadow-2xl bg-[var(--app-surface-solid)] z-0 opacity-95"
                    >
                      <img
                        src={floatCardOneImg}
                        alt="FaceBot ESP32 preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  )}

                  {/* Floating Right Card tilted in true 3D space */}
                  {!prefersReduced && (
                    <motion.div
                      style={{
                        x: pxSpring,
                        y: pySpring,
                        rotateY: -16,
                        rotateZ: 7,
                        transformStyle: 'preserve-3d',
                      }}
                      className="hidden sm:block absolute right-0 bottom-8 w-44 h-32 rounded-2xl overflow-hidden border border-[var(--app-border-strong)] shadow-2xl bg-[var(--app-surface-solid)] z-0 opacity-95"
                    >
                      <img
                        src={floatCardTwoImg}
                        alt="Arduino Solar Tracker preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  )}

                  {/* Center Framed Portrait */}
                  <Tilt3DCard
                    maxTilt={7}
                    className="relative z-10 w-[275px] sm:w-[325px] h-[360px] sm:h-[410px]"
                  >
                    <div className="peaceful-card-3d w-full h-full rounded-[32px] overflow-hidden p-2 bg-[var(--app-surface-solid)]">
                      <div className="relative w-full h-full rounded-[24px] overflow-hidden">
                        <img
                          src={portraitSrc}
                          alt={profile?.fullName || 'Muhib Ibn Shams'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#1b1714]/88 via-[#1b1714]/45 to-transparent text-white keep-white">
                          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e8b89a]">
                            B.Sc. EEE · AIUB
                          </div>
                          <div className="text-base font-semibold text-white mt-0.5">
                            {profile?.fullName || 'Muhib Ibn Shams'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>

                  {/* Keep Fullscreen 3D View portal mountable even while on Portrait tab */}
                  {studio?.show3d && studio.inspectMode && (
                    <EngineeringStudioCanvas
                      activeModel={studio.activeModel}
                      onSelectModel={studio.setActiveModel}
                      autoShuffle={studio.autoShuffle}
                      onToggleAutoShuffle={studio.toggleAutoShuffle}
                      inspectMode={studio.inspectMode}
                      onToggleInspectMode={studio.toggleInspectMode}
                      heightClass="h-[380px] sm:h-[440px]"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          CHAPTER 02 — Scroll-Scrubbed 3D Arch Portal Zoom-Through (Video 1)
         =================================================================== */}
      <ArchPortal3DZoom
        portraitSrc={portraitSrc}
        fullName={profile?.fullName || 'Muhib Ibn Shams'}
        bio={
          profile?.detailedBio ||
          profile?.shortBio ||
          'Undergraduate Electrical & Electronic Engineering student at AIUB building practical Arduino/ESP32 hardware prototypes, power system simulations, and responsive web interfaces.'
        }
        projectsCount={publishedProjects.length}
        certsCount={publishedCerts.length}
        researchCount={publishedResearch.length}
      />

      {/* ===================================================================
          CHAPTER 03 — Three.js 3D Interactive Study & Engineering Room ("COME IN.", Video 2)
         =================================================================== */}
      <EngineeringRoom3D
        portraitSrc={portraitSrc}
        projectsCount={publishedProjects.length}
        certsCount={publishedCerts.length}
        researchTitle={publishedResearch[0]?.title}
        onOpenFullscreenStudio={
          studio?.show3d ? () => studio.setInspectMode(true) : undefined
        }
      />

      {/* ===================================================================
          CHAPTER 04 — Panoramic Curved 3D Cylindrical Project Carousel ("Things I've built")
         =================================================================== */}
      <Showcase3DDeck projects={featuredProjects} />

      {/* ===================================================================
          CHAPTER 05 — Interactive 3D Physics Skill Spheres + Orbital Dial
         =================================================================== */}
      <InteractiveStackPhysics skills={publishedSkills} />

      <OrbitalJourneyDial
        education={publishedEdu}
        experience={publishedExp}
        research={publishedResearch}
      />

      {/* ===================================================================
          CHAPTER 06 — "The numbers." Clean Certificates & Research Ledger
         =================================================================== */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Numeral Display & Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>06 · Recognition</span>
              </span>
              <h2
                className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                The numbers.
              </h2>
            </div>

            <div className="flex items-baseline gap-4">
              <span
                className="text-7xl sm:text-8xl font-semibold text-[var(--accent-primary)] leading-none"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {activeCredTab === 'certificates' ? publishedCerts.length : publishedResearch.length}
              </span>
              <div className="text-sm text-[var(--app-muted)] font-mono">
                <div className="text-[var(--app-heading)] font-semibold">
                  {activeCredTab === 'certificates'
                    ? 'Verified Certificates'
                    : 'Published Research Preprint'}
                </div>
                <div>+ {publishedAch.length} academic &amp; club honors</div>
              </div>
            </div>

            <div className="inline-flex p-1 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)]">
              <button
                type="button"
                onClick={() => setActiveCredTab('certificates')}
                className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                  activeCredTab === 'certificates'
                    ? 'peaceful-btn-primary keep-white'
                    : 'text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                }`}
              >
                Certificates ({publishedCerts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCredTab('research')}
                className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                  activeCredTab === 'research'
                    ? 'peaceful-btn-primary keep-white'
                    : 'text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                }`}
              >
                Research ({publishedResearch.length})
              </button>
            </div>

            {activeCredTab === 'certificates' && activeCertImg && (
              <Tilt3DCard maxTilt={5}>
                <div className="peaceful-card-3d rounded-3xl overflow-hidden p-3 bg-[var(--app-surface-solid)]">
                  <img
                    src={activeCertImg}
                    alt={activeCert?.title || 'Certificate preview'}
                    referrerPolicy="no-referrer"
                    className="w-full h-48 object-contain rounded-2xl bg-[#f7f2eb]"
                  />
                  <div className="pt-2.5 px-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--app-heading)] truncate">
                      {activeCert?.title}
                    </span>
                    {activeCert?.verificationUrl && (
                      <a
                        href={activeCert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent-primary)] font-mono shrink-0 hover:underline"
                      >
                        Verify ↗
                      </a>
                    )}
                  </div>
                </div>
              </Tilt3DCard>
            )}
          </div>

          {/* Right Clean Hairline Ledger Rows */}
          <div className="lg:col-span-7 divide-y divide-[var(--app-border)] border-t border-b border-[var(--app-border)]">
            {activeCredTab === 'certificates'
              ? publishedCerts.map((cert, idx) => (
                  <div
                    key={cert.id || cert.title || idx}
                    onMouseEnter={() => setPreviewCertIdx(idx)}
                    className={`py-4 sm:py-5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                      idx === previewCertIdx ? 'bg-[var(--accent-soft)]/50 rounded-xl px-3' : ''
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono text-[var(--accent-primary)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold text-[var(--app-heading)] truncate">
                          {cert.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--app-muted)] pl-7 truncate">
                        {cert.issuingOrganization}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pl-7 sm:pl-0 shrink-0">
                      <span className="text-xs font-mono text-[var(--app-muted)]">
                        {cert.issueDate}
                      </span>
                      {cert.verificationUrl && (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          <span>Credential</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              : publishedResearch.map((res, idx) => (
                  <div key={res.id || res.title || idx} className="py-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-mono bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/25">
                        {res.researchArea}
                      </span>
                      <span className="text-xs font-mono text-[var(--app-muted)]">
                        {res.publicationDate}
                      </span>
                    </div>
                    <h3
                      className="text-xl font-semibold text-[var(--app-heading)]"
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    >
                      {res.title}
                    </h3>
                    <p className="text-sm text-[var(--app-text)] leading-relaxed">
                      {res.abstract}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-mono text-[var(--app-muted)]">
                      <span>Authors: {res.authors}</span>
                      <div className="flex items-center gap-3">
                        {res.doi && (
                          <a
                            href={`https://doi.org/${res.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--accent-primary)] hover:underline"
                          >
                            DOI: {res.doi} ↗
                          </a>
                        )}
                        <Link
                          to="/research"
                          className="text-[var(--app-heading)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* Admin Custom Extra Blocks for Home */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <SectionExtraBlocks sectionKey="home" />
      </div>

      {/* ===================================================================
          CHAPTER 07 — Stay Close Tilted 3D Cards + Flipping Collector Card (Video 2)
         =================================================================== */}
      <StayClose3DShowcase
        socialLinks={visibleSocialLinks}
        portraitSrc={portraitSrc}
        fullName={profile?.fullName || 'Muhib Ibn Shams'}
        resumePublished={resume?.published !== false}
      />
    </div>
  );
}
