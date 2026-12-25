/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { createEngineeringModel } from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import { ENGINEERING_MODELS, EngineeringModelId, EngineeringModelInstance } from './types';
import { ThemeMode } from '../utils/themeUtils';

function detectSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function disposeObjectSubtree(root: THREE.Object3D, sharedMats: Set<THREE.Material>): void {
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

export class EngineeringSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private textures: ProceduralTextureSet;
  private materials: MaterialLibrary;
  private sharedMaterialsSet: Set<THREE.Material>;
  private isSoftwareGl: boolean;

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private orbitFillLight: THREE.PointLight;
  private gridMat: THREE.MeshBasicMaterial;
  private outerRingMat: THREE.MeshStandardMaterial;
  private particleMat: THREE.MeshBasicMaterial;

  private stageGroup: THREE.Group;
  private modelPivot: THREE.Group;
  private currentModel: EngineeringModelInstance | null = null;
  private currentModelId: EngineeringModelId;
  private currentThemeMode: ThemeMode = 'dark';

  private particles: THREE.InstancedMesh;
  private particleCount = 90;
  private particleSeeds: Float32Array;
  private scratchDummy = new THREE.Object3D();
  private _scratchColor = new THREE.Color();

  private resizeObserver: ResizeObserver;
  private clock = new THREE.Clock();
  private rafId: number | null = null;
  private timeoutId: number | null = null;
  private disposed = false;

  private transitionProgress = 1;
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerCurrent = new THREE.Vector2(0, 0);
  private scrollTarget = 0;
  private scrollCurrent = 0;

  constructor(
    container: HTMLElement,
    initialModel: EngineeringModelId,
    initialTheme: ThemeMode = 'dark'
  ) {
    this.container = container;
    this.currentModelId = initialModel;
    this.currentThemeMode = initialTheme;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.isSoftwareGl = detectSoftwareRenderer(this.renderer.getContext());

    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Scene & Fog
    this.scene = new THREE.Scene();
    const bgHex = 0xf7eee3;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.022);

    // Studio IBL via PMREMGenerator + RoomEnvironment
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = this.pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    this.scene.environment = this.envRenderTarget.texture;

    // Camera
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    this.camera.position.set(4.8, 2.6, 6.0);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.minDistance = 3.1;
    this.controls.maxDistance = 13.5;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.set(0, 1.18, 0);
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.update();

    // 4-Point Warm Architectural Studio Lighting
    this.hemiLight = new THREE.HemisphereLight(0xfff9f1, 0xdec7b2, 1.15);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe9ce, 2.25);
    this.keyLight.position.set(6, 9, 5);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 24;
    this.keyLight.shadow.camera.left = -4.5;
    this.keyLight.shadow.camera.right = 4.5;
    this.keyLight.shadow.camera.top = 4.5;
    this.keyLight.shadow.camera.bottom = -4.5;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xd99b7a, 0.85);
    this.rimLight.position.set(-6, 4.5, -5);
    this.scene.add(this.rimLight);

    // Subtle moving warm fill light for natural specular reflections on brushed metal & glass
    this.orbitFillLight = new THREE.PointLight(0xffdfbf, 1.6, 16, 1.6);
    this.orbitFillLight.position.set(-3.2, 2.8, 3.8);
    this.scene.add(this.orbitFillLight);

    // Procedural Textures & PBR Material Library
    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    this.textures = createProceduralTextures(maxAniso);
    this.materials = createMaterialLibrary(this.textures, this.isSoftwareGl);
    this.sharedMaterialsSet = new Set(
      Object.values(this.materials).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );

    // Grounded Architectural Stone & Brass Turntable Stage (y = 0)
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    this.gridMat = new THREE.MeshBasicMaterial({
      map: this.textures.studioGrid,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const gridPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.8), this.gridMat);
    gridPlane.rotation.x = -Math.PI / 2;
    gridPlane.position.y = 0.006;
    this.stageGroup.add(gridPlane);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.74, 0.022, 16, 84),
      this.materials.machinedSteel
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.008;
    this.stageGroup.add(plinthRing);

    // Two-tier warm travertine architectural pedestal (no harsh flat cylinder)
    const plinthBaseMat = new THREE.MeshStandardMaterial({
      color: 0xe6d8c9,
      roughness: 0.9,
      metalness: 0.04,
      transparent: true,
      opacity: 0.56,
    });
    const plinthUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(2.46, 2.6, 0.045, 72),
      plinthBaseMat
    );
    plinthUpper.position.y = -0.022;
    plinthUpper.receiveShadow = !this.isSoftwareGl;
    this.stageGroup.add(plinthUpper);

    const plinthLower = new THREE.Mesh(
      new THREE.CylinderGeometry(2.68, 2.86, 0.04, 72),
      plinthBaseMat
    );
    plinthLower.position.y = -0.062;
    plinthLower.receiveShadow = !this.isSoftwareGl;
    this.stageGroup.add(plinthLower);

    this.outerRingMat = new THREE.MeshStandardMaterial({
      color: 0xc88d65,
      emissive: 0x7c492e,
      emissiveIntensity: 0.08,
      roughness: 0.3,
      metalness: 0.72,
    });
    const outerBezelRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.014, 14, 96),
      this.outerRingMat
    );
    outerBezelRing.rotation.x = Math.PI / 2;
    outerBezelRing.position.y = 0.005;
    this.stageGroup.add(outerBezelRing);

    // Model Pivot
    this.modelPivot = new THREE.Group();
    this.stageGroup.add(this.modelPivot);

    // Soft Warm Atmospheric Dust Motes (Spheres, slow organic buoyancy)
    const nodeGeo = new THREE.SphereGeometry(0.02, 8, 8);
    this.particleMat = new THREE.MeshBasicMaterial({
      color: 0xd99b7a,
      transparent: true,
      opacity: 0.25,
    });
    this.particles = new THREE.InstancedMesh(nodeGeo, this.particleMat, this.particleCount);
    this.particleSeeds = new Float32Array(this.particleCount * 4);
    for (let i = 0; i < this.particleCount; i++) {
      this.particleSeeds[i * 4 + 0] = (Math.random() - 0.5) * 16;
      this.particleSeeds[i * 4 + 1] = Math.random() * 7.5 - 0.4;
      this.particleSeeds[i * 4 + 2] = (Math.random() - 0.5) * 16;
      this.particleSeeds[i * 4 + 3] = 0.22 + Math.random() * 0.55;
    }
    this.scene.add(this.particles);

    // Apply initial theme & mount initial model
    this.setThemeMode(initialTheme);
    this.mountModel(initialModel);

    // ResizeObserver
    this.resizeObserver = new ResizeObserver((entries) => {
      if (this.disposed) return;
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 1);
        const h = Math.max(Math.floor(entry.contentRect.height), 1);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      }
    });
    this.resizeObserver.observe(container);

    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });

    this.clock.start();
    this.scheduleNextFrame();
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    this.pointerTarget.set(nx, ny);
  };

  private mountModel(id: EngineeringModelId): void {
    if (this.currentModel) {
      this.modelPivot.remove(this.currentModel.group);
      disposeObjectSubtree(this.currentModel.group, this.sharedMaterialsSet);
      this.currentModel = null;
    }

    const built = createEngineeringModel(id, this.materials, this.textures.radialShadow);
    built.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = !this.isSoftwareGl;
        obj.receiveShadow = !this.isSoftwareGl;
      }
    });

    this.currentModel = built;
    this.currentModelId = id;
    this.transitionProgress = 0;
    this.modelPivot.scale.setScalar(0.88);
    this.modelPivot.position.y = -0.18;
    this.modelPivot.rotation.y = -0.28;
    this.modelPivot.add(built.group);

    // Subtle rim & fill tint adaptation per model without neon blowouts
    const meta = ENGINEERING_MODELS.find((m) => m.id === id);
    if (meta?.accentColor) {
      this.applyAccentTint(meta.accentColor);
    }
  }

  public applyAccentTint(hex: string): void {
    if (this.disposed) return;
    try {
      this._scratchColor.set(hex);
      this.outerRingMat.color.lerpColors(new THREE.Color(0xc88d65), this._scratchColor, 0.35);
      this.rimLight.color.lerpColors(new THREE.Color(0xd99b7a), this._scratchColor, 0.45);
      this.particleMat.color.lerpColors(new THREE.Color(0xd99b7a), this._scratchColor, 0.4);
    } catch {
      // Ignore malformed colors
    }
  }

  public setThemeMode(mode: ThemeMode): void {
    if (this.disposed) return;
    this.currentThemeMode = mode;

    if (mode === 'day') {
      const bg = new THREE.Color(0xf7eee3);
      this.scene.background = bg;
      this.scene.fog = new THREE.FogExp2(0xf7eee3, 0.02);
      this.renderer.toneMappingExposure = 1.03;
      this.hemiLight.color.setHex(0xfff9f1);
      this.hemiLight.groundColor.setHex(0xdec7b2);
      this.hemiLight.intensity = 1.25;
      this.keyLight.color.setHex(0xffe9ce);
      this.keyLight.intensity = 2.05;
      this.rimLight.color.setHex(0xd99b7a);
      this.rimLight.intensity = 0.72;
      this.orbitFillLight.intensity = 1.4;
      this.outerRingMat.emissiveIntensity = 0.06;
      this.gridMat.opacity = 0.16;
      this.particleMat.opacity = 0.24;
    } else if (mode === 'black') {
      const bg = new THREE.Color(0x100e0d);
      this.scene.background = bg;
      this.scene.fog = new THREE.FogExp2(0x100e0d, 0.03);
      this.renderer.toneMappingExposure = 1.08;
      this.hemiLight.color.setHex(0xe5c3a8);
      this.hemiLight.groundColor.setHex(0x1c1714);
      this.hemiLight.intensity = 0.85;
      this.keyLight.color.setHex(0xffe5c8);
      this.keyLight.intensity = 2.15;
      this.rimLight.color.setHex(0x7eb09b);
      this.rimLight.intensity = 0.88;
      this.orbitFillLight.intensity = 1.8;
      this.outerRingMat.emissiveIntensity = 0.16;
      this.gridMat.opacity = 0.2;
      this.particleMat.opacity = 0.26;
    } else {
      const bg = new THREE.Color(0x1b1714);
      this.scene.background = bg;
      this.scene.fog = new THREE.FogExp2(0x1b1714, 0.028);
      this.renderer.toneMappingExposure = 1.06;
      this.hemiLight.color.setHex(0xe8c7ad);
      this.hemiLight.groundColor.setHex(0x231d19);
      this.hemiLight.intensity = 0.94;
      this.keyLight.color.setHex(0xffe7cb);
      this.keyLight.intensity = 2.1;
      this.rimLight.color.setHex(0x7eb09b);
      this.rimLight.intensity = 0.85;
      this.orbitFillLight.intensity = 1.7;
      this.outerRingMat.emissiveIntensity = 0.14;
      this.gridMat.opacity = 0.19;
      this.particleMat.opacity = 0.28;
    }
  }

  public setModel(id: EngineeringModelId): void {
    if (this.disposed || id === this.currentModelId) return;
    this.mountModel(id);
  }

  public setInspectMode(enabled: boolean): void {
    if (this.disposed) return;
    this.controls.enableZoom = enabled;
    this.controls.autoRotateSpeed = enabled ? 0.34 : 0.45;
    if (enabled) {
      this.scrollTarget = 0;
    }
  }

  public resetCamera(): void {
    if (this.disposed) return;
    this.camera.position.set(4.8, 2.6, 6.0);
    this.controls.target.set(0, 1.18, 0);
    this.scrollTarget = 0;
    this.controls.update();
  }

  public setScrollProgress(progress: number): void {
    if (this.disposed) return;
    this.scrollTarget = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private afterDraw(fn: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.timeoutId = window.setTimeout(fn, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.timeoutId = window.setTimeout(fn, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
        gl.deleteSync(sync);
        fn();
      } else if (status === gl.WAIT_FAILED) {
        gl.deleteSync(sync);
        fn();
      } else {
        this.timeoutId = window.setTimeout(poll, 4);
      }
    };
    this.timeoutId = window.setTimeout(poll, 0);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.transitionProgress < 1) {
      const damp = 1 - Math.exp(-5.8 * dt);
      this.transitionProgress = Math.min(1, this.transitionProgress + dt * 1.45);
      const nextScale = THREE.MathUtils.lerp(this.modelPivot.scale.x, 1, damp);
      this.modelPivot.scale.setScalar(nextScale);
      this.modelPivot.position.y = THREE.MathUtils.lerp(this.modelPivot.position.y, 0, damp);
      this.modelPivot.rotation.y = THREE.MathUtils.lerp(this.modelPivot.rotation.y, 0, damp);
      if (this.transitionProgress >= 1) {
        this.modelPivot.scale.setScalar(1);
        this.modelPivot.position.y = 0;
        this.modelPivot.rotation.y = 0;
      }
    }

    const pDamp = 1 - Math.exp(-4.0 * dt);
    this.pointerCurrent.x = THREE.MathUtils.lerp(this.pointerCurrent.x, this.pointerTarget.x, pDamp);
    this.pointerCurrent.y = THREE.MathUtils.lerp(this.pointerCurrent.y, this.pointerTarget.y, pDamp);

    const sDamp = 1 - Math.exp(-3.5 * dt);
    this.scrollCurrent = THREE.MathUtils.lerp(this.scrollCurrent, this.scrollTarget, sDamp);

    // Subtle organic scroll + pointer 3D parallax arc
    this.stageGroup.rotation.z = -this.pointerCurrent.x * 0.022;
    this.stageGroup.rotation.x = this.pointerCurrent.y * 0.016 - this.scrollCurrent * 0.045;
    this.stageGroup.rotation.y = this.scrollCurrent * 0.55;
    this.stageGroup.position.y = Math.sin(elapsed * 0.55) * 0.035 - this.scrollCurrent * 0.16;

    // Slow studio fill light sweeps gracefully around hardware surfaces for realistic reflections
    this.orbitFillLight.position.set(
      Math.cos(elapsed * 0.32 + this.pointerCurrent.x * 0.6) * 4.2,
      2.6 + Math.sin(elapsed * 0.45) * 0.5,
      Math.sin(elapsed * 0.32 + this.pointerCurrent.y * 0.6) * 4.2
    );

    if (this.currentModel) {
      this.currentModel.update(elapsed, dt);
    }

    for (let i = 0; i < this.particleCount; i++) {
      const idx = i * 4;
      const bx = this.particleSeeds[idx];
      const by = this.particleSeeds[idx + 1];
      const bz = this.particleSeeds[idx + 2];
      const speed = this.particleSeeds[idx + 3];

      const y = ((by + elapsed * 0.09 * speed) % 7.5) - 0.3;
      this.scratchDummy.position.set(
        bx + Math.sin(elapsed * 0.3 + i) * 0.12,
        y,
        bz + Math.cos(elapsed * 0.28 + i) * 0.12
      );
      this.scratchDummy.rotation.set(0, 0, 0);
      this.scratchDummy.scale.setScalar(0.75 + Math.sin(elapsed * 0.9 + i) * 0.25);
      this.scratchDummy.updateMatrix();
      this.particles.setMatrixAt(i, this.scratchDummy.matrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => {
        if (this.disposed) return;
        this.timeoutId = window.setTimeout(() => {
          this.scheduleNextFrame();
        }, 80);
      });
    } else {
      this.scheduleNextFrame();
    }
  };

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timeoutId !== null) clearTimeout(this.timeoutId);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.resizeObserver.disconnect();
    this.controls.dispose();

    if (this.currentModel) {
      disposeObjectSubtree(this.currentModel.group, this.sharedMaterialsSet);
      this.currentModel = null;
    }
    disposeObjectSubtree(this.stageGroup, this.sharedMaterialsSet);
    this.particles.geometry.dispose();
    this.particleMat.dispose();
    this.gridMat.dispose();
    this.outerRingMat.dispose();

    this.materials.dispose();
    this.textures.dispose();
    this.envRenderTarget.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
