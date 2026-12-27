/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import type { ProjectData } from '../../types';
import { isPlaceholderOrAiImage, normalizeRealMediaUrl } from '../../utils/mediaUrl';

interface Showcase3DDeckProps {
  projects: ProjectData[];
}

/**
 * Interactive 3D Layered Perspective Card Stack ("Things I've built")
 * inspired by Video 1 (@SL.DEVSPACE) with real verified engineering screenshots.
 */
export default function Showcase3DDeck({ projects }: Showcase3DDeckProps) {
  const showcaseList = projects.slice(0, 6);
  const [activeIdx, setActiveIdx] = useState(0);

  if (showcaseList.length === 0) return null;

  const safeIdx = Math.min(activeIdx, showcaseList.length - 1);
  const current = showcaseList[safeIdx];

  const step = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + showcaseList.length) % showcaseList.length);
  };

  return (
    <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)]">
            <Layers className="w-3.5 h-3.5" />
            <span>03 · Selected Work</span>
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Things I&apos;ve built
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1">
            <button
              type="button"
              onClick={() => step(-1)}
              className="p-2 rounded-xl text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
              aria-label="Previous project card"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-mono text-[var(--app-muted)]">
              {String(safeIdx + 1).padStart(2, '0')} / {String(showcaseList.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              className="p-2 rounded-xl text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
              aria-label="Next project card"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>All {projects.length}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* 3D Layered Perspective Card Stack */}
        <div
          className="lg:col-span-7 relative h-[320px] sm:h-[400px] flex items-center justify-center select-none"
          style={{ perspective: '1600px' }}
        >
          <div className="relative w-full max-w-[540px] h-[270px] sm:h-[340px]">
            {showcaseList.map((proj, idx) => {
              const offset = (idx - safeIdx + showcaseList.length) % showcaseList.length;
              const isFront = offset === 0;
              // Fan trailing cards smoothly backward in 3D space
              const depthOrder = offset <= 3 ? offset : showcaseList.length - offset;
              const translateX = isFront ? 0 : offset <= 3 ? offset * 24 : -22;
              const translateY = isFront ? 0 : depthOrder * -10;
              const translateZ = isFront ? 40 : -depthOrder * 75;
              const rotateY = isFront ? -4 : -13 - depthOrder * 2;
              const opacity = isFront ? 1 : offset <= 3 ? Math.max(0.45, 0.9 - offset * 0.18) : 0;
              const pointerEvents = offset <= 3 ? 'auto' : 'none';

              const imgUrl = !isPlaceholderOrAiImage(proj.coverImage)
                ? normalizeRealMediaUrl(proj.coverImage)
                : '';

              return (
                <motion.button
                  key={proj.slug || proj.title || idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Select ${proj.title}`}
                  animate={{
                    x: translateX,
                    y: translateY,
                    z: translateZ,
                    rotateY,
                    rotateX: isFront ? 1 : 4,
                    scale: isFront ? 1 : Math.max(0.84, 1 - depthOrder * 0.055),
                    opacity,
                  }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.85 }}
                  style={{
                    zIndex: showcaseList.length - depthOrder,
                    transformStyle: 'preserve-3d',
                    pointerEvents,
                  }}
                  className={`absolute inset-0 w-full h-full text-left rounded-[26px] overflow-hidden border transition-shadow cursor-pointer ${
                    isFront
                      ? 'border-[var(--accent-border)] shadow-[0_32px_68px_-18px_rgba(40,28,20,0.34)]'
                      : 'border-[var(--app-border)] shadow-xl'
                  } bg-[var(--app-surface-solid)]`}
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#f6eadc] via-[#efe0cf] to-[#e4ede7] flex flex-col items-center justify-center p-8 text-center">
                      <span className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-secondary)] mb-2">
                        {proj.category}
                      </span>
                      <span
                        className="text-xl sm:text-2xl font-semibold text-[#2b241f]"
                        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                      >
                        {proj.title}
                      </span>
                    </div>
                  )}

                  {/* Subtle bottom bar inside active 3D plate */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-[#1b1714]/90 via-[#1b1714]/55 to-transparent text-white keep-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8b89a]">
                        {proj.category}
                      </span>
                      <span className="text-[11px] font-mono text-white/75">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="text-sm sm:text-base font-semibold truncate mt-0.5 text-white">
                      {proj.title}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Active Spotlight Details & Index Selector */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div
            key={current.slug || current.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="peaceful-card-3d p-7 sm:p-8 rounded-3xl space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/25">
                {current.category}
              </span>
              <span className="text-xs font-mono text-[var(--app-muted)]">
                Featured #{String(safeIdx + 1).padStart(2, '0')}
              </span>
            </div>

            <h3
              className="text-2xl font-semibold text-[var(--app-heading)] leading-snug"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {current.title}
            </h3>

            <p className="text-sm text-[var(--app-text)] leading-relaxed">
              {current.shortDescription}
            </p>

            {current.technologies?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {current.technologies.slice(0, 4).map((tech, tIdx) => (
                  <span
                    key={tIdx}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[var(--app-border)] flex flex-wrap items-center gap-3">
              <Link
                to={`/projects/${current.slug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl peaceful-btn-primary text-xs sm:text-sm font-semibold keep-white"
              >
                <span>Open Case Study</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {current.liveDemoUrl && (
                <a
                  href={current.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface-solid)] text-xs sm:text-sm font-medium text-[var(--app-heading)] hover:border-[var(--accent-primary)] transition-colors"
                >
                  <span>Live Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </motion.div>

          {/* Compact switcher dots */}
          <div className="flex flex-wrap gap-2">
            {showcaseList.map((proj, idx) => (
              <button
                key={proj.slug || idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer border ${
                  idx === safeIdx
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-primary)] font-semibold'
                    : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                }`}
              >
                {String(idx + 1).padStart(2, '0')} · {proj.title.split('—')[0].split('·')[0].trim().slice(0, 18)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
