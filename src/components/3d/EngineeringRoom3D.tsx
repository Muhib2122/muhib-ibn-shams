/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Laptop,
  Maximize2,
  MapPin,
  RotateCcw,
  User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type RoomStationId =
  | 'overview'
  | 'cv'
  | 'websites'
  | 'projects'
  | 'experience'
  | 'research'
  | 'awards'
  | 'contact';

interface StationMeta {
  id: RoomStationId;
  label: string;
  shortTag: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

interface EngineeringRoom3DProps {
  portraitSrc: string;
  projectsCount: number;
  certsCount: number;
  researchTitle?: string;
  onOpenFullscreenStudio?: () => void;
}

const STATIONS: StationMeta[] = [
  {
    id: 'overview',
    label: 'Come In',
    shortTag: '00',
    eyebrow: '3D Study & EEE Lab',
    title: "Welcome inside Muhib's workspace.",
    description:
      'Click any object on the desk, wall portrait, laptop, solar rig, research book, or trophy shelf—or glide through each station with the controls.',
    ctaLabel: 'Open Full 24-Model 3D Studio',
    ctaTo: '/user-panel',
    cameraPos: [0, 2.55, 6.2],
    lookAt: [0, 1.5, -1.6],
  },
  {
    id: 'cv',
    label: 'CV Frame',
    shortTag: '01',
    eyebrow: 'Wall Portrait · Resume',
    title: 'Step through the portrait for the live CV.',
    description:
      'Muhib Ibn Shams — B.Sc. in Electrical & Electronic Engineering (AIUB, CGPA 3.30/4.00). Updated automatically as a formatted PDF resume.',
    ctaLabel: 'Open Auto-Synced Resume (PDF)',
    ctaTo: '/resume',
    cameraPos: [0, 2.68, -0.35],
    lookAt: [0, 2.64, -3.9],
  },
  {
    id: 'websites',
    label: 'Laptop',
    shortTag: '02',
    eyebrow: 'Websites & Full-Stack Apps',
    title: 'Interfaces running on the left desk.',
    description:
      'FaceBot ESP32 Web Portal, Acash Ledger App, Aladdin AI, MY.shamsai, and this interactive portfolio studio built with React & TypeScript.',
    ctaLabel: 'Explore Web & Hardware Work',
    ctaTo: '/projects',
    cameraPos: [-1.45, 1.85, 0.35],
    lookAt: [-1.62, 1.38, -1.08],
  },
  {
    id: 'projects',
    label: '3D Apparatus',
    shortTag: '03',
    eyebrow: 'Hardware & Power Prototypes',
    title: 'Solar PV tracker & global grid telemetry.',
    description:
      'Dual-axis Arduino solar tracking rig, ESP32 captive-portal robotics, multi-channel sensor loggers, and 9-Bus Simulink fault protection.',
    ctaLabel: 'View Hardware & Lab Projects',
    ctaTo: '/projects',
    cameraPos: [0.02, 1.88, 0.92],
    lookAt: [0.0, 1.44, -0.82],
  },
  {
    id: 'experience',
    label: 'Desk Bell',
    shortTag: '04',
    eyebrow: 'Leadership & Client Operations',
    title: 'Ring the brass bell · Service & leadership.',
    description:
      'Remote Customer Support & KYC Operations specialist, BUTEX 1st Convocation Seating Team volunteer, and PLSCR Discipline Secretary.',
    ctaLabel: 'See Timeline & Experience',
    ctaTo: '/experience',
    cameraPos: [1.18, 1.66, 0.86],
    lookAt: [1.12, 1.13, -0.45],
  },
  {
    id: 'research',
    label: 'SSRN Book',
    shortTag: '05',
    eyebrow: 'Academic Preprint · DOI 10.2139/ssrn.7740778',
    title: 'Hardcover monograph on Bangladesh Energy Security.',
    description:
      'Analyzing global oil supply vulnerability and utility-scale solar integration pathways for Bangladesh in a 2026 SSRN survey paper.',
    ctaLabel: 'Read Research Abstract & DOI',
    ctaTo: '/research',
    cameraPos: [1.96, 1.78, 0.45],
    lookAt: [1.85, 1.14, -0.95],
  },
  {
    id: 'awards',
    label: 'Trophies',
    shortTag: '06',
    eyebrow: 'Credentials & Honors Shelf',
    title: 'Verified certificates & academic milestones.',
    description:
      'Cosmic Spectrum Aerospace Olympiad, YSDI National Career Conference credentials, AIUB lab showcase highlights, and national debate honors.',
    ctaLabel: 'View Certificates & Honors',
    ctaTo: '/achievements',
    cameraPos: [2.58, 2.38, -0.35],
    lookAt: [2.62, 2.15, -3.2],
  },
  {
    id: 'contact',
    label: 'Dhaka Window',
    shortTag: '07',
    eyebrow: "Bashundhara, Dhaka · Let's Talk",
    title: 'Sunlight across the Dhaka skyline.',
    description:
      'Available for renewable energy research collaborations, embedded Arduino/ESP32 prototypes, and full-stack product engineering roles.',
    ctaLabel: "Start a Conversation (Let's Talk)",
    ctaTo: '/contact',
    cameraPos: [2.15, 2.28, 1.12],
    lookAt: [4.6, 2.35, -1.6],
  },
];

function readTheme(): 'day' | 'dark' | 'black' {
  if (typeof document === 'undefined') return 'day';
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'black') return attr;
  return 'day';
}

function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Calm studio UI preview on laptop monitor
    const bg = ctx.createLinearGradient(0, 0, 512, 320);
    bg.addColorStop(0, '#fbf5ee');
    bg.addColorStop(1, '#eee1d2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 320);

    // Window header bar
    ctx.fillStyle = '#2b241f';
    ctx.fillRect(0, 0, 512, 34);
    ctx.fillStyle = '#d17b56';
    ctx.beginPath();
    ctx.arc(20, 17, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f7f6e';
    ctx.beginPath();
    ctx.arc(36, 17, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#faf2e8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('MUHIB · WEBSITES & EMBEDDED PORTALS', 58, 22);

    // 4 clean project cards inside screen
    const cards = [
      { title: 'FaceBot ESP32', sub: 'Web UI + OLED Expressive', color: '#d17b56', x: 24, y: 54 },
      { title: 'Acash Ledger', sub: 'Finance Web App', color: '#4f7f6e', x: 268, y: 54 },
      { title: 'Aladdin AI', sub: 'Interactive Web Tool', color: '#b8633f', x: 24, y: 184 },
      { title: 'MY.shamsai', sub: 'Full-Stack Studio', color: '#356152', x: 268, y: 184 },
    ];
    cards.forEach((c) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, 220, 110, 14);
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.roundRect(c.x + 14, c.y + 14, 34, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#2b241f';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(c.title, c.x + 14, c.y + 52);
      ctx.fillStyle = '#7f7368';
      ctx.font = '12px sans-serif';
      ctx.fillText(c.sub, c.x + 14, c.y + 76);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#9c3d2d';
    ctx.fillRect(0, 0, 256, 360);
    ctx.strokeStyle = '#e8b89a';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 224, 328);

    ctx.fillStyle = '#f9e6d8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('SSRN · 2026', 36, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('BANGLADESH', 36, 128);
    ctx.fillText('ENERGY &', 36, 158);
    ctx.fillText('RENEWABLE', 36, 188);
    ctx.fillText('SECURITY', 36, 218);

    ctx.fillStyle = '#e8b89a';
    ctx.font = '11px monospace';
    ctx.fillText('DOI: 10.2139/ssrn.7740778', 36, 300);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function playHarmonicBellSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = [880, 1318.5, 1760];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.08 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1050);
  } catch {
    // Audio playback optional
  }
}

/**
 * Interactive Three.js 3D Architectural Study & EEE Engineering Room ("COME IN.")
 * Inspired directly by Video 2 (@TAJWARAH) — visitors navigate camera flights across
 * framed CV portrait, laptop websites, solar rig/globe, brass desk bell, SSRN book,
 * trophy shelf, and sunlit Dhaka window.
 */
export default function EngineeringRoom3D({
  portraitSrc,
  projectsCount,
  certsCount,
  researchTitle,
  onOpenFullscreenStudio,
}: EngineeringRoom3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [activeStation, setActiveStation] = useState<RoomStationId>('overview');
  const activeStationRef = useRef<RoomStationId>('overview');
  activeStationRef.current = activeStation;

  const [hoveredStation, setHoveredStation] = useState<RoomStationId | null>(null);
  const [deskModelIdx, setDeskModelIdx] = useState<number>(5); // Starts on 'ev' (Electric Vehicle) or cycles all 24
  const bellTriggerRef = useRef<number>(0);
  const swapDeskModelRef = useRef<((id: EngineeringModelId) => void) | null>(null);

  const activeDeskModel =
    ENGINEERING_MODELS[
      ((deskModelIdx % ENGINEERING_MODELS.length) + ENGINEERING_MODELS.length) %
        ENGINEERING_MODELS.length
    ];

  useEffect(() => {
    swapDeskModelRef.current?.(activeDeskModel.id);
  }, [activeDeskModel.id]);

  const stations = useMemo(() => {
    return STATIONS.map((s) => {
      if (s.id === 'projects') {
        return {
          ...s,
          eyebrow: `Desk Prototype #${deskModelIdx + 1}/24 · ${activeDeskModel.tag}`,
          title: `${activeDeskModel.label} (Live on Desk)`,
          description: `${activeDeskModel.description} — Cycle across all 24 prototypes (${projectsCount}+ built projects) directly on the desk.`,
        };
      }
      if (s.id === 'awards') {
        return {
          ...s,
          description: `${certsCount} verified credentials & academic honors — Cosmic Spectrum, YSDI National Career Conference, and AIUB EEE showcases.`,
        };
      }
      if (s.id === 'research' && researchTitle) {
        return {
          ...s,
          description: `${researchTitle} — SSRN Electronic Journal (DOI: 10.2139/ssrn.7740778).`,
        };
      }
      return s;
    });
  }, [projectsCount, certsCount, researchTitle, deskModelIdx, activeDeskModel]);

  const currentIdx = Math.max(
    0,
    stations.findIndex((s) => s.id === activeStation)
  );
  const currentMeta = stations[currentIdx];

  const handleSelectStation = (id: RoomStationId) => {
    setActiveStation(id);
    if (id === 'experience') {
      bellTriggerRef.current = performance.now();
      playHarmonicBellSound();
    }
  };

  const stepStation = (delta: number) => {
    const next = stations[(currentIdx + delta + stations.length) % stations.length];
    handleSelectStation(next.id);
  };

  const stepDeskModel = (delta: number) => {
    setDeskModelIdx(
      (i) => (i + delta + ENGINEERING_MODELS.length) % ENGINEERING_MODELS.length
    );
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x161d2f, 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      80
    );
    camera.position.set(0, 2.55, 6.2);

    const currentLookAt = new THREE.Vector3(0, 1.5, -1.6);
    const desiredCamPos = new THREE.Vector3(0, 2.55, 6.2);
    const desiredLookAt = new THREE.Vector3(0, 1.5, -1.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envTarget.texture;

    const deskTextures: ProceduralTextureSet = createProceduralTextures(
      Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
    );
    const deskMaterials: MaterialLibrary = createMaterialLibrary(deskTextures, false);
    const sharedDeskMats = new Set(
      Object.values(deskMaterials).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff1e2, 0.72);
    scene.add(ambientLight);

    const sunDirLight = new THREE.DirectionalLight(0xffe0c2, 1.45);
    sunDirLight.position.set(5.5, 6.5, 4.2);
    sunDirLight.castShadow = true;
    sunDirLight.shadow.mapSize.set(1024, 1024);
    scene.add(sunDirLight);

    const lampPointLight = new THREE.PointLight(0xffb86c, 2.6, 8.5, 1.6);
    lampPointLight.position.set(-2.35, 2.15, -0.95);
    scene.add(lampPointLight);

    const accentFillLight = new THREE.PointLight(0x7eb09b, 1.15, 10, 1.8);
    accentFillLight.position.set(2.8, 2.6, 1.5);
    scene.add(accentFillLight);

    const raycastTargets: THREE.Object3D[] = [];
    const registerInteractive = (obj: THREE.Object3D, stationId: RoomStationId) => {
      obj.traverse((child) => {
        child.userData.stationId = stationId;
      });
      raycastTargets.push(obj);
    };

    // Room Shell Materials (Dynamic per theme)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c4a,
      roughness: 0.86,
      metalness: 0.05,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1c1816,
      roughness: 0.78,
      metalness: 0.08,
    });
    const woodDeskMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a3c,
      roughness: 0.45,
      metalness: 0.1,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe2b170,
      roughness: 0.25,
      metalness: 0.82,
    });
    const sageMat = new THREE.MeshStandardMaterial({
      color: 0x4f7f6e,
      roughness: 0.42,
      metalness: 0.2,
    });
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xd17b56,
      roughness: 0.38,
      metalness: 0.18,
    });

    // Floor & Back/Left Walls
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.2, 0.25), wallMat);
    backWall.position.set(0, 3.1, -4.1);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6.2, 12), wallMat);
    leftWall.position.set(-5.6, 3.1, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Desk Setup
    const deskGroup = new THREE.Group();
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 2.2), woodDeskMat);
    deskTop.position.set(0.1, 1.0, -1.0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const legGeo = new THREE.BoxGeometry(0.12, 1.0, 0.12);
    [
      [-2.4, 0.5, -1.9],
      [2.6, 0.5, -1.9],
      [-2.4, 0.5, -0.1],
      [2.6, 0.5, -0.1],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, floorMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });
    scene.add(deskGroup);

    // Warm Architectural Desk Lamp (Left Corner)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-2.35, 1.06, -1.35);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 20), goldMat);
    lampGroup.add(lampBase);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 12), goldMat);
    lampStem.position.y = 0.48;
    lampGroup.add(lampStem);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.3, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf4cfa3,
        emissive: 0xffb366,
        emissiveIntensity: 0.72,
        roughness: 0.35,
      })
    );
    lampShade.position.set(0.08, 0.98, 0.12);
    lampShade.rotation.z = -0.3;
    lampGroup.add(lampShade);
    scene.add(lampGroup);

    // Left Bookshelf (Books stacked neatly)
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-4.35, 0, -3.25);
    const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.3, 0.55), woodDeskMat);
    shelfFrame.position.y = 1.65;
    shelfGroup.add(shelfFrame);
    const bookColors = [0xd17b56, 0x4f7f6e, 0xe8b89a, 0x2c4a3e, 0xc97b59, 0x7eb09b];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 7; b++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.42 + ((b + row) % 3) * 0.06, 0.34),
          new THREE.MeshStandardMaterial({
            color: bookColors[(b + row * 2) % bookColors.length],
            roughness: 0.65,
          })
        );
        bk.position.set(-0.56 + b * 0.17, 0.75 + row * 0.95, 0.22);
        shelfGroup.add(bk);
      }
    }
    scene.add(shelfGroup);

    // ---------------------------------------------------------
    // STATION 1: Wall Framed Portrait ("CV / Resume")
    // ---------------------------------------------------------
    const cvGroup = new THREE.Group();
    cvGroup.position.set(0, 2.65, -3.93);
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.85, 0.08), goldMat);
    cvGroup.add(frameOuter);

    const texLoader = new THREE.TextureLoader();
    const portraitTex = texLoader.load(portraitSrc || '/images/muhib-profile.jpg');
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    const portraitMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.6),
      new THREE.MeshStandardMaterial({
        map: portraitTex,
        roughness: 0.35,
      })
    );
    portraitMesh.position.z = 0.048;
    cvGroup.add(portraitMesh);
    registerInteractive(cvGroup, 'cv');
    scene.add(cvGroup);

    // ---------------------------------------------------------
    // STATION 2: Glowing Desk Laptop ("Websites & Apps")
    // ---------------------------------------------------------
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-1.62, 1.07, -1.08);
    laptopGroup.rotation.y = 0.34;
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.04, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 0.75, roughness: 0.25 })
    );
    laptopBase.castShadow = true;
    laptopGroup.add(laptopBase);

    const screenTex = createLaptopScreenTexture();
    const screenPivot = new THREE.Group();
    screenPivot.position.set(0, 0.02, -0.3);
    screenPivot.rotation.x = -0.26;
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.6, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 0.7, roughness: 0.3 })
    );
    lid.position.y = 0.3;
    screenPivot.add(lid);
    const display = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.52),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.38,
      })
    );
    display.position.set(0, 0.3, 0.018);
    screenPivot.add(display);
    laptopGroup.add(screenPivot);
    registerInteractive(laptopGroup, 'websites');
    scene.add(laptopGroup);

    // ---------------------------------------------------------
    // STATION 3: Workbench Live 24-Model Engineering Turntable ("Projects")
    // ---------------------------------------------------------
    const apparatusGroup = new THREE.Group();
    apparatusGroup.position.set(0.0, 1.07, -0.82);

    const rigStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.5, 0.05, 32),
      floorMat
    );
    apparatusGroup.add(rigStand);

    const standRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.47, 0.015, 10, 48),
      goldMat
    );
    standRing.rotation.x = Math.PI / 2;
    standRing.position.y = 0.028;
    apparatusGroup.add(standRing);

    const deskPrototypePivot = new THREE.Group();
    deskPrototypePivot.position.y = 0.04;
    deskPrototypePivot.scale.setScalar(0.32);
    apparatusGroup.add(deskPrototypePivot);

    let activeDeskInstance: EngineeringModelInstance | null = null;
    const mountDeskPrototype = (modelId: EngineeringModelId) => {
      if (activeDeskInstance) {
        deskPrototypePivot.remove(activeDeskInstance.group);
        activeDeskInstance.group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            const mat = m.material;
            if (Array.isArray(mat)) {
              mat.forEach((mt) => {
                if (!sharedDeskMats.has(mt)) mt.dispose();
              });
            } else if (mat && !sharedDeskMats.has(mat)) {
              mat.dispose();
            }
          }
        });
      }
      activeDeskInstance = createEngineeringModel(
        modelId,
        deskMaterials,
        deskTextures.radialShadow
      );
      activeDeskInstance.group.traverse((c) => {
        c.userData.stationId = 'projects';
      });
      deskPrototypePivot.add(activeDeskInstance.group);
    };

    swapDeskModelRef.current = mountDeskPrototype;
    mountDeskPrototype(activeDeskModel.id);

    registerInteractive(apparatusGroup, 'projects');
    scene.add(apparatusGroup);

    // ---------------------------------------------------------
    // STATION 4: Tactile Brass Desk Bell ("Experience")
    // ---------------------------------------------------------
    const bellGroup = new THREE.Group();
    bellGroup.position.set(1.12, 1.07, -0.45);
    const bellCoaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24),
      floorMat
    );
    bellGroup.add(bellCoaster);
    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
      goldMat
    );
    bellDome.position.y = 0.02;
    bellGroup.add(bellDome);
    const bellPin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12), goldMat);
    bellPin.position.y = 0.21;
    bellGroup.add(bellPin);
    registerInteractive(bellGroup, 'experience');
    scene.add(bellGroup);

    // ---------------------------------------------------------
    // STATION 5: Hardcover SSRN Research Book ("Research")
    // ---------------------------------------------------------
    const bookGroup = new THREE.Group();
    bookGroup.position.set(1.85, 1.07, -0.95);
    bookGroup.rotation.y = -0.28;
    const bookTex = createBookCoverTexture();
    const bookBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.11, 0.78),
      new THREE.MeshStandardMaterial({ color: 0xf6efe5, roughness: 0.8 })
    );
    bookBody.position.y = 0.055;
    bookGroup.add(bookBody);
    const bookTopCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.02, 0.8),
      new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.45 })
    );
    bookTopCover.position.y = 0.115;
    bookGroup.add(bookTopCover);
    registerInteractive(bookGroup, 'research');
    scene.add(bookGroup);

    // ---------------------------------------------------------
    // STATION 6: Wall Trophy & Certificate Shelf ("Awards")
    // ---------------------------------------------------------
    const awardsGroup = new THREE.Group();
    awardsGroup.position.set(2.62, 1.85, -3.55);
    const wallPlank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.56), woodDeskMat);
    awardsGroup.add(wallPlank);

    // Trophy 1: Crystal Obelisk
    const trophy1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.52, 4),
      new THREE.MeshStandardMaterial({
        color: 0xd9f2ec,
        metalness: 0.4,
        roughness: 0.1,
        transparent: true,
        opacity: 0.88,
      })
    );
    trophy1.position.set(-0.62, 0.3, 0);
    awardsGroup.add(trophy1);

    // Trophy 2: Golden Medallion
    const trophy2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 24), goldMat);
    trophy2.rotation.x = Math.PI / 2;
    trophy2.position.set(-0.12, 0.24, 0.04);
    awardsGroup.add(trophy2);

    // Trophy 3: Framed Credential Plaque
    const trophy3 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.05), terracottaMat);
    trophy3.position.set(0.38, 0.25, 0);
    awardsGroup.add(trophy3);

    // Trophy 4: Circuit Shield
    const trophy4 = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), sageMat);
    trophy4.position.set(0.82, 0.25, 0.02);
    awardsGroup.add(trophy4);

    registerInteractive(awardsGroup, 'awards');
    scene.add(awardsGroup);

    // ---------------------------------------------------------
    // STATION 7: Architectural Window & Sunlit Dhaka Skyline ("Contact")
    // ---------------------------------------------------------
    const windowGroup = new THREE.Group();
    windowGroup.position.set(5.35, 2.38, -1.6);
    windowGroup.rotation.y = -Math.PI / 2;

    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 0.14), woodDeskMat);
    windowGroup.add(winFrame);

    const skyBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 2.25),
      new THREE.MeshBasicMaterial({ color: 0xf4c79c })
    );
    skyBackdrop.position.z = 0.08;
    windowGroup.add(skyBackdrop);

    // Warm Dhaka skyline silhouette blocks inside window pane
    const bldgHeights = [0.65, 1.05, 0.82, 1.25, 0.72, 0.96, 0.58];
    bldgHeights.forEach((bh, idx) => {
      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, bh, 0.04),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x9b6b56 : 0x5c473e })
      );
      bldg.position.set(-0.96 + idx * 0.32, -1.1 + bh / 2, 0.11);
      windowGroup.add(bldg);
    });

    registerInteractive(windowGroup, 'contact');
    scene.add(windowGroup);

    // Theme Color Adaptation (Day / Dark / Black)
    const applyTheme = () => {
      const mode = readTheme();
      if (mode === 'day') {
        scene.background = new THREE.Color(0xf5ece1);
        scene.fog = new THREE.FogExp2(0xf5ece1, 0.025);
        wallMat.color.set(0xede1d1);
        floorMat.color.set(0xd7c5b2);
        ambientLight.intensity = 1.05;
        sunDirLight.intensity = 1.5;
        skyBackdrop.material.color.set(0xfbe2c4);
      } else if (mode === 'dark') {
        scene.background = new THREE.Color(0x161c2c);
        scene.fog = new THREE.FogExp2(0x161c2c, 0.032);
        wallMat.color.set(0x1d2945);
        floorMat.color.set(0x191716);
        ambientLight.intensity = 0.7;
        sunDirLight.intensity = 1.2;
        skyBackdrop.material.color.set(0xe09876);
      } else {
        scene.background = new THREE.Color(0x0d0b0a);
        scene.fog = new THREE.FogExp2(0x0d0b0a, 0.035);
        wallMat.color.set(0x171412);
        floorMat.color.set(0x100e0d);
        ambientLight.intensity = 0.65;
        sunDirLight.intensity = 1.15;
        skyBackdrop.material.color.set(0xd17b56);
      }
    };
    applyTheme();
    const themeObs = new MutationObserver(applyTheme);
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Pointer Look Offset + Drag + Raycaster Click/Hover
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMovedDist = 0;
    let lookOffsetX = 0;
    let lookOffsetY = 0;
    let targetOffsetX = 0;
    let targetOffsetY = 0;

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

    const updatePointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragMovedDist = 0;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragMovedDist += Math.hypot(dx, dy);
        targetOffsetX = THREE.MathUtils.clamp(targetOffsetX - dx * 0.004, -1.2, 1.2);
        targetOffsetY = THREE.MathUtils.clamp(targetOffsetY + dy * 0.003, -0.5, 0.7);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(raycastTargets, true);
      const hitStation = hits[0]?.object?.userData?.stationId as RoomStationId | undefined;
      setHoveredStation(hitStation || null);
      canvas.style.cursor = hitStation ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      canvas.style.cursor = 'grab';
      if (dragMovedDist > 8) return; // Was a camera pan drag, not click

      updatePointer(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(raycastTargets, true);
      const hitStation = hits[0]?.object?.userData?.stationId as RoomStationId | undefined;
      if (hitStation) {
        handleSelectStation(hitStation);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause WebGL render loop when offscreen
    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.03 }
    );
    visObs.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = prefersReduced ? 0 : clock.elapsedTime;

      // Lookup desired station pose
      const activeMeta =
        STATIONS.find((s) => s.id === activeStationRef.current) || STATIONS[0];
      desiredCamPos.set(...activeMeta.cameraPos);
      desiredLookAt.set(...activeMeta.lookAt);

      lookOffsetX += (targetOffsetX - lookOffsetX) * 0.08;
      lookOffsetY += (targetOffsetY - lookOffsetY) * 0.08;

      const targetWithOffset = new THREE.Vector3(
        desiredCamPos.x + lookOffsetX * 0.85,
        desiredCamPos.y + lookOffsetY * 0.5,
        desiredCamPos.z
      );

      camera.position.lerp(targetWithOffset, 0.065);
      currentLookAt.lerp(
        new THREE.Vector3(
          desiredLookAt.x + lookOffsetX * 0.35,
          desiredLookAt.y + lookOffsetY * 0.25,
          desiredLookAt.z
        ),
        0.075
      );
      camera.lookAt(currentLookAt);

      // Subtle living motion inside the 3D engineering room
      if (!prefersReduced) {
        deskPrototypePivot.rotation.y = t * 0.42;
        activeDeskInstance?.update(t, dt);
        trophy1.rotation.y = t * 0.35;
        trophy4.rotation.y = -t * 0.45;
      }

      // Spring bell pin compression when clicked
      const bellElapsed = (performance.now() - bellTriggerRef.current) / 1000;
      if (bellElapsed >= 0 && bellElapsed < 0.4) {
        bellPin.position.y = 0.21 - Math.sin((bellElapsed / 0.4) * Math.PI) * 0.05;
      } else {
        bellPin.position.y = 0.21;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      swapDeskModelRef.current = null;
      visObs.disconnect();
      themeObs.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      portraitTex.dispose();
      screenTex.dispose();
      bookTex.dispose();
      deskMaterials.dispose();
      deskTextures.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [portraitSrc]);

  const stationIcons: Record<RoomStationId, React.ReactNode> = {
    overview: <Compass className="w-3.5 h-3.5" />,
    cv: <User className="w-3.5 h-3.5" />,
    websites: <Laptop className="w-3.5 h-3.5" />,
    projects: <Cpu className="w-3.5 h-3.5" />,
    experience: <Bell className="w-3.5 h-3.5" />,
    research: <BookOpen className="w-3.5 h-3.5" />,
    awards: <Award className="w-3.5 h-3.5" />,
    contact: <MapPin className="w-3.5 h-3.5" />,
  };

  return (
    <section
      aria-label="Interactive 3D Study Room"
      className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--app-border)]"
    >
      {/* Top Section Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)]">
            <Compass className="w-3.5 h-3.5" />
            <span>03 · Come In — Interactive 3D Workspace</span>
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--app-heading)] mt-1"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Walk through my{' '}
            <em className="italic font-normal text-[var(--accent-secondary)]">3D room.</em>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] p-1">
            <button
              type="button"
              onClick={() => stepStation(-1)}
              className="p-2 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] cursor-pointer"
              aria-label="Previous 3D station"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-mono text-[var(--app-muted)]">
              {currentMeta.shortTag} / 07 · {currentMeta.label}
            </span>
            <button
              type="button"
              onClick={() => stepStation(1)}
              className="p-2 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] cursor-pointer"
              aria-label="Next 3D station"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {activeStation !== 'overview' && (
            <button
              type="button"
              onClick={() => handleSelectStation('overview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] text-xs font-mono text-[var(--app-heading)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>
          )}

          {onOpenFullscreenStudio && (
            <button
              type="button"
              onClick={onOpenFullscreenStudio}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full peaceful-btn-primary text-xs font-semibold keep-white cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>24-Model 3D Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Three.js Room Stage */}
      <div className="relative rounded-[30px] overflow-hidden border border-[var(--app-border-strong)] shadow-[0_32px_70px_-24px_rgba(40,28,20,0.34)] bg-[var(--app-surface-solid)]">
        {/* Top Waypoint Selector Pills */}
        <div className="relative z-20 flex flex-wrap items-center gap-1.5 p-3 sm:px-5 border-b border-[var(--app-border)] bg-[var(--app-surface)] backdrop-blur-md">
          {stations.map((station) => {
            const active = station.id === activeStation;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleSelectStation(station.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'peaceful-btn-primary keep-white shadow-sm'
                    : hoveredStation === station.id
                    ? 'bg-[var(--accent-soft)] text-[var(--app-heading)] border border-[var(--accent-border)]'
                    : 'bg-[var(--app-surface-muted)]/75 text-[var(--app-text)] hover:text-[var(--app-heading)]'
                }`}
              >
                {stationIcons[station.id]}
                <span>{station.label}</span>
              </button>
            );
          })}
          <span className="ml-auto hidden xl:inline-block text-[11px] font-mono text-[var(--app-muted)]">
            Drag to look · Click objects inside room
          </span>
        </div>

        {/* 3D WebGL Viewport */}
        <div
          ref={hostRef}
          className="relative w-full h-[390px] sm:h-[470px] lg:h-[520px] select-none"
        />

        {/* Hover Object Hint Badge */}
        {hoveredStation && hoveredStation !== activeStation && (
          <div className="pointer-events-none absolute top-16 left-5 z-20 px-3 py-1.5 rounded-full bg-[#1b1714]/80 text-white text-xs font-mono backdrop-blur-md">
            Click to focus: {stations.find((s) => s.id === hoveredStation)?.label}
          </div>
        )}

        {/* Active Station Context Overlay Card */}
        <div className="relative sm:absolute sm:bottom-4 sm:left-4 sm:right-4 z-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentMeta.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="sm:rounded-2xl border-t sm:border border-[var(--app-border)] bg-[var(--app-surface)]/92 backdrop-blur-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                  {currentMeta.eyebrow}
                </div>
                <h3
                  className="text-lg sm:text-xl font-semibold text-[var(--app-heading)]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {currentMeta.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--app-text)] leading-relaxed">
                  {currentMeta.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-solid)] p-1">
                  <button
                    type="button"
                    onClick={() => stepDeskModel(-1)}
                    className="p-1.5 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] cursor-pointer"
                    aria-label="Previous desk 3D model"
                    title="Cycle 24 3D desk prototypes"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-[11px] font-mono text-[var(--app-heading)]">
                    {activeDeskModel.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDeskModel(1)}
                    className="p-1.5 rounded-full text-[var(--app-heading)] hover:bg-[var(--app-surface-muted)] cursor-pointer"
                    aria-label="Next desk 3D model"
                    title="Cycle 24 3D desk prototypes"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {currentMeta.id === 'overview' && onOpenFullscreenStudio ? (
                  <button
                    type="button"
                    onClick={onOpenFullscreenStudio}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full peaceful-btn-primary text-xs sm:text-sm font-semibold keep-white cursor-pointer"
                  >
                    <span>{currentMeta.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    to={currentMeta.ctaTo}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full peaceful-btn-primary text-xs sm:text-sm font-semibold keep-white"
                  >
                    <span>{currentMeta.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
