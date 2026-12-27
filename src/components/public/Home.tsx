/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
  Sparkles,
  User,
} from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveThemeMode } from '../../utils/themeUtils';
import { Tilt3DCard } from '../ui/Motion3DPrimitives';
import BrandSocialIcon, { getBrandVisualMeta } from '../ui/BrandSocialIcon';
import EngineeringStudioCanvas from '../3d/EngineeringStudioCanvas';
import Showcase3DDeck from './Showcase3DDeck';
import InteractiveStackPhysics from './InteractiveStackPhysics';
import OrbitalJourneyDial from './OrbitalJourneyDial';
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
  const [activeCredTab, setActiveCredTab] = useState<'certificates' | 'research'>('certificates');
  const [previewCertIdx, setPreviewCertIdx] = useState<number>(0);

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
    publishedProjects.filter((p) => p.featured).length >= 3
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

  // Floating Hero preview thumbnails for gentle mouse parallax (inspired by Video 1)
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
    pxRaw.set(nx * 18);
    pyRaw.set(ny * 14);
  };

  const activeCert = publishedCerts[Math.min(previewCertIdx, Math.max(0, publishedCerts.length - 1))];
  const activeCertImg =
    activeCert && !isPlaceholderOrAiImage(activeCert.certificateImage)
      ? normalizeRealMediaUrl(activeCert.certificateImage)
      : '';

  return (
    <div className="relative overflow-x-clip">
      {/* ===================================================================
          CHAPTER 01 — Calm Editorial Portrait + Floating Previews / 3D Switch
         =================================================================== */}
      <section
        onPointerMove={handleHeroPointerMove}
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Identity */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--app-surface)] border border-[var(--accent-border)] text-[var(--accent-primary)] text-xs font-mono tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {homeCustom?.customKicker?.trim() ||
                  'Hi, I am Muhib Ibn Shams · AIUB EEE'}
              </span>
            </div>

            <h1
              className={`text-4xl sm:text-6xl xl:text-[4.25rem] font-semibold tracking-tight leading-[1.06] text-[var(--app-heading)] ${headingEffectClass}`}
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-heading)] border border-[var(--app-border-strong)] text-sm font-semibold transition-all"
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
          </motion.div>

          {/* Right Portrait Showcase + Floating Thumbnails OR Live 3D View Switch */}
          <div className="lg:col-span-6 space-y-3.5">
            {/* Calm Mode Switcher Pill: Portrait vs Interactive 3D Stage vs Fullscreen 3D View */}
            {studio?.show3d && (
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--app-surface)] border border-[var(--app-border)]">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] hover:border-[var(--accent-primary)] text-xs font-mono text-[var(--app-heading)] transition-colors cursor-pointer"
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
              <div className="relative h-[380px] sm:h-[440px] flex items-center justify-center">
                {/* Subtle Parallax Floating Left Card (Video 1 motif) */}
                {!prefersReduced && (
                  <motion.div
                    style={{ x: pxSpring, y: pySpring }}
                    className="hidden sm:block absolute left-0 top-6 w-40 h-28 rounded-2xl overflow-hidden border border-[var(--app-border-strong)] shadow-xl bg-[var(--app-surface-solid)] -rotate-6 z-0 opacity-90"
                  >
                    <img
                      src={floatCardOneImg}
                      alt="FaceBot ESP32 preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                )}

                {/* Subtle Parallax Floating Right Card */}
                {!prefersReduced && (
                  <motion.div
                    style={{ x: pxSpring, y: pySpring }}
                    className="hidden sm:block absolute right-0 bottom-8 w-44 h-32 rounded-2xl overflow-hidden border border-[var(--app-border-strong)] shadow-xl bg-[var(--app-surface-solid)] rotate-6 z-0 opacity-90"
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
                <Tilt3DCard maxTilt={5} className="relative z-10 w-[275px] sm:w-[325px] h-[360px] sm:h-[410px]">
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

                {/* Still keep fullscreen 3D View portal mountable even while on Portrait tab */}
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
      </section>

      {/* ===================================================================
          CHAPTER 02 — Arch Portal Story & 4 Corner Metrics ("Code/Engineering that earns real results")
         =================================================================== */}
      <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
        <div className="relative py-6 sm:py-10">
          {/* 4 Calm Corner Metrics flanking the central arch (Video 1 pattern) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="peaceful-card-3d rounded-2xl p-4 sm:p-5">
              <div
                className="text-2xl sm:text-3xl font-semibold text-[var(--app-heading)]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                3.30 <span className="text-sm font-normal text-[var(--app-muted)]">/ 4.00</span>
              </div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                AIUB B.Sc. EEE CGPA
              </div>
            </div>

            <div className="peaceful-card-3d rounded-2xl p-4 sm:p-5">
              <div
                className="text-2xl sm:text-3xl font-semibold text-[var(--accent-primary)]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {publishedProjects.length}+
              </div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                Hardware &amp; Web Builds
              </div>
            </div>

            <div className="peaceful-card-3d rounded-2xl p-4 sm:p-5">
              <div
                className="text-2xl sm:text-3xl font-semibold text-[var(--accent-secondary)]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {publishedCerts.length}
              </div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                Verified Certificates
              </div>
            </div>

            <div className="peaceful-card-3d rounded-2xl p-4 sm:p-5">
              <div
                className="text-2xl sm:text-3xl font-semibold text-[var(--app-heading)]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {publishedResearch.length} SSRN
              </div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                Energy Preprint · 2026
              </div>
            </div>
          </div>

          {/* Arch Narrative Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="peaceful-card-3d rounded-t-[80px] sm:rounded-t-[130px] rounded-b-[32px] p-7 sm:p-12 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div className="w-44 h-56 sm:w-52 sm:h-64 rounded-t-[100px] rounded-b-3xl overflow-hidden border-2 border-[var(--accent-border)] shadow-xl bg-[var(--app-surface-solid)]">
                  <img
                    src={portraitSrc}
                    alt={profile?.fullName || 'Muhib Ibn Shams'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="md:col-span-8 space-y-5">
                <span className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                  02 · About Me
                </span>
                <h2
                  className="text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--app-heading)] leading-snug"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  I&apos;m Muhib, turning circuits &amp; code into{' '}
                  <em className="italic font-normal text-[var(--accent-secondary)]">
                    calm, reliable systems.
                  </em>
                </h2>
                <p className="text-sm sm:text-base text-[var(--app-text)] leading-relaxed">
                  {profile?.detailedBio || profile?.shortBio}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[var(--app-border)] text-xs">
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-[var(--app-muted)]">
                      Location
                    </span>
                    <span className="font-semibold text-[var(--app-heading)] mt-0.5 block">
                      Bashundhara, Dhaka
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-[var(--app-muted)]">
                      Timeline
                    </span>
                    <span className="font-semibold text-[var(--app-heading)] mt-0.5 block">
                      2024 – 2028
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-[var(--app-muted)]">
                      Discipline
                    </span>
                    <span className="font-semibold text-[var(--app-heading)] mt-0.5 block">
                      B.Sc. in EEE (AIUB)
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-[var(--app-muted)]">
                      Focus
                    </span>
                    <span className="font-semibold text-[var(--app-heading)] mt-0.5 block">
                      Hardware · Power · Web
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================================================================
          CHAPTER 03 — 3D Tilted Layered Project Deck ("Things I've built")
         =================================================================== */}
      <Showcase3DDeck projects={featuredProjects} />

      {/* ===================================================================
          CHAPTER 04 — Interactive Physics Skill Stack ("The stack, in your hands")
         =================================================================== */}
      <InteractiveStackPhysics skills={publishedSkills} />

      {/* ===================================================================
          CHAPTER 05 — Orbital Year Dial ("Education & experience", 2018 -> 2028)
         =================================================================== */}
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

            {/* Clean Real Certificate Image Preview */}
            {activeCredTab === 'certificates' && activeCertImg && (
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
          CHAPTER 07 — Calm Closing Invitation + Website Cards ("Have an idea? Let's build it calmly.")
         =================================================================== */}
      <section className="py-20 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)] text-center space-y-10">
        <div className="space-y-4 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--accent-secondary)]">
            07 · Stay Close
          </span>
          <h2
            className="text-4xl sm:text-6xl font-semibold tracking-tight text-[var(--app-heading)] leading-tight"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Have an idea? Let&apos;s build it{' '}
            <em className="italic font-normal text-[var(--accent-primary)]">calmly.</em>
          </h2>
          <p className="text-sm sm:text-base text-[var(--app-text)]">
            Open for renewable energy research collaborations, embedded Arduino/ESP32 prototypes, and full-stack engineering roles.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full peaceful-btn-primary text-sm font-semibold keep-white"
            >
              <span>Start a Conversation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {resume?.published !== false && (
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-sm font-semibold text-[var(--app-heading)] transition-colors"
              >
                <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>Resume (PDF)</span>
              </Link>
            )}
          </div>
        </div>

        {/* Calm Website Logo Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 pt-4 text-left">
          {visibleSocialLinks.map((link) => {
            const meta = getBrandVisualMeta(link.platform, link.url);
            const isMail = link.url.startsWith('mailto:');
            return (
              <Tilt3DCard key={link.id || link.platform} maxTilt={8}>
                <a
                  href={link.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noopener noreferrer'}
                  className="peaceful-card-3d h-full p-4 rounded-2xl flex flex-col justify-between gap-3 group"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${meta.badgeBgClass} ${meta.iconColorClass}`}
                  >
                    <BrandSocialIcon
                      platform={link.platform}
                      url={link.url}
                      className="w-5 h-5"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--app-heading)] truncate">
                      {link.platform}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--app-muted)] truncate mt-0.5">
                      {meta.subtitle}
                    </div>
                  </div>
                </a>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
