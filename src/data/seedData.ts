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
    title: 'FaceBot ESP32 Portal · Mini Face Bot & AI Control',
    slug: 'facebot-esp32-portal',
    shortDescription: 'Interactive ESP32 Mini Face Bot control portal featuring a live 0.96-inch SSD1306 OLED simulator, pixel touchpad, hardware rig view, and Arduino firmware generator.',
    fullDescription: 'Built as a complete embedded-AI web platform connecting an ESP32 microcontroller with expressive SSD1306 OLED facial animations. Features real-time WebSocket control, an interactive pixel touchpad editor, animated GIF export, live hardware rig simulation, and automatic Arduino C++ firmware generation powered by React, Express, Firebase, and Google Gemini AI.',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'Embedded AI & IoT',
    technologies: ['ESP32', 'TypeScript', 'React', 'WebSocket', 'Firebase', 'Gemini AI'],
    hardwareComponents: ['ESP32 Microcontroller', '0.96" SSD1306 OLED Display (I2C)'],
    softwareTools: ['React', 'Vite', 'Express', 'Arduino Firmware Generator', 'Tailwind CSS'],
    objectives: 'To give makers and robotics students a live browser studio to design animated OLED robot faces and export ready-to-flash ESP32 firmware.',
    implementationDetails: 'Engineered a dual-mode React + Express + WebSocket application with a live pixel canvas, GIF encoder, Firebase state sync, and server-side firmware export.',
    results: 'Deployed live on Vercel with full interactive OLED simulator, touchpad, and real-time hardware rig visualization.',
    githubUrl: 'https://github.com/Muhib2122/FACEBOT',
    liveDemoUrl: 'https://myfacebot.vercel.app',
    featured: true,
    published: true,
    order: 1
  },
  {
    title: 'SKY PILOT 3D - Advanced Solar & Aerial Telemetry System',
    slug: 'sky-pilot-3d',
    shortDescription: 'An advanced 3D aerial telemetry and photovoltaic monitoring system designed for precision renewable energy tracking.',
    fullDescription: 'SKY PILOT 3D is a cutting-edge engineering project integrating IoT telemetry with solar array optimization. It monitors environmental irradiance, panel temperature, tilt orientation, and power output in real time, visualizing telemetry data in a 3D dashboard interface.',
    coverImage: '/images/solar-telemetry.jpg',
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
    githubUrl: 'https://github.com/Muhib2122',
    liveDemoUrl: 'https://sites.google.com/view/muhibibnshams-e-portfolio/home',
    featured: true,
    published: true,
    order: 2
  },
  {
    title: 'Acash — Bilingual Mobile Financial Service (MFS) Platform',
    slug: 'acash-mfs-platform',
    shortDescription: 'Full-stack bilingual (English/বাংলা) Mobile Financial Service platform for Customers, Agents, Merchants, and Administrators with QR payments, KYC, and PDF statements.',
    fullDescription: 'Acash is a comprehensive digital payment and Mobile Financial Service web application designed for Bangladesh-style financial workflows. Supports dedicated portals for Customers, Agents, Merchants, and Administrators, featuring live QR code scanning/standee PDFs, KYC verification, interactive maps, automated PDF statements, EmailJS notifications, and real-time analytics dashboards.',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'FinTech & Full-Stack',
    technologies: ['TypeScript', 'React', 'Express', 'Firebase', 'QRCode', 'jsPDF'],
    hardwareComponents: [],
    softwareTools: ['Vite', 'Tailwind CSS', 'Leaflet', 'Recharts', 'EmailJS', 'Vercel'],
    objectives: 'To architect an accessible, bilingual digital wallet and merchant settlement platform with instant audit statements and QR payment standees.',
    implementationDetails: 'Implemented role-based workflows with client-side QR encoding/decoding (qrcode.react & jsQR), Leaflet merchant maps, and automated jsPDF statement and KYC document export.',
    results: 'Deployed live on Vercel with complete multi-role dashboards and downloadable PDF audit reports.',
    githubUrl: 'https://github.com/Muhib2122/acash-mfs',
    liveDemoUrl: 'https://acash-pay.vercel.app',
    featured: true,
    published: true,
    order: 3
  },
  {
    title: 'Aladdin AI v3.0 — Web AI Chat & Image Studio',
    slug: 'aladdin-ai-v3',
    shortDescription: 'ChatGPT-style AI web assistant powered by Groq Cloud (Llama 3.3 70B) and Pollinations AI for high-speed chat and image generation.',
    fullDescription: 'Aladdin AI v3.0 delivers a modern AI workspace combining fast Llama-3.3-70b inference via Groq Cloud with natural-language image generation through Pollinations AI, Markdown/code rendering, local chat persistence, smooth Motion animations, and EmailJS OTP authentication.',
    coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'AI & Web Apps',
    technologies: ['TypeScript', 'Groq Cloud', 'Llama 3.3 70B', 'Pollinations AI', 'EmailJS'],
    hardwareComponents: [],
    softwareTools: ['React', 'Motion', 'Tailwind CSS', 'Vercel'],
    objectives: 'To build a fast, accessible conversational AI and image generation web app with clean responsive UX.',
    implementationDetails: 'Integrated Groq inference endpoints with streaming markdown rendering, image prompt routing, EmailJS OTP auth, and client-side conversation persistence.',
    results: 'Live production deployment on Vercel serving fast AI chat and image generation workflows.',
    githubUrl: 'https://github.com/Muhib2122/aladinai.com',
    liveDemoUrl: 'https://aladdin-seven.vercel.app',
    featured: false,
    published: true,
    order: 4
  },
  {
    title: 'Arduino-Based Automatic Solar Tracking System',
    slug: 'arduino-automatic-solar-tracking-system',
    shortDescription: 'Dual-axis active solar tracker utilizing LDR sensors and servo motors to maintain optimal perpendicular sun alignment.',
    fullDescription: 'A precision-engineered dual-axis solar tracking prototype designed to maximize photovoltaic panel energy yield throughout daylight hours by continuously following solar azimuth and elevation angles.',
    coverImage: '/images/smart-microgrid.jpg',
    galleryImages: [
      '/images/solar-telemetry.jpg'
    ],
    category: 'Embedded Systems & Solar',
    technologies: ['Arduino', 'C++', 'Servo Motors', 'LDR Sensors'],
    hardwareComponents: ['Arduino Uno', 'SG90 Servo Motors', 'Photodiodes / LDRs', 'Step-down Voltage Regulator'],
    softwareTools: ['Arduino IDE', 'Proteus'],
    objectives: 'To build a low-cost, highly responsive automated dual-axis solar tracker that outperforms fixed-tilt photovoltaic installations.',
    implementationDetails: 'Configured four directional light dependent resistors (LDRs) around a shadow barrier, reading differential voltage via Arduino ADC pins to drive X and Y axis servos.',
    results: 'Demonstrated a 31% increase in total daily electrical energy generation compared to fixed-angle orientation.',
    githubUrl: 'https://github.com/Muhib2122',
    featured: false,
    published: true,
    order: 5
  },
  {
    title: 'MY.shamsai — Android Low-Cost AI Companion',
    slug: 'my-shamsai-android',
    shortDescription: 'Lightweight native Kotlin Android AI assistant built for low-cost mobile hardware using the Gemini API.',
    fullDescription: 'A native Android mobile application engineered in Kotlin to bring fast, low-cost AI chat and productivity features to everyday smartphones with minimal resource overhead.',
    coverImage: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'Mobile & AI',
    technologies: ['Kotlin', 'Android', 'Gemini API'],
    hardwareComponents: [],
    softwareTools: ['Android Studio', 'Gradle'],
    objectives: 'To deliver responsive AI assistance optimized for affordable Android devices.',
    implementationDetails: 'Structured as a clean Kotlin Android project integrating Gemini API calls with environment-configured keys.',
    results: 'Open-sourced on GitHub under Muhib2122/MY.shamsai.',
    githubUrl: 'https://github.com/Muhib2122/MY.shamsai',
    featured: false,
    published: true,
    order: 6
  },
  {
    title: 'Wholesome Shop — E-Commerce Web App',
    slug: 'wholesome-shop-ecommerce',
    shortDescription: 'Full storefront & admin e-commerce web application with cart, checkout, Firebase backend, PWA manifest, and bKash payment UI.',
    fullDescription: 'A responsive online store featuring customer authentication, shopping cart, checkout flow with bKash support, admin inventory dashboard, and progressive web app (PWA) installability.',
    coverImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [],
    category: 'Web Development',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Firebase', 'PWA'],
    hardwareComponents: [],
    softwareTools: ['Firebase', 'GitHub'],
    objectives: 'To build an end-to-end e-commerce storefront tailored for local Bangladeshi online commerce.',
    implementationDetails: 'Implemented dedicated customer storefront, cart/checkout pages with bKash option, authentication flows, and a separate admin management panel.',
    results: 'Published open-source on GitHub (Muhib2122/wholesome-shop).',
    githubUrl: 'https://github.com/Muhib2122/wholesome-shop',
    featured: false,
    published: true,
    order: 7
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
    order: 8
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
    order: 9
  }
];

export const initialResearch: ResearchData[] = [
  {
    title: 'How the Oil Crisis is Affecting the Daily Necessities of Bangladeshi People: A Feasible Solution of Investing More in Renewable Energy',
    abstract: 'This research investigates how the ongoing global oil crisis has affected the daily necessities of people in Bangladesh. Using survey data and secondary sources, the study analyzes the impact of rising fuel prices on household budgets, food security, transportation, and financial well-being. It further evaluates renewable energy, particularly solar energy, as a feasible long-term strategy for reducing dependence on imported fossil fuels. The findings demonstrate strong public support for renewable energy adoption and offer practical policy recommendations to enhance Bangladesh’s energy security, economic resilience, and sustainable development.',
    researchArea: 'Renewable Energy & Energy Policy',
    authors: 'Muhib Ibn Shams, R H Hredoy, M Morsalin, Shafiul Islam Shahed',
    journalOrConference: 'ResearchGate Preprint · AIUB Dept. of EEE',
    publicationDate: '2026-08-04',
    externalUrl: 'https://www.researchgate.net/publication/410657309_How_the_Oil_Crisis_is_Affecting_the_Daily_Necessities_of_Bangladeshi_People_A_Feasible_Solution_of_Investing_More_in_Renewable_Energy',
    coverImage: '/images/research-energy-bd.jpg',
    published: true,
    order: 1
  },
  {
    title: 'Integration of Smart Microgrids and Renewable Energy Sources in Urban Power Distribution',
    abstract: 'This research evaluates the technical feasibility and stability impacts of integrating distributed solar PV generation into conventional urban radial distribution networks. Through MATLAB/Simulink modeling, voltage profile improvements and peak load mitigation strategies are analyzed.',
    researchArea: 'Smart Grid & Renewable Energy',
    authors: 'Muhib Ibn Shams, Faculty Supervisor',
    journalOrConference: 'AIUB Journal of Engineering and Applied Sciences (Draft / Ongoing)',
    publicationDate: '2025-06-15',
    published: true,
    order: 2
  }
];

export const initialExperience: ExperienceData[] = [
  {
    position: 'Independent Embedded AI & Full-Stack Builder',
    organization: 'Personal Engineering & Open-Source Portfolio (GitHub)',
    employmentType: 'Project Development',
    startDate: '2025-01',
    endDate: 'Present',
    current: true,
    description: 'Designing, building, and deploying real-world hardware-software systems and web platforms including FaceBot ESP32 Portal, Acash MFS bilingual payment platform, Aladdin AI v3.0, and MY.shamsai Android AI assistant.',
    skillsGained: ['ESP32 & IoT', 'TypeScript / React', 'Express & WebSocket', 'Vercel & Cloud Deployment', 'Firebase'],
    order: 1,
    published: true
  },
  {
    position: 'Undergraduate Researcher & Lab Assistant',
    organization: 'AIUB Department of Electrical & Electronic Engineering',
    employmentType: 'Academic Research',
    startDate: '2023-01',
    endDate: 'Present',
    current: true,
    description: 'Conducting experimental investigations on solar photovoltaic efficiency optimization, renewable energy policy in Bangladesh, assisting faculty in power system simulation laboratories, and mentoring junior undergraduate students in microcontroller programming.',
    skillsGained: ['MATLAB/Simulink', 'Power System Testing', 'Technical Writing', 'Hardware Prototyping'],
    order: 2,
    published: true
  }
];

export const initialCertificates: CertificateData[] = [
  {
    title: 'Certified Solar PV System Designer & Installer (Trainee)',
    issuingOrganization: 'Renewable Energy Training Academy',
    issueDate: '2024-08',
    certificateImage: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
    description: 'Comprehensive training in solar PV sizing, inverter selection, DC/AC protection equipment, and safety standards.',
    order: 1,
    published: true
  },
  {
    title: 'Advanced MATLAB and Simulink for Electrical Engineers',
    issuingOrganization: 'MathWorks Certification Program',
    issueDate: '2024-02',
    certificateImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    description: 'Mastered control system design, electrical machine modeling, and power electronic converter simulations.',
    order: 2,
    published: true
  }
];

export const initialAchievements: AchievementData[] = [
  {
    title: 'Published Research Preprint on Bangladesh Energy Transition',
    organization: 'ResearchGate · AIUB EEE',
    date: '2026-08',
    description: 'Co-authored and published a primary-survey study analyzing the impact of the oil crisis on Bangladeshi households and proposing solar renewable energy investment pathways.',
    order: 1,
    published: true
  },
  {
    title: 'Dean’s List Academic Excellence Award',
    organization: 'AIUB Faculty of Engineering',
    date: '2023 - 2024',
    description: 'Awarded for maintaining exceptional SGPA and high academic standing across consecutive semesters.',
    order: 2,
    published: true
  },
  {
    title: '1st Runner Up - University Renewable Innovation Showcase',
    organization: 'AIUB EEE Club',
    date: '2024',
    description: 'Recognized for presenting the SKY PILOT 3D solar tracking and telemetry prototype.',
    order: 3,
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
    maxProjects: 12,
    accentHex: '#d17b56',
    tagline: 'Renewable Energy Systems • Smart Microgrids • Embedded AI & IoT',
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
    url: 'https://www.researchgate.net/profile/Muhib-Shams',
    icon: 'BookOpen',
    order: 4,
    published: true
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
  themeColor: '#d17b56',
  themeMode: 'day',
  textScale: 'standard',
  fontSizePx: 16,
  headingScale: 'standard',
  fontStyle: 'modern',
  textColor: 'auto',
  headingColor: 'auto',
  textEffect: 'word-soft-shadow',
  textShadowIntensity: 'subtle',
  accentColor: 'amber',
  cardStyle: 'glass',
  enable3dBackground: true,
  autoShuffle3d: true,
  shuffleIntervalSec: 12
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
