/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  GraduationCap,
  MapPin,
  Mail,
  Globe,
  Award,
  BookOpen,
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

export default function About() {
  const { profile } = usePortfolio();
  const { bodyStyle, bodyEffectClass } = useSectionCustomization('about');

  return (
    <div className="relative py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 overflow-hidden">
      <SectionHeaderStyled
        sectionKey="about"
        defaultKicker="Professional Profile"
        defaultHeading="About Me"
        defaultSubheading={profile?.shortBio || ''}
        className="max-w-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Profile Image & Quick Facts */}
        <div className="space-y-6">
          <Tilt3DCard maxTilt={6}>
            <div className="relative rounded-3xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
              <img
                src={profile?.profileImage}
                alt={profile?.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-80 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 keep-white">
                <h3 className="text-2xl font-bold text-white">
                  {profile?.fullName}
                </h3>
                <p className="text-blue-300 text-sm font-mono mt-1">
                  {profile?.professionalTitle}
                </p>
              </div>
            </div>
          </Tilt3DCard>

          <Tilt3DCard maxTilt={5}>
            <div className="portfolio-card p-6 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-4">
              <div className="flex items-center space-x-3 text-sm text-gray-300">
                <GraduationCap className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span>{profile?.university}</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-300">
                <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span>{profile?.location}</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-300">
                <Mail className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span>{profile?.email}</span>
              </div>
              {profile?.googleSitesUrl && (
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <Globe className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <a
                    href={profile.googleSitesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline truncate font-mono text-xs"
                  >
                    Google Sites Portfolio
                  </a>
                </div>
              )}
            </div>
          </Tilt3DCard>
        </div>

        {/* Detailed Biography & Academic Focus */}
        <div className="lg:col-span-2 space-y-8">
          <Tilt3DCard maxTilt={4}>
            <div className="portfolio-card p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-6">
              <h2 className="text-2xl font-bold text-white">
                Biography & Background
              </h2>
              <p
                className={`text-gray-300 leading-relaxed font-light whitespace-pre-line ${bodyEffectClass}`}
                style={bodyStyle}
              >
                {profile?.detailedBio}
              </p>
            </div>
          </Tilt3DCard>

          <Stagger3DGrid className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Stagger3DItem>
              <Tilt3DCard maxTilt={7}>
                <div className="portfolio-card h-full p-6 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Academic Standing
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Pursuing a B.Sc. in Electrical and Electronic Engineering (EEE)
                    at AIUB (2024–Present), with SSC &amp; HSC Science completed at
                    Police Lines School and College, Rangpur (GPA 4.78 / 5.00).
                  </p>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>

            <Stagger3DItem>
              <Tilt3DCard maxTilt={7} glowColor="rgba(34, 211, 238, 0.18)">
                <div className="portfolio-card h-full p-6 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Engineering &amp; Research Focus
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Working on Arduino/ESP32 hardware, MATLAB/Simulink fault
                    studies, full-stack web tools, and renewable energy policy
                    research for Bangladesh.
                  </p>
                </div>
              </Tilt3DCard>
            </Stagger3DItem>
          </Stagger3DGrid>
        </div>
      </div>

      <SectionExtraBlocks sectionKey="about" />
    </div>
  );
}
