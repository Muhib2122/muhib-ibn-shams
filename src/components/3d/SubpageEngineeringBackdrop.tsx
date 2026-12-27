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

interface SubpageEngineeringBackdropProps {
  activeModel: EngineeringModelId;
  autoShuffle?: boolean;
}

function disposeGroup(root: THREE.Object3D, sharedMats: Set<THREE.Material>) {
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

/**
 * Calm fixed ambient 3D WebGL backdrop for subpages (/projects, /skills, /about, /research, etc.),
 * rendering floating Solar, EV Car, Wind Turbine, Grid & IoT engineering apparatuses smoothly.
 */
export default function SubpageEngineeringBackdrop({
  activeModel,
  autoShuffle = true,
}: SubpageEngineeringBackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const swapRef = useRef<((id: EngineeringModelId) => void) | null>(null);
  const activeIdxRef = useRef<number>(
    Math.max(
      0,
      ENGINEERING_MODELS.findIndex((m) => m.id === activeModel)
    )
  );

  useEffect(() => {
    const found = ENGINEERING_MODELS.findIndex((m) => m.id === activeModel);
    if (found >= 0) activeIdxRef.current = found;
    swapRef.current?.(activeModel);
  }, [activeModel]);

  useEffect(() => {
    if (!autoShuffle) return;
    const timer = window.setInterval(() => {
      activeIdxRef.current = (activeIdxRef.current + 1) % ENGINEERING_MODELS.length;
      swapRef.current?.(ENGINEERING_MODELS[activeIdxRef.current].id);
    }, 9500);
    return () => window.clearInterval(timer);
  }, [autoShuffle]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      90
    );
    camera.position.set(0, 1.4, 11.5);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envTarget.texture;

    scene.add(new THREE.HemisphereLight(0xfff5e8, 0xc9b39d, 1.25));
    const key = new THREE.DirectionalLight(0xffe6c9, 1.9);
    key.position.set(6, 9, 6);
    scene.add(key);

    const textures: ProceduralTextureSet = createProceduralTextures(2);
    const materials: MaterialLibrary = createMaterialLibrary(textures, false);
    const sharedMats = new Set(
      Object.values(materials).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );

    const mainPivot = new THREE.Group();
    mainPivot.position.set(4.5, -0.4, -2.5);
    mainPivot.scale.setScalar(0.88);
    scene.add(mainPivot);

    const wingPivot = new THREE.Group();
    wingPivot.position.set(-5.2, 0.2, -5.0);
    wingPivot.scale.setScalar(0.62);
    scene.add(wingPivot);

    let mainInst: EngineeringModelInstance | null = null;
    let wingInst: EngineeringModelInstance | null = null;

    const mountModels = (id: EngineeringModelId) => {
      if (mainInst) {
        mainPivot.remove(mainInst.group);
        disposeGroup(mainInst.group, sharedMats);
      }
      if (wingInst) {
        wingPivot.remove(wingInst.group);
        disposeGroup(wingInst.group, sharedMats);
      }

      mainInst = createEngineeringModel(id, materials, textures.radialShadow);
      mainPivot.add(mainInst.group);

      const secondId =
        id === 'solar' ? 'ev' : id === 'ev' ? 'turbine' : 'solar';
      wingInst = createEngineeringModel(secondId, materials, textures.radialShadow);
      wingPivot.add(wingInst.group);
    };

    swapRef.current = mountModels;
    mountModels(activeModel);

    const onResize = () => {
      if (!host) return;
      camera.aspect = Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = prefersReduced ? 0 : clock.elapsedTime;

      if (!prefersReduced) {
        mainPivot.rotation.y = t * 0.26;
        wingPivot.rotation.y = -t * 0.2;
        mainInst?.update(t, dt);
        wingInst?.update(t, dt);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      swapRef.current = null;
      window.removeEventListener('resize', onResize);
      if (mainInst) disposeGroup(mainInst.group, sharedMats);
      if (wingInst) disposeGroup(wingInst.group, sharedMats);
      materials.dispose();
      textures.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    // Initialize backdrop context once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-[0.42] transition-opacity duration-500"
    />
  );
}
