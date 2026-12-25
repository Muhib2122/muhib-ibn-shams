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
  canonicalCertificateKeys,
  canonicalEducationKeys,
  canonicalExperienceKeys,
  canonicalHighlightKeys,
  canonicalProjectKeys,
  canonicalSkillKey,
  decodeHtmlEntities,
  dedupeKey,
  extractGoogleDriveFileId,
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
  HighlightData,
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
  initialHighlights,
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
  highlights: HighlightData[];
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
  highlights: HighlightData[];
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

  addHighlight: (data: Omit<HighlightData, 'id'>) => Promise<void>;
  updateHighlight: (id: string, data: Partial<HighlightData>) => Promise<void>;
  deleteHighlight: (id: string) => Promise<void>;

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

const KNOWN_DRIVE_CERT_IMAGE_MAP: Record<
  string,
  { image: string; verificationUrl?: string; issueDate?: string; description?: string }
> = {
  '1lu6m1qsvvjheluq3mktgm5o6g71nslrm': {
    image: '/images/real/microbe-genome-cert.jpg',
    issueDate: 'October 2026',
    description:
      'Certificate of Appreciation for active participation in the "100 Microbe Genome Project: Search for the Missing Microbial Diversity in Rural Environments of Bangladesh" organized by AIUB Research & Development Club (AIUB R&DC) on October 8, 2026.',
  },
  '1ghmoxlgoygy7ct-ngobstfladpi5foa1': { image: '/images/real/cosmic-spectrum-cert.png' },
  '1w1y2x8p3ipveufmk3_up7pj57gfjw8ef': {
    image: '/images/real/erasmus-mundus-cert.png',
    verificationUrl: '/certificates/erasmus-mundus-aiub-2025.pdf',
  },
  '1evh80pooladqrm0ox_vyfvofy_s7rku7': { image: '/images/real/ysdi-ncc-cert.png' },
};

function normalizeProjectCategory(cat?: string | null): string {
  const raw = String(cat || '').trim().toLowerCase();
  if (raw.includes('power') || raw.includes('simulink') || raw.includes('grid')) {
    return 'Power & Simulation';
  }
  if (raw.includes('web') || raw.includes('fintech') || raw.includes('mobile') || raw === 'ai & web apps') {
    return 'Web & AI Apps';
  }
  return 'Embedded & Hardware';
}

function sanitizeAndDedupeProjects(list: ProjectData[], preferIncoming = false): ProjectData[] {
  const seenKeys = new Map<string, number>();
  const out: ProjectData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const cleanSlug = String(raw.slug || '').trim().toLowerCase();
    const cleanShort = decodeHtmlEntities(raw.shortDescription);
    const cleanFull = decodeHtmlEntities(raw.fullDescription);
    const cleanCover = sanitizeImageUrl(raw.coverImage);
    const cleanGallery = Array.isArray(raw.galleryImages)
      ? raw.galleryImages.map((g) => sanitizeImageUrl(g)).filter(Boolean)
      : [];
    const cleanGithub = String(raw.githubUrl || '').trim();
    const cleanDemo = String(raw.liveDemoUrl || '').trim();

    const item: ProjectData = {
      ...raw,
      title: cleanTitle || raw.title,
      category: normalizeProjectCategory(raw.category),
      shortDescription: cleanShort,
      fullDescription: cleanFull,
      coverImage: cleanCover,
      galleryImages: cleanGallery,
      githubUrl: cleanGithub,
      liveDemoUrl: cleanDemo,
    };

    const keys = canonicalProjectKeys(cleanTitle, cleanSlug, cleanGithub, cleanDemo);
    const existingIdx = keys.map((k) => seenKeys.get(k)).find((i) => i !== undefined);

    // Skip empty LinkedIn stub entries (no description beyond title, no cover, no demo, no github) unless matching an existing record
    const isEmptyStub =
      (!cleanShort || cleanShort === cleanTitle) &&
      (!cleanFull || cleanFull === cleanTitle) &&
      !cleanCover &&
      !cleanDemo &&
      !cleanGithub &&
      (!Array.isArray(raw.technologies) || raw.technologies.length === 0);

    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming && !isEmptyStub
          ? {
              title: item.title.length >= prev.title.length ? item.title : prev.title,
              shortDescription:
                item.shortDescription.length > 20 && item.shortDescription !== item.title
                  ? item.shortDescription
                  : prev.shortDescription,
              fullDescription:
                item.fullDescription.length > prev.fullDescription.length
                  ? item.fullDescription
                  : prev.fullDescription,
            }
          : {}),
        coverImage: item.coverImage || prev.coverImage,
        galleryImages: item.galleryImages?.length ? item.galleryImages : prev.galleryImages,
        liveDemoUrl: item.liveDemoUrl || prev.liveDemoUrl,
        githubUrl: item.githubUrl || prev.githubUrl,
        technologies:
          Array.isArray(prev.technologies) && prev.technologies.length >= (item.technologies?.length || 0)
            ? prev.technologies
            : item.technologies,
      };
      keys.forEach((k) => seenKeys.set(k, existingIdx));
    } else if (!isEmptyStub) {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seenKeys.set(k, idx));
    }
  }
  return sortByOrder(out);
}

const REMOVED_FAKE_RESEARCH_KEYS = new Set([
  'integration of smart microgrids and renewable energy sources in urban power distribution',
]);

function sanitizeAndDedupeResearch(list: ResearchData[], preferIncoming = false): ResearchData[] {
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
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming ? { title: item.title || prev.title } : { title: prev.title.length >= item.title.length ? prev.title : item.title }),
        abstract: prev.abstract.length >= item.abstract.length ? prev.abstract : item.abstract,
        authors: bestAuthors,
        doi: prev.doi || item.doi,
        pdfUrl: item.pdfUrl || prev.pdfUrl,
        externalUrl: bestExternalUrl,
        coverImage: item.coverImage || prev.coverImage,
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

function sanitizeAndDedupeCertificates(list: CertificateData[], preferIncoming = false): CertificateData[] {
  const seen = new Map<string, number>();
  const out: CertificateData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title);
    const vDriveId = (raw.verificationUrl ? extractGoogleDriveFileId(raw.verificationUrl) : null)?.toLowerCase() || '';
    const mappedAsset = vDriveId ? KNOWN_DRIVE_CERT_IMAGE_MAP[vDriveId] : undefined;
    let certImg = sanitizeImageUrl(raw.certificateImage);
    if (!certImg && mappedAsset?.image) {
      certImg = mappedAsset.image;
    }
    const verificationUrl =
      (raw.verificationUrl && !raw.verificationUrl.startsWith('/') && mappedAsset?.verificationUrl)
        ? mappedAsset.verificationUrl
        : raw.verificationUrl || mappedAsset?.verificationUrl || '';
    const rawDesc = decodeHtmlEntities(raw.description || '');
    const bestDesc =
      (!rawDesc || /^Issued by /i.test(rawDesc)) && mappedAsset?.description
        ? mappedAsset.description
        : rawDesc;
    const bestIssueDate =
      (!raw.issueDate || !raw.issueDate.trim()) && mappedAsset?.issueDate
        ? mappedAsset.issueDate
        : raw.issueDate || '';

    const item: CertificateData = {
      ...raw,
      title: cleanTitle,
      issueDate: bestIssueDate,
      description: bestDesc,
      certificateImage: certImg,
      verificationUrl,
    };
    const keys = canonicalCertificateKeys(cleanTitle, verificationUrl, certImg);
    const existingIdx = keys.map((k) => seen.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      const prevDesc = String(prev.description || '');
      const nextDesc = String(item.description || '');
      out[existingIdx] = {
        ...prev,
        title:
          preferIncoming && item.title.length > 8
            ? item.title
            : prev.title.includes('Participation Credential') || prev.title.includes('(Webinar)')
            ? prev.title
            : prev.title.length >= item.title.length
            ? prev.title
            : item.title,
        issuingOrganization:
          preferIncoming && item.issuingOrganization
            ? item.issuingOrganization
            : prev.issuingOrganization.length >= item.issuingOrganization.length
            ? prev.issuingOrganization
            : item.issuingOrganization,
        issueDate:
          preferIncoming && item.issueDate
            ? item.issueDate
            : prev.issueDate.length >= item.issueDate.length
            ? prev.issueDate
            : item.issueDate,
        description:
          preferIncoming && nextDesc && !/^Issued by /i.test(nextDesc)
            ? nextDesc
            : prevDesc.length >= nextDesc.length
            ? prevDesc
            : nextDesc,
        certificateImage:
          (preferIncoming ? item.certificateImage : prev.certificateImage) ||
          prev.certificateImage ||
          item.certificateImage,
        verificationUrl:
          (preferIncoming ? item.verificationUrl : prev.verificationUrl) ||
          prev.verificationUrl ||
          item.verificationUrl,
      };
      keys.forEach((k) => seen.set(k, existingIdx));
    } else {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seen.set(k, idx));
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeEducation(list: EducationData[], preferIncoming = false): EducationData[] {
  const seen = new Map<string, number>();
  const out: EducationData[] = [];
  for (const raw of list) {
    const cleanDesc = decodeHtmlEntities(raw.description || '')
      .replace(/\s*with GPA\s+[\d.]+\s*\/\s*[\d.]+\.?$/i, '.')
      .trim();
    const cleanedRaw: EducationData = { ...raw, description: cleanDesc };
    const keys = canonicalEducationKeys(cleanedRaw.degree, cleanedRaw.institution);
    const existingIdx = keys.map((k) => seen.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming
          ? {
              description:
                cleanedRaw.description && cleanedRaw.description.length > (prev.description?.length || 0)
                  ? cleanedRaw.description
                  : prev.description,
              achievements:
                Array.isArray(cleanedRaw.achievements) && cleanedRaw.achievements.length > (prev.achievements?.length || 0)
                  ? cleanedRaw.achievements
                  : prev.achievements,
            }
          : {}),
        startDate: prev.startDate || cleanedRaw.startDate,
        endDate: prev.endDate || cleanedRaw.endDate,
      };
      keys.forEach((k) => seen.set(k, existingIdx));
    } else {
      const idx = out.push(cleanedRaw) - 1;
      keys.forEach((k) => seen.set(k, idx));
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeExperience(list: ExperienceData[], preferIncoming = false): ExperienceData[] {
  const seen = new Map<string, number>();
  const out: ExperienceData[] = [];
  for (const raw of list) {
    const cleanDesc = decodeHtmlEntities(raw.description)
      .replace(/^1st Convocation,\s*Bangladesh University of Textiles\s*\(BUTEX\)\s+/i, '')
      .trim();
    const item: ExperienceData = { ...raw, description: cleanDesc };
    const keys = canonicalExperienceKeys(raw.position, raw.organization);
    const existingIdx = keys.map((k) => seen.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming
          ? {
              position: item.position || prev.position,
              startDate: item.startDate || prev.startDate,
              endDate: item.endDate || prev.endDate,
            }
          : {}),
        description:
          item.description.length > prev.description.length &&
          !/^I served as an? Event Manager at 1st Convocation/i.test(item.description)
            ? item.description
            : prev.description.length >= item.description.length
            ? prev.description
            : item.description,
        skillsGained:
          Array.isArray(prev.skillsGained) && prev.skillsGained.length >= (item.skillsGained?.length || 0)
            ? prev.skillsGained
            : item.skillsGained,
      };
      keys.forEach((k) => seen.set(k, existingIdx));
    } else {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seen.set(k, idx));
    }
  }
  return sortByOrder(out);
}

const IGNORED_NOISY_SKILL_KEYS = new Set([
  'skill:career development professional development communication leadership job readiness',
]);

function normalizeSkillCategory(rawSkill: SkillData): SkillData['category'] {
  const nameKey = dedupeKey(rawSkill.name);
  if (nameKey.includes('customer support') || nameKey.includes('event coordination') || nameKey.includes('kyc')) {
    return 'Soft Skills';
  }
  return rawSkill.category;
}

function sanitizeAndDedupeSkills(list: SkillData[], preferIncoming = false): SkillData[] {
  const seen = new Map<string, number>();
  const out: SkillData[] = [];
  for (const raw of list) {
    const k = canonicalSkillKey(raw.name);
    if (!k || IGNORED_NOISY_SKILL_KEYS.has(k)) continue;
    const normalized: SkillData = { ...raw, category: normalizeSkillCategory(raw) };
    const isLinkedInTagStub = normalized.description === 'Imported from LinkedIn profile skills.';
    const existingIdx = seen.get(k);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming && normalized.description && !isLinkedInTagStub
          ? { description: normalized.description }
          : {}),
        category: normalized.category,
        description:
          prev.description && prev.description !== 'Imported from LinkedIn profile skills.'
            ? prev.description
            : normalized.description,
      };
    } else if (!isLinkedInTagStub) {
      const idx = out.push(normalized) - 1;
      seen.set(k, idx);
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeAchievements(list: AchievementData[], preferIncoming = false): AchievementData[] {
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
        ...(preferIncoming ? { description: item.description || prev.description, date: item.date || prev.date } : {}),
        badgeImage: item.badgeImage || prev.badgeImage,
      };
    } else {
      const idx = out.push(item) - 1;
      if (key) seen.set(key, idx);
    }
  }
  return sortByOrder(out);
}

function sanitizeAndDedupeHighlights(list: HighlightData[], preferIncoming = false): HighlightData[] {
  const seen = new Map<string, number>();
  const out: HighlightData[] = [];
  for (const raw of list) {
    const cleanTitle = decodeHtmlEntities(raw.title || '');
    if (!cleanTitle) continue;
    const rawMedia = sanitizeImageUrl(raw.mediaImage);
    const isMismatchedButexCert =
      dedupeKey(cleanTitle).includes('butex') && rawMedia.includes('ysdi-soft-skills-cert');
    const item: HighlightData = {
      ...raw,
      id: raw.id || `hl_${dedupeKey(cleanTitle).slice(0, 24) || out.length}`,
      title: cleanTitle,
      summary: decodeHtmlEntities(raw.summary || ''),
      postText: decodeHtmlEntities(raw.postText || ''),
      mediaImage: isMismatchedButexCert ? '' : rawMedia,
      tags: Array.isArray(raw.tags) ? raw.tags.map((t) => decodeHtmlEntities(String(t))).filter(Boolean) : [],
    };
    const keys = canonicalHighlightKeys(cleanTitle, raw.sourceUrl);
    const existingIdx = keys.map((k) => seen.get(k)).find((i) => i !== undefined);
    if (existingIdx !== undefined) {
      const prev = out[existingIdx];
      out[existingIdx] = {
        ...prev,
        ...(preferIncoming ? item : {}),
        id: prev.id || item.id,
        title: (preferIncoming ? item.title : prev.title) || prev.title,
        summary:
          (preferIncoming && item.summary ? item.summary : '') ||
          (prev.summary.length >= item.summary.length ? prev.summary : item.summary),
        postText:
          (preferIncoming && item.postText ? item.postText : '') ||
          (prev.postText.length >= item.postText.length ? prev.postText : item.postText),
        mediaImage: (preferIncoming ? item.mediaImage : prev.mediaImage) || prev.mediaImage || item.mediaImage,
        sourceUrl: (preferIncoming ? item.sourceUrl : prev.sourceUrl) || prev.sourceUrl || item.sourceUrl,
        impressions: (preferIncoming ? item.impressions : prev.impressions) || prev.impressions || item.impressions,
        reactions: preferIncoming ? (item.reactions ?? prev.reactions) : (prev.reactions ?? item.reactions),
        comments: preferIncoming ? (item.comments ?? prev.comments) : (prev.comments ?? item.comments),
        reposts: preferIncoming ? (item.reposts ?? prev.reposts) : (prev.reposts ?? item.reposts),
      };
      keys.forEach((k) => seen.set(k, existingIdx));
    } else {
      const idx = out.push(item) - 1;
      keys.forEach((k) => seen.set(k, idx));
    }
  }
  return sortByOrder(out);
}

function upsertSimple<T extends { order?: number }>(
  list: T[],
  getKey: (item: T) => string,
  preferIncoming = false
): T[] {
  const seen = new Map<string, number>();
  const out: T[] = [];
  for (const item of list) {
    const k = getKey(item);
    const existingIdx = k ? seen.get(k) : undefined;
    if (existingIdx !== undefined) {
      if (preferIncoming) {
        out[existingIdx] = { ...out[existingIdx], ...item };
      }
    } else {
      const idx = out.push(item) - 1;
      if (k) seen.set(k, idx);
    }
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
  const [highlights, setHighlights] = useState<HighlightData[]>(initialHighlights);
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
    highlights: initialHighlights,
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
      const mergedProfile: ProfileData = {
        ...(initialProfile as ProfileData),
        ...(raw.profile as Partial<ProfileData>),
      };
      const cleanShort = decodeHtmlEntities(mergedProfile.shortBio || '').trim();
      const isTruncatedShort =
        !cleanShort ||
        cleanShort.endsWith('through vo') ||
        (cleanShort.length >= 210 && cleanShort.length <= 222 && !/[.!?]$/.test(cleanShort));
      const cleanLocation = String(mergedProfile.location || '').trim();
      const useResumeLocation =
        !cleanLocation ||
        /Dhaka,\s*Dhaka,\s*Bangladesh/i.test(cleanLocation) ||
        cleanLocation === 'Dhaka, Bangladesh';
      const rawDetailed = decodeHtmlEntities(mergedProfile.detailedBio || '').trim();
      const useResumeSummary =
        !rawDetailed ||
        rawDetailed.startsWith('Electrical & Electronic Engineering student with hands-on experience in Arduino-based embedded systems');
      const useResumeCgpa =
        !mergedProfile.cgpa ||
        mergedProfile.cgpa.startsWith('Ongoing (');
      next.profile = {
        ...mergedProfile,
        professionalTitle: decodeHtmlEntities(mergedProfile.professionalTitle || '').replace(/\s+\|\s+/g, ' | '),
        shortBio: isTruncatedShort ? initialProfile.shortBio : cleanShort,
        detailedBio: useResumeSummary ? initialProfile.detailedBio : rawDetailed,
        location: useResumeLocation ? initialProfile.location : cleanLocation,
        cgpa: useResumeCgpa ? initialProfile.cgpa : mergedProfile.cgpa,
        email: mergedProfile.email || initialProfile.email,
      };
      setProfile(next.profile);
    }
    if (raw.hero && typeof raw.hero === 'object') {
      const mergedHero = { ...(initialHero as HeroData), ...(raw.hero as Partial<HeroData>) };
      if (!mergedHero.secondaryCtaText || /\bCV\b/i.test(mergedHero.secondaryCtaText)) {
        mergedHero.secondaryCtaText = 'Resume (PDF)';
      }
      if (!mergedHero.secondaryCtaLink || mergedHero.secondaryCtaLink === '/cv' || mergedHero.secondaryCtaLink === '#contact') {
        mergedHero.secondaryCtaLink = '/resume';
      }
      next.hero = mergedHero;
      setHero(next.hero);
    }
    if (raw.resume && typeof raw.resume === 'object') {
      const mergedResume: ResumeData = {
        ...(initialResume as ResumeData),
        ...(raw.resume as Partial<ResumeData>),
      };
      if (!mergedResume.resumeUrl || mergedResume.resumeUrl.includes('w3.org/WAI/ER/tests')) {
        mergedResume.resumeUrl = initialResume.resumeUrl;
      }
      next.resume = mergedResume;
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
      next.education = sanitizeAndDedupeEducation(raw.education as EducationData[]);
      setEducation(next.education);
    }
    if (Array.isArray(raw.skills)) {
      const eventSeed = initialSkills.filter((s) =>
        dedupeKey(s.name).includes('event coordination')
      );
      const cleanedSkills = sanitizeAndDedupeSkills([
        ...(raw.skills as SkillData[]),
        ...eventSeed,
      ]);
      next.skills = cleanedSkills.length > 0 ? cleanedSkills : initialSkills;
      setSkills(next.skills);
    }
    if (Array.isArray(raw.projects)) {
      next.projects = sanitizeAndDedupeProjects(raw.projects as ProjectData[]);
      setProjects(next.projects);
    }
    if (Array.isArray(raw.research)) {
      const cleanedResearch = sanitizeAndDedupeResearch(raw.research as ResearchData[]);
      next.research = cleanedResearch.length > 0 ? cleanedResearch : initialResearch;
      setResearch(next.research);
    }
    if (Array.isArray(raw.experience)) {
      next.experience = sanitizeAndDedupeExperience(raw.experience as ExperienceData[]);
      setExperience(next.experience);
    }
    if (Array.isArray(raw.certificates)) {
      next.certificates = sanitizeAndDedupeCertificates(raw.certificates as CertificateData[]);
      setCertificates(next.certificates);
    }
    if (Array.isArray(raw.achievements)) {
      const cleanedAch = sanitizeAndDedupeAchievements(raw.achievements as AchievementData[]);
      next.achievements = cleanedAch.length > 0 ? cleanedAch : initialAchievements;
      setAchievements(next.achievements);
    }
    if (Array.isArray(raw.highlights)) {
      const cleanedHl = sanitizeAndDedupeHighlights(raw.highlights as HighlightData[]);
      next.highlights = cleanedHl.length > 0 ? cleanedHl : initialHighlights;
      setHighlights(next.highlights);
    }
    if (Array.isArray(raw.services)) {
      next.services = upsertSimple(
        raw.services as ServiceData[],
        (s) => dedupeKey(s.title)
      );
      setServices(next.services);
    }
    if (Array.isArray(raw.socialLinks)) {
      next.socialLinks = upsertSimple(
        [...(raw.socialLinks as SocialLinkData[]), ...initialSocialLinks],
        (s) => dedupeKey(s.platform)
      );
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
    const next = sanitizeAndDedupeEducation([...cmsRef.current.education, item], true);
    setEducation(next);
    await persistCmsSnapshot({ education: next });
  };
  const updateEducation = async (id: string, data: Partial<EducationData>) => {
    const next = sanitizeAndDedupeEducation(
      cmsRef.current.education.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeSkills([...cmsRef.current.skills, item], true);
    setSkills(next);
    await persistCmsSnapshot({ skills: next });
  };
  const updateSkill = async (id: string, data: Partial<SkillData>) => {
    const next = sanitizeAndDedupeSkills(
      cmsRef.current.skills.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeProjects([...cmsRef.current.projects, item], true);
    setProjects(next);
    await persistCmsSnapshot({ projects: next });
  };
  const updateProject = async (slug: string, data: Partial<ProjectData>) => {
    const next = sanitizeAndDedupeProjects(
      cmsRef.current.projects.map((item) => (item.slug === slug ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeResearch([...cmsRef.current.research, item], true);
    setResearch(next);
    await persistCmsSnapshot({ research: next });
  };
  const updateResearch = async (id: string, data: Partial<ResearchData>) => {
    const next = sanitizeAndDedupeResearch(
      cmsRef.current.research.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeExperience([...cmsRef.current.experience, item], true);
    setExperience(next);
    await persistCmsSnapshot({ experience: next });
  };
  const updateExperience = async (id: string, data: Partial<ExperienceData>) => {
    const next = sanitizeAndDedupeExperience(
      cmsRef.current.experience.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeCertificates([...cmsRef.current.certificates, item], true);
    setCertificates(next);
    await persistCmsSnapshot({ certificates: next });
  };
  const updateCertificate = async (id: string, data: Partial<CertificateData>) => {
    const next = sanitizeAndDedupeCertificates(
      cmsRef.current.certificates.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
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
    const next = sanitizeAndDedupeAchievements([...cmsRef.current.achievements, item], true);
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };
  const updateAchievement = async (id: string, data: Partial<AchievementData>) => {
    const next = sanitizeAndDedupeAchievements(
      cmsRef.current.achievements.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
    );
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };
  const deleteAchievement = async (id: string) => {
    const next = cmsRef.current.achievements.filter((item) => item.id !== id);
    setAchievements(next);
    await persistCmsSnapshot({ achievements: next });
  };

  // Highlights CRUD (LinkedIn top posts & verified milestones — strict upsert)
  const addHighlight = async (data: Omit<HighlightData, 'id'>) => {
    const item: HighlightData = {
      ...data,
      id: generateId('hl'),
      mediaImage: sanitizeImageUrl(data.mediaImage),
      createdAt: new Date().toISOString(),
    };
    const next = sanitizeAndDedupeHighlights([...cmsRef.current.highlights, item], true);
    setHighlights(next);
    await persistCmsSnapshot({ highlights: next });
  };
  const updateHighlight = async (id: string, data: Partial<HighlightData>) => {
    const next = sanitizeAndDedupeHighlights(
      cmsRef.current.highlights.map((item) => (item.id === id ? { ...item, ...data } : item)),
      true
    );
    setHighlights(next);
    await persistCmsSnapshot({ highlights: next });
  };
  const deleteHighlight = async (id: string) => {
    const next = cmsRef.current.highlights.filter((item) => item.id !== id);
    setHighlights(next);
    await persistCmsSnapshot({ highlights: next });
  };

  // Service CRUD
  const addService = async (data: Omit<ServiceData, 'id'>) => {
    const item: ServiceData = { ...data, id: generateId('svc') };
    const next = upsertSimple(
      [...cmsRef.current.services, item],
      (s) => dedupeKey(s.title),
      true
    );
    setServices(next);
    await persistCmsSnapshot({ services: next });
  };
  const updateService = async (id: string, data: Partial<ServiceData>) => {
    const next = upsertSimple(
      cmsRef.current.services.map((item) => (item.id === id ? { ...item, ...data } : item)),
      (s) => dedupeKey(s.title),
      true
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
    const next = upsertSimple(
      [...cmsRef.current.socialLinks, item],
      (s) => dedupeKey(s.platform),
      true
    );
    setSocialLinks(next);
    await persistCmsSnapshot({ socialLinks: next });
  };
  const updateSocialLink = async (id: string, data: Partial<SocialLinkData>) => {
    const next = upsertSimple(
      cmsRef.current.socialLinks.map((item) => (item.id === id ? { ...item, ...data } : item)),
      (s) => dedupeKey(s.platform),
      true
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
      case 'highlights':
        await addHighlight({
          title: String(payload.title || proposal.title),
          summary: String(payload.summary || proposal.summary || ''),
          postText: String(payload.postText || payload.summary || ''),
          category: (payload.category as any) || 'LinkedIn Post',
          sourceLabel: String(payload.sourceLabel || 'LinkedIn Highlight'),
          sourceUrl: payload.sourceUrl ? String(payload.sourceUrl) : proposal.sourceUrl || '',
          mediaImage: payload.mediaImage ? String(payload.mediaImage) : '',
          publishedDate: String(payload.publishedDate || ''),
          impressions: payload.impressions ? String(payload.impressions) : undefined,
          reactions: typeof payload.reactions === 'number' ? payload.reactions : undefined,
          comments: typeof payload.comments === 'number' ? payload.comments : undefined,
          reposts: typeof payload.reposts === 'number' ? payload.reposts : undefined,
          tags: Array.isArray(payload.tags) ? payload.tags.map(String) : ['LinkedIn'],
          pinned: Boolean(payload.pinned),
          featured: payload.featured !== false,
          published: true,
          order:
            typeof payload.order === 'number'
              ? payload.order
              : cmsRef.current.highlights.length + 1,
        });
        break;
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
        highlights,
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
        addHighlight,
        updateHighlight,
        deleteHighlight,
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
