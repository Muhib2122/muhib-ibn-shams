/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from 'motion/react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
}

/**
 * Interactive GPU-composited 3D perspective tilt card with spring physics and specular cursor sheen.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
  glowColor = 'rgba(56, 189, 248, 0.16)',
}: Tilt3DCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, nx)));
    mouseY.set(Math.max(0, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className={`relative h-full will-change-transform ${className}`}
      >
        {/* Dynamic specular rim sheen following cursor */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-10"
          style={{
            opacity: hovered ? 1 : 0,
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(360px circle at ${x} ${y}, ${glowColor}, transparent 68%)`
            ),
          }}
        />
        <div className="relative z-[1] h-full">{children}</div>
      </motion.div>
    </div>
  );
}

interface OrbitalProjectCardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
  secondaryColor?: string;
  maxTilt?: number;
}

/**
 * 3D Orbital Animation Project Card powered by Framer Motion.
 * Hovering engages dual inclined 3D elliptical orbital rings with revolving energy satellites,
 * an orbiting luminous rim halo, and spring-damped 3D tilt parallax.
 */
export function OrbitalProjectCard({
  children,
  className = '',
  accentColor = '#38bdf8',
  secondaryColor = '#22d3ee',
  maxTilt = 9,
}: OrbitalProjectCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const smoothX = useSpring(mouseX, { stiffness: 240, damping: 22, mass: 0.55 });
  const smoothY = useSpring(mouseY, { stiffness: 240, damping: 22, mass: 0.55 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const orbitShiftX = useTransform(smoothX, [0, 1], [-10, 10]);
  const orbitShiftY = useTransform(smoothY, [0, 1], [-10, 10]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, nx)));
    mouseY.set(Math.max(0, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1250 }} className="relative h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          y: hovered ? -7 : 0,
          scale: hovered ? 1.018 : 1,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className={`relative h-full rounded-3xl will-change-transform ${className}`}
      >
        {/* 3D Orbital Planes & Revolving Satellite Nodes (Hover Activated) */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              key="orbital-rig"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                x: orbitShiftX,
                y: orbitShiftY,
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute -inset-4 z-20 flex items-center justify-center"
            >
              {/* Primary Inclined 3D Orbital Plane */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: 'rotateX(68deg) rotateY(-16deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
                  className="relative w-[108%] aspect-square rounded-full"
                  style={{
                    border: `1.5px solid ${accentColor}75`,
                    boxShadow: `0 0 18px ${accentColor}35`,
                  }}
                >
                  {/* Leading Satellite Electron */}
                  <span
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: accentColor,
                      boxShadow: `0 0 12px 3px ${accentColor}`,
                    }}
                  />
                  {/* Trailing Counter-Node */}
                  <span
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: secondaryColor,
                      boxShadow: `0 0 10px 2px ${secondaryColor}`,
                    }}
                  />
                </motion.div>
              </div>

              {/* Secondary Counter-Inclined 3D Orbital Plane */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: 'rotateX(-62deg) rotateY(22deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 6.4, repeat: Infinity, ease: 'linear' }}
                  className="relative w-[98%] aspect-square rounded-full"
                  style={{
                    border: `1px dashed ${secondaryColor}66`,
                  }}
                >
                  <span
                    className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: secondaryColor,
                      boxShadow: `0 0 12px 2px ${secondaryColor}`,
                    }}
                  />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Orbiting Conic Edge Energy Aura */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[1.5px] rounded-[inherit] z-0 overflow-hidden"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.24 }}
        >
          <motion.div
            animate={hovered ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-[65%]"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, ${accentColor} 75deg, transparent 155deg, ${secondaryColor} 255deg, transparent 340deg)`,
            }}
          />
        </motion.div>

        {/* Dynamic Cursor Specular Reflection */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-10"
          style={{
            opacity: hovered ? 1 : 0,
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(380px circle at ${x} ${y}, rgba(56, 189, 248, 0.2), transparent 66%)`
            ),
          }}
        />

        {/* Card Content with subtle Z-depth elevation */}
        <div
          className="relative z-[2] h-full rounded-[inherit]"
          style={{ transform: hovered ? 'translateZ(14px)' : 'translateZ(0px)', transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}

interface Page3DTransitionProps {
  children: React.ReactNode;
}

/**
 * Smooth spatial 3D route entrance wrapper for User Panel pages.
 */
export function Page3DTransition({ children }: Page3DTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.994 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="will-change-transform"
    >
      {children}
    </motion.div>
  );
}

interface Stagger3DGridProps {
  children: React.ReactNode;
  className?: string;
}

export function Stagger3DGrid({ children, className = '' }: Stagger3DGridProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.065,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface Stagger3DItemProps {
  children: React.ReactNode;
  className?: string;
}

export function Stagger3DItem({ children, className = '' }: Stagger3DItemProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            type: 'spring',
            stiffness: 240,
            damping: 24,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Ultra-smooth spring scroll progress bar pinned to the top edge of the User Panel.
 */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 pointer-events-none"
      style={{ scaleX }}
    />
  );
}
