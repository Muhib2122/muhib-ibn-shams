/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import type { ProjectData } from '../../types';
import { isPlaceholderOrAiImage, normalizeRealMediaUrl } from '../../utils/mediaUrl';

interface Showcase3DDeckProps {
  projects: ProjectData[];
}

/**
 * Full-Width Curved 3D Cylindrical Project Carousel ("Things I've built")
 * Inspired by Video 1 (@SL.DEVSPACE, 00:08–00:12): wide architectural plates arranged
 * along a 3D arc with Z-depth curvature, drag/swipe scrubbing, and active case study bar.
 */
export default function Showcase3DDeck({ projects }: Showcase3DDeckProps) {
  const showcaseList = projects.slice(0, 7);
  const [activeIdx, setActiveIdx] = useState(0);
  const dragStartX = useRef<number | null>(null);

  if (showcaseList.length === 0) return null;

  const total = showcaseList.length;
  const safeIdx = ((activeIdx % total) + total) % total;
  const current = showcaseList[safeIdx];

  const step = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + total) % total);
  };

  // Compute signed shortest circular offset (-total/2 .. +total/2)
  const getSignedOffset = (idx: number) => {
    let diff = idx - safeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      aria-label="3D Curved Selected Work Stage"
      className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)]">
            <Layers className="w-3.5 h-3.5" />
            <span>04 · Selected Work</span>
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Things I&apos;ve built
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] p-1">
            <button
              type="button"
              onClick={() => step(-1)}
              className="p-2 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
              aria-label="Previous project card"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-mono text-[var(--app-muted)]">
              {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              className="p-2 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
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

      {/* Panoramic Dark-Contrast 3D Architectural Stage (Video 1 motif) */}
      <div className="rounded-[34px] border border-[var(--app-border-strong)] bg-[#161311] text-white keep-white overflow-hidden shadow-[0_36px_80px_-26px_rgba(24,18,14,0.58)]">
        {/* Top Stage Bar */}
        <div className="flex items-center justify-between px-6 sm:px-8 pt-6 text-[11px] font-mono uppercase tracking-[0.2em] text-[#cbbeb1]">
          <span>Interactive 3D Cylindrical Gallery</span>
          <span className="hidden sm:inline">Drag or click side plates to rotate</span>
        </div>

        {/* 3D Curved Carousel Track */}
        <div
          onPointerDown={(e) => {
            dragStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragStartX.current === null) return;
            const dx = e.clientX - dragStartX.current;
            dragStartX.current = null;
            if (Math.abs(dx) > 40) {
              step(dx < 0 ? 1 : -1);
            }
          }}
          className="relative h-[300px] sm:h-[380px] flex items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing"
          style={{ perspective: '1650px' }}
        >
          {showcaseList.map((proj, idx) => {
            const offset = getSignedOffset(idx);
            const absOffset = Math.abs(offset);
            const isFront = offset === 0;
            const isVisible = absOffset <= 2;

            // Cylindrical arc math: curved inward on sides (`rotateY` + recessed `translateZ`)
            const xShift = offset * 285;
            const zDepth = isFront ? 90 : -absOffset * 155;
            const rotateY = offset * -24;
            const scale = isFront ? 1 : Math.max(0.74, 1 - absOffset * 0.13);
            const opacity = isFront ? 1 : isVisible ? Math.max(0.42, 0.88 - absOffset * 0.24) : 0;

            const imgUrl = !isPlaceholderOrAiImage(proj.coverImage)
              ? normalizeRealMediaUrl(proj.coverImage)
              : '';

            return (
              <motion.button
                key={proj.slug || proj.title || idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Focus ${proj.title}`}
                animate={{
                  x: xShift,
                  z: zDepth,
                  rotateY,
                  rotateX: isFront ? 0 : 2,
                  scale,
                  opacity,
                }}
                transition={{ type: 'spring', stiffness: 200, damping: 26, mass: 0.9 }}
                style={{
                  zIndex: 20 - absOffset,
                  transformStyle: 'preserve-3d',
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                className={`absolute w-[285px] sm:w-[460px] h-[210px] sm:h-[295px] rounded-[24px] overflow-hidden border text-left cursor-pointer transition-shadow ${
                  isFront
                    ? 'border-[#e8b89a]/65 shadow-[0_32px_70px_-14px_rgba(0,0,0,0.85)]'
                    : 'border-white/15 shadow-2xl'
                } bg-[#211c18]`}
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={proj.title}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#2d2520] via-[#221c18] to-[#1a2923] flex flex-col items-center justify-center p-8 text-center">
                    <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#e09876] mb-2">
                      {proj.category}
                    </span>
                    <span
                      className="text-xl sm:text-2xl font-semibold text-white"
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    >
                      {proj.title}
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-[#110e0c]/95 via-[#110e0c]/60 to-transparent">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#e8b89a]">
                    <span>{proj.category}</span>
                    <span>#{String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-white truncate mt-0.5">
                    {proj.title}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Bottom Active Spotlight Readout Inside Dark Stage */}
        <div className="border-t border-white/10 bg-[#1c1815]/95 px-6 sm:px-8 py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#d17b56]/20 text-[#f4b89a] border border-[#d17b56]/35">
                {current.category}
              </span>
              {current.technologies?.slice(0, 4).map((tech: string) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/8 text-[#ded3c8]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <h3
              className="text-xl sm:text-2xl font-semibold text-white"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#cfc3b7] leading-relaxed">
              {current.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={`/projects/${current.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full peaceful-btn-primary text-xs sm:text-sm font-semibold keep-white"
            >
              <span>Inspect Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {current.liveDemoUrl && (
              <a
                href={current.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <span>Live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Carousel Pill Quick-Jump Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-5">
        {showcaseList.map((proj, idx) => (
          <button
            key={proj.slug || idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
              idx === safeIdx
                ? 'bg-[var(--accent-primary)] text-white keep-white shadow-sm'
                : 'bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-heading)]'
            }`}
          >
            {proj.title.split('—')[0].split(':')[0].trim().slice(0, 20)}
          </button>
        ))}
      </div>
    </section>
  );
}
