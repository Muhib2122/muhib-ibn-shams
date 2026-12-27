/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface ArchPortal3DZoomProps {
  portraitSrc: string;
  fullName: string;
  bio: string;
  projectsCount: number;
  certsCount: number;
  researchCount: number;
}

/**
 * Scroll-Scrubbed 3D Arch Portal Fly-Through (Video 1 @SL.DEVSPACE Signature)
 * Scrolling zooms past the 4 perspective floating metrics right through the central arch doorway
 * into Muhib's editorial About Sanctuary.
 */
export default function ArchPortal3DZoom({
  portraitSrc,
  fullName,
  bio,
  projectsCount,
  certsCount,
  researchCount,
}: ArchPortal3DZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Outer 4 metric plates fan outward in 3D space as user enters the arch
  const leftFlyX = useTransform(scrollYProgress, [0.08, 0.46], ['0px', '-240px']);
  const rightFlyX = useTransform(scrollYProgress, [0.08, 0.46], ['0px', '240px']);
  const metricsOpacity = useTransform(scrollYProgress, [0.0, 0.12, 0.36, 0.5], [0.88, 1, 0.9, 0]);
  const metricsScale = useTransform(scrollYProgress, [0.08, 0.46], [1, 1.18]);

  // Central arch gateway zooms past the camera and fades cleanly before About card settles
  const archScale = useTransform(scrollYProgress, [0.0, 0.26, 0.54], [0.9, 1.06, 3.8]);
  const archOpacity = useTransform(scrollYProgress, [0.0, 0.34, 0.5], [1, 1, 0]);
  const archPointerEvents = useTransform(scrollYProgress, (v) => (v > 0.48 ? 'none' : 'auto'));

  // Interior narrative room settles cleanly once portal clears
  const innerScale = useTransform(scrollYProgress, [0.46, 0.72, 1], [0.88, 1, 1]);
  const innerOpacity = useTransform(scrollYProgress, [0.46, 0.66, 1], [0, 1, 1]);
  const innerY = useTransform(scrollYProgress, [0.46, 0.72], [32, 0]);

  if (prefersReduced) {
    return (
      <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--app-heading)]">3.30 / 4.00</div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">AIUB B.Sc. EEE CGPA</div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--accent-primary)]">{projectsCount}+</div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">Hardware &amp; Web Builds</div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--accent-secondary)]">{certsCount}</div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">Verified Certificates</div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--app-heading)]">{researchCount} SSRN</div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">Energy Preprint · 2026</div>
          </div>
        </div>
        <div className="peaceful-card-3d rounded-t-[90px] rounded-b-[32px] p-8 sm:p-12">
          <h2 className="text-3xl font-semibold text-[var(--app-heading)]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            I&apos;m Muhib, turning circuits &amp; code into calm, reliable systems.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--app-text)]">{bio}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="About & Results Portal"
      className="relative h-[195vh] border-t border-[var(--app-border)]"
    >
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="relative w-full max-w-6xl h-full flex items-center justify-center" style={{ perspective: '1400px' }}>
          {/* LAYER 1: Interior Settled Narrative (Appears as Arch Zooms Open) */}
          <motion.div
            style={{
              scale: innerScale,
              opacity: innerOpacity,
              y: innerY,
            }}
            className="relative z-10 w-full max-w-5xl"
          >
            <div className="peaceful-card-3d rounded-t-[84px] sm:rounded-t-[130px] rounded-b-[32px] p-6 sm:p-12 bg-[var(--app-surface-solid)]">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-10 items-center">
                <div className="md:col-span-4 flex justify-center">
                  <div className="w-40 h-52 sm:w-52 sm:h-64 rounded-t-[100px] rounded-b-3xl overflow-hidden border-2 border-[var(--accent-border)] shadow-xl bg-[var(--app-surface-solid)]">
                    <img
                      src={portraitSrc}
                      alt={fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-4 sm:space-y-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>02 · About Me</span>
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
                    {bio}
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
            </div>
          </motion.div>

          {/* LAYER 2: Flanking 4 Corner Perspective Metrics */}
          <motion.div
            style={{ opacity: metricsOpacity, scale: metricsScale }}
            className="pointer-events-none absolute inset-0 z-20 hidden md:flex items-center justify-between px-4 lg:px-8"
          >
            {/* Left Column Metrics */}
            <motion.div style={{ x: leftFlyX }} className="space-y-24 w-60">
              <div
                className="peaceful-card-3d rounded-2xl p-5 bg-[var(--app-surface)]"
                style={{ transform: 'rotateY(14deg) rotateX(4deg)' }}
              >
                <div
                  className="text-3xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  3.30 <span className="text-sm font-normal text-[var(--app-muted)]">/ 4.00</span>
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                  AIUB B.Sc. EEE CGPA
                </div>
              </div>

              <div
                className="peaceful-card-3d rounded-2xl p-5 bg-[var(--app-surface)]"
                style={{ transform: 'rotateY(14deg) rotateX(-4deg)' }}
              >
                <div
                  className="text-3xl font-semibold text-[var(--accent-primary)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {projectsCount}+
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                  Hardware &amp; Web Builds
                </div>
              </div>
            </motion.div>

            {/* Right Column Metrics */}
            <motion.div style={{ x: rightFlyX }} className="space-y-24 w-60 text-right">
              <div
                className="peaceful-card-3d rounded-2xl p-5 bg-[var(--app-surface)]"
                style={{ transform: 'rotateY(-14deg) rotateX(4deg)' }}
              >
                <div
                  className="text-3xl font-semibold text-[var(--accent-secondary)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {certsCount}
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                  Verified Certificates
                </div>
              </div>

              <div
                className="peaceful-card-3d rounded-2xl p-5 bg-[var(--app-surface)]"
                style={{ transform: 'rotateY(-14deg) rotateX(-4deg)' }}
              >
                <div
                  className="text-3xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {researchCount} SSRN
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--app-muted)] mt-1">
                  Energy Preprint · 2026
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* LAYER 3: Front Scaling Arch Portal Doorway */}
          <motion.div
            style={{
              scale: archScale,
              opacity: archOpacity,
              pointerEvents: archPointerEvents,
            }}
            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
          >
            <div className="w-[290px] sm:w-[340px] h-[410px] sm:h-[460px] rounded-t-[180px] rounded-b-[28px] border-2 border-[var(--accent-border)] bg-[var(--app-surface-solid)] shadow-[0_40px_90px_-24px_rgba(40,28,20,0.38)] flex flex-col items-center justify-center text-center p-8">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[var(--accent-secondary)] mb-3">
                02 · Portal
              </span>
              <h2
                className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--app-heading)] leading-[1.08]"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                Circuits &amp; code that earn{' '}
                <em className="italic font-normal text-[var(--accent-primary)]">real results.</em>
              </h2>
              <p className="mt-4 text-xs sm:text-sm text-[var(--app-muted)] leading-relaxed max-w-[230px]">
                Keep scrolling to step through the arch into Muhib&apos;s story.
              </p>

              {/* Compact 4 stats pill strip on mobile */}
              <div className="mt-5 grid grid-cols-2 gap-2 md:hidden w-full text-[10px] font-mono">
                <div className="rounded-lg bg-[var(--app-surface-muted)] py-1.5 px-2 text-[var(--app-heading)]">
                  3.30 CGPA
                </div>
                <div className="rounded-lg bg-[var(--app-surface-muted)] py-1.5 px-2 text-[var(--accent-primary)]">
                  {projectsCount}+ Builds
                </div>
                <div className="rounded-lg bg-[var(--app-surface-muted)] py-1.5 px-2 text-[var(--accent-secondary)]">
                  {certsCount} Certs
                </div>
                <div className="rounded-lg bg-[var(--app-surface-muted)] py-1.5 px-2 text-[var(--app-heading)]">
                  {researchCount} SSRN
                </div>
              </div>

              <div className="mt-6 text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                Muhib Ibn Shams ↓
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
