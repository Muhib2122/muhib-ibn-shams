/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { GraduationCap, Calendar, CheckCircle } from 'lucide-react';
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

export default function Education() {
  const { education } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('education');
  const publishedEdu = education.filter((e) => e.published);
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  return (
    <div className="relative py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="education"
        defaultKicker="Academic Timeline"
        defaultHeading="Education"
        defaultSubheading="My academic foundation in Electrical and Electronic Engineering at AIUB."
      />

      <Stagger3DGrid className="relative z-10 space-y-8">
        {publishedEdu.map((edu, idx) => {
          const logoKey = edu.id || `${edu.institution}-${idx}`;
          const showLogo = Boolean(edu.campusLogo && !brokenLogos[logoKey]);

          return (
            <Stagger3DItem key={logoKey}>
              <Tilt3DCard maxTilt={4}>
                <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-6 relative overflow-hidden shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      {showLogo ? (
                        <div className="w-16 h-16 rounded-2xl bg-white/95 border border-gray-700/60 flex items-center justify-center shrink-0 overflow-hidden p-1.5 shadow-md">
                          <img
                            src={edu.campusLogo}
                            alt={`${edu.institution} campus logo`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenLogos((prev) => ({
                                ...prev,
                                [logoKey]: true,
                              }))
                            }
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                          <GraduationCap className="w-7 h-7" />
                        </div>
                      )}

                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold text-white">
                          {edu.degree}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                          <span className="text-blue-400 font-medium">
                            {edu.institution}
                          </span>
                          {edu.department && (
                            <>
                              <span
                                className="text-gray-600"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span className="text-gray-400">
                                {edu.department}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-xs font-mono border border-gray-700 shrink-0">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span>
                        {edu.startDate} - {edu.endDate}
                      </span>
                    </div>
                  </div>

                  <p
                    className={`text-gray-300 leading-relaxed font-light ${bodyEffectClass}`}
                    style={bodyStyle}
                  >
                    {edu.description}
                  </p>

                  {edu.achievements && edu.achievements.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-gray-800/80">
                      <h4 className="text-sm font-semibold text-white tracking-wider uppercase font-mono">
                        Key Highlights
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {edu.achievements.map((ach, aIdx) => (
                          <li
                            key={aIdx}
                            className="flex items-start space-x-3 text-sm text-gray-300"
                          >
                            <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          );
        })}
      </Stagger3DGrid>

      <SectionExtraBlocks sectionKey="education" />
    </div>
  );
}
