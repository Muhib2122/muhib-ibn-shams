/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProfileData {
  id?: string;
  fullName: string;
  professionalTitle: string;
  shortBio: string;
  detailedBio: string;
  profileImage: string;
  location: string;
  university: string;
  department: string;
  academicStatus: string;
  cgpa?: string;
  completedCredits?: string;
  email: string;
  phone?: string;
  website: string;
  googleSitesUrl: string;
  updatedAt?: any;
}

export interface HeroData {
  id?: string;
  headline: string;
  subtitle: string;
  description: string;
  profileImage: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  enable3d: boolean;
  updatedAt?: any;
}

export interface EducationData {
  id?: string;
  institution: string;
  degree: string;
  department: string;
  campusLogo?: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  achievements: string[];
  order: number;
  published: boolean;
  createdAt?: any;
}

export interface SkillData {
  id?: string;
  name: string;
  category: 'Electrical Engineering' | 'Programming' | 'Embedded Systems' | 'Simulation Tools' | 'Design Tools' | 'Soft Skills';
  description: string;
  icon: string;
  proficiencyLabel: string;
  order: number;
  published: boolean;
}

export interface ProjectRoadmapPhase {
  phase: string;
  timeframe: string;
  status: 'completed' | 'in-progress' | 'planned';
  summary: string;
  deliverables?: string[];
}

export interface ProjectData {
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  coverImage: string;
  galleryImages: string[];
  category: string;
  technologies: string[];
  hardwareComponents: string[];
  softwareTools: string[];
  objectives: string;
  implementationDetails: string;
  results: string;
  roadmapPhases?: ProjectRoadmapPhase[];
  githubUrl?: string;
  liveDemoUrl?: string;
  videoUrl?: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: any;
}

export interface ResearchData {
  id?: string;
  title: string;
  abstract: string;
  researchArea: string;
  authors: string;
  journalOrConference: string;
  publicationDate: string;
  doi?: string;
  pdfUrl?: string;
  coverImage?: string;
  published: boolean;
  externalUrl?: string;
  order: number;
  createdAt?: any;
}

export interface ExperienceData {
  id?: string;
  position: string;
  organization: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  skillsGained: string[];
  order: number;
  published: boolean;
}

export interface CertificateData {
  id?: string;
  title: string;
  issuingOrganization: string;
  issueDate: string;
  certificateImage: string;
  verificationUrl?: string;
  description: string;
  order: number;
  published: boolean;
}

export interface AchievementData {
  id?: string;
  title: string;
  organization: string;
  date: string;
  description: string;
  badgeImage?: string;
  order: number;
  published: boolean;
}

export interface CvAutoConfig {
  includePortrait: boolean;
  includeBio: boolean;
  includeEducation: boolean;
  includeSkills: boolean;
  includeExperience: boolean;
  includeProjects: boolean;
  includeResearch: boolean;
  includeCertificates: boolean;
  includeAchievements: boolean;
  includeServices: boolean;
  maxProjects: number;
  accentHex: string;
  tagline?: string;
}

export interface ResumeData {
  id?: string;
  resumeUrl: string;
  lastUpdated: string;
  published: boolean;
  mode?: 'auto' | 'hybrid' | 'custom';
  cvDigest?: string;
  lastAutoSyncedAt?: string;
  autoConfig?: CvAutoConfig;
}

export type SyncSource =
  | 'linkedin'
  | 'researchgate'
  | 'orcid'
  | 'crossref'
  | 'github'
  | 'webhook'
  | 'rss'
  | 'youtube'
  | 'npm'
  | 'huggingface'
  | 'manual';

export type SyncTargetSection =
  | 'profile'
  | 'experience'
  | 'education'
  | 'skills'
  | 'research'
  | 'certificates'
  | 'achievements'
  | 'projects'
  | 'highlights';

export type SyncProposalStatus = 'pending' | 'approved' | 'rejected' | 'applied';

export interface SyncSettingsData {
  id?: string;
  enabled: boolean;
  linkedinUrl: string;
  researchgateUrl: string;
  orcidId: string;
  githubUsername?: string;
  authorQuery: string;
  rssFeedUrl?: string;
  notificationEmail: string;
  schedule: 'daily' | 'weekly' | 'manual';
  lastCheckedAt?: string;
  lastCheckSummary?: string;
  requireEmailConfirmation: boolean;
  updatedAt?: any;
}

export interface SyncProposalData {
  id?: string;
  source: SyncSource;
  targetSection: SyncTargetSection;
  action: 'create' | 'update';
  title: string;
  summary: string;
  externalId?: string;
  sourceUrl?: string;
  beforeData?: Record<string, unknown> | null;
  proposedData: Record<string, unknown>;
  diffFields: string[];
  status: SyncProposalStatus;
  emailSentAt?: string;
  emailStatus?: 'sent' | 'logged' | 'failed' | 'skipped';
  emailError?: string;
  tokenHash?: string;
  expiresAt?: string;
  createdAt?: any;
  reviewedAt?: any;
  reviewedBy?: string;
}

export interface ServiceData {
  id?: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
  order: number;
  published: boolean;
}

export interface MessageData {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  createdAt: any;
}

export interface SocialLinkData {
  id?: string;
  platform: string;
  url: string;
  icon: string;
  order: number;
  published: boolean;
}

export interface SiteSettingsData {
  id?: string;
  siteName: string;
  logoText: string;
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  maintenanceMode: boolean;
  themeColor: string;
  themeMode?: 'black' | 'dark' | 'day';
  textScale?: 'compact' | 'standard' | 'large';
  fontSizePx?: number;
  headingScale?: 'compact' | 'standard' | 'bold' | 'display';
  fontStyle?:
    | 'modern'
    | 'technical'
    | 'classic'
    | 'calibri'
    | 'cambria'
    | 'georgia'
    | 'times'
    | 'consolas'
    | 'arial'
    | 'editorial';
  textColor?: string;
  headingColor?: string;
  textEffect?:
    | 'none'
    | 'word-soft-shadow'
    | 'word-3d-shade'
    | 'word-glow'
    | 'word-gradient'
    | 'word-outline-shade'
    | 'word-emboss'
    | 'word-reflection';
  textShadowIntensity?: 'subtle' | 'medium' | 'strong';
  accentColor?: 'blue' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'rose';
  cardStyle?: 'glass' | 'solid' | 'minimal';
  enable3dBackground?: boolean;
  autoShuffle3d?: boolean;
  shuffleIntervalSec?: number;
}

export interface NavigationLink {
  id?: string;
  label: string;
  path: string;
  order: number;
  enabled: boolean;
}

export type PortfolioSectionKey =
  | 'home'
  | 'about'
  | 'education'
  | 'skills'
  | 'projects'
  | 'research'
  | 'experience'
  | 'achievements'
  | 'highlights'
  | 'contact'
  | 'user-panel';

export type HighlightCategory =
  | 'LinkedIn Post'
  | 'Research Highlight'
  | 'Credential Highlight'
  | 'Engineering Build'
  | 'Leadership & Event';

export interface HighlightData {
  id?: string;
  title: string;
  summary: string;
  postText: string;
  category: HighlightCategory;
  sourceLabel: string;
  sourceUrl?: string;
  mediaImage?: string;
  publishedDate: string;
  impressions?: string;
  reactions?: number;
  comments?: number;
  reposts?: number;
  tags: string[];
  pinned: boolean;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: any;
}

export type ExcelFontFamily =
  | 'inherit'
  | 'Calibri'
  | 'Arial'
  | 'Cambria'
  | 'Times New Roman'
  | 'Georgia'
  | 'Consolas'
  | 'Plus Jakarta Sans'
  | 'Outfit'
  | 'JetBrains Mono'
  | 'Playfair Display';

export type ExcelBorderStyle = 'none' | 'thin' | 'thick' | 'bottom' | 'double';

export interface ExcelTextFormat {
  fontFamily?: ExcelFontFamily;
  fontSize?: number; // px (e.g. 12..64)
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  uppercase?: boolean;
  align?: 'left' | 'center' | 'right' | 'justify';
  textColor?: string; // hex or 'auto'
  bgColor?: string; // hex or 'transparent'
  borderStyle?: ExcelBorderStyle;
  letterSpacing?: number; // px
  lineHeight?: number; // unitless
  textEffect?:
    | 'none'
    | 'word-soft-shadow'
    | 'word-3d-shade'
    | 'word-glow'
    | 'word-gradient'
    | 'word-outline-shade'
    | 'word-emboss'
    | 'word-reflection';
}

export interface SectionExtraBlock {
  id: string;
  heading: string;
  subheading?: string;
  bodyText: string;
  imageUrl?: string;
  imageCaption?: string;
  imagePosition?: 'top' | 'left' | 'right' | 'banner';
  headingStyle?: ExcelTextFormat;
  bodyStyle?: ExcelTextFormat;
  published: boolean;
  order: number;
}

export interface SectionCustomizationData {
  id: PortfolioSectionKey;
  customKicker?: string;
  customHeading?: string;
  customSubheading?: string;
  sectionBannerImage?: string;
  sectionBannerCaption?: string;
  headingFormat?: ExcelTextFormat;
  subheadingFormat?: ExcelTextFormat;
  bodyFormat?: ExcelTextFormat;
  extraBlocks?: SectionExtraBlock[];
  updatedAt?: any;
}

export interface ViewerEventData {
  id?: string;
  sessionId: string;
  eventType: 'visit' | 'cv_download';
  path: string;
  ip: string;
  country: string;
  countryName?: string;
  city?: string;
  region?: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer?: string;
  cvMethod?: 'pdf' | 'print' | 'uploaded_pdf';
  userAgent?: string;
  createdAt: string;
  timestamp?: any;
}


