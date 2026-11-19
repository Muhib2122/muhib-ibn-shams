/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { EngineeringModelId, EngineeringModelInstance } from './types';

import {
  buildQuadcopterDrone,
  buildHydroTurbine,
  buildOscilloscope,
  buildTeslaCoil,
  buildTelemetrySatellite,
  buildFusionTokamak,
  buildEvSupercharger,
  buildPlcCabinet,
  buildQuantumChandelier,
  buildSmartEnergyMeter,
  buildRadarArray,
  buildMicrogridHub,
} from './modelsExtended';

export function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function groundAndShadow(
  root: THREE.Group,
  shadowTexture: THREE.Texture,
  shadowRadius = 2.4
): void {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const center = new THREE.Vector3();
  box.getCenter(center);

  // Move children inside an inner pivot so bottom rests at y = 0.04 and horizontally centered
  const wrapper = new THREE.Group();
  while (root.children.length > 0) {
    wrapper.add(root.children[0]);
  }
  wrapper.position.set(-center.x, -box.min.y + 0.04, -center.z);
  root.add(wrapper);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 2, shadowRadius * 2),
    shadowMat
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);
}

// 1. DUAL-AXIS SOLAR PV TRACKER & SATELLITE TELEMETRY
function buildSolarTracker(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy anchor flange & Lathe pedestal
  const baseFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.15, 0.18, 24),
    mats.anodizedSlate
  );
  baseFlange.position.y = 0.09;
  group.add(baseFlange);

  const lathePts = [
    new THREE.Vector2(0.45, 0.18),
    new THREE.Vector2(0.42, 0.45),
    new THREE.Vector2(0.28, 0.7),
    new THREE.Vector2(0.26, 1.55),
    new THREE.Vector2(0.38, 1.72),
    new THREE.Vector2(0.0, 1.72),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 24), mats.machinedSteel);
  group.add(pedestal);

  // Azimuth slewing ring
  const azimuthGroup = new THREE.Group();
  azimuthGroup.position.y = 1.78;
  group.add(azimuthGroup);

  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 24), mats.copperWinding);
  azimuthGroup.add(slewRing);

  const yokeBracket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.34), mats.anodizedSlate);
  yokeBracket.position.y = 0.26;
  azimuthGroup.add(yokeBracket);

  // Hydraulic/linear actuator strut + power conduit tube
  const conduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.05, 0.18),
    new THREE.Vector3(0.44, 0.32, 0.34),
    new THREE.Vector3(0.18, 0.56, 0.22),
  ]);
  const conduit = new THREE.Mesh(new THREE.TubeGeometry(conduitCurve, 16, 0.032, 8, false), mats.copperWinding);
  azimuthGroup.add(conduit);

  // Elevation tilt assembly
  const panelPivot = new THREE.Group();
  panelPivot.position.y = 0.42;
  panelPivot.rotation.x = -0.46;
  azimuthGroup.add(panelPivot);

  // Beveled Aluminum Frame
  const frameShape = createRoundedRectShape(3.5, 2.35, 0.12);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  frameGeo.rotateX(Math.PI / 2);
  const frameMesh = new THREE.Mesh(frameGeo, mats.machinedSteel);
  frameMesh.position.y = 0.05;
  panelPivot.add(frameMesh);

  // Dual Solar PV Glass Modules
  const cellGeo = new THREE.BoxGeometry(1.56, 0.04, 2.08);
  const leftCell = new THREE.Mesh(cellGeo, mats.solarSilicon);
  leftCell.position.set(-0.82, 0.08, 0);
  panelPivot.add(leftCell);

  const rightCell = new THREE.Mesh(cellGeo, mats.solarSilicon);
  rightCell.position.set(0.82, 0.08, 0);
  panelPivot.add(rightCell);

  // Rear MPPT Inverter Junction Box + Heatsink Fins
  const junctionBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 0.48), mats.mattePolymer);
  junctionBox.position.set(0, -0.14, 0);
  panelPivot.add(junctionBox);

  const ledBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), mats.emissiveCyan);
  ledBeacon.position.set(1.55, 0.12, -0.95);
  panelPivot.add(ledBeacon);

  // Micro orbital telemetry satellite ring
  const satOrbit = new THREE.Group();
  satOrbit.position.y = 2.8;
  group.add(satOrbit);
  const satMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.goldPin);
  satMesh.position.set(1.65, 0.25, 0);
  satOrbit.add(satMesh);
  const satWing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.18), mats.solarSilicon);
  satMesh.add(satWing);

  groundAndShadow(group, shadowTex, 2.3);

  return {
    group,
    update: (elapsed) => {
      azimuthGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.52;
      panelPivot.rotation.x = -0.48 + Math.cos(elapsed * 0.6) * 0.14;
      satOrbit.rotation.y = elapsed * 0.55;
      satOrbit.rotation.z = Math.sin(elapsed * 0.4) * 0.15;
    },
  };
}

// 2. OFFSHORE WIND TURBINE GENERATOR
function buildWindTurbine(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Foundation caisson & tapered Lathe tower
  const basePlatform = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.35, 24), mats.anodizedSlate);
  basePlatform.position.y = 0.175;
  group.add(basePlatform);

  const warningRing = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.16, 24), mats.emissiveAmber);
  warningRing.position.y = 0.38;
  group.add(warningRing);

  const towerPts = [
    new THREE.Vector2(0.34, 0.42),
    new THREE.Vector2(0.28, 1.6),
    new THREE.Vector2(0.21, 3.0),
    new THREE.Vector2(0.17, 3.65),
  ];
  const tower = new THREE.Mesh(new THREE.LatheGeometry(towerPts, 24), mats.turbineComposite);
  group.add(tower);

  // Nacelle yaw housing
  const yawHead = new THREE.Group();
  yawHead.position.y = 3.72;
  group.add(yawHead);

  const nacelleShape = createRoundedRectShape(0.48, 1.15, 0.14);
  const nacelleGeo = new THREE.ExtrudeGeometry(nacelleShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  nacelleGeo.center();
  const nacelle = new THREE.Mesh(nacelleGeo, mats.turbineComposite);
  nacelle.position.set(0, 0.18, -0.1);
  yawHead.add(nacelle);

  // Rear cooling louvers & anemometer + aviation strobe
  const coolingBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.24), mats.anodizedSlate);
  coolingBlock.position.set(0, 0.42, -0.38);
  yawHead.add(coolingBlock);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), mats.emissiveCyan);
  beacon.position.set(0, 0.59, -0.38);
  yawHead.add(beacon);

  // Aerodynamic Nose Cone & 3 Sculpted Rotor Blades
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 0.18, 0.56);
  yawHead.add(rotorGroup);

  const conePts = [
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.21, 0.18),
    new THREE.Vector2(0.11, 0.42),
    new THREE.Vector2(0.0, 0.52),
  ];
  const noseCone = new THREE.Mesh(new THREE.LatheGeometry(conePts, 20), mats.machinedSteel);
  noseCone.rotation.x = Math.PI / 2;
  rotorGroup.add(noseCone);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.07, 0);
  bladeShape.quadraticCurveTo(-0.14, 0.55, -0.06, 1.85);
  bladeShape.lineTo(0.02, 1.92);
  bladeShape.quadraticCurveTo(0.07, 0.65, 0.07, 0);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });

  for (let i = 0; i < 3; i++) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (i * Math.PI * 2) / 3;
    const rootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.18, 12), mats.anodizedSlate);
    rootCollar.position.y = 0.22;
    bladeHolder.add(rootCollar);

    const blade = new THREE.Mesh(bladeGeo, mats.turbineComposite);
    blade.position.set(0, 0.26, -0.015);
    blade.rotation.y = 0.28; // aerodynamic pitch twist
    bladeHolder.add(blade);
    rotorGroup.add(bladeHolder);
  }

  groundAndShadow(group, shadowTex, 2.0);

  return {
    group,
    update: (elapsed, dt) => {
      rotorGroup.rotation.z -= dt * 1.45;
      yawHead.rotation.y = Math.sin(elapsed * 0.32) * 0.35;
    },
  };
}

// 3. CUTAWAY 3-PHASE INDUCTION ELECTRIC MOTOR
function buildElectricMotor(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy cast mounting rails
  [-0.78, 0.78].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.9), mats.anodizedSlate);
    foot.position.set(x, 0.11, 0);
    group.add(foot);
  });

  // Cutaway Stator Housing (240 deg arc so interior windings & rotor are visible!)
  const statorShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 0.98, 1.85, 32, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    mats.anodizedSlate
  );
  statorShell.rotation.x = Math.PI / 2;
  statorShell.position.y = 1.1;
  group.add(statorShell);

  // Cooling ribs along exterior stator
  for (let i = 0; i < 10; i++) {
    const ang = Math.PI * 0.35 + (i / 9) * Math.PI * 1.3;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 1.7), mats.machinedSteel);
    fin.position.set(Math.sin(ang) * 1.03, 1.1 + Math.cos(ang) * 1.03, 0);
    fin.rotation.z = -ang;
    group.add(fin);
  }

  // Copper Stator Coil Bundles arranged radially
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI * 2) / 12;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 10, 20), mats.copperWinding);
    coil.position.set(Math.cos(ang) * 0.68, 1.1 + Math.sin(ang) * 0.68, 0);
    coil.rotation.y = Math.PI / 2;
    coil.rotation.x = ang;
    group.add(coil);
  }

  // End Bell Flanges
  [-0.95, 0.95].forEach((z) => {
    const bell = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.1, 14, 32), mats.machinedSteel);
    bell.position.set(0, 1.1, z);
    group.add(bell);
  });

  // Top 3-Phase Terminal Junction Box
  const termBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.55), mats.mattePolymer);
  termBox.position.set(0, 2.18, -0.2);
  group.add(termBox);
  [-0.14, 0, 0.14].forEach((x) => {
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), mats.copperWinding);
    lug.position.set(x, 2.38, -0.2);
    group.add(lug);
  });

  // Rotating Squirrel-Cage Laminated Rotor + Chrome Drive Shaft + Rear Fan
  const rotorAssembly = new THREE.Group();
  rotorAssembly.position.y = 1.1;
  group.add(rotorAssembly);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.95, 20), mats.chromeShaft);
  shaft.rotation.x = Math.PI / 2;
  rotorAssembly.add(shaft);

  const rotorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.35, 24), mats.machinedSteel);
  rotorCore.rotation.x = Math.PI / 2;
  rotorAssembly.add(rotorCore);

  // Rotor conductor bars
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI * 2) / 12;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.42), mats.copperWinding);
    bar.position.set(Math.cos(ang) * 0.45, Math.sin(ang) * 0.45, 0);
    bar.rotation.z = ang;
    rotorAssembly.add(bar);
  }

  // Front pulley gear & cooling impeller
  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 20), mats.goldPin);
  pulley.rotation.x = Math.PI / 2;
  pulley.position.z = 1.28;
  rotorAssembly.add(pulley);

  for (let f = 0; f < 6; f++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.14), mats.emissiveAmber);
    blade.position.z = -1.1;
    blade.rotation.z = (f * Math.PI) / 3;
    rotorAssembly.add(blade);
  }

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (_elapsed, dt) => {
      rotorAssembly.rotation.z += dt * 3.8;
    },
  };
}

// 4. ELECTROMAGNETIC ELECTRON ORBITAL & TOROIDAL INDUCTOR COIL
function buildElectronOrbital(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Insulated laboratory plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.2, 32), mats.anodizedSlate);
  plinth.position.y = 0.1;
  group.add(plinth);

  const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 12, 36), mats.emissiveCyan);
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.y = 0.22;
  group.add(emitterRing);

  // Floating Electromagnetic Assembly
  const coreGroup = new THREE.Group();
  coreGroup.position.y = 1.75;
  group.add(coreGroup);

  // Inner Glowing Quantum Nucleus + Ferrite Toroid
  const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 2), mats.emissiveCyan);
  coreGroup.add(nucleus);

  const ferriteCore = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 18, 42), mats.mattePolymer);
  coreGroup.add(ferriteCore);

  // Copper Toroid Windings wrapped around core
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI * 2) / 18;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 18), mats.copperWinding);
    loop.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0);
    loop.rotation.z = a;
    loop.rotation.y = Math.PI / 2;
    coreGroup.add(loop);
  }

  // Three Inclined Electron Orbital Rings + Orbiting Electron Nodes
  const orbitConfigs = [
    { radius: 1.35, tiltX: Math.PI / 3, tiltY: 0.4, speed: 1.4, mat: mats.emissiveCyan },
    { radius: 1.5, tiltX: -Math.PI / 3, tiltY: -0.6, speed: -1.1, mat: mats.emissiveAmber },
    { radius: 1.65, tiltX: Math.PI / 5, tiltY: Math.PI / 2, speed: 0.95, mat: mats.emissiveIndigo },
  ];

  const orbitPivots: Array<{ pivot: THREE.Group; speed: number }> = [];

  orbitConfigs.forEach((cfg) => {
    const trackTilt = new THREE.Group();
    trackTilt.rotation.set(cfg.tiltX, cfg.tiltY, 0);
    coreGroup.add(trackTilt);

    const trackRing = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, 0.018, 10, 64),
      mats.machinedSteel
    );
    trackRing.rotation.x = Math.PI / 2;
    trackTilt.add(trackRing);

    const spinner = new THREE.Group();
    trackTilt.add(spinner);

    const electron = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), cfg.mat);
    electron.position.set(cfg.radius, 0, 0);
    spinner.add(electron);

    orbitPivots.push({ pivot: spinner, speed: cfg.speed });
  });

  groundAndShadow(group, shadowTex, 2.0);

  return {
    group,
    update: (elapsed, dt) => {
      coreGroup.position.y = 1.75 + Math.sin(elapsed * 1.4) * 0.08;
      ferriteCore.rotation.x += dt * 0.25;
      ferriteCore.rotation.y += dt * 0.35;
      orbitPivots.forEach((o) => {
        o.pivot.rotation.y += dt * o.speed;
      });
    },
  };
}

// 5. ESP32 / ARDUINO EMBEDDED HARDWARE CONTROLLER BOARD
function buildArduinoBoard(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Angled aluminum desk stand
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.14, 24), mats.anodizedSlate);
  standBase.position.y = 0.07;
  group.add(standBase);

  const standArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.72, 16), mats.machinedSteel);
  standArm.position.y = 0.45;
  group.add(standArm);

  const boardGroup = new THREE.Group();
  boardGroup.position.y = 0.92;
  boardGroup.rotation.x = 0.42;
  group.add(boardGroup);

  // Beveled PCB Substrate
  const pcbShape = createRoundedRectShape(2.8, 1.9, 0.12);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  pcbGeo.rotateX(Math.PI / 2);
  const pcbMesh = new THREE.Mesh(pcbGeo, mats.pcbBoard);
  boardGroup.add(pcbMesh);

  // ESP32 Metal RF Shield Can + PCB Antenna
  const rfShield = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.75), mats.machinedSteel);
  rfShield.position.set(-0.72, 0.08, 0);
  boardGroup.add(rfShield);

  // Main Microcontroller IC Package
  const mcu = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), mats.mattePolymer);
  mcu.position.set(0.18, 0.05, 0);
  boardGroup.add(mcu);

  // USB-C Aluminum Receptacle
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), mats.chromeShaft);
  usbPort.position.set(1.32, 0.08, 0);
  boardGroup.add(usbPort);

  // Voltage Regulator & Electrolytic Capacitors
  const regulator = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), mats.anodizedSlate);
  regulator.position.set(0.76, 0.06, -0.45);
  boardGroup.add(regulator);

  [0.52, 0.8].forEach((x) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 16), mats.machinedSteel);
    cap.position.set(x, 0.13, 0.45);
    boardGroup.add(cap);
  });

  // Dual GPIO Pin Header Strips with Gold Pins
  [-0.78, 0.78].forEach((zPos) => {
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.14), mats.mattePolymer);
    headerBar.position.set(0, 0.06, zPos);
    boardGroup.add(headerBar);

    for (let p = -9; p <= 9; p++) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), mats.goldPin);
      pin.position.set(p * 0.105, 0.12, zPos);
      boardGroup.add(pin);
    }
  });

  // Telemetry Status LEDs
  const txLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.emissiveEmerald);
  txLed.position.set(0.95, 0.06, -0.15);
  boardGroup.add(txLed);

  const rxLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.emissiveCyan);
  rxLed.position.set(0.95, 0.06, 0.15);
  boardGroup.add(rxLed);

  // Concentric RF Signal Wave Ring above Shield
  const rfWave = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.015, 8, 32), mats.emissiveEmerald);
  rfWave.rotation.x = Math.PI / 2;
  rfWave.position.set(-0.72, 0.28, 0);
  boardGroup.add(rfWave);

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed) => {
      const pulse = (elapsed * 1.2) % 1;
      const scale = 0.6 + pulse * 1.4;
      rfWave.scale.set(scale, scale, 1);
      rfWave.position.y = 0.2 + pulse * 0.35;
      mats.emissiveEmerald.emissiveIntensity = 0.9 + Math.sin(elapsed * 5.0) * 0.5;
    },
  };
}

// 6. ELECTRIC VEHICLE CHASSIS & EXPOSED HV BATTERY POWERTRAIN
function buildElectricVehicle(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Skateboard EV Aluminum Floor Chassis
  const chassisShape = createRoundedRectShape(3.4, 1.56, 0.25);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  chassisGeo.rotateX(Math.PI / 2);
  const chassis = new THREE.Mesh(chassisGeo, mats.anodizedSlate);
  chassis.position.y = 0.44;
  group.add(chassis);

  // Glowing High-Voltage Lithium Battery Pack Core
  const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.05), mats.emissiveCyan);
  batteryPack.position.y = 0.48;
  group.add(batteryPack);

  // Sculpted Aerodynamic Coupe Silhouette Shell
  const bodyProfile = new THREE.Shape();
  bodyProfile.moveTo(-1.68, 0.44);
  bodyProfile.lineTo(1.68, 0.44);
  bodyProfile.quadraticCurveTo(1.75, 0.72, 1.48, 0.82);
  bodyProfile.lineTo(0.75, 0.9);
  bodyProfile.quadraticCurveTo(0.2, 1.32, -0.45, 1.3);
  bodyProfile.lineTo(-1.42, 0.92);
  bodyProfile.quadraticCurveTo(-1.72, 0.85, -1.68, 0.44);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyProfile, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  bodyGeo.translate(0, 0, -0.69);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.evBodyPaint);
  group.add(bodyMesh);

  // Tinted Glass Canopy Dome
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.38, 1.24), mats.evGlassCanopy);
  canopy.position.set(-0.12, 1.08, 0);
  group.add(canopy);

  // Front LED Headlight Bar & Rear Taillight Strip
  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.26), mats.emissiveCyan);
  headlight.position.set(1.68, 0.7, 0);
  group.add(headlight);

  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.26), mats.emissiveAmber);
  taillight.position.set(-1.68, 0.78, 0);
  group.add(taillight);

  // Front & Rear Drive Axles + 4 Multi-Part Wheels
  const wheelGroups: THREE.Group[] = [];
  [-1.08, 1.08].forEach((x) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.62, 12), mats.chromeShaft);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(x, 0.38, 0);
    group.add(axle);

    [-0.8, 0.8].forEach((z) => {
      const wheel = new THREE.Group();
      wheel.position.set(x, 0.38, z);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 24), mats.rubberTire);
      tire.rotation.x = Math.PI / 2;
      wheel.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 16), mats.machinedSteel);
      rim.rotation.x = Math.PI / 2;
      wheel.add(rim);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 12), mats.emissiveCyan);
      cap.rotation.x = Math.PI / 2;
      wheel.add(cap);

      group.add(wheel);
      wheelGroups.push(wheel);
    });
  });

  groundAndShadow(group, shadowTex, 2.4);

  return {
    group,
    update: (_elapsed, dt) => {
      wheelGroups.forEach((w) => {
        w.rotation.z -= dt * 2.6;
      });
    },
  };
}

// 7. HIGH-VOLTAGE SMART GRID SUBSTATION & TRANSMISSION TOWER
function buildPowerGrid(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Concrete Substation Pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 2.2), mats.anodizedSlate);
  pad.position.y = 0.08;
  group.add(pad);

  // Left: Step-Up Power Transformer Tank + Radiator Cooling Fins + HV Bushings
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.15, 0.85), mats.machinedSteel);
  tank.position.set(-0.78, 0.72, 0);
  group.add(tank);

  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 1.04), mats.anodizedSlate);
    fin.position.set(-0.78 + i * 0.2, 0.7, 0);
    group.add(fin);
  }

  // Ribbed Lathe Ceramic Bushings on top of transformer
  const bushingPts = [
    new THREE.Vector2(0.08, 0),
    new THREE.Vector2(0.09, 0.1),
    new THREE.Vector2(0.05, 0.18),
    new THREE.Vector2(0.09, 0.26),
    new THREE.Vector2(0.05, 0.34),
    new THREE.Vector2(0.08, 0.44),
    new THREE.Vector2(0.03, 0.54),
  ];
  const bushingGeo = new THREE.LatheGeometry(bushingPts, 16);

  [-0.28, 0, 0.28].forEach((z) => {
    const bushing = new THREE.Mesh(bushingGeo, mats.ceramicInsulator);
    bushing.position.set(-0.78, 1.28, z);
    group.add(bushing);
  });

  // Right: High-Voltage Lattice Transmission Pylon
  const pylonBaseX = 0.92;
  const legOffsets = [
    [-0.36, -0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [0.36, 0.36],
  ];

  legOffsets.forEach(([lx, lz]) => {
    const start = new THREE.Vector3(pylonBaseX + lx, 0.16, lz);
    const end = new THREE.Vector3(pylonBaseX + lx * 0.3, 3.05, lz * 0.3);
    const legCurve = new THREE.LineCurve3(start, end);
    const legMesh = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 4, 0.032, 6, false), mats.machinedSteel);
    group.add(legMesh);
  });

  // Cross-Arms & Suspended Ceramic Insulator Strings
  [2.15, 2.78].forEach((armY, idx) => {
    const span = idx === 0 ? 1.5 : 1.15;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, span), mats.machinedSteel);
    arm.position.set(pylonBaseX, armY, 0);
    group.add(arm);

    [-span * 0.45, span * 0.45].forEach((az) => {
      const ins = new THREE.Mesh(bushingGeo, mats.ceramicInsulator);
      ins.scale.setScalar(0.72);
      ins.rotation.x = Math.PI;
      ins.position.set(pylonBaseX, armY - 0.04, az);
      group.add(ins);
    });
  });

  // Overhead Catenary Copper Power Lines from Transformer Bushings to Pylon Cross-Arms
  [-0.28, 0.28].forEach((z) => {
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 1.82, z),
      new THREE.Vector3(0.05, 1.58, z * 1.4),
      new THREE.Vector3(pylonBaseX, 2.38, z * 1.8),
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 20, 0.018, 6, false), mats.copperWinding);
    group.add(wire);
  });

  // Telemetry Smart Grid Node Pulse Sphere
  const gridNode = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), mats.emissiveCyan);
  gridNode.position.set(pylonBaseX, 3.16, 0);
  group.add(gridNode);

  groundAndShadow(group, shadowTex, 2.4);

  return {
    group,
    update: (elapsed) => {
      mats.emissiveCyan.emissiveIntensity = 1.0 + Math.sin(elapsed * 3.2) * 0.55;
    },
  };
}

// 8. PARABOLIC TELEMETRY DISH & RF COMMUNICATION RELAY (Ideal for Contact / Comms)
function buildTelemetryDish(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy Rotating Azimuth Pedestal
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.22, 28), mats.anodizedSlate);
  baseRing.position.y = 0.11;
  group.add(baseRing);

  const azimuthTurret = new THREE.Group();
  azimuthTurret.position.y = 0.22;
  group.add(azimuthTurret);

  const turretCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.65, 0.55, 24), mats.machinedSteel);
  turretCollar.position.y = 0.28;
  azimuthTurret.add(turretCollar);

  const forkL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.34), mats.anodizedSlate);
  forkL.position.set(-0.56, 0.85, 0);
  azimuthTurret.add(forkL);

  const forkR = forkL.clone();
  forkR.position.x = 0.56;
  azimuthTurret.add(forkR);

  // Tilting Dish Gimbal
  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 1.15, 0);
  dishPivot.rotation.x = -0.62;
  azimuthTurret.add(dishPivot);

  // Parabolic Dish via LatheGeometry
  const dishPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const r = (i / 14) * 1.42;
    const y = r * r * 0.24;
    dishPts.push(new THREE.Vector2(r, y));
  }
  const dishGeo = new THREE.LatheGeometry(dishPts, 36);
  const dishMat = mats.turbineComposite.clone();
  dishMat.side = THREE.DoubleSide;
  const dishMesh = new THREE.Mesh(dishGeo, dishMat);
  dishPivot.add(dishMesh);

  // Rim reinforcement ring
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.04, 10, 36), mats.machinedSteel);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 1.42 * 1.42 * 0.24;
  dishPivot.add(rimRing);

  // Rear counterweight truss
  const hubRear = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.32, 20), mats.anodizedSlate);
  hubRear.position.y = -0.14;
  dishPivot.add(hubRear);

  // 3 Tripod Feed Horn Struts meeting at focal point
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const strutCurve = new THREE.LineCurve3(
      new THREE.Vector3(Math.cos(a) * 1.05, 0.28, Math.sin(a) * 1.05),
      new THREE.Vector3(0, 1.28, 0)
    );
    const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 4, 0.024, 8, false), mats.machinedSteel);
    dishPivot.add(strut);
  }

  // Feed Horn Receiver + Glowing RF Pulse Rings
  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.24, 16), mats.copperWinding);
  feedHorn.position.y = 1.28;
  dishPivot.add(feedHorn);

  const emitterTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), mats.emissiveIndigo);
  emitterTip.position.y = 1.42;
  dishPivot.add(emitterTip);

  const signalRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 8, 32), mats.emissiveCyan);
  signalRing1.rotation.x = Math.PI / 2;
  signalRing1.position.y = 1.6;
  dishPivot.add(signalRing1);

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed) => {
      azimuthTurret.rotation.y = Math.sin(elapsed * 0.4) * 0.65;
      dishPivot.rotation.x = -0.58 + Math.cos(elapsed * 0.55) * 0.16;
      const wave = (elapsed * 0.85) % 1;
      const s = 0.5 + wave * 1.9;
      signalRing1.scale.set(s, s, 1);
      signalRing1.position.y = 1.45 + wave * 0.65;
    },
  };
}

// 9. OIL-IMMERSED 3-PHASE HIGH-VOLTAGE POWER TRANSFORMER
function buildPowerTransformer(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Skid Steel I-Beam Mounting Base
  [-0.95, 0.95].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.24), mats.anodizedSlate);
    rail.position.set(0, 0.08, z);
    group.add(rail);
  });

  // Main Corrugated Steel Transformer Oil Tank
  const tankShape = createRoundedRectShape(1.9, 1.5, 0.14);
  const tankGeo = new THREE.ExtrudeGeometry(tankShape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  tankGeo.rotateX(Math.PI / 2);
  const tank = new THREE.Mesh(tankGeo, mats.anodizedSlate);
  tank.position.set(0, 1.72, 0);
  group.add(tank);

  // Side Radiator Cooling Fin Banks (Left & Right)
  [-1.12, 1.12].forEach((xSide) => {
    const manifoldTop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 12), mats.machinedSteel);
    manifoldTop.rotation.x = Math.PI / 2;
    manifoldTop.position.set(xSide, 1.48, 0);
    group.add(manifoldTop);

    const manifoldBot = manifoldTop.clone();
    manifoldBot.position.y = 0.48;
    group.add(manifoldBot);

    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.045), mats.machinedSteel);
      fin.position.set(xSide * 1.12, 0.98, i * 0.17);
      group.add(fin);
    }
  });

  // Cylindrical Oil Conservator Expansion Drum + Buchholz Pipe on Top
  const conservator = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.45, 24), mats.machinedSteel);
  conservator.rotation.z = Math.PI / 2;
  conservator.position.set(-0.22, 2.38, -0.48);
  group.add(conservator);

  [-0.55, 0.15].forEach((x) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.08), mats.anodizedSlate);
    bracket.position.set(x, 2.02, -0.48);
    group.add(bracket);
  });

  // Porcelain HV & LV Shedded Ceramic Bushings (LatheGeometry)
  const hvPts = [
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.13, 0.12),
    new THREE.Vector2(0.06, 0.2),
    new THREE.Vector2(0.12, 0.3),
    new THREE.Vector2(0.06, 0.4),
    new THREE.Vector2(0.11, 0.52),
    new THREE.Vector2(0.05, 0.62),
    new THREE.Vector2(0.09, 0.72),
    new THREE.Vector2(0.03, 0.85),
  ];
  const hvGeo = new THREE.LatheGeometry(hvPts, 18);

  [-0.55, 0, 0.55].forEach((x) => {
    const bushing = new THREE.Mesh(hvGeo, mats.ceramicInsulator);
    bushing.position.set(x, 1.78, 0.34);
    bushing.rotation.x = 0.18;
    group.add(bushing);

    const terminalLug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12), mats.copperWinding);
    terminalLug.position.set(x, 2.66, 0.49);
    group.add(terminalLug);
  });

  // Copper Busbars & Pulsing Corona Telemetry Nodes
  const busRing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.08), mats.copperWinding);
  busRing.position.set(0, 2.68, 0.49);
  group.add(busRing);

  const pulseNodes: THREE.Mesh[] = [];
  [-0.55, 0, 0.55].forEach((x) => {
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), mats.emissiveAmber);
    node.position.set(x, 2.78, 0.49);
    group.add(node);
    pulseNodes.push(node);
  });

  // Side Cooling Fan Assembly
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, 1.0, 0.84);
  group.add(fanGroup);
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 24), mats.machinedSteel);
  fanGroup.add(shroud);
  const fanRotor = new THREE.Group();
  fanGroup.add(fanRotor);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.02), mats.copperWinding);
    blade.rotation.z = (b * Math.PI * 2) / 5;
    blade.rotation.x = 0.35;
    fanRotor.add(blade);
  }

  groundAndShadow(group, shadowTex, 2.35);

  return {
    group,
    update: (elapsed, dt) => {
      fanRotor.rotation.z += dt * 4.5;
      mats.emissiveAmber.emissiveIntensity = 1.0 + Math.sin(elapsed * 4.2) * 0.55;
      pulseNodes.forEach((n, idx) => {
        const s = 0.85 + Math.sin(elapsed * 5 + idx * 2.1) * 0.28;
        n.scale.setScalar(s);
      });
    },
  };
}

// 10. MPPT SOLAR BUCK-BOOST POWER INVERTER MODULE
function buildPowerInverter(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Extruded Anodized Chassis Frame
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 2.1), mats.anodizedSlate);
  basePlate.position.y = 0.07;
  group.add(basePlate);

  // Tilted Display Assembly so internal power electronics PCB is visible
  const deck = new THREE.Group();
  deck.position.y = 0.25;
  deck.rotation.x = 0.22;
  group.add(deck);

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.09, 1.95), mats.pcbBoard);
  deck.add(pcb);

  // Heavy Extruded Aluminum Heatsink Bank along rear edge
  const heatsinkBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.52), mats.machinedSteel);
  heatsinkBase.position.set(0, 0.12, -0.62);
  deck.add(heatsinkBase);
  for (let i = -8; i <= 8; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.52), mats.machinedSteel);
    fin.position.set(i * 0.135, 0.42, -0.62);
    deck.add(fin);
  }

  // Dual Toroidal Copper Inductors / Filter Chokes
  [-0.68, 0.15].forEach((x) => {
    const choke = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.11, 14, 28), mats.copperWinding);
    choke.position.set(x, 0.36, 0.1);
    choke.rotation.y = Math.PI / 4;
    deck.add(choke);

    const ferriteMount = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.24), mats.mattePolymer);
    ferriteMount.position.set(x, 0.1, 0.1);
    deck.add(ferriteMount);
  });

  // High-Voltage DC-Link Electrolytic Capacitor Bank
  for (let c = 0; c < 4; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 20), mats.mattePolymer);
    cap.position.set(0.66 + (c % 2) * 0.34, 0.3, -0.04 + Math.floor(c / 2) * 0.36);
    deck.add(cap);

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20), mats.chromeShaft);
    capTop.position.set(0.66 + (c % 2) * 0.34, 0.57, -0.04 + Math.floor(c / 2) * 0.36);
    deck.add(capTop);
  }

  // IGBT Switching Modules & Gate Driver IC
  for (let t = -2; t <= 1; t++) {
    const igbt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.08), mats.mattePolymer);
    igbt.position.set(t * 0.34, 0.22, -0.28);
    deck.add(igbt);
  }

  // Front Digital Telemetry OLED Screen & AC/DC Copper Terminal Blocks
  const oledFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.44), mats.anodizedSlate);
  oledFrame.position.set(-0.55, 0.1, 0.68);
  deck.add(oledFrame);

  const oledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.32), mats.emissiveCyan);
  oledScreen.position.set(-0.55, 0.16, 0.68);
  deck.add(oledScreen);

  for (let p = 0; p < 4; p++) {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.22), mats.goldPin);
    lug.position.set(0.28 + p * 0.24, 0.12, 0.76);
    deck.add(lug);
  }

  // Status Pulse Bar
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.05), mats.emissiveEmerald);
  ledStrip.position.set(-0.55, 0.18, 0.9);
  deck.add(ledStrip);

  groundAndShadow(group, shadowTex, 2.25);

  return {
    group,
    update: (elapsed) => {
      mats.emissiveCyan.emissiveIntensity = 1.1 + Math.sin(elapsed * 2.5) * 0.35;
      mats.emissiveEmerald.emissiveIntensity = 1.0 + Math.cos(elapsed * 4.5) * 0.45;
    },
  };
}

// 11. 6-AXIS MECHATRONIC SERVO ROBOT ARM
function buildRobotArm(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy Bolted Turret Pedestal
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.24, 28), mats.anodizedSlate);
  baseDisc.position.y = 0.12;
  group.add(baseDisc);

  // Joint 1: Rotating Base Waist
  const waistTurret = new THREE.Group();
  waistTurret.position.y = 0.24;
  group.add(waistTurret);

  const waistDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.48, 24), mats.machinedSteel);
  waistDrum.position.y = 0.24;
  waistTurret.add(waistDrum);

  const waistAccent = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 10, 32), mats.emissiveIndigo);
  waistAccent.rotation.x = Math.PI / 2;
  waistAccent.position.y = 0.42;
  waistTurret.add(waistAccent);

  // Joint 2: Shoulder Servo Pivot
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.set(0, 0.62, 0);
  waistTurret.add(shoulderPivot);

  const shoulderHub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 20), mats.anodizedSlate);
  shoulderHub.rotation.z = Math.PI / 2;
  shoulderPivot.add(shoulderHub);

  // Lower Arm Boom (dual parallel struts + copper actuator motor)
  [-0.2, 0.2].forEach((x) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.26), mats.turbineComposite);
    beam.position.set(x, 0.72, 0);
    shoulderPivot.add(beam);
  });

  const servoCan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.45, 16), mats.copperWinding);
  servoCan.rotation.z = Math.PI / 2;
  servoCan.position.set(0, 0.35, -0.18);
  shoulderPivot.add(servoCan);

  // Joint 3: Elbow Articulation
  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, 1.42, 0);
  shoulderPivot.add(elbowPivot);

  const elbowHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 20), mats.machinedSteel);
  elbowHousing.rotation.z = Math.PI / 2;
  elbowPivot.add(elbowHousing);

  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 10, 24), mats.emissiveCyan);
  elbowRing.rotation.y = Math.PI / 2;
  elbowRing.position.x = 0.29;
  elbowPivot.add(elbowRing);

  // Forearm Tube
  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.28, 20), mats.anodizedSlate);
  forearm.position.set(0, 0.64, 0);
  elbowPivot.add(forearm);

  // Joint 4/5: Wrist & Precision Parallel Gripper
  const wristPivot = new THREE.Group();
  wristPivot.position.set(0, 1.32, 0);
  elbowPivot.add(wristPivot);

  const wristSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), mats.chromeShaft);
  wristPivot.add(wristSphere);

  const gripperPalm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.18), mats.machinedSteel);
  gripperPalm.position.y = 0.16;
  wristPivot.add(gripperPalm);

  const leftFinger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.1), mats.copperWinding);
  leftFinger.position.set(-0.16, 0.34, 0);
  wristPivot.add(leftFinger);

  const rightFinger = leftFinger.clone();
  rightFinger.position.x = 0.16;
  wristPivot.add(rightFinger);

  const laserTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), mats.emissiveEmerald);
  laserTip.position.set(0, 0.26, 0);
  wristPivot.add(laserTip);

  groundAndShadow(group, shadowTex, 2.0);

  return {
    group,
    update: (elapsed) => {
      waistTurret.rotation.y = Math.sin(elapsed * 0.55) * 0.85;
      shoulderPivot.rotation.x = -0.35 + Math.sin(elapsed * 0.8) * 0.28;
      elbowPivot.rotation.x = 1.05 + Math.cos(elapsed * 0.95) * 0.35;
      wristPivot.rotation.x = 0.55 + Math.sin(elapsed * 1.3) * 0.35;
      wristPivot.rotation.y = elapsed * 0.9;
      const pinch = 0.12 + (Math.sin(elapsed * 2.4) * 0.5 + 0.5) * 0.08;
      leftFinger.position.x = -pinch;
      rightFinger.position.x = pinch;
    },
  };
}

// 12. UTILITY-SCALE LFP BATTERY ENERGY STORAGE SYSTEM (BESS RACK)
function buildBatteryBess(mats: MaterialLibrary, shadowTex: THREE.Texture): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy Seismic Steel Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 1.5), mats.anodizedSlate);
  plinth.position.y = 0.09;
  group.add(plinth);

  // Structural Rack Upright Pillars (Open Frame Cabinet)
  [-0.98, 0.98].forEach((x) => {
    [-0.6, 0.6].forEach((z) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.85, 0.1), mats.machinedSteel);
      post.position.set(x, 1.52, z);
      group.add(post);
    });
  });

  // Top BMS Combiner & Thermal Plenum Roof
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.26, 1.36), mats.anodizedSlate);
  topCap.position.y = 2.95;
  group.add(topCap);

  const roofVent = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.85), mats.machinedSteel);
  roofVent.position.y = 3.12;
  group.add(roofVent);

  // 5 Hot-Swap LFP Battery Blade Modules with Glowing State-of-Charge Bars
  const socBars: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const y = 0.44 + i * 0.48;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 1.12), mats.mattePolymer);
    shelf.position.y = y;
    group.add(shelf);

    // Brushed aluminum faceplate handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.06), mats.machinedSteel);
    handle.position.set(0, y, 0.58);
    group.add(handle);

    // State-of-Charge glowing telemetry bar
    const socMat = i % 2 === 0 ? mats.emissiveEmerald : mats.emissiveCyan;
    const socBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.055, 0.04), socMat);
    socBar.position.set(-0.42, y + 0.1, 0.57);
    group.add(socBar);
    socBars.push(socBar);

    // DC Quick-Disconnect Orange/Copper Bus Terminals
    const posTerm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12), mats.copperWinding);
    posTerm.rotation.x = Math.PI / 2;
    posTerm.position.set(0.62, y + 0.1, 0.58);
    group.add(posTerm);
  }

  // Vertical High-Voltage Copper Busbar Risers on Side
  [-0.84, 0.84].forEach((x) => {
    const bus = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.45, 0.12), mats.copperWinding);
    bus.position.set(x, 1.5, 0);
    group.add(bus);
  });

  // Top Rotating HVAC Cooling Turbine Impeller
  const hvacRotor = new THREE.Group();
  hvacRotor.position.set(0, 3.2, 0);
  group.add(hvacRotor);
  for (let b = 0; b < 6; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.65), mats.emissiveEmerald);
    blade.rotation.y = (b * Math.PI) / 3;
    hvacRotor.add(blade);
  }

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed, dt) => {
      hvacRotor.rotation.y += dt * 3.4;
      socBars.forEach((bar, idx) => {
        const pulse = 0.82 + Math.sin(elapsed * 2.6 + idx * 0.8) * 0.18;
        bar.scale.x = pulse;
      });
    },
  };
}

export function createEngineeringModel(
  id: EngineeringModelId,
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  switch (id) {
    case 'solar':
      return buildSolarTracker(mats, shadowTex);
    case 'turbine':
      return buildWindTurbine(mats, shadowTex);
    case 'motor':
      return buildElectricMotor(mats, shadowTex);
    case 'electron':
      return buildElectronOrbital(mats, shadowTex);
    case 'arduino':
      return buildArduinoBoard(mats, shadowTex);
    case 'ev':
      return buildElectricVehicle(mats, shadowTex);
    case 'grid':
      return buildPowerGrid(mats, shadowTex);
    case 'communication':
      return buildTelemetryDish(mats, shadowTex);
    case 'transformer':
      return buildPowerTransformer(mats, shadowTex);
    case 'inverter':
      return buildPowerInverter(mats, shadowTex);
    case 'robot_arm':
      return buildRobotArm(mats, shadowTex);
    case 'battery_bess':
      return buildBatteryBess(mats, shadowTex);
    case 'drone_uav':
      return buildQuadcopterDrone(mats, shadowTex);
    case 'hydro_turbine':
      return buildHydroTurbine(mats, shadowTex);
    case 'oscilloscope':
      return buildOscilloscope(mats, shadowTex);
    case 'tesla_coil':
      return buildTeslaCoil(mats, shadowTex);
    case 'satellite':
      return buildTelemetrySatellite(mats, shadowTex);
    case 'nuclear_tokamak':
      return buildFusionTokamak(mats, shadowTex);
    case 'ev_charger':
      return buildEvSupercharger(mats, shadowTex);
    case 'plc_cabinet':
      return buildPlcCabinet(mats, shadowTex);
    case 'quantum_cpu':
      return buildQuantumChandelier(mats, shadowTex);
    case 'smart_meter':
      return buildSmartEnergyMeter(mats, shadowTex);
    case 'radar_array':
      return buildRadarArray(mats, shadowTex);
    case 'microgrid_hub':
      return buildMicrogridHub(mats, shadowTex);
    default:
      return buildSolarTracker(mats, shadowTex);
  }
}
