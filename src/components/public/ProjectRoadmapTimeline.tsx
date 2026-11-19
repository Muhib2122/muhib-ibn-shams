/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ProjectData, ProjectRoadmapPhase } from '../../types';
import { CheckCircle2, Clock, CircleDot, GitCommitHorizontal, Layers } from 'lucide-react';

interface ProjectRoadmapTimelineProps {
  project: ProjectData;
}

function buildFallbackPhases(project: ProjectData): ProjectRoadmapPhase[] {
  const hw = project.hardwareComponents?.slice(0, 3) || [];
  const sw = project.softwareTools?.slice(0, 3) || [];
  const tech = project.technologies?.slice(0, 4) || [];

  return [
    {
      phase: 'Phase 01 · Requirements & System Architecture',
      timeframe: 'Stage 01',
      status: 'completed',
      summary:
        project.objectives ||
        `Defined engineering constraints, performance targets, and subsystem topology for ${project.title}.`,
      deliverables: [
        `${project.category} Spec Sheet`,
        tech[0] ? `${tech[0]} Stack Selection` : 'Architecture Diagram',
      ],
    },
    {
      phase: 'Phase 02 · Modeling & Schematic Design',
      timeframe: 'Stage 02',
      status: 'completed',
      summary:
        sw.length > 0
          ? `Simulated circuit behavior and signal integrity using ${sw.join(', ')} prior to physical assembly.`
          : 'Validated electrical schematics, load budgets, and control parameters in simulation.',
      deliverables: sw.length > 0 ? sw : ['Circuit Schematic', 'Simulation Model'],
    },
    {
      phase: 'Phase 03 · Hardware Integration & Prototyping',
      timeframe: 'Stage 03',
      status: 'completed',
      summary:
        hw.length > 0
          ? `Assembled core hardware bench integrating ${hw.join(', ')} with bench power and sensor calibration.`
          : `Fabricated prototype assembly incorporating ${tech.join(', ') || 'core embedded modules'}.`,
      deliverables: hw.length > 0 ? hw : ['Hardware Prototype', 'Sensor Calibration'],
    },
    {
      phase: 'Phase 04 · Firmware, Telemetry & Control Loop',
      timeframe: 'Stage 04',
      status: 'completed',
      summary:
        project.implementationDetails ||
        'Implemented embedded control routines, real-time data acquisition, and system telemetry interfaces.',
      deliverables: [
        tech.slice(0, 2).join(' + ') || 'Control Firmware',
        'Telemetry Validation',
      ],
    },
    {
      phase: 'Phase 05 · Verification & Performance Benchmarking',
      timeframe: 'Stage 05',
      status: 'completed',
      summary:
        project.results ||
        'Completed end-to-end stress testing, efficiency auditing, and final project documentation.',
      deliverables: ['Benchmark Results', 'Final Technical Report'],
    },
  ];
}

export default function ProjectRoadmapTimeline({ project }: ProjectRoadmapTimelineProps) {
  const phases = useMemo<ProjectRoadmapPhase[]>(() => {
    if (project.roadmapPhases && project.roadmapPhases.length > 0) {
      return project.roadmapPhases;
    }
    return buildFallbackPhases(project);
  }, [project]);

  const [selectedIndex, setSelectedIndex] = useState<number | 'all'>('all');

  const completedCount = phases.filter((p) => p.status === 'completed').length;
  const activeCount = phases.filter((p) => p.status === 'in-progress').length;
  const completionPct =
    phases.length > 0
      ? Math.round(((completedCount + activeCount * 0.5) / phases.length) * 100)
      : 0;

  const visiblePhases =
    selectedIndex === 'all'
      ? phases.map((item, idx) => ({ item, idx }))
      : phases[selectedIndex]
      ? [{ item: phases[selectedIndex], idx: selectedIndex }]
      : [];

  return (
    <section
      aria-label="Project development roadmap"
      className="portfolio-card p-6 sm:p-8 rounded-3xl bg-gray-950/88 border border-gray-800 space-y-6 shadow-xl"
    >
      {/* Header + Progress Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-gray-800">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-400">
            <GitCommitHorizontal className="w-4 h-4" />
            <span>Engineering Lifecycle Roadmap</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Development Phases & Milestones</h2>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 min-w-[200px]">
          <div className="flex items-center justify-between w-full sm:w-auto sm:gap-4 text-xs font-mono">
            <span className="text-gray-400">Lifecycle Progress</span>
            <span className="text-white font-semibold tabular-nums">
              {completedCount} / {phases.length} Complete ({completionPct}%)
            </span>
          </div>
          <div className="w-full sm:w-52 h-2 rounded-full bg-gray-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${completionPct}%`,
                background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
              }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Phase Selector / Horizontal Stepper Track */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedIndex('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
              selectedIndex === 'all'
                ? 'bg-blue-600 text-white border-blue-500 keep-white'
                : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
            }`}
          >
            All Phases ({phases.length})
          </button>

          {phases.map((phase, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={`${phase.phase}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(isSelected ? 'all' : idx)}
                className={`inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 keep-white'
                    : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                }`}
              >
                <span className="font-mono tabular-nums">0{idx + 1}</span>
                <span>·</span>
                <span className="max-w-[140px] truncate">
                  {phase.phase.replace(/^Phase\s*\d+\s*[·:-]?\s*/i, '')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Visual Milestone Stepper Bar */}
        <div className="hidden md:grid gap-2 pt-2" style={{ gridTemplateColumns: `repeat(${phases.length}, minmax(0, 1fr))` }}>
          {phases.map((phase, idx) => {
            const active = selectedIndex === idx;
            const isDone = phase.status === 'completed';
            const isWorking = phase.status === 'in-progress';
            return (
              <button
                key={`node-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(active ? 'all' : idx)}
                className={`group text-left p-3 rounded-2xl border transition-all ${
                  active
                    ? 'bg-blue-500/15 border-blue-500/60'
                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-gray-400 tabular-nums">
                    {phase.timeframe || `Step 0${idx + 1}`}
                  </span>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : isWorking ? (
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <CircleDot className="w-4 h-4 text-gray-500 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                  {phase.phase}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Timeline Feed */}
      <div className="relative pl-6 sm:pl-8 space-y-6 pt-2">
        <div
          aria-hidden="true"
          className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-px bg-gray-800"
        />

        {visiblePhases.map(({ item, idx }) => {
          const isDone = item.status === 'completed';
          const isWorking = item.status === 'in-progress';
          const StatusIcon = isDone ? CheckCircle2 : isWorking ? Clock : CircleDot;
          const statusLabel = isDone ? 'Completed' : isWorking ? 'In Progress' : 'Planned';
          const statusTone = isDone
            ? 'text-emerald-400'
            : isWorking
            ? 'text-amber-400'
            : 'text-gray-400';

          return (
            <div key={`step-${idx}`} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-6 sm:-left-8 top-1.5 w-5 h-5 rounded-full bg-gray-950 border flex items-center justify-center ${
                  isDone
                    ? 'border-emerald-500 text-emerald-400'
                    : isWorking
                    ? 'border-amber-500 text-amber-400'
                    : 'border-gray-700 text-gray-500'
                }`}
              >
                <StatusIcon className="w-3 h-3" />
              </span>

              <div className="p-5 rounded-2xl bg-gray-900/55 border border-gray-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-blue-400 font-semibold tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-gray-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-gray-400">{item.timeframe || `Stage ${idx + 1}`}</span>
                    <span className="text-gray-600" aria-hidden="true">
                      ·
                    </span>
                    <span className={`inline-flex items-center gap-1 font-medium ${statusTone}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusLabel}</span>
                    </span>
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white">
                  {item.phase}
                </h3>

                <p className="text-sm text-gray-300 font-light leading-relaxed">
                  {item.summary}
                </p>

                {item.deliverables && item.deliverables.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 border-t border-gray-800/80 text-xs text-gray-400">
                    <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="font-mono text-gray-500">Deliverables:</span>
                    {item.deliverables.map((deliv, dIdx) => (
                      <React.Fragment key={dIdx}>
                        {dIdx > 0 && (
                          <span className="text-gray-600" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span className="text-gray-200">{deliv}</span>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
