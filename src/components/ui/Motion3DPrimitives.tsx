/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
  accentColor?: string;
  secondaryColor?: string;
  /** Kept optional for backwards compatibility with existing callers */
  orbitEffect?: boolean;
}

/**
 * Tactile Architectural 3D Card:
 * Replaces flashy neon spinners with physical depth, gentle parallax tilt,
 * warm sunlit specular sheen, and soft layered sanctuary shadows.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 6.5,
  accentColor = '#d17b56',
}: Tilt3DCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const springConfig = { stiffness: 210, damping: 24, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(normY, [-0.5, 0.5], [maxTilt, -maxTilt]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(normX, [-0.5, 0.5], [-maxTilt, maxTilt]),
    springConfig
  );

  const glareX = useSpring(
    useTransform(normX, [-0.5, 0.5], ['12%', '88%']),
    springConfig
  );
  const glareY = useSpring(
    useTransform(normY, [-0.5, 0.5], ['12%', '88%']),
    springConfig
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    normX.set(px);
    normY.set(py);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    normX.set(0);
    normY.set(0);
  };

  return (
    <div style={{ perspective: '1200px' }} className={`relative ${className}`}>
      <motion.div
        ref={ref}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
          boxShadow: hovered
            ? '0 30px 60px -22px rgba(74, 53, 38, 0.24), 0 12px 26px -10px rgba(209, 123, 86, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.96)'
            : '0 20px 42px -22px rgba(74, 53, 38, 0.16), 0 6px 16px -10px rgba(74, 53, 38, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.78)',
        }}
        className="relative h-full w-full rounded-[inherit] will-change-transform transition-shadow duration-300"
      >
        {/* Soft tactile peach hairline on hover */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[1px] rounded-[inherit] z-0"
          animate={{ opacity: hovered ? 0.9 : 0 }}
          transition={{ duration: 0.25 }}
          style={{
            border: `1px solid ${accentColor}66`,
          }}
        />

        {/* Warm sunlit specular sheen */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-10"
          style={{
            opacity: hovered ? 1 : 0,
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(380px circle at ${x} ${y}, rgba(255, 241, 224, 0.34), transparent 65%)`
            ),
          }}
        />

        {/* Card Content with subtle Z-depth elevation */}
        <div
          className="relative z-[2] h-full rounded-[inherit]"
          style={{
            transform: hovered ? 'translateZ(12px)' : 'translateZ(0px)',
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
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
 * Calm spatial 3D route entrance wrapper.
 */
export function Page3DTransition({ children }: Page3DTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.994 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.996 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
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
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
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
        hidden: { opacity: 0, y: 18, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            type: 'spring',
            stiffness: 200,
            damping: 26,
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
 * Calm warm-peach to eucalyptus-sage scroll progress silk rail.
 */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left pointer-events-none"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, #d17b56 0%, #e0a57f 52%, #4f7f6e 100%)',
      }}
    />
  );
}

/**
 * Calm tactile architectural project card wrapper.
 * Keeps the exported API name OrbitalProjectCard for compatibility while
 * rendering gentle physical 3D tilt, warm rim lighting, and zero neon AI rings.
 */
export function OrbitalProjectCard({
  children,
  className = '',
  maxTilt = 5.5,
  accentColor = '#d17b56',
  secondaryColor = '#4f7f6e',
}: Tilt3DCardProps) {
  return (
    <Tilt3DCard
      className={className}
      maxTilt={maxTilt}
      accentColor={accentColor}
      secondaryColor={secondaryColor}
    >
      {children}
    </Tilt3DCard>
  );
}
