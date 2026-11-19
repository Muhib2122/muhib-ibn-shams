/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArrowRight, Search } from 'lucide-react';
import {
  OrbitalProjectCard,
  Stagger3DGrid,
  Stagger3DItem,
} from '../ui/Motion3DPrimitives';
import {
  SectionExtraBlocks,
  SectionHeaderStyled,
  useSectionCustomization,
} from './SectionStudioRenderer';

const ORBITAL_PALETTES = [
  { primary: '#38bdf8', secondary: '#22d3ee' },
  { primary: '#10b981', secondary: '#34d399' },
  { primary: '#f59e0b', secondary: '#fb923c' },
  { primary: '#818cf8', secondary: '#c084fc' },
];

export default function Projects() {
  const { projects } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('projects');
  const publishedProjects = projects.filter((p) => p.published);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    ...Array.from(new Set(publishedProjects.map((p) => p.category))),
  ];

  const filteredProjects = publishedProjects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technologies.some((t) =>
        t.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="relative py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-x-clip">
      <SectionHeaderStyled
        sectionKey="projects"
        defaultKicker="Engineering Portfolio"
        defaultHeading="Projects & Prototypes"
        defaultSubheading="Explore my electrical engineering hardware builds, solar tracking systems, IoT data loggers, and 3D telemetry applications."
        className="max-w-3xl"
      />

      {/* Search and Filter Controls */}
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects or technologies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-950/90 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 keep-white'
                  : 'bg-gray-950/85 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Orbital Hover Animated Projects Grid */}
      <Stagger3DGrid className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-9">
        {filteredProjects.map((project, index) => {
          const palette = ORBITAL_PALETTES[index % ORBITAL_PALETTES.length];
          return (
            <Stagger3DItem key={project.id || project.slug}>
              <OrbitalProjectCard
                accentColor={palette.primary}
                secondaryColor={palette.secondary}
              >
                <div className="portfolio-card h-full rounded-3xl bg-gray-950/92 border border-gray-800 overflow-hidden hover:border-blue-500/50 transition-all flex flex-col group shadow-2xl">
                  <div className="relative h-60 overflow-hidden bg-gray-950">
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full text-xs font-mono bg-blue-950/95 text-blue-300 border border-blue-500/30 keep-white">
                        {project.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                        {project.title}
                      </h3>
                      <p
                        className={`text-gray-400 text-sm line-clamp-3 leading-relaxed font-light ${bodyEffectClass}`}
                        style={bodyStyle}
                      >
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-800/80 space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-mono text-gray-300 bg-gray-800/80 px-2.5 py-1 rounded-md border border-gray-700/50"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="w-full inline-flex items-center justify-center space-x-2 py-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/20 transition-all"
                      >
                        <span>View Project Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </OrbitalProjectCard>
            </Stagger3DItem>
          );
        })}
      </Stagger3DGrid>

      <SectionExtraBlocks sectionKey="projects" />
    </div>
  );
}
