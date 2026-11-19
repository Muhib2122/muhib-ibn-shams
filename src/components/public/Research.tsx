/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FileText, ExternalLink, Calendar, User } from 'lucide-react';

export default function Research() {
  const { research } = usePortfolio();
  const publishedResearch = research.filter(r => r.published);

  return (
    <div className="relative py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">

      <div className="relative z-10 space-y-4">
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">Academic Publications</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Research & Studies</h1>
        <p className="text-xl text-gray-300 font-light">
          Investigations and papers focused on smart microgrids, renewable energy integration, and electrical power distribution.
        </p>
      </div>

      <div className="relative z-10 space-y-8">
        {publishedResearch.map((res) => (
          <div
            key={res.id || res.title}
            className="p-8 sm:p-10 rounded-3xl bg-gray-950/88 border border-gray-800 hover:border-blue-500/50 transition-all space-y-6 shadow-xl"
          >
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
              {res.title}
            </h2>

            <div className="flex items-center space-x-2 text-sm text-blue-400 font-mono">
              <User className="w-4 h-4" />
              <span>{res.authors}</span>
            </div>

            <p className="text-gray-300 leading-relaxed font-light text-base">
              {res.abstract}
            </p>

            <div className="pt-6 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm font-mono text-gray-400 bg-gray-950 px-4 py-2 rounded-xl border border-gray-800">
                {res.journalOrConference}
              </span>

              {res.doi && (
                <a
                  href={`https://doi.org/${res.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/20 transition-all text-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>DOI: {res.doi}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
