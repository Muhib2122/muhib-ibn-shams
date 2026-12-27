/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMaterialLibrary, MaterialLibrary } from '../../three/materials';
import { createEngineeringModel } from '../../three/models';
import { createProceduralTextures, ProceduralTextureSet } from '../../three/textures';
import {
  ENGINEERING_MODELS,
  EngineeringModelId,
  EngineeringModelInstance,
} from '../../three/types';

export const HERO_TRIO_PRESETS: Array<[EngineeringModelId, EngineeringModelId, EngineeringModelId]> = [
  ['turbine', 'ev', 'solar'],
  ['grid', 'ev_charger', 'battery_bess'],
  ['arduino', 'robot_arm', 'drone_uav'],
  ['motor', 'inverter', 'transformer'],
  ['communication', 'satellite', 'radar_array'],
  ['hydro_turbine', 'microgrid_hub', 'smart_meter'],
  ['oscilloscope', 'plc_cabinet', 'tesla_coil'],
  ['quantum_cpu', 'nuclear_tokamak', 'electron'],
];

interface HeroParticleStageProps {
  className?: string;
  trioIndex?: number;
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

function disposeModelSubtree(root: THREE.Object3D, sharedMats: Set<THREE.Material>): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if (!sharedMats.has(m)) m.dispose();
        });
      } else if (mat && !sharedMats.has(mat)) {
        mat.dispose();
      }
    }
  });
}

export function getHeroTrioMeta(trioIndex: number) {
  const trio = HERO_TRIO_PRESETS[((trioIndex % HERO_TRIO_PRESETS.length) + HERO_TRIO_PRESETS.length) % HERO_TRIO_PRESETS.length];
  return trio.map((id) => ENGINEERING_MODELS.find((m) => m.id === id)!);
}

/**
 * Full-bleed WebGL Three.js Hero Stage combining:
 * - Volumetric particle sky + Dhaka beacon globe + topographical wireframe ridge
 * - 3 Simultaneous Real Animated 3D Engineering Apparatuses (defaulting to Wind Turbine, EV Car, Solar PV Tracker)
 *   cycling cleanly across all 24 portfolio engineering projects.
 */
export default function HeroParticleStage({
  className = '',
  trioIndex = 0,
}: HeroParticleStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const trioSwapRef = useRef<((idx: number) => void) | null>(null);

  useEffect(() => {
    trioSwapRef.current?.(trioIndex);
  }, [trioIndex]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 1.85, 13.0);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    // IBL Reflection + Warm Lighting so metallic EV Car, Solar Silicon & Turbine Blades pop cleanly
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envTarget.texture;

    const hemiLight = new THREE.HemisphereLight(0xfff5e8, 0xb89c84, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c9, 2.2);
    keyLight.position.set(7, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7eb09b, 1.15);
    rimLight.position.set(-8, 5, -4);
    scene.add(rimLight);

    // Shared PBR Textures & Materials for the 24 procedural engineering apparatuses
    const textures: ProceduralTextureSet = createProceduralTextures(
      Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
    );
    const materials: MaterialLibrary = createMaterialLibrary(textures, false);
    const sharedMats = new Set(
      Object.values(materials).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );

    // 1. Volumetric Particle Field
    const particleCount = 780;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colWarm = new THREE.Color('#d17b56');
    const colSage = new THREE.Color('#4f7f6e');
    const colGold = new THREE.Color('#e8b89a');

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 6 + Math.random() * 19;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.72;

      positions[i3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i3 + 1] = Math.sin(phi) * radius * 0.65 + 0.6;
      positions[i3 + 2] = Math.sin(theta) * Math.cos(phi) * radius - 7;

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
      size: 0.22,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // 2. Topographical Wireframe Terrain Ridge
    const terrainGeo = new THREE.PlaneGeometry(34, 16, 44, 22);
    terrainGeo.rotateX(-Math.PI * 0.44);
    const terrainPos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const baseTerrainY = new Float32Array(terrainPos.count);
    for (let i = 0; i < terrainPos.count; i++) {
      const x = terrainPos.getX(i);
      const z = terrainPos.getZ(i);
      const y =
        Math.sin(x * 0.35) * 0.48 +
        Math.cos(z * 0.45) * 0.38 +
        Math.sin((x + z) * 0.22) * 0.3;
      terrainPos.setY(i, y);
      baseTerrainY[i] = y;
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshBasicMaterial({
      color: '#c9886a',
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -3.5, -5);
    scene.add(terrainMesh);

    // 3. Subtle Orbital Globe on Far Horizon
    const globeGroup = new THREE.Group();
    globeGroup.position.set(6.8, 1.4, -7.8);
    const globeGeo = new THREE.IcosahedronGeometry(3.0, 2);
    const globeMat = new THREE.MeshBasicMaterial({
      color: '#4f7f6e',
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);
    scene.add(globeGroup);

    // 4. Simultaneous Live 3D Engineering Trio Stage (Wind Turbine, EV Car, Solar PV Tracker, etc.)
    const trioAnchors: Array<{ pos: [number, number, number]; scale: number; phase: number }> = [
      { pos: [-5.6, -1.85, -3.4], scale: 0.62, phase: 0.0 },
      { pos: [-0.4, -1.9, -5.2], scale: 0.66, phase: 2.1 },
      { pos: [5.4, -1.55, -2.5], scale: 0.72, phase: 4.2 },
    ];

    const slotPivots = trioAnchors.map((cfg) => {
      const pivot = new THREE.Group();
      pivot.position.set(...cfg.pos);
      pivot.scale.setScalar(cfg.scale);
      scene.add(pivot);
      return pivot;
    });

    let activeInstances: EngineeringModelInstance[] = [];

    const mountTrio = (idx: number) => {
      activeInstances.forEach((inst) => {
        inst.group.parent?.remove(inst.group);
        disposeModelSubtree(inst.group, sharedMats);
      });
      activeInstances = [];

      const preset =
        HERO_TRIO_PRESETS[((idx % HERO_TRIO_PRESETS.length) + HERO_TRIO_PRESETS.length) % HERO_TRIO_PRESETS.length];

      preset.forEach((modelId, slotIdx) => {
        const inst = createEngineeringModel(modelId, materials, textures.radialShadow);
        slotPivots[slotIdx].add(inst.group);
        activeInstances.push(inst);
      });
    };

    trioSwapRef.current = mountTrio;
    mountTrio(trioIndex);

    const applyThemeColors = () => {
      const mode = readTheme();
      if (mode === 'day') {
        starMat.opacity = 0.52;
        terrainMat.color.set('#b86f50');
        terrainMat.opacity = 0.12;
        globeMat.color.set('#4f7f6e');
        globeMat.opacity = 0.14;
        hemiLight.intensity = 1.35;
      } else {
        starMat.opacity = 0.8;
        terrainMat.color.set('#e09876');
        terrainMat.opacity = 0.19;
        globeMat.color.set('#7eb09b');
        globeMat.opacity = 0.18;
        hemiLight.intensity = 1.05;
      }
    };
    applyThemeColors();

    const themeObs = new MutationObserver(applyThemeColors);
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 1.4;
      targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.8;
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

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = prefersReduced ? 0 : clock.elapsedTime;

      camera.position.x += (targetX * 1.15 - camera.position.x) * 0.04;
      camera.position.y += (1.85 - targetY * 0.65 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.1, -3);

      starPoints.rotation.y = t * 0.028 + targetX * 0.06;
      globeMesh.rotation.y = t * 0.1;

      if (!prefersReduced) {
        const attr = terrainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          const px = attr.getX(i);
          const pz = attr.getZ(i);
          attr.setY(
            i,
            baseTerrainY[i] + Math.sin(t * 0.85 + px * 0.24 + pz * 0.2) * 0.16
          );
        }
        attr.needsUpdate = true;
      }

      // Animate all 3 simultaneous 3D Engineering Models (Solar, EV Car, Turbine, etc.)
      activeInstances.forEach((inst, idx) => {
        inst.update(t, dt);
        const pivot = slotPivots[idx];
        const cfg = trioAnchors[idx];
        if (!prefersReduced) {
          pivot.rotation.y = t * 0.28 + cfg.phase;
          pivot.position.y = cfg.pos[1] + Math.sin(t * 0.9 + cfg.phase) * 0.14;
        }
      });

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      trioSwapRef.current = null;
      visObs.disconnect();
      themeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      activeInstances.forEach((inst) => disposeModelSubtree(inst.group, sharedMats));
      materials.dispose();
      textures.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();

      starGeo.dispose();
      starMat.dispose();
      glowTex.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    // Initialize WebGL stage once on mount; swap models smoothly via trioSwapRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
