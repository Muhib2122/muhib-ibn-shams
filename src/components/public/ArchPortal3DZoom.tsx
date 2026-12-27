/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface ArchPortal3DZoomProps {
  portraitSrc: string;
  fullName: string;
  bio: string;
  projectsCount: number;
  certsCount: number;
  researchCount: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function remap(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = clamp01((v - inMin) / (inMax - inMin));
  return outMin + t * (outMax - outMin);
}

/**
 * Scroll-Scrubbed 3D Arch Portal Fly-Through (Video 1 @SL.DEVSPACE Signature)
 * Deterministic getBoundingClientRect() scroll engine guarantees crisp phase separation:
 *   Phase A (0.00 -> 0.44): Floating 3D metrics + Arch gateway expand and fade cleanly to hidden.
 *   Phase B (0.45 -> 1.00): Editorial About Sanctuary glides into crisp focus with zero ghosting.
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
  const metricsRef = useRef<HTMLDivElement>(null);
  const leftMetricsRef = useRef<HTMLDivElement>(null);
  const rightMetricsRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    let rafId = 0;

    const applyProgress = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const maxScroll = Math.max(rect.height - window.innerHeight, 1);
      const p = clamp01(-rect.top / maxScroll);

      // Layer 2: Flanking 4 perspective metric plates sweep outward & clear by p = 0.42
      if (metricsRef.current && leftMetricsRef.current && rightMetricsRef.current) {
        const mOpacity = p <= 0.25 ? 1 : remap(p, 0.25, 0.42, 1, 0);
        const mFly = remap(p, 0.08, 0.42, 0, 220);
        const mScale = remap(p, 0.08, 0.42, 1, 1.14);
        metricsRef.current.style.opacity = mOpacity.toFixed(3);
        metricsRef.current.style.transform = `scale(${mScale.toFixed(3)})`;
        metricsRef.current.style.visibility = mOpacity <= 0.01 ? 'hidden' : 'visible';
        leftMetricsRef.current.style.transform = `translate3d(${-mFly}px, 0, 0)`;
        rightMetricsRef.current.style.transform = `translate3d(${mFly}px, 0, 0)`;
      }

      // Layer 3: Front Arch Doorway scales up & vanishes completely by p = 0.45
      if (archRef.current) {
        const aScale = remap(p, 0, 0.45, 0.9, 2.65);
        const aOpacity = p <= 0.24 ? 1 : remap(p, 0.24, 0.44, 1, 0);
        archRef.current.style.transform = `scale3d(${aScale.toFixed(3)}, ${aScale.toFixed(3)}, 1)`;
        archRef.current.style.opacity = aOpacity.toFixed(3);
        archRef.current.style.visibility = aOpacity <= 0.01 ? 'hidden' : 'visible';
      }

      // Layer 1: Inner Editorial About Sanctuary enters strictly AFTER p >= 0.45 (zero overlap!)
      if (innerRef.current) {
        const iOpacity = p < 0.45 ? 0 : remap(p, 0.45, 0.68, 0, 1);
        const iScale = remap(p, 0.45, 0.72, 0.92, 1);
        const iY = remap(p, 0.45, 0.72, 28, 0);
        innerRef.current.style.opacity = iOpacity.toFixed(3);
        innerRef.current.style.transform = `translate3d(0, ${iY.toFixed(1)}px, 0) scale(${iScale.toFixed(3)})`;
        innerRef.current.style.visibility = iOpacity <= 0.01 ? 'hidden' : 'visible';
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyProgress);
    };

    applyProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReduced]);

  if (prefersReduced) {
    return (
      <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--app-heading)]">3.30 / 4.00</div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">
              AIUB B.Sc. EEE CGPA
            </div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--accent-primary)]">
              {projectsCount}+
            </div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">
              Hardware &amp; Web Builds
            </div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--accent-secondary)]">
              {certsCount}
            </div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">
              Verified Certificates
            </div>
          </div>
          <div className="peaceful-card-3d rounded-2xl p-5">
            <div className="text-2xl font-semibold text-[var(--app-heading)]">
              {researchCount} SSRN
            </div>
            <div className="text-[11px] font-mono uppercase text-[var(--app-muted)] mt-1">
              Energy Preprint · 2026
            </div>
          </div>
        </div>
        <div className="peaceful-card-3d rounded-t-[90px] rounded-b-[32px] p-8 sm:p-12">
          <h2
            className="text-3xl font-semibold text-[var(--app-heading)]"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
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
        <div
          className="relative w-full max-w-6xl h-full flex items-center justify-center"
          style={{ perspective: '1400px' }}
        >
          {/* LAYER 1: Interior Settled Narrative (Invisible until portal exits at p >= 0.45) */}
          <div
            ref={innerRef}
            style={{ opacity: 0, visibility: 'hidden' }}
            className="relative z-10 w-full max-w-5xl will-change-transform"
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
          </div>

          {/* LAYER 2: Flanking 4 Corner Perspective Metrics */}
          <div
            ref={metricsRef}
            className="pointer-events-none absolute inset-0 z-20 hidden md:flex items-center justify-between px-4 lg:px-8 will-change-transform"
          >
            {/* Left Column Metrics */}
            <div ref={leftMetricsRef} className="space-y-24 w-60 will-change-transform">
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
            </div>

            {/* Right Column Metrics */}
            <div ref={rightMetricsRef} className="space-y-24 w-60 text-right will-change-transform">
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
            </div>
          </div>

          {/* LAYER 3: Front Scaling Arch Portal Doorway */}
          <div
            ref={archRef}
            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none will-change-transform"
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
          </div>
        </div>
      </div>
    </section>
  );
}
