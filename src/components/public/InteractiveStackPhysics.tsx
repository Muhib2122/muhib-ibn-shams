/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Hand } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { SkillData } from '../../types';

interface InteractiveStackPhysicsProps {
  skills: SkillData[];
}

interface BallState {
  label: string;
  category: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: 'charcoal' | 'peach' | 'sage' | 'sand';
}

const DEFAULT_STACK_PILLS: Array<{ label: string; category: string; tone: BallState['tone'] }> = [
  { label: 'Arduino', category: 'Embedded', tone: 'charcoal' },
  { label: 'ESP32', category: 'Embedded', tone: 'peach' },
  { label: 'Simulink', category: 'Simulation', tone: 'sage' },
  { label: 'MATLAB', category: 'Simulation', tone: 'sand' },
  { label: 'AutoCAD', category: 'CAD', tone: 'charcoal' },
  { label: 'NI Multisim', category: 'Simulation', tone: 'sand' },
  { label: 'React', category: 'Web', tone: 'peach' },
  { label: 'TypeScript', category: 'Web', tone: 'sage' },
  { label: 'Firebase', category: 'Cloud', tone: 'charcoal' },
  { label: 'VLSI', category: 'EEE', tone: 'sand' },
  { label: 'Tinkercad', category: 'CAD', tone: 'sage' },
  { label: 'Kotlin', category: 'Mobile', tone: 'peach' },
  { label: 'IoT Sensors', category: 'Hardware', tone: 'sand' },
  { label: 'GitHub', category: 'Workflow', tone: 'charcoal' },
  { label: 'KYC Ops', category: 'Support', tone: 'sage' },
  { label: 'Data Logger', category: 'Hardware', tone: 'peach' },
];

function buildStackItems(skills: SkillData[]) {
  // Derive concise clean token bubbles from real published skills + default verified engineering tools
  const seen = new Set<string>();
  const out: Array<{ label: string; category: string; tone: BallState['tone'] }> = [];
  const tones: BallState['tone'][] = ['charcoal', 'peach', 'sage', 'sand'];

  for (const item of DEFAULT_STACK_PILLS) {
    seen.add(item.label.toLowerCase());
    out.push(item);
  }

  skills.forEach((s, i) => {
    const short = s.name.split('—')[0].split('(')[0].split(',')[0].split('&')[0].trim();
    if (short && short.length <= 16 && !seen.has(short.toLowerCase()) && out.length < 18) {
      seen.add(short.toLowerCase());
      out.push({
        label: short,
        category: s.category,
        tone: tones[i % tones.length],
      });
    }
  });

  return out;
}

const TONE_CLASSES: Record<BallState['tone'], string> = {
  charcoal: 'bg-[#241e1b] text-[#faf2e8] border-[#433730] keep-white',
  peach: 'bg-[#d17b56] text-[#fffbf6] border-[#b8633f] keep-white',
  sage: 'bg-[#4f7f6e] text-[#fffbf6] border-[#3d6557] keep-white',
  sand: 'bg-[#f1e4d4] text-[#2b241f] border-[#d6c2ae]',
};

/**
 * Physics-driven interactive badge tray ("The stack, in your hands")
 * inspired by Video 1 (@SL.DEVSPACE) with real drag, throw, gravity, and elastic bounce.
 */
export default function InteractiveStackPhysics({ skills }: InteractiveStackPhysicsProps) {
  const prefersReduced = useReducedMotion();
  const stackItems = useMemo(() => buildStackItems(skills), [skills]);

  const containerRef = useRef<HTMLDivElement>(null);
  const ballsRef = useRef<BallState[]>([]);
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dragRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
  } | null>(null);
  const [dropSeed, setDropSeed] = useState(0);
  const [activeNote, setActiveNote] = useState<string>('Drag or toss any skill sphere');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReduced) return;

    const initBalls = () => {
      const width = Math.max(el.clientWidth, 320);
      const cols = Math.max(3, Math.floor(width / 110));
      ballsRef.current = stackItems.map((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const r = item.label.length > 9 ? 44 : 38;
        const spacing = width / (cols + 0.5);
        return {
          ...item,
          r,
          x: Math.min(width - r - 8, Math.max(r + 8, spacing * (col + 0.75) + (Math.random() - 0.5) * 18)),
          y: 28 + row * 68 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 1.8,
          vy: Math.random() * 0.6,
        };
      });
    };

    initBalls();

    let rafId = 0;
    const gravity = 0.24;
    const restitution = 0.58;
    const friction = 0.992;

    const step = () => {
      const width = Math.max(el.clientWidth, 320);
      const height = Math.max(el.clientHeight, 260);
      const balls = ballsRef.current;

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (dragRef.current && dragRef.current.index === i) {
          continue;
        }

        b.vy += gravity;
        b.vx *= friction;
        b.vy *= friction;
        b.x += b.vx;
        b.y += b.vy;

        // Walls & floor
        if (b.x - b.r < 6) {
          b.x = 6 + b.r;
          b.vx = Math.abs(b.vx) * restitution;
        } else if (b.x + b.r > width - 6) {
          b.x = width - 6 - b.r;
          b.vx = -Math.abs(b.vx) * restitution;
        }

        if (b.y - b.r < 6) {
          b.y = 6 + b.r;
          b.vy = Math.abs(b.vy) * restitution;
        } else if (b.y + b.r > height - 6) {
          b.y = height - 6 - b.r;
          b.vy = -Math.abs(b.vy) * restitution;
          if (Math.abs(b.vy) < 0.35) b.vy = 0;
          b.vx *= 0.95;
        }
      }

      // Circle-circle collisions (2 solver passes for stability)
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i];
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distSq = dx * dx + dy * dy;
            const minDist = a.r + b.r + 3;
            if (distSq > 0.001 && distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) * 0.5;

              const aPinned = dragRef.current?.index === i;
              const bPinned = dragRef.current?.index === j;

              if (!aPinned) {
                a.x -= nx * overlap * (bPinned ? 2 : 1);
                a.y -= ny * overlap * (bPinned ? 2 : 1);
              }
              if (!bPinned) {
                b.x += nx * overlap * (aPinned ? 2 : 1);
                b.y += ny * overlap * (aPinned ? 2 : 1);
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const impulse = -(1 + restitution) * velAlongNormal * 0.5;
                if (!aPinned) {
                  a.vx -= impulse * nx;
                  a.vy -= impulse * ny;
                }
                if (!bPinned) {
                  b.vx += impulse * nx;
                  b.vy += impulse * ny;
                }
              }
            }
          }
        }
      }

      // Sync DOM nodes cleanly via GPU translate3d
      for (let i = 0; i < balls.length; i++) {
        const node = nodeRefs.current[i];
        const b = balls[i];
        if (node) {
          node.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [stackItems, prefersReduced, dropSeed]);

  const handlePointerDown = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const container = containerRef.current;
    const b = ballsRef.current[index];
    if (!container || !b) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    dragRef.current = {
      index,
      offsetX: b.x - px,
      offsetY: b.y - py,
      lastX: px,
      lastY: py,
    };
    setActiveNote(`${b.label} · ${b.category}`);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || !container) return;
    const b = ballsRef.current[drag.index];
    if (!b) return;
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    b.vx = Math.max(-14, Math.min(14, (px - drag.lastX) * 0.75));
    b.vy = Math.max(-14, Math.min(14, (py - drag.lastY) * 0.75));
    b.x = Math.max(b.r + 8, Math.min(rect.width - b.r - 8, px + drag.offsetX));
    b.y = Math.max(b.r + 8, Math.min(rect.height - b.r - 8, py + drag.offsetY));
    drag.lastX = px;
    drag.lastY = py;
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-secondary)]">
            <Hand className="w-3.5 h-3.5" />
            <span>05 · Skills &amp; Toolkit</span>
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            The stack, <em className="italic font-normal text-[var(--accent-primary)]">in your hands</em>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-muted)]">
            {activeNote}
          </span>
          <button
            type="button"
            onClick={() => setDropSeed((v) => v + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--app-heading)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Replay Drop</span>
          </button>
          <Link
            to="/skills"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--accent-primary)] hover:underline ml-1"
          >
            <span>All Skills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Physics Playground Tray */}
      {prefersReduced ? (
        <div className="peaceful-card-3d rounded-[32px] p-8 flex flex-wrap justify-center gap-3">
          {stackItems.map((item) => (
            <div
              key={item.label}
              className={`px-4 py-2 rounded-full border text-xs font-semibold ${TONE_CLASSES[item.tone]}`}
            >
              {item.label}
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-[320px] sm:h-[360px] rounded-[32px] border border-[var(--app-border-strong)] bg-[var(--app-surface)] overflow-hidden shadow-inner select-none touch-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 100%, rgba(209, 123, 86, 0.14), transparent 58%)',
          }}
        >
          {stackItems.map((item, idx) => {
            const diameter = item.label.length > 9 ? 88 : 76;
            return (
              <div
                key={item.label}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                onPointerDown={(e) => handlePointerDown(idx, e)}
                style={{
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                  willChange: 'transform',
                  boxShadow:
                    'inset -6px -10px 18px rgba(0,0,0,0.22), inset 6px 8px 14px rgba(255,255,255,0.42), 0 14px 24px -8px rgba(38,24,14,0.34)',
                }}
                className={`absolute top-0 left-0 rounded-full border flex items-center justify-center text-center px-2 text-xs font-semibold cursor-grab active:cursor-grabbing ${TONE_CLASSES[item.tone]}`}
                title={`${item.label} — ${item.category}`}
              >
                <span className="leading-tight break-words drop-shadow-xs">{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
