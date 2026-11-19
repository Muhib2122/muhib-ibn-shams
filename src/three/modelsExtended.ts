/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { EngineeringModelInstance } from './types';
import { createRoundedRectShape, groundAndShadow } from './models';

// 13. AUTONOMOUS QUADCOPTER AERIAL TELEMETRY DRONE (UAV)
export function buildQuadcopterDrone(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Landing skids grounded on studio stage
  [-0.72, 0.72].forEach((x) => {
    const skid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.55, 12),
      mats.machinedSteel
    );
    skid.rotation.x = Math.PI / 2;
    skid.position.set(x, 0.08, 0);
    group.add(skid);

    [-0.45, 0.45].forEach((z) => {
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.03, 0.68, 10),
        mats.anodizedSlate
      );
      strut.position.set(x * 0.82, 0.4, z);
      strut.rotation.z = x > 0 ? 0.25 : -0.25;
      group.add(strut);
    });
  });

  // Hovering Flight Airframe Group
  const airframe = new THREE.Group();
  airframe.position.y = 1.05;
  group.add(airframe);

  // Central Carbon-Polymer Avionics Fuselage
  const bodyShape = createRoundedRectShape(0.88, 1.24, 0.22);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(bodyGeo, mats.anodizedSlate);
  fuselage.position.y = 0.14;
  airframe.add(fuselage);

  // Top GPS Mast & Telemetry Canopy
  const topShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.14, 0.92),
    mats.evBodyPaint
  );
  topShell.position.y = 0.22;
  airframe.add(topShell);

  const gpsStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.025, 0.32, 10),
    mats.machinedSteel
  );
  gpsStem.position.set(0, 0.42, -0.18);
  airframe.add(gpsStem);

  const gpsPuck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.07, 18),
    mats.turbineComposite
  );
  gpsPuck.position.set(0, 0.6, -0.18);
  airframe.add(gpsPuck);

  // Underslung LiDAR & Thermal Camera Gimbal
  const gimbal = new THREE.Group();
  gimbal.position.set(0, -0.2, 0.42);
  airframe.add(gimbal);

  const camHousing = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 18),
    mats.mattePolymer
  );
  gimbal.add(camHousing);

  const lensRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.1, 0.14, 16),
    mats.chromeShaft
  );
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.z = 0.14;
  gimbal.add(lensRing);

  const lensGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 14, 14),
    mats.emissiveCyan
  );
  lensGlass.position.z = 0.19;
  gimbal.add(lensGlass);

  // 4 Diagonal X-Frame Arms + Brushless Motors + Counter-Rotating Propellers
  const propRotors: Array<{ rotor: THREE.Group; dir: number }> = [];
  const armAngles = [
    Math.PI * 0.25,
    Math.PI * 0.75,
    Math.PI * 1.25,
    Math.PI * 1.75,
  ];

  armAngles.forEach((ang, idx) => {
    const armLen = 1.45;
    const endX = Math.cos(ang) * armLen;
    const endZ = Math.sin(ang) * armLen;

    const armCurve = new THREE.LineCurve3(
      new THREE.Vector3(Math.cos(ang) * 0.32, 0.05, Math.sin(ang) * 0.32),
      new THREE.Vector3(endX, 0.12, endZ)
    );
    const arm = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 4, 0.055, 8, false),
      mats.mattePolymer
    );
    airframe.add(arm);

    // Brushless Bell Motor Housing
    const motorCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 0.22, 18),
      mats.copperWinding
    );
    motorCan.position.set(endX, 0.22, endZ);
    airframe.add(motorCan);

    // Protective Rotor Guard Arc
    const guard = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.018, 8, 28),
      mats.machinedSteel
    );
    guard.rotation.x = Math.PI / 2;
    guard.position.set(endX, 0.31, endZ);
    airframe.add(guard);

    // Nav Strobe LED
    const strobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      idx < 2 ? mats.emissiveEmerald : mats.emissiveRose
    );
    strobe.position.set(endX, 0.08, endZ);
    airframe.add(strobe);

    // Spinning Dual-Blade Propeller
    const rotor = new THREE.Group();
    rotor.position.set(endX, 0.35, endZ);
    airframe.add(rotor);

    const spinnerCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.1, 12),
      mats.chromeShaft
    );
    spinnerCap.position.y = 0.04;
    rotor.add(spinnerCap);

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.015, 0.095),
      mats.turbineComposite
    );
    blade.rotation.x = 0.15;
    rotor.add(blade);

    propRotors.push({ rotor, dir: idx % 2 === 0 ? 1 : -1 });
  });

  groundAndShadow(group, shadowTex, 2.35);

  return {
    group,
    update: (elapsed, dt) => {
      airframe.position.y = 1.05 + Math.sin(elapsed * 2.1) * 0.12;
      airframe.rotation.z = Math.sin(elapsed * 0.9) * 0.08;
      airframe.rotation.x = Math.cos(elapsed * 0.75) * 0.06;
      gimbal.rotation.y = Math.sin(elapsed * 1.1) * 0.45;
      propRotors.forEach(({ rotor, dir }) => {
        rotor.rotation.y += dt * 18.0 * dir;
      });
    },
  };
}

// 14. HYDROELECTRIC PELTON IMPULSE TURBINE GENERATOR
export function buildHydroTurbine(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Heavy Concrete / Steel Turbine Skid Base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.24, 1.75),
    mats.anodizedSlate
  );
  base.position.y = 0.12;
  group.add(base);

  // Bearing Pedestals
  [-0.88, 0.15].forEach((z) => {
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.08, 0.24),
      mats.machinedSteel
    );
    pedestal.position.set(0, 0.76, z);
    group.add(pedestal);
  });

  // Cutaway Spiral Penstock / Splash Casing Arch
  const casing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.16, 14, 36, Math.PI * 1.15),
    mats.anodizedSlate
  );
  casing.position.set(0, 1.32, -0.36);
  casing.rotation.z = -Math.PI * 0.08;
  group.add(casing);

  // High-Pressure Water Jet Penstock Pipe + Brass Nozzle + Glowing Water Jet
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 0.48, -0.36),
    new THREE.Vector3(-1.12, 0.62, -0.36),
    new THREE.Vector3(-0.78, 0.72, -0.36),
  ]);
  const penstock = new THREE.Mesh(
    new THREE.TubeGeometry(pipeCurve, 16, 0.14, 14, false),
    mats.machinedSteel
  );
  group.add(penstock);

  const nozzle = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.34, 16),
    mats.copperWinding
  );
  nozzle.rotation.z = -Math.PI / 2;
  nozzle.position.set(-0.66, 0.72, -0.36);
  group.add(nozzle);

  const waterJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 0.72, 12),
    mats.emissiveCyan
  );
  waterJet.rotation.z = Math.PI / 2;
  waterJet.position.set(-0.22, 0.72, -0.36);
  group.add(waterJet);

  // Coupled Synchronous Generator Cylinder at Rear
  const genStator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.85, 24),
    mats.evBodyPaint
  );
  genStator.rotation.x = Math.PI / 2;
  genStator.position.set(0, 1.32, 0.58);
  group.add(genStator);

  // Spinning Pelton Runner Wheel + 14 Spoon Buckets + Drive Shaft
  const runnerGroup = new THREE.Group();
  runnerGroup.position.set(0, 1.32, -0.36);
  group.add(runnerGroup);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 2.1, 18),
    mats.chromeShaft
  );
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.28;
  runnerGroup.add(shaft);

  const hubDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.16, 28),
    mats.machinedSteel
  );
  hubDisc.rotation.x = Math.PI / 2;
  runnerGroup.add(hubDisc);

  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI * 2) / 14;
    const bucketHolder = new THREE.Group();
    bucketHolder.rotation.z = a;

    const stem = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.22, 0.08),
      mats.goldPin
    );
    stem.position.y = 0.74;
    bucketHolder.add(stem);

    const cup = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 10, 0, Math.PI),
      mats.copperWinding
    );
    cup.position.y = 0.88;
    cup.rotation.y = Math.PI / 2;
    bucketHolder.add(cup);

    runnerGroup.add(bucketHolder);
  }

  groundAndShadow(group, shadowTex, 2.3);

  return {
    group,
    update: (elapsed, dt) => {
      runnerGroup.rotation.z -= dt * 3.6;
      waterJet.scale.x = 0.92 + Math.sin(elapsed * 18) * 0.12;
      mats.emissiveCyan.emissiveIntensity = 1.25 + Math.sin(elapsed * 8) * 0.35;
    },
  };
}

// 15. DIGITAL STORAGE OSCILLOSCOPE WITH LIVE WAVEFORM TRACE
export function buildOscilloscope(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Tilted Benchtop Lab Instrument Chassis
  const chassisPivot = new THREE.Group();
  chassisPivot.position.y = 1.15;
  chassisPivot.rotation.x = -0.14;
  group.add(chassisPivot);

  const bodyShape = createRoundedRectShape(2.95, 1.72, 0.14);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.05,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.anodizedSlate);
  chassisPivot.add(bodyMesh);

  // Recessed Dark Display Bezel
  const screenBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.24, 0.08),
    mats.mattePolymer
  );
  screenBack.position.set(-0.46, 0.08, 0.54);
  chassisPivot.add(screenBack);

  // Graticule Grid Bars
  for (let gx = -2; gx <= 2; gx++) {
    const lineV = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 1.14, 0.02),
      mats.anodizedSlate
    );
    lineV.position.set(-0.46 + gx * 0.34, 0.08, 0.585);
    chassisPivot.add(lineV);
  }
  for (let gy = -1; gy <= 1; gy++) {
    const lineH = new THREE.Mesh(
      new THREE.BoxGeometry(1.64, 0.01, 0.02),
      mats.anodizedSlate
    );
    lineH.position.set(-0.46, 0.08 + gy * 0.34, 0.585);
    chassisPivot.add(lineH);
  }

  // Animated 3D Oscilloscope Sine Trace Dots (Channel 1 Emerald + Channel 2 Cyan)
  const ch1Nodes: THREE.Mesh[] = [];
  const ch2Nodes: THREE.Mesh[] = [];
  const sampleCount = 26;
  const dotGeo = new THREE.SphereGeometry(0.028, 8, 8);
  for (let i = 0; i < sampleCount; i++) {
    const x = -1.24 + (i / (sampleCount - 1)) * 1.56;
    const d1 = new THREE.Mesh(dotGeo, mats.emissiveEmerald);
    d1.position.set(x, 0.08, 0.61);
    chassisPivot.add(d1);
    ch1Nodes.push(d1);

    const d2 = new THREE.Mesh(dotGeo, mats.emissiveCyan);
    d2.position.set(x, 0.08, 0.61);
    chassisPivot.add(d2);
    ch2Nodes.push(d2);
  }

  // Right Control Panel Rotary Encoders & Trigger Knobs
  const knobs: THREE.Mesh[] = [];
  const knobCoords = [
    [0.72, 0.45],
    [1.12, 0.45],
    [0.72, 0.04],
    [1.12, 0.04],
    [0.92, -0.32],
  ];
  knobCoords.forEach(([kx, ky]) => {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.13, 0.14, 18),
      mats.machinedSteel
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, ky, 0.58);
    chassisPivot.add(knob);
    knobs.push(knob);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14),
      mats.emissiveAmber
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(kx, ky, 0.65);
    chassisPivot.add(cap);
  });

  // 4 BNC Input Probe Connectors along Bottom Front
  for (let b = 0; b < 4; b++) {
    const bnc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.18, 14),
      mats.chromeShaft
    );
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(-0.98 + b * 0.42, -0.68, 0.6);
    chassisPivot.add(bnc);
  }

  // Carrying Handle Arc on Top
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 0.88, 0),
    new THREE.Vector3(-0.82, 1.18, 0),
    new THREE.Vector3(0.82, 1.18, 0),
    new THREE.Vector3(0.95, 0.88, 0),
  ]);
  const handle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 20, 0.045, 10, false),
    mats.machinedSteel
  );
  chassisPivot.add(handle);

  groundAndShadow(group, shadowTex, 2.35);

  return {
    group,
    update: (elapsed) => {
      for (let i = 0; i < sampleCount; i++) {
        const phase = (i / sampleCount) * Math.PI * 4 - elapsed * 3.6;
        ch1Nodes[i].position.y = 0.08 + Math.sin(phase) * 0.36;
        ch2Nodes[i].position.y = 0.08 + Math.cos(phase * 0.75 + 0.8) * 0.24;
      }
      knobs[0].rotation.y = elapsed * 0.8;
    },
  };
}

// 16. SOLID-STATE HIGH-VOLTAGE TESLA COIL
export function buildTeslaCoil(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Stepped Dielectric Pedestal
  const plinth1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.26, 28),
    mats.anodizedSlate
  );
  plinth1.position.y = 0.13;
  group.add(plinth1);

  const plinth2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.02, 0.2, 24),
    mats.mattePolymer
  );
  plinth2.position.y = 0.36;
  group.add(plinth2);

  // Conical Helical Primary Copper Tubing
  const helixPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const angle = t * Math.PI * 10;
    const radius = 0.84 - t * 0.24;
    const y = 0.48 + t * 0.72;
    helixPts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const primaryHelix = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 96, 0.036, 8, false),
    mats.copperWinding
  );
  group.add(primaryHelix);

  // Tall Secondary Fine-Wound Copper Coil Column
  const secondaryCoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 2.35, 28),
    mats.copperWinding
  );
  secondaryCoil.position.y = 1.62;
  group.add(secondaryCoil);

  // Brushed Aluminum Top-Load Toroid Electrode
  const topToroid = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.24, 22, 42),
    mats.chromeShaft
  );
  topToroid.rotation.x = Math.PI / 2;
  topToroid.position.y = 2.95;
  group.add(topToroid);

  const crownCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.14, 24),
    mats.machinedSteel
  );
  crownCap.position.y = 2.95;
  group.add(crownCap);

  // Animated High-Voltage Plasma Arcs & Corona Field Rings
  const arcGroup = new THREE.Group();
  arcGroup.position.y = 2.95;
  group.add(arcGroup);

  const arcBolts: THREE.Mesh[] = [];
  for (let a = 0; a < 5; a++) {
    const baseAngle = (a * Math.PI * 2) / 5;
    const pts = [
      new THREE.Vector3(Math.cos(baseAngle) * 0.92, 0, Math.sin(baseAngle) * 0.92),
      new THREE.Vector3(Math.cos(baseAngle + 0.16) * 1.28, 0.28, Math.sin(baseAngle + 0.16) * 1.28),
      new THREE.Vector3(Math.cos(baseAngle - 0.12) * 1.58, 0.12, Math.sin(baseAngle - 0.12) * 1.58),
      new THREE.Vector3(Math.cos(baseAngle + 0.08) * 1.85, 0.42, Math.sin(baseAngle + 0.08) * 1.85),
    ];
    const bolt = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.022, 6, false),
      a % 2 === 0 ? mats.emissiveViolet : mats.emissiveCyan
    );
    arcGroup.add(bolt);
    arcBolts.push(bolt);
  }

  const coronaRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.02, 8, 42),
    mats.emissiveViolet
  );
  coronaRing.rotation.x = Math.PI / 2;
  coronaRing.position.y = 2.95;
  group.add(coronaRing);

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed, dt) => {
      arcGroup.rotation.y += dt * 1.9;
      arcBolts.forEach((b, idx) => {
        const flicker = 0.72 + Math.abs(Math.sin(elapsed * 11 + idx * 1.9)) * 0.42;
        b.scale.set(flicker, 0.8 + Math.cos(elapsed * 9 + idx) * 0.25, flicker);
      });
      const rScale = 0.94 + Math.sin(elapsed * 6.5) * 0.1;
      coronaRing.scale.set(rScale, rScale, 1);
    },
  };
}

// 17. LOW-EARTH ORBIT (LEO) TELEMETRY SATELLITE
export function buildTelemetrySatellite(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Orbital Stand Ring at Floor
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.025, 10, 48),
    mats.emissiveAmber
  );
  orbitRing.rotation.x = Math.PI / 2;
  orbitRing.position.y = 0.12;
  group.add(orbitRing);

  // Floating Spacecraft Assembly
  const satRoot = new THREE.Group();
  satRoot.position.y = 1.95;
  satRoot.rotation.z = 0.18;
  group.add(satRoot);

  // Gold MLI Thermal-Foil Hexagonal Spacecraft Bus
  const bus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 1.15, 6),
    mats.goldPin
  );
  satRoot.add(bus);

  // Upper Optical Instrument Deck & Star Tracker
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.62, 0.28, 18),
    mats.anodizedSlate
  );
  deck.position.y = 0.72;
  satRoot.add(deck);

  const opticsLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.24, 0.26, 18),
    mats.chromeShaft
  );
  opticsLens.position.set(0, 0.96, 0);
  satRoot.add(opticsLens);

  const sensorGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    mats.emissiveCyan
  );
  sensorGlow.position.set(0, 1.08, 0);
  satRoot.add(sensorGlow);

  // Side High-Gain S-Band Dish Antenna
  const dishPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.45, 0.16),
  ];
  const dish = new THREE.Mesh(
    new THREE.LatheGeometry(dishPts, 24),
    mats.turbineComposite
  );
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0, 0.08, 0.72);
  satRoot.add(dish);

  // Dual Articulated Solar Wing Arrays
  const wingsPivot = new THREE.Group();
  satRoot.add(wingsPivot);

  [-1, 1].forEach((dir) => {
    const boom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.6, 10),
      mats.machinedSteel
    );
    boom.rotation.z = Math.PI / 2;
    boom.position.set(dir * 0.85, 0, 0);
    wingsPivot.add(boom);

    for (let seg = 0; seg < 2; seg++) {
      const panelFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.05, 0.76),
        mats.machinedSteel
      );
      panelFrame.position.set(dir * (1.42 + seg * 1.02), 0, 0);
      wingsPivot.add(panelFrame);

      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.065, 0.68),
        mats.solarSilicon
      );
      cell.position.set(dir * (1.42 + seg * 1.02), 0, 0);
      wingsPivot.add(cell);
    }
  });

  // Thruster Nozzle on Bottom
  const thruster = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.36, 16, 1, true),
    mats.anodizedSlate
  );
  thruster.position.y = -0.74;
  satRoot.add(thruster);

  groundAndShadow(group, shadowTex, 2.35);

  return {
    group,
    update: (elapsed, dt) => {
      satRoot.position.y = 1.95 + Math.sin(elapsed * 1.2) * 0.12;
      satRoot.rotation.y += dt * 0.38;
      wingsPivot.rotation.x = Math.sin(elapsed * 0.65) * 0.35;
    },
  };
}

// 18. MAGNETIC CONFINEMENT FUSION TOKAMAK CORE
export function buildFusionTokamak(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Cryostat Base Ring
  const cryostatBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.62, 0.24, 32),
    mats.anodizedSlate
  );
  cryostatBase.position.y = 0.12;
  group.add(cryostatBase);

  // Central Solenoid Transformer Column
  const solenoid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 2.25, 24),
    mats.machinedSteel
  );
  solenoid.position.y = 1.35;
  group.add(solenoid);

  const solenoidCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.45, 0.2, 24),
    mats.anodizedSlate
  );
  solenoidCap.position.y = 2.52;
  group.add(solenoidCap);

  // 12 Radial Toroidal Field Copper D-Coils
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const dCoil = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.085, 12, 24),
      mats.copperWinding
    );
    dCoil.position.set(Math.cos(a) * 0.96, 1.38, Math.sin(a) * 0.96);
    dCoil.rotation.y = -a;
    group.add(dCoil);
  }

  // Outer Poloidal Field Stabilizer Rings
  [0.72, 2.04].forEach((y) => {
    const pfRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.055, 10, 48),
      mats.machinedSteel
    );
    pfRing.rotation.x = Math.PI / 2;
    pfRing.position.y = y;
    group.add(pfRing);
  });

  // Glowing Confined Plasma Torus + Orbiting Energy Filaments
  const plasmaCore = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.26, 20, 48),
    mats.emissiveRose
  );
  plasmaCore.rotation.x = Math.PI / 2;
  plasmaCore.position.y = 1.38;
  group.add(plasmaCore);

  const plasmaFilament = new THREE.Group();
  plasmaFilament.position.y = 1.38;
  group.add(plasmaFilament);

  for (let p = 0; p < 6; p++) {
    const ang = (p * Math.PI * 2) / 6;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      mats.emissiveCyan
    );
    orb.position.set(Math.cos(ang) * 1.02, Math.sin(ang * 2) * 0.14, Math.sin(ang) * 1.02);
    plasmaFilament.add(orb);
  }

  groundAndShadow(group, shadowTex, 2.4);

  return {
    group,
    update: (elapsed, dt) => {
      plasmaFilament.rotation.y += dt * 2.8;
      mats.emissiveRose.emissiveIntensity = 1.2 + Math.sin(elapsed * 4.2) * 0.45;
      const pulse = 1 + Math.sin(elapsed * 3.4) * 0.04;
      plasmaCore.scale.set(pulse, pulse, pulse);
    },
  };
}

// 19. 350kW DC FAST EV SUPERCHARGER PEDESTAL
export function buildEvSupercharger(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Concrete Curb Pad
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.16, 1.35),
    mats.anodizedSlate
  );
  curb.position.y = 0.08;
  group.add(curb);

  // Sculpted Architectural Monolith Cabinet
  const bodyShape = createRoundedRectShape(1.12, 2.85, 0.2);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  bodyGeo.center();
  const cabinet = new THREE.Mesh(bodyGeo, mats.turbineComposite);
  cabinet.position.y = 1.62;
  group.add(cabinet);

  // Front Black Glass Telemetry Fascia
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 2.38, 0.08),
    mats.mattePolymer
  );
  fascia.position.set(0, 1.64, 0.31);
  group.add(fascia);

  // Interactive Charge Screen + Segmented Progress Bars
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.72, 0.03),
    mats.emissiveCyan
  );
  screen.position.set(0, 2.15, 0.36);
  group.add(screen);

  const chargeBars: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, 0.03),
      mats.emissiveEmerald
    );
    bar.position.set(0, 1.05 + i * 0.14, 0.36);
    group.add(bar);
    chargeBars.push(bar);
  }

  // Side Liquid-Cooled Heavy CCS Charging Cable & Holster Nozzle
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.58, 2.42, 0.06),
    new THREE.Vector3(0.95, 2.1, 0.25),
    new THREE.Vector3(1.08, 1.15, 0.12),
    new THREE.Vector3(0.88, 0.55, -0.15),
    new THREE.Vector3(0.62, 1.38, -0.02),
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 36, 0.048, 10, false),
    mats.rubberTire
  );
  group.add(cable);

  const plugHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.34, 0.28),
    mats.anodizedSlate
  );
  plugHandle.position.set(0.62, 1.54, 0.02);
  group.add(plugHandle);

  // Top Beacon Halo Ring
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.03, 10, 32),
    mats.emissiveCyan
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 3.12;
  group.add(halo);

  groundAndShadow(group, shadowTex, 2.0);

  return {
    group,
    update: (elapsed) => {
      const activeBars = Math.floor((elapsed * 1.8) % 6);
      chargeBars.forEach((b, idx) => {
        b.scale.x = idx < activeBars ? 1 : 0.25;
      });
      halo.position.y = 3.12 + Math.sin(elapsed * 2.2) * 0.05;
    },
  };
}

// 20. INDUSTRIAL PLC AUTOMATION CONTROL RACK
export function buildPlcCabinet(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Open Industrial Enclosure Backplane
  const backplate = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 2.65, 0.16),
    mats.anodizedSlate
  );
  backplate.position.set(0, 1.48, -0.35);
  group.add(backplate);

  const floorPlate = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.16, 1.05),
    mats.machinedSteel
  );
  floorPlate.position.set(0, 0.08, 0);
  group.add(floorPlate);

  // 3 Horizontal Aluminum DIN Rails
  [0.72, 1.55, 2.32].forEach((y) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.1, 0.06),
      mats.chromeShaft
    );
    rail.position.set(0, y, -0.24);
    group.add(rail);
  });

  // Top Row: PLC CPU + 5 Digital/Analog I/O Modules with Live LED Banks
  const ioLeds: THREE.Mesh[] = [];
  for (let m = 0; m < 6; m++) {
    const x = -0.9 + m * 0.36;
    const mod = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.62, 0.42),
      m === 0 ? mats.evBodyPaint : mats.mattePolymer
    );
    mod.position.set(x, 2.32, -0.02);
    group.add(mod);

    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.055, 0.04),
      m % 2 === 0 ? mats.emissiveEmerald : mats.emissiveAmber
    );
    led.position.set(x, 2.5, 0.2);
    group.add(led);
    ioLeds.push(led);
  }

  // Middle Row: Circuit Breakers & 3-Phase Contactor Relays
  for (let c = 0; c < 5; c++) {
    const x = -0.82 + c * 0.41;
    const breaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.56, 0.36),
      mats.turbineComposite
    );
    breaker.position.set(x, 1.55, -0.04);
    group.add(breaker);

    const toggle = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.12, 0.14),
      mats.emissiveCyan
    );
    toggle.position.set(x, 1.55, 0.16);
    group.add(toggle);
  }

  // Bottom Row: Heavy Copper Bus Terminal Strip & Switched-Mode PSU
  const busBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.12, 0.12),
    mats.copperWinding
  );
  busBar.position.set(0, 0.72, 0.04);
  group.add(busBar);

  for (let t = -7; t <= 7; t++) {
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8),
      mats.goldPin
    );
    screw.rotation.x = Math.PI / 2;
    screw.position.set(t * 0.135, 0.72, 0.12);
    group.add(screw);
  }

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed) => {
      ioLeds.forEach((led, idx) => {
        const on = Math.sin(elapsed * 5.5 + idx * 1.4) > -0.15;
        led.scale.setScalar(on ? 1 : 0.35);
      });
    },
  };
}

// 21. QUANTUM CRYOGENIC PROCESSOR CHANDELIER
export function buildQuantumChandelier(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Magnetic Shield Floor Ring
  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.03, 12, 48),
    mats.goldPin
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  group.add(floorRing);

  const chandelier = new THREE.Group();
  chandelier.position.y = 0.35;
  group.add(chandelier);

  // 4 Gold-Plated Cryogenic Dilution Stage Plates
  const stageRadii = [1.02, 0.86, 0.7, 0.52];
  const stageYs = [2.65, 2.02, 1.38, 0.78];

  stageRadii.forEach((rad, i) => {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad, 0.075, 32),
      mats.goldPin
    );
    plate.position.y = stageYs[i];
    chandelier.add(plate);
  });

  // Vertical Brass Support Rods & Coaxial Microwave Waveguide Loops
  for (let s = 0; s < 6; s++) {
    const a = (s * Math.PI * 2) / 6;
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.92, 10),
      mats.copperWinding
    );
    rod.position.set(Math.cos(a) * 0.44, 1.72, Math.sin(a) * 0.44);
    chandelier.add(rod);

    const waveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.82, 2.65, Math.sin(a) * 0.82),
      new THREE.Vector3(Math.cos(a + 0.3) * 0.68, 2.0, Math.sin(a + 0.3) * 0.68),
      new THREE.Vector3(Math.cos(a - 0.25) * 0.52, 1.35, Math.sin(a - 0.25) * 0.52),
      new THREE.Vector3(Math.cos(a) * 0.24, 0.76, Math.sin(a) * 0.24),
    ]);
    const coax = new THREE.Mesh(
      new THREE.TubeGeometry(waveCurve, 24, 0.016, 6, false),
      mats.chromeShaft
    );
    chandelier.add(coax);
  }

  // Bottom Millikelvin Mixing Chamber & Glowing Quantum Processor Die
  const mixingCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.38, 20),
    mats.anodizedSlate
  );
  mixingCan.position.y = 0.54;
  chandelier.add(mixingCan);

  const qpuCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 1),
    mats.emissiveCyan
  );
  qpuCore.position.y = 0.25;
  chandelier.add(qpuCore);

  const qubitOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.016, 8, 36),
    mats.emissiveViolet
  );
  qubitOrbit.rotation.x = Math.PI / 2;
  qubitOrbit.position.y = 0.25;
  chandelier.add(qubitOrbit);

  groundAndShadow(group, shadowTex, 2.0);

  return {
    group,
    update: (elapsed, dt) => {
      chandelier.rotation.y += dt * 0.35;
      qpuCore.rotation.y -= dt * 1.9;
      qpuCore.rotation.x = Math.sin(elapsed * 1.4) * 0.4;
      qubitOrbit.rotation.z = elapsed * 1.2;
      qubitOrbit.rotation.x = Math.PI / 2 + Math.sin(elapsed * 1.5) * 0.35;
    },
  };
}

// 22. 3-PHASE SMART AMI ENERGY METER
export function buildSmartEnergyMeter(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Rear Mounting Plate & Terminal Block
  const backBox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.18, 0.42, 32),
    mats.anodizedSlate
  );
  backBox.rotation.x = Math.PI / 2;
  backBox.position.set(0, 1.5, -0.25);
  group.add(backBox);

  // Lower 4-Pole Brass CT Terminal Block
  const termBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.48, 0.42),
    mats.mattePolymer
  );
  termBase.position.set(0, 0.38, -0.15);
  group.add(termBase);

  for (let p = 0; p < 4; p++) {
    const lug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.34, 14),
      mats.copperWinding
    );
    lug.position.set(-0.48 + p * 0.32, 0.18, -0.12);
    group.add(lug);
  }

  // Internal Meter Register Faceplate & LCD Readout
  const dialFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.14, 28),
    mats.machinedSteel
  );
  dialFace.rotation.x = Math.PI / 2;
  dialFace.position.set(0, 1.5, 0.02);
  group.add(dialFace);

  const lcd = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.42, 0.08),
    mats.emissiveEmerald
  );
  lcd.position.set(0, 1.76, 0.1);
  group.add(lcd);

  // Spinning Eddy-Current Calibration Disc
  const eddyDisc = new THREE.Group();
  eddyDisc.position.set(0, 1.24, 0.24);
  group.add(eddyDisc);

  const discMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.035, 32),
    mats.chromeShaft
  );
  eddyDisc.add(discMesh);

  const indexMark = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.045, 0.09),
    mats.emissiveAmber
  );
  indexMark.position.set(0.36, 0, 0);
  eddyDisc.add(indexMark);

  // Transparent Polycarbonate Dome Cover (depthWrite: false)
  const dome = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.08, 0.85, 32),
    mats.evGlassCanopy
  );
  dome.rotation.x = Math.PI / 2;
  dome.position.set(0, 1.5, 0.36);
  dome.renderOrder = 2;
  group.add(dome);

  // Side Wireless Mesh Antenna & Telemetry Ring
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 0.88, 10),
    mats.anodizedSlate
  );
  antenna.position.set(1.22, 1.85, -0.15);
  group.add(antenna);

  const rfTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 12),
    mats.emissiveCyan
  );
  rfTip.position.set(1.22, 2.34, -0.15);
  group.add(rfTip);

  groundAndShadow(group, shadowTex, 2.1);

  return {
    group,
    update: (elapsed, dt) => {
      eddyDisc.rotation.y += dt * 3.2;
      mats.emissiveEmerald.emissiveIntensity = 1.15 + Math.sin(elapsed * 3.0) * 0.3;
    },
  };
}

// 23. PHASED-ARRAY AESA RADAR TRANSCEIVER
export function buildRadarArray(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Armored Turret Plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.18, 0.42, 8),
    mats.anodizedSlate
  );
  plinth.position.y = 0.21;
  group.add(plinth);

  const turret = new THREE.Group();
  turret.position.y = 0.42;
  group.add(turret);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.56, 0.72, 18),
    mats.machinedSteel
  );
  neck.position.y = 0.36;
  turret.add(neck);

  // Tilted Hexagonal AESA Transceiver Panel
  const arrayHolder = new THREE.Group();
  arrayHolder.position.set(0, 1.48, 0);
  arrayHolder.rotation.x = -0.32;
  turret.add(arrayHolder);

  const arrayBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.12, 0.28, 6),
    mats.anodizedSlate
  );
  arrayBody.rotation.x = Math.PI / 2;
  arrayHolder.add(arrayBody);

  const bezelRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.055, 8, 6),
    mats.machinedSteel
  );
  bezelRing.position.z = 0.14;
  arrayHolder.add(bezelRing);

  // Phased-Array Active T/R Module Nodes
  const trNodes: THREE.Mesh[] = [];
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      if (Math.abs(row) + Math.abs(col) > 3) continue;
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.06),
        (row + col) % 2 === 0 ? mats.emissiveIndigo : mats.emissiveCyan
      );
      cell.position.set(col * 0.34, row * 0.34, 0.16);
      arrayHolder.add(cell);
      trNodes.push(cell);
    }
  }

  // Sweeping RF Beam Ring
  const beamRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.02, 8, 36),
    mats.emissiveCyan
  );
  beamRing.position.z = 0.45;
  arrayHolder.add(beamRing);

  // Top Secondary IFF Transponder Bar
  const iffBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.12, 0.12),
    mats.copperWinding
  );
  iffBar.position.set(0, 1.32, 0);
  arrayHolder.add(iffBar);

  groundAndShadow(group, shadowTex, 2.2);

  return {
    group,
    update: (elapsed, dt) => {
      turret.rotation.y += dt * 0.85;
      const pulse = (elapsed * 1.1) % 1;
      const s = 0.6 + pulse * 1.9;
      beamRing.scale.set(s, s, 1);
      beamRing.position.z = 0.25 + pulse * 1.15;
      trNodes.forEach((n, idx) => {
        const wave = 0.78 + Math.sin(elapsed * 5 + idx * 0.45) * 0.25;
        n.scale.set(wave, wave, 1);
      });
    },
  };
}

// 24. INTEGRATED CAMPUS RENEWABLE MICROGRID HUB
export function buildMicrogridHub(
  mats: MaterialLibrary,
  shadowTex: THREE.Texture
): EngineeringModelInstance {
  const group = new THREE.Group();

  // Hexagonal Smart Campus Platform Base
  const campusPad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.18, 0.18, 6),
    mats.anodizedSlate
  );
  campusPad.position.y = 0.09;
  group.add(campusPad);

  const perimeterRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.96, 0.025, 8, 6),
    mats.emissiveCyan
  );
  perimeterRing.rotation.x = Math.PI / 2;
  perimeterRing.position.y = 0.19;
  group.add(perimeterRing);

  // Center: Smart Grid Power Router Hub
  const centralHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 0.88, 16),
    mats.machinedSteel
  );
  centralHub.position.set(0, 0.62, 0);
  group.add(centralHub);

  const hubCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 1),
    mats.emissiveCyan
  );
  hubCore.position.set(0, 1.32, 0);
  group.add(hubCore);

  // Node A (Left): Mini Solar Canopy Array
  const solarPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.82, 12),
    mats.machinedSteel
  );
  solarPost.position.set(-1.15, 0.58, 0.52);
  group.add(solarPost);

  const miniPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.06, 0.78),
    mats.solarSilicon
  );
  miniPanel.position.set(-1.15, 1.02, 0.52);
  miniPanel.rotation.x = 0.35;
  group.add(miniPanel);

  // Node B (Back-Right): Mini Wind Turbine Mast
  const windMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.09, 2.05, 14),
    mats.turbineComposite
  );
  windMast.position.set(1.05, 1.2, -0.68);
  group.add(windMast);

  const miniRotor = new THREE.Group();
  miniRotor.position.set(1.05, 2.18, -0.54);
  group.add(miniRotor);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.72, 0.025),
      mats.turbineComposite
    );
    blade.position.y = 0.34;
    const arm = new THREE.Group();
    arm.rotation.z = (b * Math.PI * 2) / 3;
    arm.add(blade);
    miniRotor.add(arm);
  }

  // Node C (Front-Right): Mini BESS Battery Storage Block
  const bessBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.68, 0.56),
    mats.mattePolymer
  );
  bessBlock.position.set(1.02, 0.52, 0.72);
  group.add(bessBlock);

  const bessStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.12, 0.58),
    mats.emissiveEmerald
  );
  bessStripe.position.set(1.02, 0.62, 0.72);
  group.add(bessStripe);

  // Bidirectional Power Bus Conduits + Animated Energy Packets
  const flowPaths = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 0.35, 0.52),
      new THREE.Vector3(-0.55, 0.35, 0.25),
      new THREE.Vector3(0, 0.5, 0),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.05, 0.35, -0.68),
      new THREE.Vector3(0.55, 0.35, -0.35),
      new THREE.Vector3(0, 0.5, 0),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(0.55, 0.35, 0.35),
      new THREE.Vector3(1.02, 0.42, 0.72),
    ]),
  ];

  const packets: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }> = [];
  flowPaths.forEach((curve, idx) => {
    const conduit = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.025, 8, false),
      mats.copperWinding
    );
    group.add(conduit);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      idx === 2 ? mats.emissiveEmerald : mats.emissiveAmber
    );
    group.add(orb);
    packets.push({ mesh: orb, curve, offset: idx * 0.33 });
  });

  groundAndShadow(group, shadowTex, 2.45);

  return {
    group,
    update: (elapsed, dt) => {
      miniRotor.rotation.z -= dt * 3.1;
      hubCore.rotation.y += dt * 1.4;
      hubCore.position.y = 1.32 + Math.sin(elapsed * 2.2) * 0.08;
      packets.forEach((p) => {
        const t = (elapsed * 0.65 + p.offset) % 1;
        p.curve.getPoint(t, p.mesh.position);
      });
    },
  };
}
