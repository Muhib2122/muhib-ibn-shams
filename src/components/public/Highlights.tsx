/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Flame,
  ExternalLink,
  Pin,
  TrendingUp,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Calendar,
  Tag,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { HighlightCategory } from '../../types';
import {
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';
import { SectionExtraBlocks, useSectionCustomization } from './SectionStudioRenderer';
import RealProjectCover from '../ui/RealProjectCover';
import { isPlaceholderOrAiImage, normalizeRealMediaUrl } from '../../utils/mediaUrl';

const CATEGORIES: Array<'All' | HighlightCategory> = [
  'All',
  'LinkedIn Post',
  'Research Highlight',
  'Credential Highlight',
  'Engineering Build',
  'Leadership & Event',
];

export default function Highlights() {
  const { highlights, profile } = usePortfolio();
  const {
    custom,
    headingStyle,
    headingEffectClass,
    subheadingStyle,
    subheadingEffectClass,
    bodyStyle,
    bodyEffectClass,
  } = useSectionCustomization('highlights');

  const [activeCategory, setActiveCategory] = useState<'All' | HighlightCategory>('All');

  const published = useMemo(() => {
    const items = highlights.filter((h) => h.published);
    return [...items].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (a.order || 99) - (b.order || 99);
    });
  }, [highlights]);

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? published
        : published.filter((h) => h.category === activeCategory),
    [published, activeCategory]
  );

  return (
    <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--app-border)] pb-8">
        <div className="space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)]">
            <Flame className="w-3.5 h-3.5" />
            <span>
              {custom?.customKicker?.trim() || 'LinkedIn Posts & Career Highlights'}
            </span>
          </span>
          <h1
            className={`text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] ${headingEffectClass}`}
            style={{ fontFamily: "'Fraunces', Georgia, serif", ...headingStyle }}
          >
            {custom?.customHeading?.trim() || 'Highlights'}
          </h1>
          <p
            className={`text-base sm:text-lg text-[var(--app-text)] leading-relaxed ${subheadingEffectClass}`}
            style={subheadingStyle}
          >
            {custom?.customSubheading?.trim() ||
              'Top LinkedIn updates, published SSRN research milestones, hardware builds, and verified academic highlights.'}
          </p>
        </div>

        <a
          href="https://www.linkedin.com/in/muhib-ibn-shams-main"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl peaceful-btn-primary text-sm font-semibold keep-white self-start lg:self-auto"
        >
          <span>{profile?.fullName?.split(' ')[0] || 'Muhib'} on LinkedIn</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const selected = activeCategory === cat;
          const count =
            cat === 'All'
              ? published.length
              : published.filter((h) => h.category === cat).length;
          if (cat !== 'All' && count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all border ${
                selected
                  ? 'peaceful-btn-primary keep-white border-transparent'
                  : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Highlights Grid */}
      {filtered.length === 0 ? (
        <div className="peaceful-card-3d rounded-3xl p-12 text-center text-sm text-[var(--app-muted)]">
          No highlights published in this category yet.
        </div>
      ) : (
        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((item, idx) => {
            const hasStats =
              Boolean(item.impressions) ||
              typeof item.reactions === 'number' ||
              typeof item.comments === 'number' ||
              typeof item.reposts === 'number';
            const realMedia =
              item.mediaImage && !isPlaceholderOrAiImage(item.mediaImage)
                ? normalizeRealMediaUrl(item.mediaImage)
                : '';
            return (
              <Stagger3DItem key={item.id || item.title || idx}>
                <Tilt3DCard
                  maxTilt={6.5}
                  accentColor={idx % 2 === 0 ? '#d17b56' : '#4f7f6e'}
                >
                  <article className="peaceful-card-3d h-full rounded-3xl overflow-hidden flex flex-col">
                    {realMedia && (
                      <RealProjectCover
                        src={realMedia}
                        alt={item.title}
                        category={item.category}
                        heightClass="h-52"
                        hideOverlayBadge
                      />
                    )}

                    <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-border)]">
                            {item.pinned && <Pin className="w-3 h-3" />}
                            <span>{item.category}</span>
                          </span>
                          {item.publishedDate && (
                            <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--app-muted)]">
                              <Calendar className="w-3 h-3" />
                              <span>{item.publishedDate}</span>
                            </span>
                          )}
                        </div>

                        <h2
                          className="text-xl font-semibold text-[var(--app-heading)] leading-snug"
                          style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                        >
                          {item.title}
                        </h2>

                        <p
                          className={`text-sm text-[var(--app-text)] leading-relaxed ${bodyEffectClass}`}
                          style={bodyStyle}
                        >
                          {item.postText || item.summary}
                        </p>

                        {hasStats && (
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
                            {item.impressions && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/30">
                                <TrendingUp className="w-3 h-3" />
                                <span>{item.impressions}</span>
                              </span>
                            )}
                            {typeof item.reactions === 'number' && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)]">
                                <ThumbsUp className="w-3 h-3 text-[var(--accent-primary)]" />
                                <span>{item.reactions}</span>
                              </span>
                            )}
                            {typeof item.comments === 'number' && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)]">
                                <MessageSquare className="w-3 h-3 text-[var(--accent-secondary)]" />
                                <span>{item.comments}</span>
                              </span>
                            )}
                            {typeof item.reposts === 'number' && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)]">
                                <Repeat2 className="w-3 h-3" />
                                <span>{item.reposts}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-[var(--app-border)] flex items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.slice(0, 3).map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--app-surface-muted)] text-[var(--app-muted)]"
                            >
                              <Tag className="w-2.5 h-2.5" />
                              <span>{tag}</span>
                            </span>
                          ))}
                        </div>

                        {item.sourceUrl && (
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              </Stagger3DItem>
            );
          })}
        </Stagger3DGrid>
      )}

      <SectionExtraBlocks sectionKey="highlights" />
    </div>
  );
}
