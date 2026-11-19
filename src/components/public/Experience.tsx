/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Briefcase, Calendar } from 'lucide-react';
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

export default function Experience() {
  const { experience } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('experience');
  const publishedExp = experience.filter((e) => e.published);

  return (
    <div className="relative py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="experience"
        defaultKicker="Professional Journey"
        defaultHeading="Experience"
        defaultSubheading="Research roles, laboratory assistantships, and engineering experience."
      />

      <Stagger3DGrid className="relative z-10 space-y-8">
        {publishedExp.map((exp) => (
          <Stagger3DItem key={exp.id || exp.position}>
            <Tilt3DCard maxTilt={4}>
              <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-6 shadow-xl relative">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        {exp.position}
                      </h3>
                      <p className="text-cyan-400 font-medium">
                        {exp.organization}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-xs font-mono border border-gray-700">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span>
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                </div>

                <p
                  className={`text-gray-300 leading-relaxed font-light ${bodyEffectClass}`}
                  style={bodyStyle}
                >
                  {exp.description}
                </p>

                {exp.skillsGained && exp.skillsGained.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-gray-800/80">
                    <h4 className="text-sm font-semibold text-white tracking-wider uppercase font-mono">
                      Skills & Competencies Gained
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {exp.skillsGained.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 rounded-xl text-xs font-mono bg-gray-800 text-gray-200 border border-gray-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Tilt3DCard>
          </Stagger3DItem>
        ))}
      </Stagger3DGrid>

      <SectionExtraBlocks sectionKey="experience" />
    </div>
  );
}
