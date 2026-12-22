/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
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

export default function Achievements() {
  const { certificates, achievements } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('achievements');
  const publishedCerts = certificates.filter((c) => c.published);
  const publishedAch = achievements.filter((a) => a.published);

  return (
    <div className="relative py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="achievements"
        defaultKicker="Credentials & Honors"
        defaultHeading="Certificates & Achievements"
        defaultSubheading="Professional certifications, academic awards, and competition recognitions."
        className="max-w-3xl"
      />

      {/* Certifications Section */}
      <div className="relative z-10 space-y-10">
        <div className="space-y-2">
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
            Credentials
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Certificates & Training
          </h2>
          <p className="text-gray-300 font-light">
            Professional certifications in solar PV system design and
            MATLAB/Simulink engineering.
          </p>
        </div>

        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {publishedCerts.map((cert) => (
            <Stagger3DItem key={cert.id || cert.title}>
              <Tilt3DCard maxTilt={5}>
                <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-950/88 border border-gray-800 hover:border-blue-500/50 transition-all space-y-6 flex flex-col justify-between shadow-xl">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono text-gray-400 bg-gray-950 px-3 py-1 rounded-xl border border-gray-800">
                        {cert.issueDate}
                      </span>
                    </div>

                    {cert.certificateImage && (
                      <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
                        <img
                          src={cert.certificateImage}
                          alt={cert.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover"
                        />
                      </div>
                    )}

                    <h3 className="text-xl font-bold text-white">
                      {cert.title}
                    </h3>
                    <p className="text-blue-400 text-sm font-medium">
                      {cert.issuingOrganization}
                    </p>
                    <p
                      className={`text-gray-300 text-sm leading-relaxed font-light ${bodyEffectClass}`}
                      style={bodyStyle}
                    >
                      {cert.description}
                    </p>
                  </div>

                  {cert.verificationUrl && (
                    <div className="pt-4 border-t border-gray-800">
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 text-xs font-mono text-blue-400 hover:text-blue-300"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          ))}
        </Stagger3DGrid>
      </div>

      {/* Awards & Honors Section */}
      <div className="relative z-10 space-y-10">
        <div className="space-y-2">
          <span className="text-cyan-400 font-mono text-xs uppercase tracking-wider">
            Recognition
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Awards & Honors
          </h2>
          <p className="text-gray-300 font-light">
            Academic awards and competition recognitions.
          </p>
        </div>

        <Stagger3DGrid className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {publishedAch.map((ach) => (
            <Stagger3DItem key={ach.id || ach.title}>
              <Tilt3DCard maxTilt={5} glowColor="rgba(34, 211, 238, 0.18)">
                <div className="portfolio-card h-full p-8 rounded-3xl bg-gray-950/88 border border-gray-800 hover:border-cyan-500/50 transition-all space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Award className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono text-cyan-400 bg-gray-950 px-3 py-1 rounded-xl border border-gray-800">
                      {ach.date}
                    </span>
                  </div>

                  {ach.badgeImage && (
                    <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
                      <img
                        src={ach.badgeImage}
                        alt={ach.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 object-cover"
                      />
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-white">{ach.title}</h3>
                  <p className="text-cyan-400 text-sm font-medium">
                    {ach.organization}
                  </p>
                  <p
                    className={`text-gray-300 text-sm leading-relaxed font-light ${bodyEffectClass}`}
                    style={bodyStyle}
                  >
                    {ach.description}
                  </p>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          ))}
        </Stagger3DGrid>
      </div>

      <SectionExtraBlocks sectionKey="achievements" />
    </div>
  );
}
