/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroParticleStageProps {
  className?: string;
}

function readTheme(): 'day' | 'dark' | 'black' {
  if (typeof document === 'undefined') return 'day';
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'black') return attr;
  return 'day';
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Full-bleed WebGL Three.js 3D Particle Horizon, Dhaka Wireframe Globe & Sculpted Terrain Wave
 * inspired by Video 2 (@TAJWARAH) in Muhib's warm terracotta/eucalyptus palette.
 */
export default function HeroParticleStage({ className = '' }: HeroParticleStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 1.8, 12.5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // 1. Volumetric Particle Field
    const particleCount = 950;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colWarm = new THREE.Color('#d17b56');
    const colSage = new THREE.Color('#4f7f6e');
    const colGold = new THREE.Color('#e8b89a');

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 5 + Math.random() * 19;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.72;

      positions[i3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i3 + 1] = Math.sin(phi) * radius * 0.65 + 0.5;
      positions[i3 + 2] = Math.sin(theta) * Math.cos(phi) * radius - 6;

      const pick = i % 3 === 0 ? colWarm : i % 3 === 1 ? colSage : colGold;
      colors[i3] = pick.r;
      colors[i3 + 1] = pick.g;
      colors[i3 + 2] = pick.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const glowTex = createRadialGlowTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // 2. Sculpted 3D Topographical Wireframe Wave Horizon
    const terrainGeo = new THREE.PlaneGeometry(32, 16, 46, 24);
    terrainGeo.rotateX(-Math.PI * 0.44);
    const terrainPos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const baseTerrainY = new Float32Array(terrainPos.count);
    for (let i = 0; i < terrainPos.count; i++) {
      const x = terrainPos.getX(i);
      const z = terrainPos.getZ(i);
      const y =
        Math.sin(x * 0.35) * 0.55 +
        Math.cos(z * 0.45) * 0.42 +
        Math.sin((x + z) * 0.22) * 0.35;
      terrainPos.setY(i, y);
      baseTerrainY[i] = y;
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshBasicMaterial({
      color: '#c9886a',
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -3.4, -4);
    scene.add(terrainMesh);

    // 3. Subtle 3D Orbital Latitude Globe on Far Right Horizon (Dhaka Beacon)
    const globeGroup = new THREE.Group();
    globeGroup.position.set(6.2, 0.2, -5.5);

    const globeGeo = new THREE.IcosahedronGeometry(3.4, 2);
    const globeMat = new THREE.MeshBasicMaterial({
      color: '#4f7f6e',
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // Equatorial + meridian orbital rings
    const ringGeo = new THREE.TorusGeometry(4.15, 0.018, 8, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#d17b56',
      transparent: true,
      opacity: 0.36,
    });
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.x = Math.PI * 0.36;
    orbitRing.rotation.y = -Math.PI * 0.12;
    globeGroup.add(orbitRing);

    // Dhaka pinpoint beacon on surface
    const beaconGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#d17b56' });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(0.3, 1.25, 3.15);
    globeGroup.add(beacon);

    scene.add(globeGroup);

    const applyThemeColors = () => {
      const mode = readTheme();
      if (mode === 'day') {
        starMat.opacity = 0.56;
        terrainMat.color.set('#b86f50');
        terrainMat.opacity = 0.14;
        globeMat.color.set('#4f7f6e');
        globeMat.opacity = 0.17;
        ringMat.opacity = 0.32;
      } else {
        starMat.opacity = 0.85;
        terrainMat.color.set('#e09876');
        terrainMat.opacity = 0.22;
        globeMat.color.set('#7eb09b');
        globeMat.opacity = 0.24;
        ringMat.opacity = 0.44;
      }
    };
    applyThemeColors();

    const themeObs = new MutationObserver(applyThemeColors);
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Pointer tracking
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 1.6;
      targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.9;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause animation when scrolled off screen
    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    visObs.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const t = prefersReduced ? 0 : clock.getElapsedTime();

      camera.position.x += (targetX * 1.15 - camera.position.x) * 0.04;
      camera.position.y += (1.8 - targetY * 0.7 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.1, -3);

      starPoints.rotation.y = t * 0.032 + targetX * 0.08;
      starPoints.rotation.x = targetY * 0.05;

      globeMesh.rotation.y = t * 0.12;
      orbitRing.rotation.z = t * 0.18;

      if (!prefersReduced) {
        const attr = terrainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          const px = attr.getX(i);
          const pz = attr.getZ(i);
          attr.setY(
            i,
            baseTerrainY[i] + Math.sin(t * 0.9 + px * 0.25 + pz * 0.2) * 0.18
          );
        }
        attr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      visObs.disconnect();
      themeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      glowTex.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
