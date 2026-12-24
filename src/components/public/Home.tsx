/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Cpu,
  Zap,
  Sun,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveAccentHex, resolveThemeMode } from '../../utils/themeUtils';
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

export default function Home() {
  const { hero, profile, projects, research, services, resume, siteSettings } =
    usePortfolio();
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

  const themeMode = resolveThemeMode(siteSettings);
  const isDay = themeMode === 'day';
  const accentHex = resolveAccentHex(siteSettings);

  const heroGradient = isDay
    ? 'linear-gradient(to bottom, rgba(251, 245, 238, 0.16) 0%, rgba(251, 245, 238, 0.56) 62%, rgba(251, 245, 238, 0.94) 100%)'
    : themeMode === 'black'
    ? 'linear-gradient(to bottom, rgba(17, 15, 14, 0.16) 0%, rgba(17, 15, 14, 0.54) 60%, rgba(17, 15, 14, 0.92) 100%)'
    : 'linear-gradient(to bottom, rgba(27, 23, 20, 0.16) 0%, rgba(27, 23, 20, 0.52) 60%, rgba(27, 23, 20, 0.9) 100%)';

  const portraitSrc = hero?.profileImage || profile?.profileImage;
  const primaryRoute =
    hero?.primaryCtaLink && hero.primaryCtaLink.startsWith('/')
      ? hero.primaryCtaLink
      : '/projects';

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section floating over persistent full-viewport 24-Model 3D Studio */}
      <section className="relative min-h-[76vh] flex items-start sm:items-center justify-center px-4 sm:px-6 lg:px-8 pt-6 pb-28 sm:pt-8 sm:pb-32">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: heroGradient }}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className={`relative z-10 max-w-5xl mx-auto text-center space-y-4 sm:space-y-4 rounded-[32px] px-4 py-5 sm:px-8 sm:py-6 backdrop-blur-[4px] ${
            isDay ? 'bg-[#fbf5ee]/62' : 'bg-[#1b1714]/50'
          }`}
        >
          <div className="flex flex-col items-center gap-3">
            {portraitSrc && (
              <motion.div
                whileHover={{ scale: 1.07, rotateZ: 1.2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="w-20 h-20 rounded-[22px] overflow-hidden border-2 border-[#e4c8b2] p-0.5 bg-[#fffbf6]"
                style={{
                  boxShadow:
                    '0 18px 34px -12px rgba(74, 53, 38, 0.26), inset 0 1px 0 rgba(255,255,255,0.9)',
                }}
              >
                <img
                  src={portraitSrc}
                  alt={profile?.fullName || 'Muhib Ibn Shams'}
                  className="w-full h-full object-cover rounded-[18px]"
                />
              </motion.div>
            )}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gray-950/85 border border-blue-500/40 text-blue-400 text-xs font-medium tracking-wide peaceful-dock-3d">
              <Cpu className="w-3.5 h-3.5" />
              <span>
                {homeCustom?.customKicker?.trim() ||
                  'AIUB EEE Undergraduate · Renewable Energy & IoT'}
              </span>
            </div>
          </div>

          <h1
            className={`text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-white ${headingEffectClass}`}
            style={{ fontFamily: "'Fraunces', Georgia, serif", ...headingStyle }}
          >
            {homeCustom?.customHeading?.trim() ||
              hero?.headline ||
              profile?.fullName ||
              'Muhib Ibn Shams'}
          </h1>

          <p
            className={`text-base sm:text-xl font-medium text-blue-400 tracking-tight ${subheadingEffectClass}`}
            style={subheadingStyle}
          >
            {homeCustom?.customSubheading?.trim() ||
              hero?.subtitle ||
              profile?.professionalTitle ||
              'Electrical & Electronic Engineering Student'}
          </p>

          <p
            className={`max-w-3xl mx-auto text-sm sm:text-base text-gray-300 leading-relaxed font-light ${bodyEffectClass}`}
            style={bodyStyle}
          >
            {hero?.description ||
              profile?.shortBio ||
              'Specializing in Renewable Energy Systems, Intelligent Power Grids, Solar PV, and Embedded IoT Solutions.'}
          </p>

          {homeCustom?.sectionBannerImage && (
            <div className="max-w-3xl mx-auto pt-2">
              <figure className="overflow-hidden rounded-3xl border border-gray-800 bg-gray-950/90 shadow-2xl">
                <img
                  src={homeCustom.sectionBannerImage}
                  alt={homeCustom.sectionBannerCaption || 'Featured Showcase'}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[340px] object-cover"
                />
                {homeCustom.sectionBannerCaption && (
                  <figcaption className="px-4 py-2 text-xs font-mono text-gray-400 border-t border-gray-800">
                    {homeCustom.sectionBannerCaption}
                  </figcaption>
                )}
              </figure>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              to={primaryRoute}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 px-7 py-3 rounded-2xl peaceful-btn-primary font-semibold keep-white"
            >
              <span>{hero?.primaryCtaText || 'Explore My Work'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/user-panel"
              className={`w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl border font-semibold transition-all ${
                isDay
                  ? 'bg-[#e7f0eb]/92 hover:bg-[#d8e7df] text-[#356152] border-[#9bbcaf]'
                  : 'bg-[#2a3832]/90 hover:bg-[#35463f] text-[#b4d6c8] border-[#4f7f6e]/50'
              }`}
              style={{
                boxShadow: isDay
                  ? '0 10px 24px -12px rgba(79, 127, 110, 0.35), inset 0 1px 0 rgba(255,255,255,0.8)'
                  : '0 10px 24px -12px rgba(0, 0, 0, 0.4)',
              }}
            >
              <Compass className="w-5 h-5" />
              <span>3D User Panel (24 Scenes)</span>
            </Link>

            {resume?.published !== false && (
              <Link
                to="/cv"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 px-7 py-3 rounded-2xl bg-gray-900/90 hover:bg-gray-800 text-gray-200 hover:text-white border border-gray-700/80 font-semibold transition-all"
              >
                <Download className="w-5 h-5 text-[var(--accent-primary)]" />
                <span>{hero?.secondaryCtaText || 'Download CV'}</span>
              </Link>
            )}
          </div>

          {/* 3D Tilt Quick Stats Grid */}
          <Stagger3DGrid className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto">
            <Stagger3DItem>
              <Tilt3DCard maxTilt={6}>
                <div className="portfolio-card h-full p-5 sm:p-6 rounded-2xl bg-gray-950/88 border border-gray-800/90">
                  <span className="block text-2xl sm:text-3xl font-bold text-blue-400 whitespace-nowrap">
                    {profile?.cgpa || '3.28 / 4.00'}
                  </span>
                  <span className="text-xs text-gray-400 mt-1 block">
                    {profile?.cgpa?.includes('/') ? 'Cumulative GPA' : 'CGPA / 4.00'}
                  </span>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>

            <Stagger3DItem>
              <Tilt3DCard maxTilt={9} glowColor="rgba(34, 211, 238, 0.18)">
                <div className="portfolio-card h-full p-6 rounded-2xl bg-gray-950/88 border border-gray-800/90">
                  <span className="block text-3xl sm:text-4xl font-extrabold text-cyan-400">
                    {profile?.completedCredits || '128+'}
                  </span>
                  <span className="text-xs text-gray-400 font-mono mt-1 block">
                    Completed Credits
                  </span>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>

            <Stagger3DItem>
              <Tilt3DCard maxTilt={9}>
                <div className="portfolio-card h-full p-6 rounded-2xl bg-gray-950/88 border border-gray-800/90">
                  <span className="block text-3xl sm:text-4xl font-extrabold text-blue-400">
                    {publishedProjects.length}+
                  </span>
                  <span className="text-xs text-gray-400 font-mono mt-1 block">
                    Hardware Projects
                  </span>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>

            <Stagger3DItem>
              <Tilt3DCard maxTilt={9} glowColor="rgba(34, 211, 238, 0.18)">
                <div className="portfolio-card h-full p-6 rounded-2xl bg-gray-950/88 border border-gray-800/90">
                  <span className="block text-3xl sm:text-4xl font-extrabold text-cyan-400">
                    AIUB
                  </span>
                  <span className="text-xs text-gray-400 font-mono mt-1 block">
                    {profile?.department?.split('(')[0]?.trim() ||
                      'Faculty of Engineering'}
                  </span>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          </Stagger3DGrid>
        </motion.div>
      </section>

      {/* Services / Focus Areas Section (Live synced from Admin Services CMS) */}
      <section className="py-24 bg-gray-950/75 border-t border-b border-gray-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Core Engineering Focus & Services
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Dedicated to pioneering green energy transitions, smart electrical
              infrastructure, and embedded hardware systems.
            </p>
          </div>

          <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {publishedServices.length > 0 ? (
              publishedServices.map((srv, idx) => {
                const Icon =
                  srv.icon?.toLowerCase() === 'sun'
                    ? Sun
                    : srv.icon?.toLowerCase() === 'zap'
                    ? Zap
                    : Cpu;
                return (
                  <Stagger3DItem key={srv.id || srv.title || idx}>
                    <Tilt3DCard maxTilt={7}>
                      <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-900/85 border border-gray-800 hover:border-blue-500/50 transition-all group space-y-5">
                        <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                          <Icon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          {srv.title}
                        </h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                          {srv.description}
                        </p>
                        {srv.features && srv.features.length > 0 && (
                          <ul className="space-y-2 pt-2 border-t border-gray-800/70">
                            {srv.features.map((feat, fIdx) => (
                              <li
                                key={fIdx}
                                className="flex items-center gap-2 text-xs font-mono text-gray-300"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Tilt3DCard>
                  </Stagger3DItem>
                );
              })
            ) : (
              <>
                <Stagger3DItem>
                  <Tilt3DCard maxTilt={7}>
                    <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-900/85 border border-gray-800 hover:border-blue-500/50 transition-all group">
                      <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                        <Sun className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">
                        Renewable Energy & Solar PV
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        Designing optimal photovoltaic arrays, maximum power
                        point tracking, and off-grid/on-grid solar integration
                        systems.
                      </p>
                    </div>
                  </Tilt3DCard>
                </Stagger3DItem>

                <Stagger3DItem>
                  <Tilt3DCard maxTilt={7} glowColor="rgba(34, 211, 238, 0.18)">
                    <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-900/85 border border-gray-800 hover:border-cyan-500/50 transition-all group">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                        <Zap className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">
                        Intelligent Power Grids
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        Analyzing smart microgrid stability, power flow
                        optimization, and distributed energy resource
                        management.
                      </p>
                    </div>
                  </Tilt3DCard>
                </Stagger3DItem>

                <Stagger3DItem>
                  <Tilt3DCard maxTilt={7}>
                    <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-900/85 border border-gray-800 hover:border-blue-500/50 transition-all group">
                      <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                        <Cpu className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">
                        Embedded Systems & IoT
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        Developing firmware for Arduino, ESP32, and sensor
                        telemetry networks for automated electrical monitoring.
                      </p>
                    </div>
                  </Tilt3DCard>
                </Stagger3DItem>
              </>
            )}
          </Stagger3DGrid>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-16">
          <div>
            <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
              Portfolio Showcase
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              Featured Engineering Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="mt-4 sm:mt-0 inline-flex items-center space-x-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-3 gap-9">
          {featuredProjects.map((project, pIdx) => (
            <Stagger3DItem key={project.id || project.slug}>
              <OrbitalProjectCard
                accentColor={pIdx === 1 ? '#10b981' : pIdx === 2 ? '#f59e0b' : '#38bdf8'}
                secondaryColor={pIdx === 1 ? '#34d399' : pIdx === 2 ? '#fb923c' : '#22d3ee'}
              >
                <div className="portfolio-card h-full rounded-3xl bg-gray-900/90 border border-gray-800 overflow-hidden hover:border-blue-500/40 transition-all flex flex-col group">
                  <div className="relative h-56 overflow-hidden bg-gray-950">
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full text-xs font-mono bg-blue-950/95 text-blue-300 border border-blue-500/30 keep-white">
                        {project.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-gray-400 text-sm line-clamp-3 leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 2).map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-mono text-gray-300 bg-gray-800/80 px-2 py-1 rounded-md"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center space-x-1 text-sm font-medium text-blue-400 hover:text-blue-300"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </OrbitalProjectCard>
            </Stagger3DItem>
          ))}
        </Stagger3DGrid>
      </section>

      {/* Admin Custom Extra Picture & Heading Blocks for Home */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <SectionExtraBlocks sectionKey="home" />
      </div>

      {/* Research & Publications Preview */}
      {research.filter((r) => r.published).length > 0 && (
        <section className="py-24 bg-gray-950/75 border-t border-gray-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-16">
              <div>
                <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
                  Academic Work
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
                  Research Publications
                </h2>
              </div>
              <Link
                to="/research"
                className="inline-flex items-center space-x-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
              >
                <span>View Research</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <Stagger3DGrid className="grid grid-cols-1 gap-6">
              {research
                .filter((r) => r.published)
                .slice(0, 2)
                .map((res, idx) => (
                  <Stagger3DItem key={res.id || res.title || idx}>
                    <Tilt3DCard maxTilt={4}>
                      <div className="portfolio-card p-8 rounded-3xl bg-gray-900/85 border border-gray-800 hover:border-blue-500/40 transition-all space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            {res.researchArea}
                          </span>
                          <span className="text-xs font-mono text-gray-400">
                            {res.publicationDate}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          {res.title}
                        </h3>
                        <p className="text-gray-300 text-sm leading-relaxed">
                          {res.abstract}
                        </p>
                        <div className="flex items-center justify-between pt-2 text-xs font-mono text-gray-400">
                          <span>Authors: {res.authors}</span>
                          <span className="text-blue-400">
                            {res.journalOrConference}
                          </span>
                        </div>
                      </div>
                    </Tilt3DCard>
                  </Stagger3DItem>
                ))}
            </Stagger3DGrid>
          </div>
        </section>
      )}
    </div>
  );
}
