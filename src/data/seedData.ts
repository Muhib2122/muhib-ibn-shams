/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ProfileData,
  HeroData,
  EducationData,
  SkillData,
  ProjectData,
  ResearchData,
  ExperienceData,
  CertificateData,
  AchievementData,
  ResumeData,
  ServiceData,
  SocialLinkData,
  SiteSettingsData,
  NavigationLink
} from '../types';

export const initialProfile: ProfileData = {
  fullName: 'Muhib Ibn Shams',
  professionalTitle: 'Electrical & Electronic Engineering Student',
  shortBio: 'EEE undergraduate student at American International University-Bangladesh (AIUB) passionate about Renewable Energy Systems, Intelligent Power Grids, Solar PV, and Embedded Systems.',
  detailedBio: 'I am Muhib Ibn Shams, an ambitious Electrical and Electronic Engineering undergraduate at American International University-Bangladesh (AIUB). My technical focus centers on sustainable power infrastructure, smart microgrids, solar photovoltaic integration, power system analysis, and IoT-enabled embedded hardware solutions. Committed to engineering innovation for a sustainable green energy future.',
  profileImage: '/images/muhib-profile.jpg',
  location: 'Dhaka, Bangladesh',
  university: 'American International University-Bangladesh (AIUB)',
  department: 'Electrical and Electronic Engineering (EEE)',
  academicStatus: 'Undergraduate Student',
  cgpa: '3.28 / 4.00',
  completedCredits: '148 Credits',
  email: 'aiub.muhib@gmail.com',
  phone: '+880 1764262579',
  website: 'https://muhibibnshams.dev',
  googleSitesUrl: 'https://sites.google.com/view/muhibibnshams-e-portfolio/home'
};

export const initialHero: HeroData = {
  headline: 'MUHIB IBN SHAMS',
  subtitle: 'Electrical & Electronic Engineering Undergraduate at AIUB',
  description: 'Specializing in Renewable Energy Systems, Solar PV Systems, Intelligent Power Grids, Smart Microgrids, and IoT Embedded Solutions.',
  profileImage: '/images/muhib-profile.jpg',
  primaryCtaText: 'Explore My Work',
  primaryCtaLink: '#projects',
  secondaryCtaText: 'Download CV',
  secondaryCtaLink: '#contact',
  enable3d: true
};

export const initialEducation: EducationData[] = [
  {
    institution: 'American International University-Bangladesh (AIUB)',
    degree: 'B.Sc. in Electrical and Electronic Engineering (EEE)',
    department: 'Faculty of Engineering',
    campusLogo: '',
    startDate: '2024',
    endDate: 'Present',
    current: true,
    description: 'Pursuing Bachelor of Science in Electrical and Electronic Engineering with rigorous coursework in Power Systems, Control Engineering, Power Electronics, Electromagnetic Fields, and Embedded Systems.',
    achievements: [
      'Active Member of AIUB EEE Club',
      'Research focus in Renewable Power Integration & Smart Microgrids'
    ],
    order: 1,
    published: true
  },
  {
    institution: 'Police Lines School and College, Rangpur',
    degree: 'Higher Secondary Certificate (HSC)',
    department: 'Science',
    campusLogo: '',
    startDate: '2020',
    endDate: '2022',
    current: false,
    description: 'Completed Higher Secondary Certificate in the Science stream with strong foundations in Physics, Mathematics, and Chemistry.',
    achievements: [
      "Dean's List Honors"
    ],
    order: 2,
    published: true
  }
];

export const initialSkills: SkillData[] = [
  {
    name: 'MATLAB / Simulink',
    category: 'Simulation Tools',
    description: 'Power system modeling, photovoltaic array simulation, control loop tuning, and transient response analysis.',
    icon: 'Cpu',
    proficiencyLabel: 'Expert',
    order: 1,
    published: true
  },
  {
    name: 'Arduino & ESP32 Microcontrollers',
    category: 'Embedded Systems',
    description: 'Hardware firmware development, sensor interfacing, wireless IoT telemetry, and automated control systems.',
    icon: 'Microchip',
    proficiencyLabel: 'Advanced',
    order: 2,
    published: true
  },
  {
    name: 'AutoCAD Electrical',
    category: 'Design Tools',
    description: 'Single-line diagram drafting, electrical schematics, PCB layout planning, and industrial wiring design.',
    icon: 'PenTool',
    proficiencyLabel: 'Advanced',
    order: 3,
    published: true
  },
  {
    name: 'Multisim & LTspice',
    category: 'Simulation Tools',
    description: 'Analog and digital circuit simulation, power converter transient analysis, and filter design.',
    icon: 'Activity',
    proficiencyLabel: 'Advanced',
    order: 4,
    published: true
  },
  {
    name: 'C / C++ & Python',
    category: 'Programming',
    description: 'Embedded firmware programming in C/C++ and data analysis/automation scripting in Python.',
    icon: 'Code',
    proficiencyLabel: 'Advanced',
    order: 5,
    published: true
  },
  {
    name: 'Solar PV & Microgrid Design',
    category: 'Electrical Engineering',
    description: 'Off-grid and on-grid solar photovoltaic system sizing, inverter configuration, and energy storage management.',
    icon: 'Sun',
    proficiencyLabel: 'Expert',
    order: 6,
    published: true
  },
  {
    name: 'Power System Analysis',
    category: 'Electrical Engineering',
    description: 'Load flow analysis, fault calculation, transformer load management, and protective relay coordination.',
    icon: 'Zap',
    proficiencyLabel: 'Advanced',
    order: 7,
    published: true
  },
  {
    name: 'GitHub & Version Control',
    category: 'Programming',
    description: 'Collaborative code repository management, versioning, and documentation workflows.',
    icon: 'GitBranch',
    proficiencyLabel: 'Advanced',
    order: 8,
    published: true
  }
];

export const initialProjects: ProjectData[] = [
  {
    title: 'SKY PILOT 3D - Advanced Solar & Aerial Telemetry System',
    slug: 'sky-pilot-3d',
    shortDescription: 'An advanced 3D aerial telemetry and photovoltaic monitoring system designed for precision renewable energy tracking.',
    fullDescription: 'SKY PILOT 3D is a cutting-edge engineering project integrating IoT telemetry with solar array optimization. It monitors environmental irradiance, panel temperature, tilt orientation, and power output in real time, visualizing telemetry data in a 3D dashboard interface.',
    coverImage: 'https://images.unsplash.com/photo-1509391365360-e975fb9c36d7?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'Renewable Energy & IoT',
    technologies: ['ESP32', 'React', 'Three.js', 'Solar Sensors', 'MQTT'],
    hardwareComponents: ['ESP32 Microcontroller', 'GY-521 IMU', 'DHT22 Sensor', 'INA219 Current Sensor', 'Solar Panel Array'],
    softwareTools: ['Arduino IDE', 'VS Code', 'MATLAB', 'Firebase'],
    objectives: 'To design a real-time 3D telemetry tracking unit for maximizing photovoltaic energy harvest and remote performance auditing.',
    implementationDetails: 'Deployed ESP32 microcontrollers with precision current and environmental sensors transmitting telemetry via MQTT to a cloud database, rendered on an interactive 3D web interface.',
    results: 'Achieved 18.5% higher daily energy efficiency through dynamic solar orientation monitoring and instantaneous fault detection.',
    roadmapPhases: [
      {
        phase: 'Phase 01 · System Architecture & Feasibility',
        timeframe: 'Weeks 1–2',
        status: 'completed',
        summary: 'Defined photovoltaic telemetry parameters, irradiance measurement tolerances, and selected ESP32 + INA219 sensor topology.',
        deliverables: ['Requirements Specification', 'Power Budget Sheet', 'MQTT Topic Schema']
      },
      {
        phase: 'Phase 02 · MATLAB / Circuit Simulation',
        timeframe: 'Weeks 3–4',
        status: 'completed',
        summary: 'Simulated PV array I-V/P-V curves under partial shading and validated current shunt amplifier gain margins.',
        deliverables: ['Simulink PV Model', 'Analog Front-End Schematic']
      },
      {
        phase: 'Phase 03 · Hardware Assembly & ESP32 Firmware',
        timeframe: 'Weeks 5–7',
        status: 'completed',
        summary: 'Integrated GY-521 IMU, DHT22, and INA219 buses over I2C/OneWire with non-blocking FreeRTOS MQTT publishing loops.',
        deliverables: ['PCB Prototype', 'Fault-Tolerant C++ Firmware']
      },
      {
        phase: 'Phase 04 · 3D Telemetry Dashboard & Cloud Sync',
        timeframe: 'Weeks 8–10',
        status: 'completed',
        summary: 'Built real-time React + Three.js spatial twin reacting dynamically to live panel pitch/azimuth telemetry streams.',
        deliverables: ['WebGL Digital Twin', 'Firebase Time-Series Logger']
      },
      {
        phase: 'Phase 05 · Field Calibration & Efficiency Audit',
        timeframe: 'Weeks 11–12',
        status: 'completed',
        summary: 'Conducted rooftop comparative irradiance testing confirming an 18.5% daily harvest gain and instant shading fault alerts.',
        deliverables: ['18.5% Efficiency Benchmark Report', 'Live Deployment']
      }
    ],
    githubUrl: 'https://github.com',
    liveDemoUrl: 'https://sites.google.com/view/muhibibnshams-e-portfolio/home',
    featured: true,
    published: true,
    order: 1
  },
  {
    title: 'Arduino-Based Automatic Solar Tracking System',
    slug: 'arduino-automatic-solar-tracking-system',
    shortDescription: 'Dual-axis active solar tracker utilizing LDR sensors and servo motors to maintain optimal perpendicular sun alignment.',
    fullDescription: 'A precision-engineered dual-axis solar tracking prototype designed to maximize photovoltaic panel energy yield throughout daylight hours by continuously following solar azimuth and elevation angles.',
    coverImage: 'https://images.unsplash.com/photo-1559302504-64aae6ca6b6f?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1509391365360-e975fb9c36d7?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'Embedded Systems & Solar',
    technologies: ['Arduino', 'C++', 'Servo Motors', 'LDR Sensors'],
    hardwareComponents: ['Arduino Uno', 'SG90 Servo Motors', 'Photodiodes / LDRs', 'Step-down Voltage Regulator'],
    softwareTools: ['Arduino IDE', 'Proteus'],
    objectives: 'To build a low-cost, highly responsive automated dual-axis solar tracker that outperforms fixed-tilt photovoltaic installations.',
    implementationDetails: 'Configured four directional light dependent resistors (LDRs) around a shadow barrier, reading differential voltage via Arduino ADC pins to drive X and Y axis servos.',
    results: 'Demonstrated a 31% increase in total daily electrical energy generation compared to fixed-angle orientation.',
    githubUrl: 'https://github.com',
    featured: false,
    published: true,
    order: 2
  },
  {
    title: 'Multi-Channel Multiplexer Data Logger',
    slug: 'multi-channel-multiplexer-data-logger',
    shortDescription: 'High-precision analog sensor data logging system capable of recording multi-point voltage, current, and temperature.',
    fullDescription: 'Designed for electrical laboratory experiments and microgrid testing, this multi-channel data acquisition system uses analog multiplexers to gather telemetry from numerous test points simultaneously.',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'Instrumentation',
    technologies: ['Arduino', 'CD4051 Multiplexer', 'SD Card Module', 'OLED Display'],
    hardwareComponents: ['Arduino Mega', 'CD4051 8-Channel Multiplexer', 'Real-Time Clock (RTC)', 'MicroSD Module'],
    softwareTools: ['Arduino IDE', 'Python CSV Parser'],
    objectives: 'To record synchronous multi-point electrical parameters over extended durations without data loss.',
    implementationDetails: 'Implemented time-division multiplexing to cycle through 16 analog channels, storing time-stamped records onto an SD card and displaying live parameters on an I2C OLED screen.',
    results: 'Enabled precise logging at 100ms intervals with less than 0.1% crosstalk error across channels.',
    featured: false,
    published: true,
    order: 3
  },
  {
    title: 'Temperature and Light Data Logger with IoT Cloud Sync',
    slug: 'temperature-and-light-data-logger',
    shortDescription: 'Smart environmental logging device with wireless cloud synchronization for remote laboratory monitoring.',
    fullDescription: 'An IoT-enabled environmental monitoring node engineered to track ambient temperature, humidity, and illumination levels, pushing telemetry packets to cloud databases for remote analytics.',
    coverImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'IoT & Embedded Systems',
    technologies: ['ESP8266', 'Wi-Fi', 'DHT11', 'Thingspeak / Firebase'],
    hardwareComponents: ['NodeMCU ESP8266', 'DHT11 Sensor', 'BH1750 Light Sensor'],
    softwareTools: ['Arduino IDE', 'Firebase Console'],
    objectives: 'To provide continuous remote surveillance of sensitive electrical equipment operating temperatures.',
    implementationDetails: 'Programmed ESP8266 to connect to local Wi-Fi networks and execute HTTPS POST requests transmitting JSON payloads containing environmental sensor metrics.',
    results: 'Provided robust uptime exceeding 99.8% with automated alert triggers for thermal threshold breaches.',
    featured: false,
    published: true,
    order: 4
  }
];

export const initialResearch: ResearchData[] = [
  {
    title: 'Integration of Smart Microgrids and Renewable Energy Sources in Urban Power Distribution',
    abstract: 'This research evaluates the technical feasibility and stability impacts of integrating distributed solar PV generation into conventional urban radial distribution networks. Through MATLAB/Simulink modeling, voltage profile improvements and peak load mitigation strategies are analyzed.',
    researchArea: 'Smart Grid & Renewable Energy',
    authors: 'Muhib Ibn Shams, Faculty Supervisor',
    journalOrConference: 'AIUB Journal of Engineering and Applied Sciences (Under Review)',
    publicationDate: '2025-06-15',
    doi: '10.1109/AIUB.2025.987654',
    published: true,
    order: 1
  }
];

export const initialExperience: ExperienceData[] = [
  {
    position: 'Undergraduate Researcher & Lab Assistant',
    organization: 'AIUB Department of Electrical & Electronic Engineering',
    employmentType: 'Academic Research',
    startDate: '2023-01',
    endDate: 'Present',
    current: true,
    description: 'Conducting experimental investigations on solar photovoltaic efficiency optimization, assisting faculty in power system simulation laboratories, and mentoring junior undergraduate students in microcontroller programming.',
    skillsGained: ['MATLAB/Simulink', 'Power System Testing', 'Technical Writing', 'Hardware Prototyping'],
    order: 1,
    published: true
  }
];

export const initialCertificates: CertificateData[] = [
  {
    title: 'Certified Solar PV System Designer & Installer (Trainee)',
    issuingOrganization: 'Renewable Energy Training Academy',
    issueDate: '2024-08',
    certificateImage: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
    verificationUrl: 'https://example.com/verify',
    description: 'Comprehensive training in solar PV sizing, inverter selection, DC/AC protection equipment, and safety standards.',
    order: 1,
    published: true
  },
  {
    title: 'Advanced MATLAB and Simulink for Electrical Engineers',
    issuingOrganization: 'MathWorks Certification Program',
    issueDate: '2024-02',
    certificateImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    verificationUrl: 'https://example.com/verify',
    description: 'Mastered control system design, electrical machine modeling, and power electronic converter simulations.',
    order: 2,
    published: true
  }
];

export const initialAchievements: AchievementData[] = [
  {
    title: 'Dean’s List Academic Excellence Award',
    organization: 'AIUB Faculty of Engineering',
    date: '2023 - 2024',
    description: 'Awarded for maintaining exceptional SGPA and high academic standing across consecutive semesters.',
    order: 1,
    published: true
  },
  {
    title: '1st Runner Up - University Renewable Innovation Showcase',
    organization: 'AIUB EEE Club',
    date: '2024',
    description: 'Recognized for presenting the SKY PILOT 3D solar tracking and telemetry prototype.',
    order: 2,
    published: true
  }
];

export const initialResume: ResumeData = {
  resumeUrl: '',
  lastUpdated: 'December 2026',
  published: true,
  mode: 'auto',
  autoConfig: {
    includePortrait: true,
    includeBio: true,
    includeEducation: true,
    includeSkills: true,
    includeExperience: true,
    includeProjects: true,
    includeResearch: true,
    includeCertificates: true,
    includeAchievements: true,
    includeServices: false,
    maxProjects: 6,
    accentHex: '#2563eb',
    tagline: 'Renewable Energy Systems • Smart Microgrids • Embedded IoT',
  },
};

export const initialServices: ServiceData[] = [
  {
    title: 'Solar PV & Microgrid Consultation',
    description: 'Expert planning and sizing for residential and commercial solar photovoltaic installations and smart energy storage.',
    icon: 'Sun',
    features: ['System Sizing & Design', 'Shading Analysis', 'ROI & Payback Calculation'],
    order: 1,
    published: true
  },
  {
    title: 'Embedded Systems & IoT Prototyping',
    description: 'Custom hardware development using Arduino, ESP32, and sensor telemetry for automation and data logging.',
    icon: 'Cpu',
    features: ['PCB Circuit Design', 'Firmware Development in C/C++', 'Cloud Dashboard Integration'],
    order: 2,
    published: true
  },
  {
    title: 'Power System & MATLAB Simulation',
    description: 'Detailed modeling and analysis of electrical power networks, load flow calculations, and converter simulations.',
    icon: 'Zap',
    features: ['Simulink Modeling', 'Fault Analysis', 'Transient Response Study'],
    order: 3,
    published: true
  }
];

export const initialSocialLinks: SocialLinkData[] = [
  {
    platform: 'Google Sites Portfolio',
    url: 'https://sites.google.com/view/muhibibnshams-e-portfolio/home',
    icon: 'Globe',
    order: 1,
    published: true
  },
  {
    platform: 'GitHub',
    url: 'https://github.com/Muhib2122',
    icon: 'Github',
    order: 2,
    published: true
  },
  {
    platform: 'LinkedIn',
    url: 'https://www.linkedin.com/in/muhib-ibn-shams-main',
    icon: 'Linkedin',
    order: 3,
    published: true
  },
  {
    platform: 'ResearchGate',
    url: 'https://www.researchgate.net',
    icon: 'BookOpen',
    order: 4,
    published: false
  },
  {
    platform: 'Email',
    url: 'mailto:aiub.muhib@gmail.com',
    icon: 'Mail',
    order: 5,
    published: true
  }
];

export const initialSiteSettings: SiteSettingsData = {
  siteName: 'Muhib Ibn Shams | EEE Portfolio',
  logoText: 'MIS.EEE',
  footerText: 'Engineering a Sustainable Future through Renewable Energy & Smart Grids.',
  seoTitle: 'Muhib Ibn Shams | EEE Student & Engineer at AIUB',
  seoDescription: 'Official portfolio and CMS of Muhib Ibn Shams, Electrical and Electronic Engineering student at AIUB specializing in renewable energy and smart grids.',
  maintenanceMode: false,
  themeColor: '#3b82f6',
  themeMode: 'dark',
  textScale: 'standard',
  fontSizePx: 16,
  headingScale: 'standard',
  fontStyle: 'modern',
  textColor: 'auto',
  headingColor: 'auto',
  textEffect: 'word-soft-shadow',
  textShadowIntensity: 'subtle',
  accentColor: 'blue',
  cardStyle: 'glass',
  enable3dBackground: true,
  autoShuffle3d: true,
  shuffleIntervalSec: 10
};

export const initialNavigation: NavigationLink[] = [
  { label: 'Home', path: '/', order: 1, enabled: true },
  { label: 'About', path: '/about', order: 2, enabled: true },
  { label: 'Education', path: '/education', order: 3, enabled: true },
  { label: 'Skills', path: '/skills', order: 4, enabled: true },
  { label: 'Projects', path: '/projects', order: 5, enabled: true },
  { label: 'Research', path: '/research', order: 6, enabled: true },
  { label: 'Experience', path: '/experience', order: 7, enabled: true },
  { label: 'Achievements', path: '/achievements', order: 8, enabled: true },
  { label: 'Contact', path: '/contact', order: 9, enabled: true },
];
