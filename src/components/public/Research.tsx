/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FileText, ExternalLink, Calendar, User } from 'lucide-react';
import {
  Stagger3DGrid,
  Stagger3DItem,
  Tilt3DCard,
} from '../ui/Motion3DPrimitives';
import {
  SectionExtraBlocks,
  SectionHeaderStyled,
  useSectionCustomization,
} from './SectionStudioRenderer';
import {
  decodeHtmlEntities,
  dedupeKey,
  isPlaceholderOrAiImage,
  normalizeRealMediaUrl,
} from '../../utils/mediaUrl';

export default function Research() {
  const { research } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('research');
  const publishedResearch = research.filter((r) => r.published);

  return (
    <div className="relative py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="research"
        defaultKicker="Academic Publications"
        defaultHeading="Research & Studies"
        defaultSubheading="Investigations and papers focused on smart microgrids, renewable energy integration, and electrical power distribution."
      />

      <Stagger3DGrid className="relative z-10 space-y-8">
        {publishedResearch.map((res) => {
          const cleanTitle = decodeHtmlEntities(res.title);
          const cleanAbstract = decodeHtmlEntities(res.abstract);
          const safeCover = !isPlaceholderOrAiImage(res.coverImage)
            ? normalizeRealMediaUrl(res.coverImage)
            : '';
          return (
            <Stagger3DItem key={dedupeKey(cleanTitle) || res.id || cleanTitle}>
              <Tilt3DCard maxTilt={4}>
                <div className="portfolio-card p-8 sm:p-10 rounded-3xl bg-gray-950/88 border border-gray-800 hover:border-blue-500/50 transition-all space-y-6 shadow-xl">
                  {safeCover && (
                    <div className="rounded-2xl overflow-hidden border border-gray-800/80 aspect-[16/7] bg-gray-900">
                      <img
                        src={safeCover}
                        alt={cleanTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="px-4 py-1.5 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      {res.researchArea}
                    </span>
                    <div className="flex items-center space-x-2 text-xs font-mono text-gray-400">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span>{res.publicationDate}</span>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {cleanTitle}
                  </h2>

                  <div className="flex items-center space-x-2 text-sm text-blue-400 font-mono">
                    <User className="w-4 h-4" />
                    <span>{res.authors}</span>
                  </div>

                  <p
                    className={`text-gray-300 leading-relaxed font-light text-base ${bodyEffectClass}`}
                    style={bodyStyle}
                  >
                    {cleanAbstract}
                  </p>

                  <div className="pt-6 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm font-mono text-gray-400 bg-gray-950 px-4 py-2 rounded-xl border border-gray-800">
                      {res.journalOrConference}
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {res.doi && (
                        <a
                          href={res.doi.startsWith('http') ? res.doi : `https://doi.org/${res.doi}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/20 transition-all text-sm"
                        >
                          <FileText className="w-4 h-4" />
                          <span>DOI: {res.doi}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {res.externalUrl && (
                        <a
                          href={res.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-400 font-semibold border border-cyan-500/20 transition-all text-sm"
                        >
                          <span>View Paper</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {res.pdfUrl && (
                        <a
                          href={res.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 font-semibold border border-emerald-500/20 transition-all text-sm"
                        >
                          <FileText className="w-4 h-4" />
                          <span>PDF</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          );
        })}
      </Stagger3DGrid>

      <SectionExtraBlocks sectionKey="research" />
    </div>
  );
}
