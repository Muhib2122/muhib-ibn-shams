/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

export type EngineeringModelId =
  | 'solar'
  | 'turbine'
  | 'motor'
  | 'electron'
  | 'arduino'
  | 'ev'
  | 'grid'
  | 'communication'
  | 'transformer'
  | 'inverter'
  | 'robot_arm'
  | 'battery_bess'
  | 'drone_uav'
  | 'hydro_turbine'
  | 'oscilloscope'
  | 'tesla_coil'
  | 'satellite'
  | 'nuclear_tokamak'
  | 'ev_charger'
  | 'plc_cabinet'
  | 'quantum_cpu'
  | 'smart_meter'
  | 'radar_array'
  | 'microgrid_hub';

export type EngineeringModelCategory =
  | 'Renewable'
  | 'Power & Grid'
  | 'Embedded & IoT'
  | 'Robotics & EV'
  | 'RF & Space'
  | 'Lab & Quantum';

export interface EngineeringModelMeta {
  id: EngineeringModelId;
  label: string;
  tag: string;
  category: EngineeringModelCategory;
  description: string;
  accentColor: string;
}

export const ENGINEERING_MODELS: EngineeringModelMeta[] = [
  {
    id: 'solar',
    label: 'Solar PV Tracker',
    tag: 'RENEWABLE ENERGY',
    category: 'Renewable',
    description: 'Dual-axis monocrystalline photovoltaic array with orbital telemetry beacon',
    accentColor: '#38bdf8',
  },
  {
    id: 'turbine',
    label: 'Wind Turbine',
    tag: 'AERODYNAMIC POWER',
    category: 'Renewable',
    description: 'Offshore three-blade horizontal-axis turbine with yaw nacelle & safety beacon',
    accentColor: '#22d3ee',
  },
  {
    id: 'motor',
    label: '3-Phase Motor',
    tag: 'ELECTROMECHANICS',
    category: 'Power & Grid',
    description: 'Cutaway industrial induction motor exposing copper stator coils & laminated rotor',
    accentColor: '#f59e0b',
  },
  {
    id: 'electron',
    label: 'Electron & Inductor',
    tag: 'ELECTROMAGNETICS',
    category: 'Lab & Quantum',
    description: 'Toroidal flux core surrounded by inclined quantum orbital shells',
    accentColor: '#60a5fa',
  },
  {
    id: 'arduino',
    label: 'ESP32 / Arduino IoT',
    tag: 'EMBEDDED HARDWARE',
    category: 'Embedded & IoT',
    description: 'Custom PCB controller with RF shield, pin headers, USB-C & status telemetry',
    accentColor: '#10b981',
  },
  {
    id: 'ev',
    label: 'Electric Vehicle',
    tag: 'EV POWERTRAIN',
    category: 'Robotics & EV',
    description: 'Aerodynamic EV chassis with exposed high-voltage battery pack & dual drive axles',
    accentColor: '#3b82f6',
  },
  {
    id: 'grid',
    label: 'Smart Power Grid',
    tag: 'HV TRANSMISSION',
    category: 'Power & Grid',
    description: 'Substation step-up transformer, ceramic insulators & transmission pylon lines',
    accentColor: '#06b6d4',
  },
  {
    id: 'communication',
    label: 'Telemetry Dish',
    tag: 'RF & SATELLITE LINK',
    category: 'RF & Space',
    description: 'Parabolic deep-space tracking dish with tripod feed horn & signal wave rings',
    accentColor: '#818cf8',
  },
  {
    id: 'transformer',
    label: 'HV Power Transformer',
    tag: 'SUBSTATION MAGNETICS',
    category: 'Power & Grid',
    description: '3-phase oil-immersed substation transformer with cooling radiators & porcelain bushings',
    accentColor: '#f97316',
  },
  {
    id: 'inverter',
    label: 'MPPT Solar Inverter',
    tag: 'POWER ELECTRONICS',
    category: 'Renewable',
    description: 'High-efficiency DC-AC inverter PCB with aluminum heatsink, toroidal chokes & DC-link caps',
    accentColor: '#14b8a6',
  },
  {
    id: 'robot_arm',
    label: '6-Axis Mechatronic Arm',
    tag: 'CONTROL & ROBOTICS',
    category: 'Robotics & EV',
    description: 'Articulated industrial servo manipulator with harmonic joints & precision gripper',
    accentColor: '#a855f7',
  },
  {
    id: 'battery_bess',
    label: 'Grid LFP Battery Rack',
    tag: 'ENERGY STORAGE BESS',
    category: 'Renewable',
    description: 'Modular utility-scale Lithium Iron Phosphate rack with live state-of-charge telemetry',
    accentColor: '#22c55e',
  },
  {
    id: 'drone_uav',
    label: 'Autonomous UAV Drone',
    tag: 'AERIAL TELEMETRY',
    category: 'Robotics & EV',
    description: 'Carbon-frame quadcopter with 4 high-RPM brushless rotors, LiDAR gimbal & nav strobes',
    accentColor: '#0ea5e9',
  },
  {
    id: 'hydro_turbine',
    label: 'Pelton Hydro Turbine',
    tag: 'HYDROELECTRIC POWER',
    category: 'Renewable',
    description: 'High-head Pelton runner wheel driven by pressurized impulse jet & coupled synchronous shaft',
    accentColor: '#0284c7',
  },
  {
    id: 'oscilloscope',
    label: 'Digital Oscilloscope',
    tag: 'SIGNAL INSTRUMENTATION',
    category: 'Lab & Quantum',
    description: 'Benchtop waveform analyzer with live animated harmonic sine trace & rotary encoders',
    accentColor: '#10b981',
  },
  {
    id: 'tesla_coil',
    label: 'Solid-State Tesla Coil',
    tag: 'HIGH-VOLTAGE RF',
    category: 'Power & Grid',
    description: 'Resonant copper secondary helix with brushed toroid top-load & dancing corona arcs',
    accentColor: '#a855f7',
  },
  {
    id: 'satellite',
    label: 'LEO Orbital Satellite',
    tag: 'AEROSPACE SYSTEMS',
    category: 'RF & Space',
    description: 'Hexagonal gold-foil spacecraft bus with deploying solar wings & S-band dish antenna',
    accentColor: '#eab308',
  },
  {
    id: 'nuclear_tokamak',
    label: 'Fusion Tokamak Core',
    tag: 'PLASMA CONFINEMENT',
    category: 'Lab & Quantum',
    description: 'Toroidal magnetic confinement chamber with 12 copper D-coils & glowing plasma stream',
    accentColor: '#f43f5e',
  },
  {
    id: 'ev_charger',
    label: 'DC Fast EV Supercharger',
    tag: 'E-MOBILITY INFRASTRUCTURE',
    category: 'Robotics & EV',
    description: '350kW architectural charging monolith with live charge bar & coiled liquid-cooled CCS cable',
    accentColor: '#06b6d4',
  },
  {
    id: 'plc_cabinet',
    label: 'Industrial PLC Rack',
    tag: 'FACTORY AUTOMATION',
    category: 'Embedded & IoT',
    description: 'DIN-rail programmable logic controller rack with live blinking I/O LEDs & relay bus',
    accentColor: '#f59e0b',
  },
  {
    id: 'quantum_cpu',
    label: 'Quantum Cryo-Processor',
    tag: 'CRYOGENIC COMPUTING',
    category: 'Lab & Quantum',
    description: 'Multi-stage gold dilution chandelier with coaxial microwave waveguides & QPU die',
    accentColor: '#facc15',
  },
  {
    id: 'smart_meter',
    label: '3-Phase Smart Meter',
    tag: 'AMI GRID METERING',
    category: 'Embedded & IoT',
    description: 'Polycarbonate dome energy meter with spinning calibration disc & wireless mesh antenna',
    accentColor: '#34d399',
  },
  {
    id: 'radar_array',
    label: 'Phased-Array Radar',
    tag: 'AESA RF DETECTION',
    category: 'RF & Space',
    description: 'Rotating hexagonal active electronically scanned array with sweeping RF beam pulses',
    accentColor: '#6366f1',
  },
  {
    id: 'microgrid_hub',
    label: 'Campus Microgrid Hub',
    tag: 'INTEGRATED SMART GRID',
    category: 'Power & Grid',
    description: 'Unified solar canopy, micro wind mast, BESS block & animated bidirectional power flow',
    accentColor: '#22d3ee',
  },
];

export function getRouteDefaultModel(pathname: string): EngineeringModelId {
  if (pathname === '/' || pathname === '') return 'solar';
  if (pathname.startsWith('/user-panel')) return 'microgrid_hub';
  if (pathname.startsWith('/about')) return 'turbine';
  if (pathname.startsWith('/education')) return 'transformer';
  if (pathname.startsWith('/skills')) return 'oscilloscope';
  if (pathname.startsWith('/projects/')) return 'inverter';
  if (pathname.startsWith('/projects')) return 'arduino';
  if (pathname.startsWith('/research')) return 'nuclear_tokamak';
  if (pathname.startsWith('/experience')) return 'robot_arm';
  if (pathname.startsWith('/achievements')) return 'satellite';
  if (pathname.startsWith('/contact')) return 'communication';
  return 'grid';
}

export interface EngineeringModelInstance {
  group: THREE.Group;
  update: (elapsed: number, dt: number) => void;
}
