/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, RotateCw, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { SocialLinkData } from '../../types';
import BrandSocialIcon, { getBrandVisualMeta } from '../ui/BrandSocialIcon';
import { Tilt3DCard } from '../ui/Motion3DPrimitives';

interface StayClose3DShowcaseProps {
  socialLinks: SocialLinkData[];
  portraitSrc: string;
  fullName: string;
  resumePublished: boolean;
}

/**
 * Video 2 (@TAJWARAH 00:25–00:29) + Video 1 Closing Synthesis:
 * - "Stay close" angled glossy 3D tilted website logo cards
 * - Interactive 3D Double-Sided Collector Card ("Systems Builder" ↔ "Master of Craft")
 * - Clean 3-pillar Identity Bento Strip + "Have an idea? Let's build it calmly." CTA
 */
export default function StayClose3DShowcase({
  socialLinks,
  portraitSrc,
  fullName,
  resumePublished,
}: StayClose3DShowcaseProps) {
  const [cardFlipped, setCardFlipped] = useState(false);

  const tiltAngles = [-7, -2, 3, -5, 4, 7];

  return (
    <section
      aria-label="Stay Close 3D Showcase"
      className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)] space-y-20"
    >
      {/* Part A: "Stay close" — 3D Glossy Tilted Website Logo Cards */}
      <div className="text-center space-y-8">
        <div className="space-y-3 max-w-2xl mx-auto">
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
            Explore my verified public channels—or hover and tilt each card below.
          </p>
        </div>

        {/* Angled 3D Brand Card Fan (Video 2 "Stay close" signature) */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 pt-4 text-left"
          style={{ perspective: '1300px' }}
        >
          {socialLinks.map((link, idx) => {
            const meta = getBrandVisualMeta(link.platform, link.url);
            const isMail = link.url.startsWith('mailto:');
            const tiltDeg = tiltAngles[idx % tiltAngles.length];

            return (
              <motion.div
                key={link.id || link.platform}
                initial={{ rotateZ: tiltDeg * 0.45, rotateY: idx % 2 === 0 ? -6 : 6 }}
                whileHover={{
                  y: -12,
                  rotateZ: 0,
                  rotateY: 0,
                  scale: 1.05,
                  zIndex: 20,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <a
                  href={link.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noopener noreferrer'}
                  className="peaceful-card-3d h-full min-h-[146px] p-5 rounded-[24px] flex flex-col justify-between gap-4 group relative overflow-hidden"
                >
                  {/* Glossy diagonal sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-gradient-to-br from-white/35 to-transparent blur-xl opacity-0 group-hover:opacity-100 transition-opacity"
                  />

                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-110 ${meta.badgeBgClass} ${meta.iconColorClass}`}
                  >
                    <BrandSocialIcon
                      platform={link.platform}
                      url={link.url}
                      className="w-5 h-5"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--app-heading)] truncate">
                      {link.platform}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--app-muted)] truncate mt-0.5">
                      {meta.subtitle}
                    </div>
                  </div>
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Part B: 3D Flipping Collector Card + 3-Pillar Bento Summary (Video 2 End Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive 3D Flipping Portrait Card */}
        <div className="lg:col-span-4 flex flex-col items-center gap-3">
          <div
            className="relative w-[270px] h-[380px] cursor-pointer select-none"
            style={{ perspective: '1400px' }}
            onClick={() => setCardFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            aria-label="Flip Muhib Ibn Shams 3D collector card"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCardFlipped((f) => !f);
              }
            }}
          >
            <motion.div
              animate={{ rotateY: cardFlipped ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative w-full h-full"
            >
              {/* FRONT FACE */}
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 rounded-[28px] border-2 border-[#d17b56]/70 bg-[#171311] text-white keep-white p-4 shadow-[0_30px_65px_-18px_rgba(32,20,14,0.65)] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#e8b89a]">
                  <span className="font-bold text-sm">M</span>
                  <span className="uppercase tracking-[0.2em]">EEE · SYSTEMS</span>
                  <span className="font-bold text-sm">M</span>
                </div>

                <div className="relative mx-auto w-44 h-44 rounded-full overflow-hidden border-2 border-[#e8b89a]/80 shadow-lg my-2">
                  <img
                    src={portraitSrc}
                    alt={fullName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="text-center space-y-1 border-t border-white/10 pt-3">
                  <div
                    className="text-lg font-semibold text-white"
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  >
                    {fullName}
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#cbbeb1]">
                    Hardware · Simulink · Web Studio
                  </div>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 rounded-[28px] border-2 border-[#e8b89a]/75 bg-gradient-to-br from-[#1b1714] via-[#261f1b] to-[#1a2923] text-white keep-white p-6 shadow-[0_30px_65px_-18px_rgba(32,20,14,0.65)] flex flex-col items-center justify-center text-center"
              >
                <div className="w-28 h-28 rounded-full border-2 border-dashed border-[#e8b89a]/60 flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-[#e09876]" />
                </div>
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#7eb09b]">
                  AIUB Class of 2028
                </div>
                <div
                  className="text-2xl font-semibold text-white mt-2"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  Built for real impact.
                </div>
                <p className="text-xs text-[#cbbeb1] mt-2 leading-relaxed">
                  Electrical circuits, Simulink power stability, SSRN energy research, and calm interfaces.
                </p>
              </div>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={() => setCardFlipped((f) => !f)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] text-xs font-mono text-[var(--app-muted)] hover:text-[var(--app-heading)] cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>{cardFlipped ? 'Flip to Portrait' : 'Tap Card to Flip in 3D'}</span>
          </button>
        </div>

        {/* Right 3-Pillar Engineering Bento Grid + Direct Actions */}
        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Tilt3DCard maxTilt={5}>
              <div className="peaceful-card-3d rounded-3xl p-6 h-full space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                  01 · Embedded &amp; Control
                </span>
                <h3
                  className="text-xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  I build hardware prototypes.
                </h3>
                <p className="text-xs sm:text-sm text-[var(--app-text)] leading-relaxed">
                  ESP32 captive-portal robotics, dual-axis Arduino solar trackers, and multi-channel sensor loggers.
                </p>
              </div>
            </Tilt3DCard>

            <Tilt3DCard maxTilt={5}>
              <div className="peaceful-card-3d rounded-3xl p-6 h-full space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-secondary)]">
                  02 · Power &amp; SSRN Research
                </span>
                <h3
                  className="text-xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  I model grid resilience.
                </h3>
                <p className="text-xs sm:text-sm text-[var(--app-text)] leading-relaxed">
                  WSCC 9-bus fault studies in Simulink alongside SSRN-indexed renewable energy security analysis.
                </p>
              </div>
            </Tilt3DCard>
          </div>

          <Tilt3DCard maxTilt={4}>
            <div className="peaceful-card-3d rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-lg">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                  Ready for Collaboration
                </span>
                <h3
                  className="text-2xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  Start a conversation or grab my PDF resume.
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full peaceful-btn-primary text-sm font-semibold keep-white"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {resumePublished && (
                  <Link
                    to="/resume"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-sm font-semibold text-[var(--app-heading)] transition-colors"
                  >
                    <Download className="w-4 h-4 text-[var(--accent-secondary)]" />
                    <span>Resume (PDF)</span>
                  </Link>
                )}
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
