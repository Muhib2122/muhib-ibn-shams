/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  anodizedSlate: THREE.MeshStandardMaterial;
  mattePolymer: THREE.MeshStandardMaterial;
  machinedSteel: THREE.MeshStandardMaterial;
  chromeShaft: THREE.MeshPhysicalMaterial;
  copperWinding: THREE.MeshStandardMaterial;
  goldPin: THREE.MeshStandardMaterial;
  solarSilicon: THREE.MeshPhysicalMaterial;
  pcbBoard: THREE.MeshStandardMaterial;
  ceramicInsulator: THREE.MeshPhysicalMaterial;
  turbineComposite: THREE.MeshPhysicalMaterial;
  evBodyPaint: THREE.MeshPhysicalMaterial;
  evGlassCanopy: THREE.MeshPhysicalMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  emissiveCyan: THREE.MeshStandardMaterial;
  emissiveAmber: THREE.MeshStandardMaterial;
  emissiveEmerald: THREE.MeshStandardMaterial;
  emissiveIndigo: THREE.MeshStandardMaterial;
  emissiveRose: THREE.MeshStandardMaterial;
  emissiveViolet: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextureSet,
  isSoftwareGl = false
): MaterialLibrary {
  const anodizedSlate = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.72,
    metalness: 0.28,
  });

  const mattePolymer = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.84,
    metalness: 0.06,
  });

  const machinedSteel = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: textures.brushedMetal,
    roughness: 0.28,
    metalness: 0.88,
  });

  const chromeShaft = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.12,
    metalness: 0.96,
    clearcoat: 0.4,
    clearcoatRoughness: 0.1,
  });

  const copperWinding = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    map: textures.copperWinding,
    roughness: 0.24,
    metalness: 0.9,
  });

  const goldPin = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.18,
    metalness: 0.94,
  });

  const solarSilicon = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.solarCell,
    roughness: 0.16,
    metalness: 0.3,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });

  const pcbBoard = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pcbBoard,
    roughness: 0.76,
    metalness: 0.12,
  });

  const ceramicInsulator = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });

  const turbineComposite = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
  });

  const evBodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.22,
    metalness: 0.65,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const evGlassCanopy = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.06,
    metalness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.7,
    ior: 1.5,
    thickness: 0.35,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 0.88,
    depthWrite: false,
  });

  const rubberTire = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    metalness: 0.04,
  });

  const emissiveCyan = new THREE.MeshStandardMaterial({
    color: 0x4f7f6e,
    emissive: 0x3f6e5e,
    emissiveIntensity: 0.65,
    roughness: 0.28,
    metalness: 0.25,
  });

  const emissiveAmber = new THREE.MeshStandardMaterial({
    color: 0xd98b5f,
    emissive: 0xc8704a,
    emissiveIntensity: 0.68,
    roughness: 0.28,
    metalness: 0.25,
  });

  const emissiveEmerald = new THREE.MeshStandardMaterial({
    color: 0x5c8f79,
    emissive: 0x447561,
    emissiveIntensity: 0.62,
    roughness: 0.3,
    metalness: 0.22,
  });

  const emissiveIndigo = new THREE.MeshStandardMaterial({
    color: 0x8b7d70,
    emissive: 0x6b5f55,
    emissiveIntensity: 0.55,
    roughness: 0.32,
    metalness: 0.25,
  });

  const emissiveRose = new THREE.MeshStandardMaterial({
    color: 0xd17b56,
    emissive: 0xb8633f,
    emissiveIntensity: 0.68,
    roughness: 0.28,
    metalness: 0.22,
  });

  const emissiveViolet = new THREE.MeshStandardMaterial({
    color: 0xc4956a,
    emissive: 0x9e7149,
    emissiveIntensity: 0.62,
    roughness: 0.3,
    metalness: 0.25,
  });

  const allMaterials = [
    anodizedSlate,
    mattePolymer,
    machinedSteel,
    chromeShaft,
    copperWinding,
    goldPin,
    solarSilicon,
    pcbBoard,
    ceramicInsulator,
    turbineComposite,
    evBodyPaint,
    evGlassCanopy,
    rubberTire,
    emissiveCyan,
    emissiveAmber,
    emissiveEmerald,
    emissiveIndigo,
    emissiveRose,
    emissiveViolet,
  ];

  return {
    anodizedSlate,
    mattePolymer,
    machinedSteel,
    chromeShaft,
    copperWinding,
    goldPin,
    solarSilicon,
    pcbBoard,
    ceramicInsulator,
    turbineComposite,
    evBodyPaint,
    evGlassCanopy,
    rubberTire,
    emissiveCyan,
    emissiveAmber,
    emissiveEmerald,
    emissiveIndigo,
    emissiveRose,
    emissiveViolet,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
