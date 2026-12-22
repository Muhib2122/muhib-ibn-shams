/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Cpu,
  Zap,
  Sun,
  PenTool,
  Code,
  GitBranch,
  Activity,
  CheckCircle2,
} from 'lucide-react';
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

export default function Skills() {
  const { skills } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('skills');
  const publishedSkills = skills.filter((s) => s.published);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    'All',
    'Electrical Engineering',
    'Programming',
    'Embedded Systems',
    'Simulation Tools',
    'Design Tools',
    'Soft Skills',
  ];

  const filteredSkills =
    selectedCategory === 'All'
      ? publishedSkills
      : publishedSkills.filter((s) => s.category === selectedCategory);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun':
        return <Sun className="w-6 h-6 text-yellow-400" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-blue-400" />;
      case 'Microchip':
        return <Cpu className="w-6 h-6 text-cyan-400" />;
      case 'PenTool':
        return <PenTool className="w-6 h-6 text-purple-400" />;
      case 'Code':
        return <Code className="w-6 h-6 text-green-400" />;
      case 'GitBranch':
        return <GitBranch className="w-6 h-6 text-orange-400" />;
      default:
        return <Activity className="w-6 h-6 text-blue-400" />;
    }
  };

  return (
    <div className="relative py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="skills"
        defaultKicker="Technical Arsenal"
        defaultHeading="Skills & Expertise"
        defaultSubheading="Comprehensive technical tools, programming languages, and engineering domains I specialize in."
        className="max-w-2xl"
      />

      {/* Category Filter Tabs */}
      <div className="relative z-10 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 keep-white'
                : 'bg-gray-950/85 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3D Animated Skills Grid */}
      <Stagger3DGrid className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredSkills.map((skill) => (
          <Stagger3DItem key={skill.id || skill.name}>
            <Tilt3DCard maxTilt={7}>
              <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-950/88 border border-gray-800 hover:border-blue-500/50 transition-all space-y-4 flex flex-col justify-between group shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {getIcon(skill.icon)}
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {skill.proficiencyLabel}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                    {skill.name}
                  </h3>

                  <p
                    className={`text-gray-400 text-sm leading-relaxed font-light ${bodyEffectClass}`}
                    style={bodyStyle}
                  >
                    {skill.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs font-mono text-gray-500">
                  <span>{skill.category}</span>
                  <span className="text-cyan-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                </div>
              </div>
            </Tilt3DCard>
          </Stagger3DItem>
        ))}
      </Stagger3DGrid>

      <SectionExtraBlocks sectionKey="skills" />
    </div>
  );
}
