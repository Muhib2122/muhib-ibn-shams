/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, GraduationCap, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import type { EducationData, ExperienceData, ResearchData } from '../../types';

interface OrbitalJourneyDialProps {
  education: EducationData[];
  experience: ExperienceData[];
  research: ResearchData[];
}

interface JourneyMilestone {
  year: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  route: string;
}

/**
 * Interactive Circular Orbital Journey Dial (2018 → 2028)
 * inspired by Video 1 (@SL.DEVSPACE) unifying Education & Experience cleanly.
 */
export default function OrbitalJourneyDial({
  education,
  experience,
  research,
}: OrbitalJourneyDialProps) {
  const milestones = useMemo<JourneyMilestone[]>(() => {
    const primaryEdu = education[0];
    const hscEdu = education.find((e) => /hsc|higher secondary/i.test(e.degree));
    const sscEdu = education.find(
      (e) => !/higher/i.test(e.degree) && /\bssc\b|secondary school/i.test(e.degree),
    );
    const csaExp = experience.find((e) => /customer support/i.test(e.position));
    const butexExp = experience.find((e) => /butex/i.test(e.organization));
    const primaryRes = research[0];

    return [
      {
        year: '2018',
        title: sscEdu?.degree || 'SSC Science & Student Leadership',
        subtitle: sscEdu?.institution || 'Police Lines School and College, Rangpur',
        description:
          'Started Secondary School Certificate in Science (GPA 4.78 / 5.00) and served as Assistant Discipline Secretary organizing school & debate events.',
        tag: 'Foundation · PLSCR',
        route: '/education',
      },
      {
        year: '2020',
        title: hscEdu?.degree || 'HSC — Science (Dinajpur Board)',
        subtitle: hscEdu?.institution || 'Police Lines School and College, Rangpur',
        description:
          'Completed Higher Secondary Science (2020–2022, GPA 4.78 / 5.00) focusing on Physics, Higher Mathematics, and foundational electronics.',
        tag: 'Pre-Engineering',
        route: '/education',
      },
      {
        year: '2024',
        title: primaryEdu?.degree || 'B.Sc. in Electrical & Electronic Engineering',
        subtitle: `${primaryEdu?.institution || 'AIUB'} · ${csaExp?.position || 'Customer Support Assistant'}`,
        description:
          'Began undergraduate EEE studies at AIUB (CGPA: 3.30 / 4.00) alongside remote international Customer Support & KYC Operations experience.',
        tag: 'AIUB EEE & Remote Work',
        route: '/experience',
      },
      {
        year: '2025',
        title: butexExp?.position || 'Hardware Prototypes & BUTEX Convocation',
        subtitle: 'AIUB EEE Labs · Bangladesh University of Textiles (BUTEX)',
        description:
          'Built single-axis Arduino solar tracker & sensor data loggers in lab while serving on the Seating Management Team at BUTEX 1st Convocation.',
        tag: 'Labs & Leadership',
        route: '/experience',
      },
      {
        year: '2026',
        title: primaryRes ? 'Published SSRN Energy Preprint & Embedded Studio' : 'Research & IoT Builds',
        subtitle: 'SSRN DOI: 10.2139/ssrn.7740778 · FaceBot ESP32 & 9-Bus Simulink',
        description:
          primaryRes?.title ||
          'Co-authored survey paper on Bangladesh energy security and renewable solar feasibility while shipping ESP32, Simulink, and web engineering projects.',
        tag: 'Research & Engineering',
        route: '/research',
      },
      {
        year: '2028',
        title: 'B.Sc. in EEE Expected Completion',
        subtitle: 'American International University-Bangladesh (AIUB)',
        description:
          'Advancing toward specialization in renewable energy integration, power systems analysis, and practical embedded IoT automation.',
        tag: 'Horizon · Dhaka',
        route: '/resume',
      },
    ];
  }, [education, experience, research]);

  const [selectedIdx, setSelectedIdx] = useState<number>(4); // Default highlight: 2026
  const active = milestones[Math.min(selectedIdx, milestones.length - 1)];

  // Arc geometry on a 300x300 SVG dial (sweep from -135deg to +135deg)
  const radius = 114;
  const cx = 150;
  const cy = 150;

  return (
    <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Interactive Semicircular Year Dial */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-[300px] h-[300px] sm:w-[320px] sm:h-[320px] select-none">
            <svg viewBox="0 0 300 300" className="w-full h-full overflow-visible">
              {/* Soft Ambient Outer Ring */}
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="var(--app-border)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />

              {/* Active Highlight Arc */}
              {milestones.map((m, idx) => {
                const startDeg = -140;
                const endDeg = 140;
                const angleDeg =
                  startDeg + ((endDeg - startDeg) * idx) / Math.max(milestones.length - 1, 1);
                const rad = ((angleDeg - 90) * Math.PI) / 180;
                const px = cx + radius * Math.cos(rad);
                const py = cy + radius * Math.sin(rad);
                const lx = cx + (radius + 24) * Math.cos(rad);
                const ly = cy + (radius + 24) * Math.sin(rad);
                const isActive = idx === selectedIdx;

                return (
                  <g
                    key={m.year}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer group"
                  >
                    <line
                      x1={cx}
                      y1={cy}
                      x2={px}
                      y2={py}
                      stroke={isActive ? 'var(--accent-primary)' : 'transparent'}
                      strokeOpacity={0.28}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={px}
                      cy={py}
                      r={isActive ? 9 : 5.5}
                      fill={isActive ? 'var(--accent-primary)' : 'var(--app-surface-solid)'}
                      stroke={isActive ? 'var(--accent-primary)' : 'var(--app-border-strong)'}
                      strokeWidth="2"
                      className="transition-all duration-300"
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className={`text-[11px] font-mono transition-colors ${
                        isActive
                          ? 'fill-[var(--accent-primary)] font-bold'
                          : 'fill-[var(--app-muted)] group-hover:fill-[var(--app-heading)]'
                      }`}
                    >
                      {m.year}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Centerpiece Active Year */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent-secondary)]">
                Timeline
              </span>
              <motion.span
                key={active.year}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="text-5xl sm:text-6xl font-semibold text-[var(--app-heading)] tracking-tight"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {active.year}
              </motion.span>
              <span className="text-[11px] font-mono text-[var(--app-muted)] mt-1">
                {selectedIdx + 1} / {milestones.length}
              </span>
            </div>
          </div>

          {/* Year Pill Stepper */}
          <div className="flex flex-wrap justify-center gap-1.5 mt-4">
            {milestones.map((m, idx) => (
              <button
                key={m.year}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer border ${
                  idx === selectedIdx
                    ? 'peaceful-btn-primary keep-white border-transparent'
                    : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-heading)]'
                }`}
              >
                {m.year}
              </button>
            ))}
          </div>
        </div>

        {/* Right Milestone Editorial Card */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              <Compass className="w-3.5 h-3.5" />
              <span>05 · Journey</span>
            </span>
            <h2
              className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Education &amp; experience
            </h2>
          </div>

          <motion.div
            key={active.year}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="peaceful-card-3d p-7 sm:p-9 rounded-3xl space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-border)]">
                {active.year} · {active.tag}
              </span>
              <span className="text-xs font-mono text-[var(--app-muted)]">
                Verified Milestone
              </span>
            </div>

            <div className="space-y-1.5">
              <h3
                className="text-2xl sm:text-3xl font-semibold text-[var(--app-heading)] leading-snug"
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
              >
                {active.title}
              </h3>
              <p className="text-sm font-medium text-[var(--accent-secondary)]">
                {active.subtitle}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[var(--app-text)] leading-relaxed">
              {active.description}
            </p>

            <div className="pt-4 border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  to="/education"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--app-heading)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>Full Education</span>
                </Link>
                <span className="text-[var(--app-border-strong)]">·</span>
                <Link
                  to="/experience"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--app-heading)] hover:text-[var(--accent-secondary)] transition-colors"
                >
                  <Briefcase className="w-4 h-4 text-[var(--accent-secondary)]" />
                  <span>Full Experience</span>
                </Link>
              </div>

              <Link
                to={active.route}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>Open Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
