/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { isAuthorizedAdminUser } from '../utils/adminAuth';
import {
  fetchAdminStore,
  fetchPublicCmsSnapshot,
  postAdminStoreAction,
} from '../services/freeStoreClient';
import {
  decodeHtmlEntities,
  dedupeKey,
  isPlaceholderOrAiImage,
  normalizeRealMediaUrl,
} from '../utils/mediaUrl';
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
  MessageData,
  SocialLinkData,
  SiteSettingsData,
  PortfolioSectionKey,
  SectionCustomizationData,
  SyncSettingsData,
  SyncProposalData,
  ViewerEventData,
} from '../types';
import {
  initialProfile,
  initialHero,
  initialEducation,
  initialSkills,
  initialProjects,
  initialResearch,
  initialExperience,
  initialCertificates,
  initialAchievements,
  initialResume,
  initialServices,
  initialSocialLinks,
  initialSiteSettings,
} from '../data/seedData';

interface CmsSnapshotShape {
  profile: ProfileData | null;
  hero: HeroData | null;
  education: EducationData[];
  skills: SkillData[];
  projects: ProjectData[];
  research: ResearchData[];
  experience: ExperienceData[];
  certificates: CertificateData[];
  achievements: AchievementData[];
  resume: ResumeData | null;
  services: ServiceData[];
  socialLinks: SocialLinkData[];
  siteSettings: SiteSettingsData | null;
  sectionCustomizations: Partial<Record<PortfolioSectionKey, SectionCustomizationData>>;
}

interface PortfolioContextType {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  loading: boolean;
  storageMode: 'vercel-blob' | 'local-default';
  refreshingAdmin: boolean;
  profile: ProfileData | null;
  hero: HeroData | null;
  education: EducationData[];
  skills: SkillData[];
  projects: ProjectData[];
  research: ResearchData[];
  experience: ExperienceData[];
  certificates: CertificateData[];
  achievements: AchievementData[];
  resume: ResumeData | null;
  services: ServiceData[];
  messages: MessageData[];
  socialLinks: SocialLinkData[];
  siteSettings: SiteSettingsData | null;
  sectionCustomizations: Partial<Record<PortfolioSectionKey, SectionCustomizationData>>;
  syncSettings: SyncSettingsData | null;
  syncProposals: SyncProposalData[];
  viewers: ViewerEventData[];
  loginAdmin: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  seedDataNow: () => Promise<void>;
  refreshAdminStore: () => Promise<void>;
  // CRUD operations
  updateProfile: (data: Partial<ProfileData>) => Promise<void>;
  updateHero: (data: Partial<HeroData>) => Promise<void>;
  updateResume: (data: Partial<ResumeData>) => Promise<void>;
  updateSiteSettings: (data: Partial<SiteSettingsData>) => Promise<void>;
  saveSectionCustomization: (
    sectionId: PortfolioSectionKey,
    data: Partial<SectionCustomizationData>
  ) => Promise<void>;
  resetSectionCustomization: (sectionId: PortfolioSectionKey) => Promise<void>;

  addEducation: (data: Omit<EducationData, 'id'>) => Promise<void>;
  updateEducation: (id: string, data: Partial<EducationData>) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;

  addSkill: (data: Omit<SkillData, 'id'>) => Promise<void>;
  updateSkill: (id: string, data: Partial<SkillData>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;

  addProject: (data: ProjectData) => Promise<void>;
  updateProject: (slug: string, data: Partial<ProjectData>) => Promise<void>;
  deleteProject: (slug: string) => Promise<void>;

  addResearch: (data: Omit<ResearchData, 'id'>) => Promise<void>;
  updateResearch: (id: string, data: Partial<ResearchData>) => Promise<void>;
  deleteResearch: (id: string) => Promise<void>;

  addExperience: (data: Omit<ExperienceData, 'id'>) => Promise<void>;
  updateExperience: (id: string, data: Partial<ExperienceData>) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;

  addCertificate: (data: Omit<CertificateData, 'id'>) => Promise<void>;
  updateCertificate: (id: string, data: Partial<CertificateData>) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;

  addAchievement: (data: Omit<AchievementData, 'id'>) => Promise<void>;
  updateAchievement: (id: string, data: Partial<AchievementData>) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;

  addService: (data: Omit<ServiceData, 'id'>) => Promise<void>;
  updateService: (id: string, data: Partial<ServiceData>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;

  addSocialLink: (data: Omit<SocialLinkData, 'id'>) => Promise<void>;
  updateSocialLink: (id: string, data: Partial<SocialLinkData>) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;

  sendMessage: (data: Omit<MessageData, 'id' | 'createdAt' | 'read' | 'archived'>) => Promise<void>;
  updateMessageStatus: (id: string, read: boolean, archived: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;

  updateSyncSettings: (data: Partial<SyncSettingsData>) => Promise<void>;
  addSyncProposal: (data: Omit<SyncProposalData, 'id'> & { id?: string }) => Promise<string>;
  updateSyncProposal: (id: string, data: Partial<SyncProposalData>) => Promise<void>;
  deleteSyncProposal: (id: string) => Promise<void>;
  applySyncProposal: (proposal: SyncProposalData) => Promise<void>;
  deleteViewerEvent: (id: string) => Promise<void>;
  clearAllViewers: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}

function sortByOrder<T extends { order?: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function sanitizeImageUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (!trimmed || isPlaceholderOrAiImage(trimmed)) return '';
  return normalizeRealMediaUrl(trimmed);
}

function normalizeDoiKey(doi?: string | null): string {
  const raw = String(doi || '').trim().toLowerCase();
  if (!raw) return '';
  return raw.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
}

function sanitizeAndDedupeProjects(list: ProjectData[]): ProjectData[] {
  const seenKeys = new Map<string, number>();
  const out: ProjectData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const cleanSlug = String(raw.slug || '').trim().toLowerCase();
    const cleanCover = sanitizeImageUrl(raw.coverImage);
    const cleanGallery = Array.isArray(raw.galleryImages)
      ? raw.galleryImages.map((g) => sanitizeImageUrl(g)).filter(Boolean)
      : [];
    const item: ProjectData = {
      ...raw,
      title: cleanTitle || raw.title,
      coverImage: cleanCover,
      galleryImages: cleanGallery,
    };
    const keys = [cleanSlug ? `slug:${cleanSlug}` : '', dedupeKey(cleanTitle) ? `t:${dedupeKey(cleanTitle)}` : ''].filter(Boolean);
    const existingIdx = keys.map((k) => seenKeys.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        coverImage: prev.coverImage || item.coverImage,
        galleryImages: prev.galleryImages?.length ? prev.galleryImages : item.galleryImages,
        liveDemoUrl: prev.liveDemoUrl || item.liveDemoUrl,
        githubUrl: prev.githubUrl || item.githubUrl,
      };
      keys.forEach((k) => seenKeys.set(k, existingIdx));
    } else {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seenKeys.set(k, idx));
    }
  }
  return sortByOrder(out);
}

const REMOVED_FAKE_RESEARCH_KEYS = new Set([
  'integration of smart microgrids and renewable energy sources in urban power distribution',
]);

function sanitizeAndDedupeResearch(list: ResearchData[]): ResearchData[] {
  const seenKeys = new Map<string, number>();
  const out: ResearchData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const titleKey = dedupeKey(cleanTitle);
    if (REMOVED_FAKE_RESEARCH_KEYS.has(titleKey)) {
      continue;
    }
    const cleanAbstract = decodeHtmlEntities(raw.abstract);
    const cleanDoi = String(raw.doi || '').trim();
    const doiKey = normalizeDoiKey(cleanDoi);
    const cleanCover = sanitizeImageUrl(raw.coverImage);
    const item: ResearchData = {
      ...raw,
      id: raw.id || `res_${titleKey.slice(0, 24) || out.length}`,
      title: cleanTitle,
      abstract: cleanAbstract,
      doi: cleanDoi,
      coverImage: cleanCover,
    };
    const keys = [doiKey ? `doi:${doiKey}` : '', titleKey ? `t:${titleKey}` : ''].filter(Boolean);
    const existingIdx = keys.map((k) => seenKeys.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      const prevAuthors = String(prev.authors || '').trim();
      const nextAuthors = String(item.authors || '').trim();
      const bestAuthors = nextAuthors.length > prevAuthors.length ? nextAuthors : prevAuthors;
      const bestExternalUrl =
        (prev.externalUrl && prev.externalUrl.includes('researchgate.net') ? prev.externalUrl : '') ||
        (item.externalUrl && item.externalUrl.includes('researchgate.net') ? item.externalUrl : '') ||
        prev.externalUrl ||
        item.externalUrl;
      // Prefer richer fields while keeping a single unified entry
      out[existingIdx] = {
        ...prev,
        title: prev.title.length >= item.title.length ? prev.title : item.title,
        abstract: prev.abstract.length >= item.abstract.length ? prev.abstract : item.abstract,
        authors: bestAuthors,
        doi: prev.doi || item.doi,
        pdfUrl: prev.pdfUrl || item.pdfUrl,
        externalUrl: bestExternalUrl,
        coverImage: prev.coverImage || item.coverImage,
        journalOrConference:
          prev.journalOrConference && prev.journalOrConference !== 'CrossRef / Scholarly Publication'
            ? prev.journalOrConference
            : item.journalOrConference || prev.journalOrConference,
        publicationDate:
          prev.publicationDate && prev.publicationDate.length > 4
            ? prev.publicationDate
            : item.publicationDate || prev.publicationDate,
        published: Boolean(prev.published || item.published),
      };
      keys.forEach((k) => seenKeys.set(k, existingIdx));
    } else {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seenKeys.set(k, idx));
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeCertificates(list: CertificateData[]): CertificateData[] {
  const seen = new Map<string, number>();
  const out: CertificateData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const key = dedupeKey(cleanTitle);
    const item: CertificateData = {
      ...raw,
      title: cleanTitle,
      certificateImage: sanitizeImageUrl(raw.certificateImage),
    };
    const existingIdx = key ? seen.get(key) : undefined;
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        certificateImage: prev.certificateImage || item.certificateImage,
        verificationUrl: prev.verificationUrl || item.verificationUrl,
      };
    } else {
      const idx = out.push(item) - 1;
      if (key) seen.set(key, idx);
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeAchievements(list: AchievementData[]): AchievementData[] {
  const seen = new Map<string, number>();
  const out: AchievementData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const key = dedupeKey(cleanTitle);
    const item: AchievementData = {
      ...raw,
      title: cleanTitle,
      badgeImage: sanitizeImageUrl(raw.badgeImage),
    };
    const existingIdx = key ? seen.get(key) : undefined;
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        badgeImage: prev.badgeImage || item.badgeImage,
      };
    } else {
      const idx = out.push(item) - 1;
      if (key) seen.set(key, idx);
    }
  }
  return sortByOrder(out);
}

function dedupeSimple<T extends { order?: number }>(
  list: T[],
  getKey: (item: T) => string
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of list) {
    const k = getKey(item);
    if (k && seen.has(k)) continue;
    if (k) seen.add(k);
    out.push(item);
  }
  return sortByOrder(out);
}

function getCreatedTimestamp(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'string' || typeof value === 'number') {
    const t = new Date(value).getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [storageMode, setStorageMode] = useState<'vercel-blob' | 'local-default'>('vercel-blob');
  const [refreshingAdmin, setRefreshingAdmin] = useState<boolean>(false);

  const [profile, setProfile] = useState<ProfileData | null>(initialProfile);
  const [hero, setHero] = useState<HeroData | null>(initialHero);
  const [education, setEducation] = useState<EducationData[]>(initialEducation);
  const [skills, setSkills] = useState<SkillData[]>(initialSkills);
  const [projects, setProjects] = useState<ProjectData[]>(initialProjects);
  const [research, setResearch] = useState<ResearchData[]>(initialResearch);
  const [experience, setExperience] = useState<ExperienceData[]>(initialExperience);
  const [certificates, setCertificates] = useState<CertificateData[]>(initialCertificates);
  const [achievements, setAchievements] = useState<AchievementData[]>(initialAchievements);
  const [resume, setResume] = useState<ResumeData | null>(initialResume);
  const [services, setServices] = useState<ServiceData[]>(initialServices);
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinkData[]>(initialSocialLinks);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData | null>(initialSiteSettings);
  const [sectionCustomizations, setSectionCustomizations] = useState<
    Partial<Record<PortfolioSectionKey, SectionCustomizationData>>
  >({});
  const [syncSettings, setSyncSettings] = useState<SyncSettingsData | null>(null);
  const [syncProposals, setSyncProposals] = useState<SyncProposalData[]>([]);
  const [viewers, setViewers] = useState<ViewerEventData[]>([]);

  // Mirror of latest CMS snapshot to avoid stale closures during sequential edits
  const cmsRef = useRef<CmsSnapshotShape>({
    profile: initialProfile,
    hero: initialHero,
    education: initialEducation,
    skills: initialSkills,
    projects: initialProjects,
    research: initialResearch,
    experience: initialExperience,
    certificates: initialCertificates,
    achievements: initialAchievements,
    resume: initialResume,
    services: initialServices,
    socialLinks: initialSocialLinks,
    siteSettings: initialSiteSettings,
    sectionCustomizations: {},
  });

  const applyCmsSnapshot = useCallback((raw: Record<string, unknown> | null) => {
    if (!raw || typeof raw !== 'object') return;
    const next = { ...cmsRef.current };

    if (raw.profile && typeof raw.profile === 'object') {
      next.profile = { ...(initialProfile as ProfileData), ...(raw.profile as Partial<ProfileData>) };
      setProfile(next.profile);
    }
    if (raw.hero && typeof raw.hero === 'object') {
      next.hero = { ...(initialHero as HeroData), ...(raw.hero as Partial<HeroData>) };
      setHero(next.hero);
    }
    if (raw.resume && typeof raw.resume === 'object') {
      next.resume = { ...(initialResume as ResumeData), ...(raw.resume as Partial<ResumeData>) };
      setResume(next.resume);
    }
    if (raw.siteSettings && typeof raw.siteSettings === 'object') {
      next.siteSettings = {
        ...(initialSiteSettings as SiteSettingsData),
        ...(raw.siteSettings as Partial<SiteSettingsData>),
      };
      setSiteSettings(next.siteSettings);
    }
    if (Array.isArray(raw.education)) {
      next.education = dedupeSimple(
        raw.education as EducationData[],
        (e) => dedupeKey(`${e.degree}|${e.institution}`)
      );
      setEducation(next.education);
    }
    if (Array.isArray(raw.skills)) {
      next.skills = dedupeSimple(
        raw.skills as SkillData[],
        (s) => dedupeKey(s.name)
      );
      setSkills(next.skills);
    }
    if (Array.isArray(raw.projects)) {
      next.projects = sanitizeAndDedupeProjects(raw.projects as ProjectData[]);
      setProjects(next.projects);
    }
    if (Array.isArray(raw.research)) {
      next.research = sanitizeAndDedupeResearch(raw.research as ResearchData[]);
      setResearch(next.research);
    }
    if (Array.isArray(raw.experience)) {
      next.experience = dedupeSimple(
        raw.experience as ExperienceData[],
        (e) => dedupeKey(`${e.position}|${e.organization}`)
      );
      setExperience(next.experience);
    }
    if (Array.isArray(raw.certificates)) {
      next.certificates = sanitizeAndDedupeCertificates(raw.certificates as CertificateData[]);
      setCertificates(next.certificates);
    }
    if (Array.isArray(raw.achievements)) {
      next.achievements = sanitizeAndDedupeAchievements(raw.achievements as AchievementData[]);
      setAchievements(next.achievements);
    }
    if (Array.isArray(raw.services)) {
      next.services = sortByOrder(raw.services as ServiceData[]);
      setServices(next.services);
    }
    if (Array.isArray(raw.socialLinks)) {
      next.socialLinks = sortByOrder(raw.socialLinks as SocialLinkData[]);
      setSocialLinks(next.socialLinks);
    }
    if (raw.sectionCustomizations && typeof raw.sectionCustomizations === 'object') {
      next.sectionCustomizations = raw.sectionCustomizations as Partial<
        Record<PortfolioSectionKey, SectionCustomizationData>
      >;
      setSectionCustomizations(next.sectionCustomizations);
    }

    cmsRef.current = next;
  }, []);

  const persistCmsSnapshot = useCallback(async (patch: Partial<CmsSnapshotShape>) => {
    const next: CmsSnapshotShape = { ...cmsRef.current, ...patch };
    cmsRef.current = next;
    await postAdminStoreAction('cms.save', { data: patch as Record<string, unknown> });
  }, []);

  const loadAdminBundle = useCallback(async () => {
    setRefreshingAdmin(true);
    try {
      const bundle = await fetchAdminStore();
      setStorageMode('vercel-blob');
      const sortedMessages = [...(bundle.messages || [])].sort(
        (a, b) => getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt)
      );
      const sortedProposals = [...(bundle.syncProposals || [])].sort(
        (a, b) => getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt)
      );
      const sortedViewers = [...(bundle.viewers || [])].sort(
        (a, b) => getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt)
      );
      setMessages(sortedMessages);
      setSyncProposals(sortedProposals);
      setViewers(sortedViewers);
      if (bundle.syncSettings) {
        setSyncSettings(bundle.syncSettings);
      }
      if (bundle.cmsSnapshot) {
        applyCmsSnapshot(bundle.cmsSnapshot);
      }
    } catch (err) {
      console.warn('Admin store fetch note:', err);
      setStorageMode('local-default');
    } finally {
      setRefreshingAdmin(false);
    }
  }, [applyCmsSnapshot]);

  // Public content load from free Vercel Blob API (no auth required, zero Firestore 404s)
  useEffect(() => {
    let active = true;
    fetchPublicCmsSnapshot()
      .then((snapshot) => {
        if (!active) return;
        if (snapshot) {
          setStorageMode('vercel-blob');
          applyCmsSnapshot(snapshot);
        }
      })
      .catch(() => {
        // Gracefully stay on seedData defaults
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyCmsSnapshot]);

  // Auth listener (Firebase Spark Auth — 100% free)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      const authorized = isAuthorizedAdminUser(currentUser);
      setIsAdmin(authorized);
      setAuthReady(true);

      if (authorized) {
        void loadAdminBundle();
      } else {
        setMessages([]);
        setSyncSettings(null);
        setSyncProposals([]);
        setViewers([]);
      }
    });

    return () => unsubscribeAuth();
  }, [loadAdminBundle]);

  useEffect(() => {
    getRedirectResult(auth).catch((error) => {
      console.error('Redirect sign-in result error:', error);
    });
  }, []);

  const loginAdmin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logoutAdmin = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  };

  const seedDataNow = async () => {
    await persistCmsSnapshot(cmsRef.current);
  };

  const refreshAdminStore = useCallback(async () => {
    if (!isAuthorizedAdminUser(auth.currentUser)) return;
    await loadAdminBundle();
  }, [loadAdminBundle]);

  // Core CMS CRUD Implementations (saved to FREE Private Vercel Blob)
  const updateProfile = async (data: Partial<ProfileData>) => {
    const nextProfile: ProfileData = {
      ...(cmsRef.current.profile || initialProfile),
      ...stripUndefined(data as Record<string, unknown>),
      updatedAt: new Date().toISOString(),
    };
    setProfile(nextProfile);
    await persistCmsSnapshot({ profile: nextProfile });
  };

  const updateHero = async (data: Partial<HeroData>) => {
    const nextHero: HeroData = {
      ...(cmsRef.current.hero || initialHero),
      ...stripUndefined(data as Record<string, unknown>),
      updatedAt: new Date().toISOString(),
    };
    setHero(nextHero);
    await persistCmsSnapshot({ hero: nextHero });
  };

  const updateResume = async (data: Partial<ResumeData>) => {
    const nextResume: ResumeData = {
      ...(cmsRef.current.resume || initialResume),
      ...stripUndefined(data as Record<string, unknown>),
    };
    setResume(nextResume);
    await persistCmsSnapshot({ resume: nextResume });
  };

  const updateSiteSettings = async (data: Partial<SiteSettingsData>) => {
    const nextSettings: SiteSettingsData = {
      ...(cmsRef.current.siteSettings || initialSiteSettings),
      ...stripUndefined(data as Record<string, unknown>),
    };
    setSiteSettings(nextSettings);
    await persistCmsSnapshot({ siteSettings: nextSettings });
  };

  const saveSectionCustomization = async (
    sectionId: PortfolioSectionKey,
    data: Partial<SectionCustomizationData>
  ) => {
    const payload: SectionCustomizationData = {
      ...cmsRef.current.sectionCustomizations[sectionId],
      ...stripUndefined(data as Record<string, unknown>),
      id: sectionId,
      updatedAt: new Date().toISOString(),
    };
    const nextMap = { ...cmsRef.current.sectionCustomizations, [sectionId]: payload };
    setSectionCustomizations(nextMap);
    await persistCmsSnapshot({ sectionCustomizations: nextMap });
  };

  const resetSectionCustomization = async (sectionId: PortfolioSectionKey) => {
    const nextMap = { ...cmsRef.current.sectionCustomizations };
    delete nextMap[sectionId];
    setSectionCustomizations(nextMap);
    await persistCmsSnapshot({ sectionCustomizations: nextMap });
  };

  // Education CRUD
  const addEducation = async (data: Omit<EducationData, 'id'>) => {
    const item: EducationData = {
      ...data,
      id: generateId('edu'),
      createdAt: new Date().toISOString(),
    };
    const next = dedupeSimple(
      [...cmsRef.current.education, item],
      (e) => dedupeKey(`${e.degree}|${e.institution}`)
    );
    setEducation(next);
    await persistCmsSnapshot({ education: next });
  };
  const updateEducation = async (id: string, data: Partial<EducationData>) => {
    const next = dedupeSimple(
      cmsRef.current.education.map((item) => (item.id === id ? { ...item, ...data } : item)),
      (e) => dedupeKey(`${e.degree}|${e.institution}`)
    );
    setEducation(next);
    await persistCmsSnapshot({ education: next });
  };
  const deleteEducation = async (id: string) => {
    const next = cmsRef.current.education.filter((item) => item.id !== id);
    setEducation(next);
    await persistCmsSnapshot({ education: next });
  };

  // Skill CRUD
  const addSkill = async (data: Omit<SkillData, 'id'>) => {
    const item: SkillData = { ...data, id: generateId('skill') };
    const next = dedupeSimple(
      [...cmsRef.current.skills, item],
      (s) => dedupeKey(s.name)
    );
    setSkills(next);
    await persistCmsSnapshot({ skills: next });
  };
  const updateSkill = async (id: string, data: Partial<SkillData>) => {
    const next = dedupeSimple(
      cmsRef.current.skills.map((item) => (item.id === id ? { ...item, ...data } : item)),
      (s) => dedupeKey(s.name)
    );
    setSkills(next);
    await persistCmsSnapshot({ skills: next });
  };
  const deleteSkill = async (id: string) => {
    const next = cmsRef.current.skills.filter((item) => item.id !== id);
    setSkills(next);
    await persistCmsSnapshot({ skills: next });
  };

  // Project CRUD
  const addProject = async (data: ProjectData) => {
    const item: ProjectData = {
      ...data,
      id: data.id || data.slug,
      coverImage: sanitizeImageUrl(data.coverImage),
      galleryImages: Array.isArray(data.galleryImages)
        ? data.galleryImages.map((g) => sanitizeImageUrl(g)).filter(Boolean)
        : [],
      createdAt: new Date().toISOString(),
    };
    const next = sanitizeAndDedupeProjects([
      ...cmsRef.current.projects.filter((p) => p.slug !== data.slug),
      item,
    ]);
    setProjects(next);
    await persistCmsSnapshot({ projects: next });
  };
  const updateProject = async (slug: string, data: Partial<ProjectData>) => {
    const next = sanitizeAndDedupeProjects(
      cmsRef.current.projects.map((item) => (item.slug === slug ? { ...item, ...data } : item))
    );
    setProjects(next);
    await persistCmsSnapshot({ projects: next });
  };
  const deleteProject = async (slug: string) => {
    const next = cmsRef.current.projects.filter((item) => item.slug !== slug);
    setProjects(next);
    await persistCmsSnapshot({ projects: next });
  };

  // Research CRUD
  const addResearch = async (data: Omit<ResearchData, 'id'>) => {
    const item: ResearchData = {
      ...data,
      id: generateId('res'),
      title: decodeHtmlEntities(data.title),
      abstract: decodeHtmlEntities(data.abstract),
      coverImage: sanitizeImageUrl(data.coverImage),
      createdAt: new Date().toISOString(),
    };
    const next = sanitizeAndDedupeResearch([...cmsRef.current.research, item]);
    setResearch(next);
    await persistCmsSnapshot({ research: next });
  };
  const updateResearch = async (id: string, data: Partial<ResearchData>) => {
    const next = sanitizeAndDedupeResearch(
      cmsRef.current.research.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    setResearch(next);
    await persistCmsSnapshot({ research: next });
  };
  const deleteResearch = async (id: string) => {
    const next = cmsRef.current.research.filter((item) => item.id !== id);
    setResearch(next);
    await persistCmsSnapshot({ research: next });
  };

  // Experience CRUD
  const addExperience = async (data: Omit<ExperienceData, 'id'>) => {
    const item: ExperienceData = { ...data, id: generateId('exp') };
    const next = dedupeSimple(
      [...cmsRef.current.experience, item],
      (e) => dedupeKey(`${e.position}|${e.organization}`)
    );
    setExperience(next);
    await persistCmsSnapshot({ experience: next });
  };
  const updateExperience = async (id: string, data: Partial<ExperienceData>) => {
    const next = dedupeSimple(
      cmsRef.current.experience.map((item) => (item.id === id ? { ...item, ...data } : item)),
      (e) => dedupeKey(`${e.position}|${e.organization}`)
    );
    setExperience(next);
    await persistCmsSnapshot({ experience: next });
  };
  const deleteExperience = async (id: string) => {
    const next = cmsRef.current.experience.filter((item) => item.id !== id);
    setExperience(next);
    await persistCmsSnapshot({ experience: next });
  };

  // Certificate CRUD
  const addCertificate = async (data: Omit<CertificateData, 'id'>) => {
    const item: CertificateData = {
      ...data,
      id: generateId('cert'),
      certificateImage: sanitizeImageUrl(data.certificateImage),
    };
    const next = sanitizeAndDedupeCertificates([...cmsRef.current.certificates, item]);
    setCertificates(next);
    await persistCmsSnapshot({ certificates: next });
  };
  const updateCertificate = async (id: string, data: Partial<CertificateData>) => {
    const next = sanitizeAndDedupeCertificates(
      cmsRef.current.certificates.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    setCertificates(next);
    await persistCmsSnapshot({ certificates: next });
  };
  const deleteCertificate = async (id: string) => {
    const next = cmsRef.current.certificates.filter((item) => item.id !== id);
    setCertificates(next);
    await persistCmsSnapshot({ certificates: next });
  };

  // Achievement CRUD
  const addAchievement = async (data: Omit<AchievementData, 'id'>) => {
    const item: AchievementData = {
      ...data,
      id: generateId('ach'),
      badgeImage: sanitizeImageUrl(data.badgeImage),
    };
    const next = sanitizeAndDedupeAchievements([...cmsRef.current.achievements, item]);
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };
  const updateAchievement = async (id: string, data: Partial<AchievementData>) => {
    const next = sanitizeAndDedupeAchievements(
      cmsRef.current.achievements.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };
  const deleteAchievement = async (id: string) => {
    const next = cmsRef.current.achievements.filter((item) => item.id !== id);
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };

  // Service CRUD
  const addService = async (data: Omit<ServiceData, 'id'>) => {
    const item: ServiceData = { ...data, id: generateId('svc') };
    const next = sortByOrder([...cmsRef.current.services, item]);
    setServices(next);
    await persistCmsSnapshot({ services: next });
  };
  const updateService = async (id: string, data: Partial<ServiceData>) => {
    const next = sortByOrder(
      cmsRef.current.services.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    setServices(next);
    await persistCmsSnapshot({ services: next });
  };
  const deleteService = async (id: string) => {
    const next = cmsRef.current.services.filter((item) => item.id !== id);
    setServices(next);
    await persistCmsSnapshot({ services: next });
  };

  // Social Link CRUD
  const addSocialLink = async (data: Omit<SocialLinkData, 'id'>) => {
    const item: SocialLinkData = { ...data, id: generateId('soc') };
    const next = sortByOrder([...cmsRef.current.socialLinks, item]);
    setSocialLinks(next);
    await persistCmsSnapshot({ socialLinks: next });
  };
  const updateSocialLink = async (id: string, data: Partial<SocialLinkData>) => {
    const next = sortByOrder(
      cmsRef.current.socialLinks.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    setSocialLinks(next);
    await persistCmsSnapshot({ socialLinks: next });
  };
  const deleteSocialLink = async (id: string) => {
    const next = cmsRef.current.socialLinks.filter((item) => item.id !== id);
    setSocialLinks(next);
    await persistCmsSnapshot({ socialLinks: next });
  };

  // Message Actions (Public submission is persisted & emailed via POST /api/contact)
  const sendMessage = async (
    data: Omit<MessageData, 'id' | 'createdAt' | 'read' | 'archived'>
  ) => {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || out.ok === false) {
      throw new Error(out.error || `Message submission failed (${res.status}).`);
    }
  };

  const updateMessageStatus = async (id: string, read: boolean, archived: boolean) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read, archived } : m)));
    const result = await postAdminStoreAction<{ messages?: MessageData[] }>('messages.update', {
      id,
      read,
      archived,
    });
    if (Array.isArray(result.messages)) setMessages(result.messages);
  };

  const deleteMessage = async (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    const result = await postAdminStoreAction<{ messages?: MessageData[] }>('messages.delete', {
      id,
    });
    if (Array.isArray(result.messages)) setMessages(result.messages);
  };

  // LinkedIn & ResearchGate Sync Actions (Admin Only, stored in private Vercel Blob)
  const updateSyncSettings = async (data: Partial<SyncSettingsData>) => {
    const clean = stripUndefined({
      ...(syncSettings || {}),
      ...data,
    } as Record<string, unknown>);
    const result = await postAdminStoreAction<{ syncSettings?: SyncSettingsData }>(
      'syncSettings.save',
      { data: clean }
    );
    if (result.syncSettings) {
      setSyncSettings(result.syncSettings);
    } else {
      setSyncSettings(clean as unknown as SyncSettingsData);
    }
  };

  const addSyncProposal = async (
    data: Omit<SyncProposalData, 'id'> & { id?: string }
  ): Promise<string> => {
    const clean = stripUndefined({
      ...data,
      createdAt: new Date().toISOString(),
    } as Record<string, unknown>);
    const result = await postAdminStoreAction<{
      id: string;
      syncProposals?: SyncProposalData[];
    }>('syncProposals.add', { data: clean });
    if (Array.isArray(result.syncProposals)) {
      setSyncProposals(result.syncProposals);
    }
    return result.id;
  };

  const updateSyncProposal = async (id: string, data: Partial<SyncProposalData>) => {
    const clean = stripUndefined(data as Record<string, unknown>);
    setSyncProposals((prev) => prev.map((p) => (p.id === id ? { ...p, ...clean } : p)));
    const result = await postAdminStoreAction<{ syncProposals?: SyncProposalData[] }>(
      'syncProposals.update',
      { id, data: clean }
    );
    if (Array.isArray(result.syncProposals)) {
      setSyncProposals(result.syncProposals);
    }
  };

  const deleteSyncProposal = async (id: string) => {
    setSyncProposals((prev) => prev.filter((p) => p.id !== id));
    const result = await postAdminStoreAction<{ syncProposals?: SyncProposalData[] }>(
      'syncProposals.delete',
      { id }
    );
    if (Array.isArray(result.syncProposals)) {
      setSyncProposals(result.syncProposals);
    }
  };

  const deleteViewerEvent = async (id: string) => {
    setViewers((prev) => prev.filter((v) => v.id !== id));
    const result = await postAdminStoreAction<{ viewers?: ViewerEventData[] }>('viewers.delete', {
      id,
    });
    if (Array.isArray(result.viewers)) {
      setViewers(result.viewers);
    }
  };

  const clearAllViewers = async () => {
    setViewers([]);
    await postAdminStoreAction('viewers.clear');
  };

  const applySyncProposal = async (proposal: SyncProposalData) => {
    const payload = proposal.proposedData || {};
    switch (proposal.targetSection) {
      case 'profile':
        await updateProfile(payload);
        break;
      case 'experience':
        await addExperience({
          position: String(payload.position || proposal.title),
          organization: String(payload.organization || ''),
          employmentType: String(payload.employmentType || 'Role'),
          startDate: String(payload.startDate || ''),
          endDate: String(payload.endDate || 'Present'),
          current: Boolean(payload.current),
          description: String(payload.description || ''),
          skillsGained: Array.isArray(payload.skillsGained) ? payload.skillsGained.map(String) : [],
          order:
            typeof payload.order === 'number'
              ? payload.order
              : cmsRef.current.experience.length + 1,
          published: true,
        });
        break;
      case 'education':
        await addEducation({
          institution: String(payload.institution || ''),
          degree: String(payload.degree || proposal.title),
          department: String(payload.department || ''),
          startDate: String(payload.startDate || ''),
          endDate: String(payload.endDate || 'Present'),
          current: Boolean(payload.current),
          description: String(payload.description || ''),
          achievements: Array.isArray(payload.achievements) ? payload.achievements.map(String) : [],
          order:
            typeof payload.order === 'number'
              ? payload.order
              : cmsRef.current.education.length + 1,
          published: true,
        });
        break;
      case 'skills':
        await addSkill({
          name: String(payload.name || proposal.title),
          category: (payload.category as any) || 'Electrical Engineering',
          description: String(payload.description || ''),
          icon: String(payload.icon || 'Cpu'),
          proficiencyLabel: String(payload.proficiencyLabel || 'Proficient'),
          order:
            typeof payload.order === 'number' ? payload.order : cmsRef.current.skills.length + 1,
          published: true,
        });
        break;
      case 'research':
        await addResearch({
          title: String(payload.title || proposal.title),
          abstract: String(payload.abstract || ''),
          researchArea: String(payload.researchArea || 'Electrical & Electronic Engineering'),
          authors: String(payload.authors || cmsRef.current.profile?.fullName || 'Muhib Ibn Shams'),
          journalOrConference: String(payload.journalOrConference || 'Publication'),
          publicationDate: String(payload.publicationDate || ''),
          doi: payload.doi ? String(payload.doi) : '',
          pdfUrl: payload.pdfUrl ? String(payload.pdfUrl) : '',
          externalUrl: payload.externalUrl ? String(payload.externalUrl) : proposal.sourceUrl || '',
          published: true,
          order:
            typeof payload.order === 'number' ? payload.order : cmsRef.current.research.length + 1,
        });
        break;
      case 'certificates':
        await addCertificate({
          title: String(payload.title || proposal.title),
          issuingOrganization: String(payload.issuingOrganization || ''),
          issueDate: String(payload.issueDate || ''),
          certificateImage: String(payload.certificateImage || ''),
          verificationUrl: payload.verificationUrl ? String(payload.verificationUrl) : '',
          description: String(payload.description || ''),
          order:
            typeof payload.order === 'number'
              ? payload.order
              : cmsRef.current.certificates.length + 1,
          published: true,
        });
        break;
      case 'achievements':
        await addAchievement({
          title: String(payload.title || proposal.title),
          organization: String(payload.organization || ''),
          date: String(payload.date || ''),
          description: String(payload.description || ''),
          badgeImage: payload.badgeImage ? String(payload.badgeImage) : '',
          order:
            typeof payload.order === 'number'
              ? payload.order
              : cmsRef.current.achievements.length + 1,
          published: true,
        });
        break;
      case 'projects': {
        const slug =
          String(payload.slug || proposal.title)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `proj-${Date.now()}`;
        await addProject({
          title: String(payload.title || proposal.title),
          slug,
          shortDescription: String(payload.shortDescription || ''),
          fullDescription: String(payload.fullDescription || ''),
          coverImage: String(payload.coverImage || ''),
          galleryImages: Array.isArray(payload.galleryImages)
            ? payload.galleryImages.map(String)
            : [],
          category: String(payload.category || 'Engineering'),
          technologies: Array.isArray(payload.technologies) ? payload.technologies.map(String) : [],
          hardwareComponents: Array.isArray(payload.hardwareComponents)
            ? payload.hardwareComponents.map(String)
            : [],
          softwareTools: Array.isArray(payload.softwareTools)
            ? payload.softwareTools.map(String)
            : [],
          objectives: String(payload.objectives || ''),
          implementationDetails: String(payload.implementationDetails || ''),
          results: String(payload.results || ''),
          liveDemoUrl: payload.liveDemoUrl ? String(payload.liveDemoUrl) : '',
          githubUrl: payload.githubUrl ? String(payload.githubUrl) : '',
          videoUrl: payload.videoUrl ? String(payload.videoUrl) : '',
          featured: false,
          published: true,
          order:
            typeof payload.order === 'number' ? payload.order : cmsRef.current.projects.length + 1,
        });
        break;
      }
      default:
        break;
    }

    if (proposal.id) {
      await updateSyncProposal(proposal.id, {
        status: 'applied',
        reviewedAt: new Date().toISOString(),
        reviewedBy: user?.email || 'admin',
      });
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        user,
        isAdmin,
        authReady,
        loading,
        storageMode,
        refreshingAdmin,
        profile,
        hero,
        education,
        skills,
        projects,
        research,
        experience,
        certificates,
        achievements,
        resume,
        services,
        messages,
        socialLinks,
        siteSettings,
        sectionCustomizations,
        syncSettings,
        syncProposals,
        viewers,
        loginAdmin,
        logoutAdmin,
        seedDataNow,
        refreshAdminStore,
        updateProfile,
        updateHero,
        updateResume,
        updateSiteSettings,
        saveSectionCustomization,
        resetSectionCustomization,
        addEducation,
        updateEducation,
        deleteEducation,
        addSkill,
        updateSkill,
        deleteSkill,
        addProject,
        updateProject,
        deleteProject,
        addResearch,
        updateResearch,
        deleteResearch,
        addExperience,
        updateExperience,
        deleteExperience,
        addCertificate,
        updateCertificate,
        deleteCertificate,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        addService,
        updateService,
        deleteService,
        addSocialLink,
        updateSocialLink,
        deleteSocialLink,
        sendMessage,
        updateMessageStatus,
        deleteMessage,
        updateSyncSettings,
        addSyncProposal,
        updateSyncProposal,
        deleteSyncProposal,
        applySyncProposal,
        deleteViewerEvent,
        clearAllViewers,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
