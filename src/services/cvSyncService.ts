/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import type { PortfolioSnapshot } from '../utils/portfolioChatEngine';
import { resolveCvConfig } from '../utils/cvPdfGenerator';

function hashString(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `cv-${(hash >>> 0).toString(16).slice(0, 8)}`;
}

export function useLiveCvSync() {
  const {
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
    socialLinks,
    siteSettings,
    sectionCustomizations,
  } = usePortfolio();

  const snapshot: PortfolioSnapshot = useMemo(
    () => ({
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
      socialLinks,
      siteSettings,
      sectionCustomizations,
    }),
    [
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
      socialLinks,
      siteSettings,
      sectionCustomizations,
    ]
  );

  const cvConfig = useMemo(() => resolveCvConfig(snapshot), [snapshot]);

  const cvDigest = useMemo(() => {
    const payload = JSON.stringify({
      profile: profile
        ? {
            n: profile.fullName,
            t: profile.professionalTitle,
            sb: profile.shortBio,
            db: profile.detailedBio,
            e: profile.email,
            p: profile.phone,
            l: profile.location,
            u: profile.university,
            d: profile.department,
            cgpa: profile.cgpa,
            cr: profile.completedCredits,
            st: profile.academicStatus,
            w: profile.website,
            img: profile.profileImage?.slice(0, 120),
          }
        : null,
      edu: education.filter((i) => i.published !== false).map((i) => [i.degree, i.institution, i.startDate, i.endDate, i.achievements]),
      sk: skills.filter((i) => i.published !== false).map((i) => [i.name, i.category, i.proficiencyLabel]),
      pr: projects.filter((i) => i.published !== false).map((i) => [i.slug, i.title, i.shortDescription, i.technologies, i.results]),
      re: research.filter((i) => i.published !== false).map((i) => [i.title, i.authors, i.journalOrConference, i.publicationDate, i.doi]),
      ex: experience.filter((i) => i.published !== false).map((i) => [i.position, i.organization, i.startDate, i.endDate, i.description]),
      ce: certificates.filter((i) => i.published !== false).map((i) => [i.title, i.issuingOrganization, i.issueDate]),
      ac: achievements.filter((i) => i.published !== false).map((i) => [i.title, i.organization, i.date]),
      sr: services.filter((i) => i.published !== false).map((i) => [i.title, i.description]),
      so: socialLinks.filter((i) => i.published !== false).map((i) => [i.platform, i.url]),
      cfg: cvConfig,
    });
    return hashString(payload);
  }, [
    profile,
    education,
    skills,
    projects,
    research,
    experience,
    certificates,
    achievements,
    services,
    socialLinks,
    cvConfig,
  ]);

  const counts = useMemo(
    () => ({
      education: education.filter((e) => e.published !== false).length,
      skills: skills.filter((s) => s.published !== false).length,
      projects: projects.filter((p) => p.published !== false).length,
      research: research.filter((r) => r.published !== false).length,
      experience: experience.filter((e) => e.published !== false).length,
      certificates: certificates.filter((c) => c.published !== false).length,
      achievements: achievements.filter((a) => a.published !== false).length,
      services: services.filter((s) => s.published !== false).length,
    }),
    [education, skills, projects, research, experience, certificates, achievements, services]
  );

  const hasCustomPdf = Boolean(
    resume?.resumeUrl &&
      resume.resumeUrl.trim() &&
      !resume.resumeUrl.includes('w3.org/WAI/ER/tests') &&
      !/\.docx?(\?|$)/i.test(resume.resumeUrl.trim())
  );
  const mode = resume?.mode || (hasCustomPdf ? 'hybrid' : 'auto');
  const isOutOfSyncWithSnapshot = Boolean(resume?.cvDigest && resume.cvDigest !== cvDigest);

  return {
    snapshot,
    cvConfig,
    cvDigest,
    counts,
    mode,
    hasCustomPdf,
    isOutOfSyncWithSnapshot,
  };
}
