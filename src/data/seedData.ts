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
  HighlightData,
  ResumeData,
  ServiceData,
  SocialLinkData,
  SiteSettingsData,
  NavigationLink
} from '../types';

export const initialProfile: ProfileData = {
  fullName: 'Muhib Ibn Shams',
  professionalTitle:
    'EEE Student at AIUB · Embedded Systems, Power Systems, NI Multisim & AutoCAD',
  shortBio:
    'Electrical & Electronic Engineering student at AIUB focused on Arduino/ESP32 hardware prototyping, MATLAB/Simulink power system analysis, and clean full-stack web apps.',
  detailedBio:
    'Electrical & Electronic Engineering student with hands-on experience in renewable energy research, embedded systems, and Arduino-based IoT development, complemented by professional customer support experience in a fast-paced digital environment. Skilled in technical troubleshooting, KYC and account operations, and clear cross-functional communication. Strong research and documentation background, with a published preprint on renewable energy solutions. Proven analytical thinker and continuous learner committed to delivering reliable, user-focused technical and support solutions.',
  profileImage: '/images/muhib-profile.jpg',
  location: 'Block-C, Road no. 8, Bashundhara, Dhaka, Bangladesh',
  university: 'American International University-Bangladesh (AIUB)',
  department: 'Electrical & Electronic Engineering (EEE)',
  academicStatus: 'Undergraduate Student (B.Sc. in EEE)',
  cgpa: 'CGPA: 3.30 / 4.00 (2024–2028)',
  completedCredits: 'AIUB EEE · Undergraduate',
  email: 'aiub58muhib@gmail.com',
  phone: '+880 1764262579',
  website: 'https://muhib-ibn-shams.vercel.app',
  googleSitesUrl: 'https://sites.google.com/view/muhibibnshams-e-portfolio/home'
};

export const initialHero: HeroData = {
  headline: 'MUHIB IBN SHAMS',
  subtitle: 'EEE Student at AIUB · Embedded Hardware, Power Systems & Web',
  description:
    'Hands-on with Arduino/ESP32 prototyping, MATLAB/Simulink 9-bus power studies, NI Multisim & AutoCAD verification, and full-stack web apps—backed by remote support operations and published SSRN energy research.',
  profileImage: '/images/muhib-profile.jpg',
  primaryCtaText: 'Explore Projects',
  primaryCtaLink: '#projects',
  secondaryCtaText: 'Resume (PDF)',
  secondaryCtaLink: '/resume',
  enable3d: true
};

export const initialEducation: EducationData[] = [
  {
    institution: 'American International University-Bangladesh (AIUB)',
    degree: 'B.Sc. in Electrical and Electronic Engineering (EEE)',
    department: 'Faculty of Engineering · Dhaka',
    campusLogo: '',
    startDate: 'Jun 2024',
    endDate: 'Jun 2028 (Expected)',
    current: true,
    description:
      'Undergraduate EEE coursework and hands-on laboratory work focusing on embedded systems, microcontroller design, sensor interfacing, digital/analog I/O, interrupt-driven programming, NI Multisim simulation, AutoCAD schematics, Power Systems Fault Analysis, and VLSI CMOS digital logic.',
    achievements: [
      'Co-authored SSRN / ResearchGate preprint on Bangladesh energy security and renewable transition (DOI: 10.2139/ssrn.7740778)',
      'Campus Athletics & Clubs: Cricket, Pool & Futsal'
    ],
    order: 1,
    published: true
  },
  {
    institution: 'Police Lines School and College, Rangpur',
    degree: 'Higher Secondary Certificate (HSC) — Science',
    department: 'Dinajpur Education Board',
    campusLogo: '',
    startDate: '2020',
    endDate: '2022',
    current: false,
    description:
      'Completed Higher Secondary Certificate in the Science group with GPA 4.78 / 5.00.',
    achievements: [
      'GPA: 4.78 / 5.00 (Passed 2022)'
    ],
    order: 2,
    published: true
  },
  {
    institution: 'Police Lines School and College, Rangpur',
    degree: 'Secondary School Certificate (SSC) — Science',
    department: 'Dinajpur Education Board',
    campusLogo: '',
    startDate: '2018',
    endDate: '2020',
    current: false,
    description:
      'Completed Secondary School Certificate in the Science group with GPA 4.78 / 5.00.',
    achievements: [
      'GPA: 4.78 / 5.00 (Passed 2020)',
      'Assistant Discipline Secretary, PLSCR Students Organization (Jun 2018 – May 2019)'
    ],
    order: 3,
    published: true
  }
];

export const initialSkills: SkillData[] = [
  {
    name: 'Arduino, ESP32 & IoT Sensors',
    category: 'Embedded Systems',
    description:
      'Arduino IDE & C/C++ firmware, LDRs, temperature sensors, interrupt/timing control, I2C OLEDs, SD card logging, and relay/servo automation.',
    icon: 'Microchip',
    proficiencyLabel: 'Hands-On',
    order: 1,
    published: true
  },
  {
    name: 'MATLAB / Simulink & Power Systems',
    category: 'Simulation Tools',
    description:
      'Multi-bus load flow and symmetrical/unsymmetrical fault analysis, voltage/current scope diagnostics, and renewable integration studies.',
    icon: 'Cpu',
    proficiencyLabel: 'Strong',
    order: 2,
    published: true
  },
  {
    name: 'AutoCAD & Autodesk Tinkercad',
    category: 'Design Tools',
    description:
      'CAD schematics, wiring diagrams, Single Line Diagrams (SLDs), and pre-build hardware circuit prototyping in Tinkercad.',
    icon: 'PenTool',
    proficiencyLabel: 'Proficient',
    order: 3,
    published: true
  },
  {
    name: 'NI Multisim & Circuit Verification',
    category: 'Simulation Tools',
    description:
      'AC/DC circuit simulation, LVSim electrical machine testing, relay/timer control wiring, and transient response checks.',
    icon: 'Activity',
    proficiencyLabel: 'Proficient',
    order: 4,
    published: true
  },
  {
    name: 'VLSI & Digital Logic Fundamentals',
    category: 'Electrical Engineering',
    description:
      'CMOS device principles, combinational and sequential logic design, counters, flip-flops, and K-map minimization.',
    icon: 'Zap',
    proficiencyLabel: 'Coursework',
    order: 5,
    published: true
  },
  {
    name: 'React, TypeScript, HTML/CSS & Kotlin',
    category: 'Programming',
    description:
      'Full-stack web apps (React, Vite, Express, Firebase, Vercel) and lightweight Kotlin Android apps published on GitHub.',
    icon: 'Code',
    proficiencyLabel: 'Strong',
    order: 6,
    published: true
  },
  {
    name: 'Customer Support & KYC Operations',
    category: 'Electrical Engineering',
    description:
      'Live chat and email support for global cryptocurrency exchange users, KYC verification checks, deposit/withdrawal help, and ticket escalation.',
    icon: 'Sun',
    proficiencyLabel: 'Experienced',
    order: 7,
    published: true
  },
  {
    name: 'Event Coordination, MS Office & Research',
    category: 'Programming',
    description:
      'Large-scale university convocation seating operations, technical report writing in MS Office, primary survey analysis, and GitHub workflows.',
    icon: 'GitBranch',
    proficiencyLabel: 'Strong',
    order: 8,
    published: true
  }
];

export const initialProjects: ProjectData[] = [
  {
    title: 'FaceBot ESP32 Portal · Mini Face Bot & AI Control',
    slug: 'facebot-esp32-portal',
    shortDescription:
      'ESP32 Mini Face Bot web studio with a live 0.96-inch SSD1306 OLED expression simulator, pixel touchpad, hardware rig view, and Arduino firmware generator.',
    fullDescription:
      'A personal embedded-AI web platform pairing an ESP32 microcontroller with a 0.96-inch SSD1306 OLED display. You can sketch custom pixel expressions, preview live animations, control the bot over WebSocket, and generate ready-to-flash Arduino C++ code directly from the browser.',
    coverImage: '/images/real/facebot-web-real.png',
    galleryImages: [],
    category: 'Embedded AI & IoT',
    technologies: ['ESP32', 'TypeScript', 'React', 'WebSocket', 'Firebase', 'Gemini AI'],
    hardwareComponents: ['ESP32 Microcontroller', '0.96" SSD1306 OLED Display (I2C)'],
    softwareTools: ['React', 'Vite', 'Express', 'Arduino IDE', 'Tailwind CSS'],
    objectives:
      'Create an intuitive browser workspace to design expressive OLED robot faces and export working ESP32 firmware without manual bitmap conversion.',
    implementationDetails:
      'Built a React + Express + WebSocket control portal with an interactive pixel canvas, GIF export, Firebase state persistence, and generated .ino sketch output.',
    results:
      'Live on Vercel with a working browser OLED simulator, pixel touchpad, and firmware export workflow.',
    githubUrl: 'https://github.com/Muhib2122/FACEBOT',
    liveDemoUrl: 'https://myfacebot.vercel.app',
    featured: true,
    published: true,
    order: 1
  },
  {
    title: 'Solar Tracking System Using Arduino (Single Axis)',
    slug: 'arduino-single-axis-solar-tracker',
    shortDescription:
      'AIUB AC Lab hardware prototype built with an Arduino Uno, two LDR light sensors, and an SG90 servo motor to orient a solar panel toward the strongest sunlight.',
    fullDescription:
      'Built with my AC Lab team (Group 6, Dept. of EEE, AIUB), this single-axis solar tracker continuously reads voltage differences across two LDR voltage-divider sensors on analog pins and drives an SG90 servo motor toward the brighter side until both sensors reach balance.\n\nA small threshold deadband prevents unnecessary jitter, and testing at the AIUB Annex window confirmed stable east-west alignment around a 2.5 V reference (ADC ≈ 511).',
    coverImage: '/images/real/solar-tracker-aiub.jpg',
    galleryImages: [
      '/images/real/arduino-uno-real.jpg',
      '/images/real/solar-tracker-team.jpg',
      '/images/real/solar-tracker-circuit.png'
    ],
    category: 'Embedded Systems & Solar',
    technologies: ['Arduino Uno', 'C++', 'SG90 Servo', 'LDR Sensors', 'PWM Control'],
    hardwareComponents: ['Arduino Uno', 'SG90 Micro Servo Motor', '2× LDR Sensors', '2× 1kΩ Resistors', 'Mini Solar Panel Frame'],
    softwareTools: ['Arduino IDE', 'AC Lab Hardware Prototype'],
    objectives:
      'Demonstrate automatic east-to-west solar tracking along a single axis using low-cost analog light sensors and closed-loop PWM servo control.',
    implementationDetails:
      'Initialized the SG90 servo at 90°, sampled left/right LDR voltage dividers via Arduino ADC pins, and rotated toward higher irradiance with threshold stabilization.',
    results:
      'Presented in the AIUB Electrical Circuits–2 lab with smooth single-axis light tracking at ADC ≈ 511 (~2.5 V balanced point) and clear live demonstration.',
    githubUrl: 'https://github.com/Muhib2122',
    liveDemoUrl: 'https://drive.google.com/drive/folders/1yp6rbKFJX0A4SvGWT1LG9V3MyYPxLmVh?usp=drive_link',
    videoUrl: 'https://drive.google.com/file/d/1QT-tolaGoXuu6ZW938pmVBWzBD6r_NNo/preview',
    featured: true,
    published: true,
    order: 2
  },
  {
    title: '9-Bus Power System Fault Analysis (MATLAB / Simulink)',
    slug: 'nine-bus-power-system-fault-analysis',
    shortDescription:
      'Nine-bus three-phase electrical network modeled in MATLAB/Simulink to inspect generator, transformer, transmission-line, and load bus voltage/current waveforms under fault events.',
    fullDescription:
      'Constructed a complete 9-bus power distribution and transmission testbed in MATLAB/Simulink featuring multiple generating units, step-up/step-down 11/0.4 kV transformers, tie lines, distributed loads, and three-phase fault blocks at Bus 2 and Transmission Line 2–7.\n\nScope blocks monitor instantaneous bus voltages and fault currents across local and remote buses for symmetrical and unsymmetrical fault evaluation.',
    coverImage: '/images/real/9bus-simulink-real.jpg',
    galleryImages: [
      '/images/real/9bus-currents-real.jpg',
      '/images/real/9bus-voltages-real.jpg'
    ],
    category: 'Power Systems & Simulation',
    technologies: ['MATLAB', 'Simulink', 'Three-Phase Fault Analysis', 'Power Distribution'],
    hardwareComponents: [],
    softwareTools: ['MATLAB', 'Simulink', 'Simscape Electrical'],
    objectives:
      'Analyze voltage sag, current surge propagation, and bus stability across an interconnected 9-bus power network during three-phase faults.',
    implementationDetails:
      'Modeled three generators, transformer banks, tie lines, and measurement buses with demuxed voltage/current scopes for Bus 1, Bus 2, Bus 7, and remote Bus 9.',
    results:
      'Verified clean fault waveform capture across generator, transmission-line, and remote load buses in Simulink.',
    githubUrl: 'https://github.com/Muhib2122',
    featured: true,
    published: true,
    order: 3
  },
  {
    title: 'Acash — Bilingual Mobile Financial Service (MFS) Platform',
    slug: 'acash-mfs-platform',
    shortDescription:
      'Full-stack bilingual (English/বাংলা) MFS web application supporting Customers, Agents, Merchants, and Admins with QR payments, KYC flows, and PDF statements.',
    fullDescription:
      'Acash models real Bangladesh-style mobile financial workflows with dedicated portals for Customers, Agents, Merchants, and Administrators. Includes live QR payment scanning/standee generation, KYC verification, interactive Leaflet merchant maps, downloadable PDF statements, and dashboard analytics.',
    coverImage: '/images/real/acash-web-real.png',
    galleryImages: [],
    category: 'FinTech & Full-Stack',
    technologies: ['TypeScript', 'React', 'Express', 'Firebase', 'QRCode', 'jsPDF'],
    hardwareComponents: [],
    softwareTools: ['Vite', 'Tailwind CSS', 'Leaflet', 'Recharts', 'Vercel'],
    objectives:
      'Build a practical, bilingual digital wallet and merchant settlement platform inspired by everyday mobile finance needs in Bangladesh.',
    implementationDetails:
      'Built role-based dashboards with client-side QR encoding/decoding, Leaflet map views, and jsPDF transaction statement exports.',
    results:
      'Deployed live on Vercel with working multi-role portals and instant PDF statement downloads.',
    githubUrl: 'https://github.com/Muhib2122/acash-mfs',
    liveDemoUrl: 'https://acash-pay.vercel.app',
    featured: true,
    published: true,
    order: 4
  },
  {
    title: 'Aladdin AI — Web AI Chat & Image Studio',
    slug: 'aladdin-ai-v3',
    shortDescription:
      'Fast web AI chat and image generation workspace combining Groq Cloud inference with Pollinations image generation and local chat history.',
    fullDescription:
      'Aladdin AI brings conversational AI chat and natural-language image generation together in a responsive dark-gold browser interface with Markdown/code formatting, OTP verification via EmailJS, and local conversation persistence.',
    coverImage: '/images/real/aladdin-web-real.png',
    galleryImages: [],
    category: 'AI & Web Apps',
    technologies: ['TypeScript', 'Groq Cloud', 'Llama 3.3 70B', 'Pollinations AI', 'EmailJS'],
    hardwareComponents: [],
    softwareTools: ['React', 'Motion', 'Tailwind CSS', 'Vercel'],
    objectives:
      'Deliver a lightweight, responsive AI chat and image generation workspace accessible on any browser.',
    implementationDetails:
      'Connected Groq streaming chat APIs with image prompt routing, code syntax formatting, and browser storage.',
    results:
      'Deployed live on Vercel with fast conversational chat and image creation.',
    githubUrl: 'https://github.com/Muhib2122/aladinai.com',
    liveDemoUrl: 'https://aladdin-seven.vercel.app',
    featured: false,
    published: true,
    order: 5
  },
  {
    title: 'Temperature & Light Data Logger',
    slug: 'temperature-and-light-data-logger',
    shortDescription:
      'Arduino environmental monitor reading temperature and photocell light intensity, saving logs to an SD card while changing LCD backlight color by room state.',
    fullDescription:
      'Developed an Arduino-based logger using a temperature sensor and photocell (LDR) to read ambient conditions, print values onto a character LCD, and write records to an SD card module.\n\nThe LCD backlight responds dynamically to room conditions—red when warm, blue when bright, purple when both hot and bright, and dark when cool and dim—with serial terminal troubleshooting messages.',
    coverImage: '/images/real/datalogger-breadboard-real.jpg',
    galleryImages: [
      '/images/real/datalogger-lcd-real.jpg',
      '/images/real/datalogger-wiring-real.jpg'
    ],
    category: 'Instrumentation & Arduino',
    technologies: ['Arduino Uno', 'Temperature Sensor', 'Photocell / LDR', 'RGB LCD', 'SD Card Module'],
    hardwareComponents: ['Arduino Uno', 'Temperature Sensor', 'Photocell (LDR)', 'RGB Backlight LCD', 'MicroSD Module'],
    softwareTools: ['Arduino IDE', 'Serial Monitor'],
    objectives:
      'Monitor indoor temperature and illumination continuously with immediate visual status feedback and offline SD card logging.',
    implementationDetails:
      'Wired analog temperature and light sensors with a stackable SD shield/LCD interface, thresholding backlight RGB states and printing diagnostic codes to Serial.',
    results:
      'Verified live temperature/light display on the LCD (e.g., 67.66 Temp / 35 Light test readout) alongside SD card log storage.',
    githubUrl: 'https://github.com/Muhib2122',
    liveDemoUrl: 'https://sites.google.com/view/muhibibnshams-e-portfolio/project',
    featured: false,
    published: true,
    order: 6
  },
  {
    title: 'Multi-Channel Multiplexer Data Logger',
    slug: 'multi-channel-multiplexer-data-logger',
    shortDescription:
      'Arduino sensor acquisition setup using an analog multiplexer to sample and record multiple sensor inputs without running out of microcontroller analog pins.',
    fullDescription:
      'Designed an expandable data logging setup pairing Arduino with a multiplexer circuit so multiple environmental and electrical sensors can share analog ADC channels cleanly for organized measurement logging.',
    coverImage: '',
    galleryImages: [],
    category: 'Instrumentation',
    technologies: ['Arduino', 'Analog Multiplexer', 'Sensors', 'Data Logging'],
    hardwareComponents: ['Arduino Board', 'Analog Multiplexer IC', 'Environmental Sensors'],
    softwareTools: ['Arduino IDE', 'Serial Plotter / CSV'],
    objectives:
      'Scale sensor channel count on an Arduino board cleanly for lab experiments and Point-of-Presence (PoP) monitoring.',
    implementationDetails:
      'Switched multiplexer address select lines sequentially in Arduino firmware to sample and log each connected sensor channel reliably.',
    results:
      'Documented in both my Google Sites e-portfolio and engineering resume as a core multi-sensor acquisition build.',
    featured: false,
    published: true,
    order: 7
  },
  {
    title: 'MY.shamsai — Android Low-Cost AI Companion',
    slug: 'my-shamsai-android',
    shortDescription:
      'Native Kotlin Android application designed to deliver lightweight AI assistance cleanly on budget mobile hardware.',
    fullDescription:
      'Built in Kotlin with Android Studio as an open-source mobile AI companion focused on low memory footprint and straightforward chat usability on entry-level Android phones.',
    coverImage: '',
    galleryImages: [],
    category: 'Mobile & AI',
    technologies: ['Kotlin', 'Android', 'Gemini API'],
    hardwareComponents: [],
    softwareTools: ['Android Studio', 'Gradle'],
    objectives:
      'Make AI chat utilities accessible on affordable Android devices without heavy runtime bloat.',
    implementationDetails:
      'Structured a native Kotlin Android project wired to environment-configured Gemini API requests.',
    results:
      'Open-sourced on GitHub under Muhib2122/MY.shamsai.',
    githubUrl: 'https://github.com/Muhib2122/MY.shamsai',
    featured: false,
    published: true,
    order: 8
  },
  {
    title: 'Wholesome Shop — E-Commerce Web App',
    slug: 'wholesome-shop-ecommerce',
    shortDescription:
      'Responsive storefront and admin e-commerce web app featuring product search/sorting, cart, bKash checkout with VAT calculation, order ID tracking, and PDF receipts.',
    fullDescription:
      'Built with HTML, CSS, JavaScript, and Firebase to simulate a full Bangladeshi e-commerce workflow: customers can search/filter products, review cart totals with 4% VAT, submit bKash transaction IDs at checkout, track orders by Order ID, and download PDF order summaries, while admins manage inventory and order approvals.',
    coverImage: '/images/real/wholesome-web-real.png',
    galleryImages: [],
    category: 'Web Development',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Firebase', 'PWA'],
    hardwareComponents: [],
    softwareTools: ['Firebase', 'GitHub Pages'],
    objectives:
      'Create a realistic end-to-end online storefront and merchant admin dashboard tailored for local Bangladeshi payments.',
    implementationDetails:
      'Built customer catalog, cart, bKash TX ID checkout, PDF receipt export, and an admin sales & inventory panel.',
    results:
      'Published live on GitHub Pages (muhib2122.github.io/wholesome-shop) and documented on my e-portfolio.',
    githubUrl: 'https://github.com/Muhib2122/wholesome-shop',
    liveDemoUrl: 'https://muhib2122.github.io/wholesome-shop/',
    featured: false,
    published: true,
    order: 9
  }
];

export const initialResearch: ResearchData[] = [
  {
    title: 'How the Oil Crisis is Affecting the Daily Necessities of Bangladeshi People: A Feasible Solution of Investing More in Renewable Energy',
    abstract:
      'This study examines how rising global fuel costs and import dependence affect everyday household budgets, food security, transportation, and financial stability across Bangladesh. Combining macroeconomic indicators with a structured primary survey, it evaluates utility-scale and rooftop solar energy (drawing on Bangladesh’s estimated 50,174 MW solar potential) as a practical, long-term economic and energy-security pathway.',
    researchArea: 'Renewable Energy & Energy Policy',
    authors: 'Muhib Ibn Shams, R. H. Hredoy, M. Morsalin, Shafiul Islam Shahed',
    journalOrConference: 'SSRN Working Paper · ResearchGate Preprint',
    publicationDate: '2026-08-04',
    doi: '10.2139/ssrn.7740778',
    externalUrl: 'https://www.researchgate.net/publication/410657309_How_the_Oil_Crisis_is_Affecting_the_Daily_Necessities_of_Bangladeshi_People_A_Feasible_Solution_of_Investing_More_in_Renewable_Energy',
    published: true,
    order: 1
  }
];

export const initialExperience: ExperienceData[] = [
  {
    position: 'Customer Support Assistant',
    organization: 'Cryptocurrency Exchange Platform (Remote)',
    employmentType: 'Remote · User & KYC Operations',
    startDate: '2024',
    endDate: 'Present',
    current: true,
    description:
      'Provide responsive live chat and email support for an international user base. Assist customers with account verification (KYC), wallet guidance, deposits, withdrawals, and transaction inquiries while escalating complex technical tickets cleanly.',
    skillsGained: ['Live Chat & Email Support', 'KYC & Account Operations', 'CRM Communication', 'Transaction Troubleshooting'],
    order: 1,
    published: true
  },
  {
    position: 'Independent Hardware & Full-Stack Builder',
    organization: 'Personal Engineering & Open-Source Portfolio (GitHub)',
    employmentType: 'Projects & Research',
    startDate: '2024',
    endDate: 'Present',
    current: true,
    description:
      'Build practical embedded prototypes (Arduino single-axis solar tracker, LCD/SD sensor data loggers, FaceBot ESP32 portal), MATLAB/Simulink 9-bus fault studies, and full-stack web apps including Acash MFS, Aladdin AI, MY.shamsai, and Wholesome Shop.',
    skillsGained: ['ESP32 & Arduino', 'MATLAB / Simulink', 'React & TypeScript', 'Firebase & Vercel'],
    order: 2,
    published: true
  },
  {
    position: 'Volunteer Executive — Seating Management Team',
    organization: 'Bangladesh University of Textiles (BUTEX) · 1st Convocation',
    employmentType: 'Dhaka, Bangladesh · Event Operations',
    startDate: 'Dec 2025',
    endDate: 'Dec 2025',
    current: false,
    description:
      'Served on the Seating Management Team during the 1st Convocation of BUTEX, coordinating faculty-wise seating layouts for graduating students, guiding VVIP/VIP guests per official protocol, and working alongside university administration and security staff to resolve real-time seating adjustments smoothly.',
    skillsGained: ['Event Management', 'Crew Coordination', 'Protocol & Guest Guidance', 'Under-Pressure Execution'],
    order: 3,
    published: true
  },
  {
    position: 'Assistant Discipline Secretary',
    organization: 'Police Lines School & College, Rangpur (PLSCR) Students Organization',
    employmentType: 'Student Leadership',
    startDate: '2018-06',
    endDate: '2019-05',
    current: false,
    description:
      'Helped coordinate student discipline, school events, and campus activities alongside student leaders and faculty.',
    skillsGained: ['Student Leadership', 'Event Discipline', 'Coordination'],
    order: 4,
    published: true
  }
];

export const initialCertificates: CertificateData[] = [
  {
    title: '100 Microbe Genome Project: Search for the Missing Microbial Diversity in Rural Environments of Bangladesh',
    issuingOrganization: 'Dept. of Biochemistry & Molecular Biology, AIUB · AIUB R&DC · OSA AIUB',
    issueDate: '2026-10-08',
    certificateImage: '/images/real/microbe-genome-cert.jpg',
    verificationUrl: 'https://drive.google.com/file/d/1lU6m1qSVvjHEluq3mktGm5O6G71NslRM/view?usp=drivesdk',
    description:
      'Certificate of Participation for attending the seminar organized by the Department of Biochemistry and Molecular Biology and co-organized by AIUB Research & Development Club on October 8, 2026 (Signatories: Prof. Dr. S.A.M. Manjur H. Khan & Dr. Mohammad Nazir Hossain).',
    order: 1,
    published: true
  },
  {
    title: 'Cosmic Spectrum: Where Data Interpretation meets Telescope Engineering',
    issuingOrganization: 'AIUB Astronomy and Space Science Club (AASSC) · OSA AIUB',
    issueDate: '2026-07-02',
    certificateImage: '/images/real/cosmic-spectrum-cert.png',
    verificationUrl: 'https://drive.google.com/file/d/1ghmOxLgoYGY7CT-NgobsTflADPi5FOA1/view?usp=drivesdk',
    description:
      'Certificate of Participation for completing sessions on Astronomical Data Analysis, Telescope Workshop, Expert Seminars, and Night Sky Observation on July 2, 2026 (Mentors: Dr. Md. Sarowar Hossain & Rethwan Faiz).',
    order: 2,
    published: true
  },
  {
    title: 'National Career Conference 2026 — "Mastering Soft Skills for Career Acceleration"',
    issuingOrganization: 'Youth Skill Development Institute (YSDI)',
    issueDate: '2026-03-11',
    certificateImage: '/images/real/ysdi-soft-skills-cert.png',
    verificationUrl: '/certificates/ysdi-ncc-soft-skills.pdf',
    description:
      'Certificate of Participation covering communication, confidence, leadership, and career acceleration skills at the National Career Conference 2026 (March 11, 2026 · Co-Founder: Shamima Binte Zalil).',
    order: 3,
    published: true
  },
  {
    title: 'How to Secure an Erasmus Mundus Scholarship (Webinar)',
    issuingOrganization: 'AIUB Research & Development Club (AIUB R&DC) · OSA AIUB',
    issueDate: '2025-09-08',
    certificateImage: '/images/real/erasmus-mundus-cert.png',
    verificationUrl: '/certificates/erasmus-mundus-aiub-2025.pdf',
    description:
      'Certificate of Participation in recognition of active participation in the Erasmus Mundus Scholarship webinar organized by AIUB Research & Development Club on September 8, 2025.',
    order: 4,
    published: true
  },
  {
    title: 'National Career Conference (Participation Credential)',
    issuingOrganization: 'Youth Skill Development Institute (YSDI)',
    issueDate: '2025',
    certificateImage: '/images/real/ysdi-ncc-cert.png',
    verificationUrl: 'https://drive.google.com/file/d/1eVh80POolADQrm0ox_VYfvOFY_S7rkU7/view?usp=drivesdk',
    description:
      'Certificate presented to Muhib Ibn Shams for participating in the National Career Conference sessions on CV & LinkedIn optimization, soft skills, and interview strategies.',
    order: 5,
    published: true
  }
];

export const initialAchievements: AchievementData[] = [
  {
    title: 'Published Research Preprint — Bangladesh Energy Crisis & Solar Feasibility',
    organization: 'SSRN (DOI: 10.2139/ssrn.7740778) · ResearchGate',
    date: '2026-08',
    description:
      'Co-authored and published an empirical survey study evaluating how fuel price shocks affect Bangladeshi households and proposing solar renewable investment pathways.',
    order: 1,
    published: true
  },
  {
    title: '3rd Runner-Up — AIUB Online Game Carnival',
    organization: 'American International University-Bangladesh (AIUB)',
    date: '2023',
    description:
      'Awarded 3rd Runner-Up at the AIUB Online Game Carnival.',
    order: 2,
    published: true
  },
  {
    title: 'Debate Champion — PLSCR Debate Competition',
    organization: 'Police Lines School and College, Rangpur (PLSCR)',
    date: '2019',
    description:
      'Won 1st Place Champion recognition in the Police Lines School & College debate competition.',
    order: 3,
    published: true
  },
  {
    title: 'Runner-Up — PLSCR Cricket Carnival',
    organization: 'Police Lines School and College, Rangpur (PLSCR)',
    date: '2019',
    description:
      'Finished as tournament Runner-Up with the PLSCR Cricket Carnival team.',
    order: 4,
    published: true
  }
];

export const initialResume: ResumeData = {
  resumeUrl: '/resume/Muhib_Ibn_Shams_Resume_main.docx',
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
    accentHex: '#b8633f',
    tagline: 'B.Sc. EEE (AIUB) • Embedded Hardware • Power Systems • Full-Stack Web',
  },
};

export const initialServices: ServiceData[] = [
  {
    title: 'Arduino & ESP32 Embedded Prototyping',
    description:
      'Hardware circuit assembly, sensor interfacing (LDR, temperature, multiplexers), OLED/LCD readouts, and Arduino C++ firmware.',
    icon: 'Cpu',
    features: ['Arduino & ESP32 Firmware', 'Sensor & Relay Control', 'SD Card & Serial Logging'],
    order: 1,
    published: true
  },
  {
    title: 'Power System & Simulink Modeling',
    description:
      'Building multi-bus electrical models in MATLAB/Simulink and drafting schematics in AutoCAD Electrical.',
    icon: 'Zap',
    features: ['Simulink Fault Analysis', 'AutoCAD Drafting', 'Multisim Verification'],
    order: 2,
    published: true
  },
  {
    title: 'Full-Stack Web Applications & Remote Support',
    description:
      'Responsive React/TypeScript web apps backed by Firebase/Vercel plus structured customer & KYC operations support.',
    icon: 'Sun',
    features: ['React & TypeScript UI', 'Firebase & Vercel Apps', 'Customer & KYC Operations'],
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
    platform: 'X (Twitter)',
    url: 'https://x.com/muhibibnshams',
    icon: 'Globe',
    order: 5,
    published: true
  },
  {
    platform: 'Email',
    url: 'mailto:aiub58muhib@gmail.com',
    icon: 'Mail',
    order: 6,
    published: true
  }
];

export const initialSiteSettings: SiteSettingsData = {
  siteName: 'Muhib Ibn Shams | EEE Portfolio',
  logoText: 'MIS.EEE',
  footerText: 'EEE Student at AIUB · Hardware Prototypes, Power Systems & Web Engineering.',
  seoTitle: 'Muhib Ibn Shams | EEE Student at AIUB · Hardware & Web',
  seoDescription:
    'Portfolio of Muhib Ibn Shams, Electrical and Electronic Engineering undergraduate at AIUB (Dhaka), featuring Arduino/ESP32 projects, 9-bus Simulink analysis, full-stack web apps, certificates, and SSRN research.',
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
  { label: 'Highlights', path: '/highlights', order: 3, enabled: true },
  { label: 'Education', path: '/education', order: 4, enabled: true },
  { label: 'Skills', path: '/skills', order: 5, enabled: true },
  { label: 'Projects', path: '/projects', order: 6, enabled: true },
  { label: 'Research', path: '/research', order: 7, enabled: true },
  { label: 'Experience', path: '/experience', order: 8, enabled: true },
  { label: 'Achievements', path: '/achievements', order: 9, enabled: true },
  { label: 'Contact', path: '/contact', order: 10, enabled: true },
];

export const initialHighlights: HighlightData[] = [
  {
    id: 'hl_ssrn_oil_crisis',
    title: 'SSRN & ResearchGate Publication — Oil Crisis & Renewable Energy Solution',
    summary:
      'Co-authored survey paper analyzing how oil price shocks affect everyday household costs in Bangladesh and proposing practical solar microgrid & rooftop investments.',
    postText:
      'Shared our published empirical survey study examining how fuel & oil price volatility impacts daily necessities across Bangladesh, along with decentralized solar transition strategies.',
    category: 'Research Highlight',
    sourceLabel: 'SSRN · ResearchGate',
    sourceUrl: 'https://doi.org/10.2139/ssrn.7740778',
    mediaImage: '/images/research-energy-bd.jpg',
    publishedDate: 'August 2026',
    tags: ['SSRN', 'Renewable Energy', 'Solar PV', 'Bangladesh'],
    pinned: true,
    featured: true,
    published: true,
    order: 1,
  },
  {
    id: 'hl_microbe_genome',
    title: '100 Microbe Genome Project — AIUB R&DC Recognition',
    summary:
      'Participated in the interdisciplinary "100 Microbe Genome Project: Search for the Missing Microbial Diversity in Rural Environments of Bangladesh" seminar.',
    postText:
      'Grateful to receive the Certificate of Participation from AIUB Research & Development Club & Department of Biochemistry and Molecular Biology for the 100 Microbe Genome Project.',
    category: 'Credential Highlight',
    sourceLabel: 'LinkedIn Credential · AIUB R&DC',
    sourceUrl: 'https://drive.google.com/file/d/1lU6m1qSVvjHEluq3mktGm5O6G71NslRM/view?usp=drivesdk',
    mediaImage: '/images/real/microbe-genome-cert.jpg',
    publishedDate: 'October 2026',
    tags: ['AIUB R&DC', 'Research Seminar', 'LinkedIn Credential'],
    pinned: true,
    featured: true,
    published: true,
    order: 2,
  },
  {
    id: 'hl_facebot_esp32',
    title: 'FaceBot ESP32 Portal — Interactive Robotics & Web Telemetry',
    summary:
      'Built a live ESP32 Mini Face Bot paired with an interactive browser studio for real-time 0.96-inch SSD1306 expression control and hardware commands.',
    postText:
      'Engineered FaceBot ESP32 with an animated OLED personality controller and direct web control interface for live hardware experimentation.',
    category: 'Engineering Build',
    sourceLabel: 'GitHub · Live Demo',
    sourceUrl: 'https://muhib2122.github.io/facebot-web/',
    mediaImage: '/images/real/facebot-web-real.png',
    publishedDate: '2026',
    tags: ['ESP32', 'Embedded C++', 'OLED', 'IoT'],
    pinned: false,
    featured: true,
    published: true,
    order: 3,
  },
  {
    id: 'hl_butex_convocation',
    title: 'BUTEX 1st Convocation — Seating Management Executive',
    summary:
      'Coordinated ceremony guest flow, VIP seating blocks, and volunteer logistics during the 1st Convocation at Bangladesh University of Textiles (BUTEX).',
    postText:
      'Served on the Seating Management Executive team for the 1st Convocation at Bangladesh University of Textiles (BUTEX), overseeing structured protocol and smooth coordination.',
    category: 'Leadership & Event',
    sourceLabel: 'LinkedIn Experience · BUTEX',
    sourceUrl: 'https://www.linkedin.com/in/muhib-ibn-shams-main',
    mediaImage: '/images/real/ysdi-soft-skills-cert.png',
    publishedDate: 'December 2025',
    tags: ['Leadership', 'Event Operations', 'BUTEX'],
    pinned: false,
    featured: true,
    published: true,
    order: 4,
  },
  {
    id: 'hl_cosmic_spectrum',
    title: 'Cosmic Spectrum — Data Interpretation & Telescope Engineering',
    summary:
      'Completed technical workshop & observation sessions hosted by AIUB Astronomy and Space Science Club (AASSC) & OSA AIUB.',
    postText:
      'Explored astronomical data analysis pipelines, optical telescope engineering fundamentals, and live sky observation during Cosmic Spectrum at AIUB.',
    category: 'Credential Highlight',
    sourceLabel: 'LinkedIn Credential · AIUB AASSC',
    sourceUrl: 'https://drive.google.com/file/d/1ghmOxLgoYGY7CT-NgobsTflADPi5FOA1/view?usp=drivesdk',
    mediaImage: '/images/real/cosmic-spectrum-cert.png',
    publishedDate: 'July 2026',
    tags: ['OSA AIUB', 'Telescope Engineering', 'Data Analysis'],
    pinned: false,
    featured: false,
    published: true,
    order: 5,
  },
  {
    id: 'hl_solar_tracker',
    title: 'Single-Axis Arduino Solar Tracker & 9-Bus Simulink Study',
    summary:
      'Combined LDR solar azimuth tracking hardware (AIUB AC Lab) with three-phase fault & load-flow simulation in MATLAB/Simulink.',
    postText:
      'Hands-on AIUB EEE lab builds bridging dual-sensor Arduino solar tracking hardware with 9-bus MATLAB/Simulink power system fault analysis.',
    category: 'Engineering Build',
    sourceLabel: 'AIUB EEE Hardware Lab',
    sourceUrl: 'https://github.com/Muhib2122',
    mediaImage: '/images/real/solar-tracker-aiub.jpg',
    publishedDate: '2025',
    tags: ['Arduino', 'Solar PV', 'Simulink', 'AIUB EEE'],
    pinned: false,
    featured: false,
    published: true,
    order: 6,
  },
];
