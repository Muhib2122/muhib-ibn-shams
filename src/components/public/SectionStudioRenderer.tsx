/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortfolioSectionKey, SectionExtraBlock } from '../../types';
import {
  resolveExcelEffectClass,
  resolveExcelTextStyle,
} from '../../utils/excelStyleUtils';
import {
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';

export function useSectionCustomization(sectionKey: PortfolioSectionKey) {
  const { sectionCustomizations } = usePortfolio();
  const custom = sectionCustomizations[sectionKey];

  return {
    custom,
    headingStyle: resolveExcelTextStyle(custom?.headingFormat),
    headingEffectClass: resolveExcelEffectClass(custom?.headingFormat),
    subheadingStyle: resolveExcelTextStyle(custom?.subheadingFormat),
    subheadingEffectClass: resolveExcelEffectClass(custom?.subheadingFormat),
    bodyStyle: resolveExcelTextStyle(custom?.bodyFormat),
    bodyEffectClass: resolveExcelEffectClass(custom?.bodyFormat),
    extraBlocks: (custom?.extraBlocks || [])
      .filter((b) => b.published)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  };
}

interface SectionHeaderStyledProps {
  sectionKey: PortfolioSectionKey;
  defaultKicker: string;
  defaultHeading: string;
  defaultSubheading?: string;
  headingAs?: 'h1' | 'h2';
  className?: string;
}

/**
 * Renders any portfolio section's header with live Admin custom heading,
 * subheading, MS Excel typography (font, size, B/I/U/S, color, fill, border, align, shade),
 * and an optional uploaded Section Banner Picture.
 */
export function SectionHeaderStyled({
  sectionKey,
  defaultKicker,
  defaultHeading,
  defaultSubheading = '',
  headingAs = 'h1',
  className = '',
}: SectionHeaderStyledProps) {
  const {
    custom,
    headingStyle,
    headingEffectClass,
    subheadingStyle,
    subheadingEffectClass,
  } = useSectionCustomization(sectionKey);
  const [bannerBroken, setBannerBroken] = useState(false);

  const kicker = custom?.customKicker?.trim() || defaultKicker;
  const heading = custom?.customHeading?.trim() || defaultHeading;
  const subheading = custom?.customSubheading?.trim() || defaultSubheading;
  const HeadingTag = headingAs;

  const alignClass =
    custom?.headingFormat?.align === 'center'
      ? 'text-center mx-auto'
      : custom?.headingFormat?.align === 'right'
      ? 'text-right ml-auto'
      : '';

  return (
    <div className={`relative z-10 space-y-5 ${alignClass} ${className}`}>
      <div className="space-y-3">
        {kicker && (
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider block">
            {kicker}
          </span>
        )}
        <HeadingTag
          className={`text-4xl sm:text-5xl font-extrabold text-white tracking-tight ${headingEffectClass}`}
          style={headingStyle}
        >
          {heading}
        </HeadingTag>
        {subheading && (
          <p
            className={`text-lg sm:text-xl text-gray-300 font-light leading-relaxed ${subheadingEffectClass}`}
            style={subheadingStyle}
          >
            {subheading}
          </p>
        )}
      </div>

      {/* Optional Uploaded Extra Section Banner Image */}
      {custom?.sectionBannerImage && !bannerBroken && (
        <Tilt3DCard maxTilt={3}>
          <figure className="overflow-hidden rounded-3xl border border-gray-800 bg-gray-950/88 shadow-2xl">
            <img
              src={custom.sectionBannerImage}
              alt={custom.sectionBannerCaption || heading}
              referrerPolicy="no-referrer"
              onError={() => setBannerBroken(true)}
              className="w-full max-h-[380px] object-cover"
            />
            {custom.sectionBannerCaption && (
              <figcaption className="px-5 py-3 text-xs font-mono text-gray-400 border-t border-gray-800/80">
                {custom.sectionBannerCaption}
              </figcaption>
            )}
          </figure>
        </Tilt3DCard>
      )}
    </div>
  );
}

function ExtraBlockCard({ block }: { block: SectionExtraBlock }) {
  const [imgBroken, setImgBroken] = useState(false);
  const headingStyle = resolveExcelTextStyle(block.headingStyle);
  const headingEffect = resolveExcelEffectClass(block.headingStyle);
  const bodyStyle = resolveExcelTextStyle(block.bodyStyle);
  const bodyEffect = resolveExcelEffectClass(block.bodyStyle);

  const hasImage = Boolean(block.imageUrl && !imgBroken);
  const pos = block.imagePosition || 'left';
  const isHorizontal = hasImage && (pos === 'left' || pos === 'right');

  return (
    <Tilt3DCard maxTilt={5}>
      <article className="portfolio-card rounded-3xl bg-gray-950/90 border border-gray-800 hover:border-blue-500/45 overflow-hidden shadow-xl transition-colors">
        {hasImage && (pos === 'top' || pos === 'banner') && (
          <div className="relative bg-gray-900 overflow-hidden">
            <img
              src={block.imageUrl}
              alt={block.imageCaption || block.heading || 'Section visual'}
              referrerPolicy="no-referrer"
              onError={() => setImgBroken(true)}
              className={`w-full object-cover ${
                pos === 'banner' ? 'max-h-[420px]' : 'h-64 sm:h-72'
              }`}
            />
            {block.imageCaption && (
              <div className="px-5 py-2 text-xs font-mono text-gray-300 bg-gray-950/85 border-t border-gray-800">
                {block.imageCaption}
              </div>
            )}
          </div>
        )}

        <div
          className={
            isHorizontal
              ? 'grid grid-cols-1 md:grid-cols-12 items-stretch'
              : 'p-6 sm:p-8 space-y-4'
          }
        >
          {isHorizontal && pos === 'left' && (
            <div className="md:col-span-5 bg-gray-900 relative min-h-[220px]">
              <img
                src={block.imageUrl}
                alt={block.imageCaption || block.heading || 'Section visual'}
                referrerPolicy="no-referrer"
                onError={() => setImgBroken(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div
            className={
              isHorizontal
                ? 'md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3'
                : 'space-y-3'
            }
          >
            {block.subheading && (
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 block">
                {block.subheading}
              </span>
            )}
            {block.heading && (
              <h3
                className={`text-2xl sm:text-3xl font-bold text-white tracking-tight ${headingEffect}`}
                style={headingStyle}
              >
                {block.heading}
              </h3>
            )}
            {block.bodyText && (
              <p
                className={`text-sm sm:text-base text-gray-300 leading-relaxed whitespace-pre-line font-light ${bodyEffect}`}
                style={bodyStyle}
              >
                {block.bodyText}
              </p>
            )}
            {isHorizontal && block.imageCaption && (
              <span className="text-xs font-mono text-gray-400 pt-2 block">
                {block.imageCaption}
              </span>
            )}
          </div>

          {isHorizontal && pos === 'right' && (
            <div className="md:col-span-5 bg-gray-900 relative min-h-[220px]">
              <img
                src={block.imageUrl}
                alt={block.imageCaption || block.heading || 'Section visual'}
                referrerPolicy="no-referrer"
                onError={() => setImgBroken(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {block.imageUrl && imgBroken && (
            <div className="px-6 py-4 flex items-center gap-2 text-xs font-mono text-gray-500 border-t border-gray-800">
              <ImageIcon className="w-4 h-4" />
              <span>Custom visual could not be loaded. Update image in Admin Section Studio.</span>
            </div>
          )}
        </div>
      </article>
    </Tilt3DCard>
  );
}

/**
 * Renders all Admin-configured extra picture + heading + styled text blocks for a given section.
 */
export function SectionExtraBlocks({
  sectionKey,
  className = '',
}: {
  sectionKey: PortfolioSectionKey;
  className?: string;
}) {
  const { extraBlocks } = useSectionCustomization(sectionKey);

  if (extraBlocks.length === 0) return null;

  return (
    <Stagger3DGrid className={`relative z-10 space-y-6 ${className}`}>
      {extraBlocks.map((block) => (
        <Stagger3DItem key={block.id}>
          <ExtraBlockCard block={block} />
        </Stagger3DItem>
      ))}
    </Stagger3DGrid>
  );
}
