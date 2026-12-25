/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArrowLeft, ExternalLink, Github, Cpu, Wrench, CheckCircle2 } from 'lucide-react';
import ProjectRoadmapTimeline from './ProjectRoadmapTimeline';
import RealProjectCover from '../ui/RealProjectCover';

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { projects, isAdmin } = usePortfolio();

  const project = projects.find((p) => p.slug === slug && (p.published !== false || isAdmin));

  if (!project) {
    return (
      <div className="relative py-32 max-w-3xl mx-auto px-4 text-center space-y-6 overflow-hidden">
        <h1 className="text-3xl font-bold text-white relative z-10">Project Not Found</h1>
        <p className="text-gray-400 relative z-10">The project you are looking for does not exist or has been removed.</p>
        <Link
          to="/projects"
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 relative z-10 keep-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="relative py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 overflow-hidden">

      {/* Back Button */}
      <div className="relative z-10">
        <Link
          to="/projects"
          className="inline-flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>

      {/* Header Info */}
      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-400">
          <span>{project.category}</span>
          {project.featured && (
            <>
              <span className="text-gray-600" aria-hidden="true">·</span>
              <span className="text-cyan-400">Featured Build</span>
            </>
          )}
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
          {project.title}
        </h1>

        <p className="text-xl text-gray-300 font-light leading-relaxed">
          {project.shortDescription}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 pt-2">
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 shadow-lg shadow-blue-600/25 transition-all keep-white"
            >
              <span>Live Demonstration / Source</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gray-950/90 text-gray-200 hover:text-white border border-gray-800 font-semibold transition-all"
            >
              <Github className="w-4 h-4" />
              <span>GitHub Repository</span>
            </a>
          )}
        </div>
      </div>

      {/* Cover Image (Real photos only — calm fallback when none uploaded yet) */}
      <div className="relative z-10 rounded-3xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
        <RealProjectCover
          src={project.coverImage}
          alt={project.title}
          category={project.category}
          heightClass="h-[340px] sm:h-[460px]"
        />
      </div>

      {/* Detailed Description Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12 pt-4">
        <div className="lg:col-span-2 space-y-10">
          <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-4 shadow-xl">
            <h2 className="text-2xl font-bold text-white">Project Overview</h2>
            <p className="text-gray-300 leading-relaxed font-light whitespace-pre-line">
              {project.fullDescription}
            </p>
          </div>

          <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-4 shadow-xl">
            <h2 className="text-2xl font-bold text-white">Objectives & Goals</h2>
            <p className="text-gray-300 leading-relaxed font-light">
              {project.objectives}
            </p>
          </div>

          <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-4 shadow-xl">
            <h2 className="text-2xl font-bold text-white">Implementation Details</h2>
            <p className="text-gray-300 leading-relaxed font-light">
              {project.implementationDetails}
            </p>
          </div>

          <ProjectRoadmapTimeline project={project} />

          <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-4 shadow-xl">
            <h2 className="text-2xl font-bold text-white">Results & Performance</h2>
            <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-200">
              <p className="font-medium leading-relaxed">
                {project.results}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Specs */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-6 shadow-xl">
            <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">Technologies Used</h3>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-xl text-xs font-mono bg-gray-800 text-gray-200 border border-gray-700">
                  {tech}
                </span>
              ))}
            </div>

            {project.hardwareComponents && project.hardwareComponents.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-gray-800">
                <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-blue-400" />
                  <span>Hardware</span>
                </h3>
                <ul className="space-y-2">
                  {project.hardwareComponents.map((hw, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm text-gray-300 font-light">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      <span>{hw}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.softwareTools && project.softwareTools.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-gray-800">
                <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono flex items-center space-x-2">
                  <Wrench className="w-4 h-4 text-cyan-400" />
                  <span>Software Tools</span>
                </h3>
                <ul className="space-y-2">
                  {project.softwareTools.map((sw, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm text-gray-300 font-light">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span>{sw}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gallery Images */}
      {project.galleryImages && project.galleryImages.length > 0 && (
        <div className="relative z-10 space-y-6 pt-8">
          <h2 className="text-2xl font-bold text-white">Project Gallery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {project.galleryImages.map((imgUrl, idx) => (
              <div key={idx} className="rounded-3xl overflow-hidden border border-gray-800 bg-gray-900 shadow-xl">
                <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-72 object-cover hover:scale-105 transition-transform duration-500" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
