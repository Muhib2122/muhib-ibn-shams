/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { seedDatabaseIfEmpty } from '../utils/seedDatabase';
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
  SectionCustomizationData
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
  initialSiteSettings
} from '../data/seedData';

interface PortfolioContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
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
  loginAdmin: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  seedDataNow: () => Promise<void>;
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
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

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

  useEffect(() => {
    // Initialize seed data if empty
    seedDatabaseIfEmpty().catch(err => console.error("Seeding error:", err));

    let unsubMessages: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsAdmin(true);
        if (!unsubMessages) {
          unsubMessages = onSnapshot(collection(db, 'messages'), (snapshot) => {
            const items: MessageData[] = [];
            snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as MessageData));
            items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
            setMessages(items);
          }, (error) => {
            console.error("Messages listener error:", error);
          });
        }
      } else {
        setIsAdmin(false);
        setMessages([]);
        if (unsubMessages) {
          unsubMessages();
          unsubMessages = null;
        }
      }
    });

    // Real-time snapshot listeners for public data
    const unsubProfile = onSnapshot(doc(db, 'profile', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as ProfileData);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'profile/main'));

    const unsubHero = onSnapshot(doc(db, 'hero', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setHero(docSnap.data() as HeroData);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'hero/main'));

    const unsubResume = onSnapshot(doc(db, 'resume', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setResume(docSnap.data() as ResumeData);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'resume/main'));

    const unsubSettings = onSnapshot(doc(db, 'siteSettings', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setSiteSettings(docSnap.data() as SiteSettingsData);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'siteSettings/main'));

    const unsubEdu = onSnapshot(collection(db, 'education'), (snapshot) => {
      const items: EducationData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as EducationData));
      items.sort((a, b) => a.order - b.order);
      setEducation(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'education'));

    const unsubSkills = onSnapshot(collection(db, 'skills'), (snapshot) => {
      const items: SkillData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as SkillData));
      items.sort((a, b) => a.order - b.order);
      setSkills(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'skills'));

    const unsubProjects = onSnapshot(collection(db, 'projects'), (snapshot) => {
      const items: ProjectData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as ProjectData));
      items.sort((a, b) => a.order - b.order);
      setProjects(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'projects'));

    const unsubResearch = onSnapshot(collection(db, 'research'), (snapshot) => {
      const items: ResearchData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as ResearchData));
      items.sort((a, b) => a.order - b.order);
      setResearch(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'research'));

    const unsubExp = onSnapshot(collection(db, 'experience'), (snapshot) => {
      const items: ExperienceData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as ExperienceData));
      items.sort((a, b) => a.order - b.order);
      setExperience(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'experience'));

    const unsubCerts = onSnapshot(collection(db, 'certificates'), (snapshot) => {
      const items: CertificateData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as CertificateData));
      items.sort((a, b) => a.order - b.order);
      setCertificates(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'certificates'));

    const unsubAch = onSnapshot(collection(db, 'achievements'), (snapshot) => {
      const items: AchievementData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as AchievementData));
      items.sort((a, b) => a.order - b.order);
      setAchievements(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'achievements'));

    const unsubServices = onSnapshot(collection(db, 'services'), (snapshot) => {
      const items: ServiceData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as ServiceData));
      items.sort((a, b) => a.order - b.order);
      setServices(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'services'));

    const unsubSocial = onSnapshot(collection(db, 'socialLinks'), (snapshot) => {
      const items: SocialLinkData[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() } as SocialLinkData));
      items.sort((a, b) => a.order - b.order);
      setSocialLinks(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'socialLinks'));

    const unsubSectionCustomizations = onSnapshot(
      collection(db, 'sectionCustomizations'),
      (snapshot) => {
        const map: Partial<Record<PortfolioSectionKey, SectionCustomizationData>> = {};
        snapshot.forEach((d) => {
          const key = d.id as PortfolioSectionKey;
          map[key] = { id: key, ...d.data() } as SectionCustomizationData;
        });
        setSectionCustomizations(map);
      },
      (error) => {
        console.warn('sectionCustomizations listener note:', error);
      }
    );

    setLoading(false);

    return () => {
      unsubscribeAuth();
      unsubProfile();
      unsubHero();
      unsubResume();
      unsubSettings();
      unsubEdu();
      unsubSkills();
      unsubProjects();
      unsubResearch();
      unsubExp();
      unsubCerts();
      unsubAch();
      unsubServices();
      unsubSocial();
      unsubSectionCustomizations();
      if (unsubMessages) unsubMessages();
    };
  }, []);

  const loginAdmin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  const logoutAdmin = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  const seedDataNow = async () => {
    await seedDatabaseIfEmpty();
  };

  // CRUD Implementations
  const updateProfile = async (data: Partial<ProfileData>) => {
    try {
      await setDoc(doc(db, 'profile', 'main'), { ...data, updatedAt: new Date() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'profile/main');
    }
  };

  const updateHero = async (data: Partial<HeroData>) => {
    try {
      await setDoc(doc(db, 'hero', 'main'), { ...data, updatedAt: new Date() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'hero/main');
    }
  };

  const updateResume = async (data: Partial<ResumeData>) => {
    try {
      await setDoc(doc(db, 'resume', 'main'), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'resume/main');
    }
  };

  const updateSiteSettings = async (data: Partial<SiteSettingsData>) => {
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'siteSettings/main');
    }
  };

  const saveSectionCustomization = async (
    sectionId: PortfolioSectionKey,
    data: Partial<SectionCustomizationData>
  ) => {
    try {
      const payload: SectionCustomizationData = {
        ...sectionCustomizations[sectionId],
        ...data,
        id: sectionId,
        updatedAt: new Date(),
      };
      // Optimistic local state update so UI previews reflect immediately
      setSectionCustomizations((prev) => ({ ...prev, [sectionId]: payload }));
      await setDoc(doc(db, 'sectionCustomizations', sectionId), payload, {
        merge: true,
      });
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `sectionCustomizations/${sectionId}`
      );
    }
  };

  const resetSectionCustomization = async (sectionId: PortfolioSectionKey) => {
    try {
      setSectionCustomizations((prev) => {
        const next = { ...prev };
        delete next[sectionId];
        return next;
      });
      await deleteDoc(doc(db, 'sectionCustomizations', sectionId));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `sectionCustomizations/${sectionId}`
      );
    }
  };

  // Education CRUD
  const addEducation = async (data: Omit<EducationData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'education'));
      await setDoc(newRef, { ...data, createdAt: new Date() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'education');
    }
  };
  const updateEducation = async (id: string, data: Partial<EducationData>) => {
    try {
      await updateDoc(doc(db, 'education', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `education/${id}`);
    }
  };
  const deleteEducation = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'education', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `education/${id}`);
    }
  };

  // Skill CRUD
  const addSkill = async (data: Omit<SkillData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'skills'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'skills');
    }
  };
  const updateSkill = async (id: string, data: Partial<SkillData>) => {
    try {
      await updateDoc(doc(db, 'skills', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `skills/${id}`);
    }
  };
  const deleteSkill = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'skills', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
    }
  };

  // Project CRUD
  const addProject = async (data: ProjectData) => {
    try {
      await setDoc(doc(db, 'projects', data.slug), { ...data, createdAt: new Date() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${data.slug}`);
    }
  };
  const updateProject = async (slug: string, data: Partial<ProjectData>) => {
    try {
      await updateDoc(doc(db, 'projects', slug), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${slug}`);
    }
  };
  const deleteProject = async (slug: string) => {
    try {
      await deleteDoc(doc(db, 'projects', slug));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${slug}`);
    }
  };

  // Research CRUD
  const addResearch = async (data: Omit<ResearchData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'research'));
      await setDoc(newRef, { ...data, createdAt: new Date() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'research');
    }
  };
  const updateResearch = async (id: string, data: Partial<ResearchData>) => {
    try {
      await updateDoc(doc(db, 'research', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `research/${id}`);
    }
  };
  const deleteResearch = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'research', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `research/${id}`);
    }
  };

  // Experience CRUD
  const addExperience = async (data: Omit<ExperienceData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'experience'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'experience');
    }
  };
  const updateExperience = async (id: string, data: Partial<ExperienceData>) => {
    try {
      await updateDoc(doc(db, 'experience', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `experience/${id}`);
    }
  };
  const deleteExperience = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'experience', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `experience/${id}`);
    }
  };

  // Certificate CRUD
  const addCertificate = async (data: Omit<CertificateData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'certificates'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'certificates');
    }
  };
  const updateCertificate = async (id: string, data: Partial<CertificateData>) => {
    try {
      await updateDoc(doc(db, 'certificates', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `certificates/${id}`);
    }
  };
  const deleteCertificate = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'certificates', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `certificates/${id}`);
    }
  };

  // Achievement CRUD
  const addAchievement = async (data: Omit<AchievementData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'achievements'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'achievements');
    }
  };
  const updateAchievement = async (id: string, data: Partial<AchievementData>) => {
    try {
      await updateDoc(doc(db, 'achievements', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `achievements/${id}`);
    }
  };
  const deleteAchievement = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'achievements', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `achievements/${id}`);
    }
  };

  // Service CRUD
  const addService = async (data: Omit<ServiceData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'services'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'services');
    }
  };
  const updateService = async (id: string, data: Partial<ServiceData>) => {
    try {
      await updateDoc(doc(db, 'services', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `services/${id}`);
    }
  };
  const deleteService = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'services', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  // Social Link CRUD
  const addSocialLink = async (data: Omit<SocialLinkData, 'id'>) => {
    try {
      const newRef = doc(collection(db, 'socialLinks'));
      await setDoc(newRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'socialLinks');
    }
  };
  const updateSocialLink = async (id: string, data: Partial<SocialLinkData>) => {
    try {
      await updateDoc(doc(db, 'socialLinks', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `socialLinks/${id}`);
    }
  };
  const deleteSocialLink = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'socialLinks', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `socialLinks/${id}`);
    }
  };

  // Message Actions
  const sendMessage = async (data: Omit<MessageData, 'id' | 'createdAt' | 'read' | 'archived'>) => {
    try {
      await addDoc(collection(db, 'messages'), {
        ...data,
        read: false,
        archived: false,
        createdAt: new Date()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  const updateMessageStatus = async (id: string, read: boolean, archived: boolean) => {
    try {
      await updateDoc(doc(db, 'messages', id), { read, archived });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        user,
        isAdmin,
        loading,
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
        loginAdmin,
        logoutAdmin,
        seedDataNow,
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
        deleteMessage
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
