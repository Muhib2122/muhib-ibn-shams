/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AchievementData,
  CertificateData,
  EducationData,
  ExperienceData,
  HeroData,
  ProfileData,
  ProjectData,
  ResearchData,
  ResumeData,
  ServiceData,
  SiteSettingsData,
  SkillData,
  SocialLinkData,
  PortfolioSectionKey,
  SectionCustomizationData,
} from '../types';

export interface PortfolioSnapshot {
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
  sectionCustomizations?: Partial<Record<PortfolioSectionKey, SectionCustomizationData>>;
}

export function buildLivePortfolioSummary(data: PortfolioSnapshot): string {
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
  } = data;

  const pubEdu = education.filter((e) => e.published);
  const pubSkills = skills.filter((s) => s.published);
  const pubProjects = projects.filter((p) => p.published);
  const pubResearch = research.filter((r) => r.published);
  const pubExp = experience.filter((e) => e.published);
  const pubCerts = certificates.filter((c) => c.published);
  const pubAch = achievements.filter((a) => a.published);
  const pubServices = services.filter((s) => s.published);
  const pubSocial = socialLinks.filter((s) => s.published);

  const lines: string[] = [];

  if (profile) {
    lines.push(
      `[PROFILE] Name: ${profile.fullName} | Title: ${profile.professionalTitle} | University: ${profile.university} | Dept: ${profile.department} | Status: ${profile.academicStatus} | CGPA: ${profile.cgpa || 'N/A'} | Credits: ${profile.completedCredits || 'N/A'} | Location: ${profile.location} | Email: ${profile.email} | Phone: ${profile.phone || 'N/A'} | Google Sites: ${profile.googleSitesUrl}`
    );
    lines.push(`[BIO] ${profile.shortBio} ${profile.detailedBio}`);
  }

  if (hero) {
    lines.push(`[HERO] ${hero.headline} — ${hero.subtitle}. ${hero.description}`);
  }

  if (pubEdu.length > 0) {
    lines.push(
      `[EDUCATION]\n${pubEdu
        .map(
          (e) =>
            `- ${e.degree} at ${e.institution} (${e.startDate} - ${e.endDate}): ${e.description}. Highlights: ${e.achievements.join(', ')}`
        )
        .join('\n')}`
    );
  }

  if (pubSkills.length > 0) {
    lines.push(
      `[SKILLS]\n${pubSkills
        .map((s) => `- ${s.name} (${s.category}, ${s.proficiencyLabel}): ${s.description}`)
        .join('\n')}`
    );
  }

  if (pubProjects.length > 0) {
    lines.push(
      `[PROJECTS]\n${pubProjects
        .map(
          (p) =>
            `- ${p.title} [${p.category}]: ${p.shortDescription} | Tech: ${p.technologies.join(', ')} | Hardware: ${p.hardwareComponents.join(', ')} | Software: ${(p.softwareTools || []).join(', ')}${p.objectives ? ` | Objectives: ${p.objectives}` : ''}${p.implementationDetails ? ` | Implementation: ${p.implementationDetails}` : ''}${p.roadmapPhases?.length ? ` | Roadmap: ${p.roadmapPhases.map((r) => `${r.phase} (${r.timeframe}: ${r.status})`).join('; ')}` : ''} | Results: ${p.results}`
        )
        .join('\n')}`
    );
  }

  if (pubResearch.length > 0) {
    lines.push(
      `[RESEARCH]\n${pubResearch
        .map(
          (r) =>
            `- "${r.title}" (${r.researchArea}, ${r.publicationDate}, ${r.journalOrConference}): ${r.abstract}${r.doi ? ` | DOI: ${r.doi}` : ''}`
        )
        .join('\n')}`
    );
  }

  if (pubExp.length > 0) {
    lines.push(
      `[EXPERIENCE]\n${pubExp
        .map(
          (e) =>
            `- ${e.position} at ${e.organization} (${e.startDate} - ${e.current ? 'Present' : e.endDate}): ${e.description} | Skills: ${e.skillsGained.join(', ')}`
        )
        .join('\n')}`
    );
  }

  if (pubCerts.length > 0) {
    lines.push(
      `[CERTIFICATES]\n${pubCerts
        .map((c) => `- ${c.title} (${c.issuingOrganization}, ${c.issueDate}): ${c.description}`)
        .join('\n')}`
    );
  }

  if (pubAch.length > 0) {
    lines.push(
      `[ACHIEVEMENTS]\n${pubAch
        .map((a) => `- ${a.title} (${a.organization}, ${a.date}): ${a.description}`)
        .join('\n')}`
    );
  }

  if (pubServices.length > 0) {
    lines.push(
      `[SERVICES]\n${pubServices
        .map((s) => `- ${s.title}: ${s.description} (${s.features.join(', ')})`)
        .join('\n')}`
    );
  }

  if (resume?.published && resume.resumeUrl) {
    lines.push(`[RESUME/CV] URL: ${resume.resumeUrl} (Updated: ${resume.lastUpdated})`);
  }

  if (pubSocial.length > 0) {
    lines.push(
      `[SOCIAL LINKS] ${pubSocial.map((s) => `${s.platform}: ${s.url}`).join(' | ')}`
    );
  }

  if (data.sectionCustomizations) {
    const customSectionLines: string[] = [];
    Object.values(data.sectionCustomizations).forEach((sec) => {
      if (!sec) return;
      if (sec.customHeading || sec.customSubheading) {
        customSectionLines.push(
          `- [${sec.id}] ${sec.customHeading || ''} ${sec.customSubheading || ''}`.trim()
        );
      }
      (sec.extraBlocks || [])
        .filter((b) => b.published)
        .forEach((b) => {
          customSectionLines.push(
            `- [${sec.id} block] ${b.heading}: ${b.bodyText}`
          );
        });
    });
    if (customSectionLines.length > 0) {
      lines.push(`[CUSTOM SECTIONS]\n${customSectionLines.join('\n')}`);
    }
  }

  return lines.join('\n\n');
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s.+/-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function scoreMatch(queryTokens: string[], targetText: string): number {
  const target = normalize(targetText);
  let score = 0;
  for (const tok of queryTokens) {
    if (tok.length < 2) continue;
    if (target.includes(tok)) {
      score += tok.length >= 4 ? 3 : 1;
    }
  }
  return score;
}

export function answerFromPortfolio(rawQuery: string, data: PortfolioSnapshot): string {
  const q = normalize(rawQuery);
  const tokens = q.split(' ').filter((t) => t.length >= 2);
  const {
    profile,
    education,
    skills,
    projects,
    research,
    experience,
    certificates,
    achievements,
    services,
    resume,
    socialLinks,
  } = data;

  const pubEdu = education.filter((e) => e.published);
  const pubSkills = skills.filter((s) => s.published);
  const pubProjects = projects.filter((p) => p.published);
  const pubResearch = research.filter((r) => r.published);
  const pubExp = experience.filter((e) => e.published);
  const pubCerts = certificates.filter((c) => c.published);
  const pubAch = achievements.filter((a) => a.published);
  const pubServices = services.filter((s) => s.published);
  const pubSocial = socialLinks.filter((s) => s.published);

  const name = profile?.fullName || 'Muhib Ibn Shams';

  // 1. Greeting
  if (/^(hi|hello|hey|salam|assalamu|greetings|good morning|good evening|hlw)\b/.test(q) && tokens.length <= 3) {
    return `Hello! I'm synced live with ${name}'s EEE Portfolio (${profile?.university || 'AIUB'}). You can ask me about his profile, CGPA, projects (like ${pubProjects[0]?.title || 'SKY PILOT 3D'}), technical skills, research, experience, services, resume, or contact info.`;
  }

  // 2. Direct match against a specific Project (including newly added CMS projects)
  let bestProject: { item: ProjectData; score: number } | null = null;
  for (const p of pubProjects) {
    const hay = `${p.title} ${p.slug} ${p.category} ${p.shortDescription} ${p.technologies.join(' ')} ${p.hardwareComponents.join(' ')}`;
    const sc = scoreMatch(tokens, hay);
    if (sc >= 4 && (!bestProject || sc > bestProject.score)) {
      bestProject = { item: p, score: sc };
    }
  }
  if (bestProject && !/\b(all projects|list projects|projects list|how many projects)\b/.test(q)) {
    const p = bestProject.item;
    const parts = [
      `${p.title} (${p.category})`,
      p.fullDescription || p.shortDescription,
      p.technologies.length ? `• Technologies: ${p.technologies.join(', ')}` : '',
      p.hardwareComponents.length ? `• Hardware: ${p.hardwareComponents.join(', ')}` : '',
      p.softwareTools.length ? `• Software: ${p.softwareTools.join(', ')}` : '',
      p.results ? `• Key Results: ${p.results}` : '',
      p.liveDemoUrl ? `• Live/Source Link: ${p.liveDemoUrl}` : '',
    ].filter(Boolean);
    return parts.join('\n');
  }

  // 3. Identity / Who is Muhib / About
  if (/\b(who is|about|muhib|introduce|bio|profile|ke|porichoy|background)\b/.test(q)) {
    const title = profile?.professionalTitle || 'Electrical & Electronic Engineering Student';
    const article = /^[aeiou]/i.test(title) ? 'an' : 'a';
    return [
      `${name} is ${article} ${title} at ${profile?.university || 'AIUB'} (${profile?.department || 'EEE'}).`,
      profile?.detailedBio || profile?.shortBio || '',
      `• Location: ${profile?.location || 'Dhaka, Bangladesh'}`,
      profile?.cgpa ? `• CGPA: ${profile.cgpa}${profile?.completedCredits ? ` (${profile.completedCredits} completed)` : ''}` : '',
      `• Contact: ${profile?.email || 'aiub.muhib@gmail.com'}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 4. Education / University / CGPA / Credits
  if (/\b(education|study|university|aiub|degree|cgpa|gpa|credit|credits|academic|porashona|dean)\b/.test(q)) {
    const eduLines = pubEdu.map(
      (e) =>
        `• ${e.degree} — ${e.institution} (${e.startDate} – ${e.endDate})\n  ${e.description}${e.achievements.length ? `\n  Highlights: ${e.achievements.join('; ')}` : ''}`
    );
    return [
      `Academic Standing for ${name}:`,
      profile?.cgpa ? `• Current CGPA: ${profile.cgpa}` : '',
      profile?.completedCredits ? `• Completed Credits: ${profile.completedCredits}` : '',
      ...eduLines,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 5. Projects overview
  if (/\b(project|projects|prototype|hardware|build|builds|work|works|iot|solar|arduino|esp32)\b/.test(q)) {
    if (pubProjects.length === 0) {
      return `${name} currently has no published projects listed.`;
    }
    const list = pubProjects
      .map((p, idx) => `${idx + 1}. ${p.title} (${p.category}) — ${p.shortDescription}`)
      .join('\n');
    return `${name} has ${pubProjects.length} published engineering projects:\n${list}\n\nAsk me about any specific project name for hardware, technologies, and results!`;
  }

  // 6. Skills & Tools
  if (/\b(skill|skills|tech|technology|technologies|tool|tools|software|programming|matlab|simulink|autocad|multisim|ltspice|python|c\+\+|expertise)\b/.test(q)) {
    if (pubSkills.length === 0) {
      return `Technical skills are currently being updated.`;
    }
    const list = pubSkills
      .map((s) => `• ${s.name} [${s.proficiencyLabel} — ${s.category}]: ${s.description}`)
      .join('\n');
    return `${name}'s Technical Skills & Engineering Tools (${pubSkills.length} listed):\n${list}`;
  }

  // 7. Research & Publications
  if (/\b(research|paper|papers|publication|publications|journal|conference|thesis|study|studies|microgrid|doi)\b/.test(q)) {
    if (pubResearch.length === 0) {
      return `No published research papers are listed at the moment.`;
    }
    const list = pubResearch
      .map(
        (r, i) =>
          `${i + 1}. "${r.title}" (${r.researchArea}, ${r.publicationDate})\n   Venue: ${r.journalOrConference}\n   ${r.abstract}${r.doi ? `\n   DOI: ${r.doi}` : ''}`
      )
      .join('\n\n');
    return `${name}'s Research & Publications:\n${list}`;
  }

  // 8. Experience / Work history
  if (/\b(experience|job|work history|intern|assistant|lab|role|career|organization)\b/.test(q)) {
    if (pubExp.length === 0) {
      return `No work experience entries are currently published.`;
    }
    const list = pubExp
      .map(
        (e) =>
          `• ${e.position} at ${e.organization} (${e.startDate} – ${e.current ? 'Present' : e.endDate})\n  ${e.description}${e.skillsGained.length ? `\n  Skills: ${e.skillsGained.join(', ')}` : ''}`
      )
      .join('\n\n');
    return `${name}'s Engineering Experience:\n${list}`;
  }

  // 9. Certificates & Achievements / Awards
  if (/\b(certificate|certificates|certification|training|award|awards|achievement|achievements|honor|honors|prize)\b/.test(q)) {
    const certLines = pubCerts.map(
      (c) => `• [Certificate] ${c.title} — ${c.issuingOrganization} (${c.issueDate})`
    );
    const achLines = pubAch.map(
      (a) => `• [Award] ${a.title} — ${a.organization} (${a.date}): ${a.description}`
    );
    return [
      `${name}'s Certifications & Achievements:`,
      ...certLines,
      ...achLines,
    ].join('\n');
  }

  // 10. Services
  if (/\b(service|services|consult|consultation|hire|freelance|offer)\b/.test(q)) {
    if (pubServices.length === 0) {
      return `${name} collaborates on Renewable Energy Systems, Embedded IoT Prototyping, and MATLAB/Simulink Power Simulations.`;
    }
    const list = pubServices
      .map((s) => `• ${s.title}: ${s.description} (${s.features.join(', ')})`)
      .join('\n');
    return `Engineering Services offered by ${name}:\n${list}`;
  }

  // 11. Resume / CV
  if (/\b(resume|cv|download|pdf)\b/.test(q)) {
    const hasCustom =
      resume?.resumeUrl &&
      resume.resumeUrl.trim() &&
      !resume.resumeUrl.includes('w3.org/WAI/ER/tests');
    return `${name}'s live auto-synced CV PDF (always up-to-date with the latest portfolio changes${resume?.lastUpdated ? `, published ${resume.lastUpdated}` : ''}) is available to preview and download at /cv${hasCustom ? `\nUploaded PDF copy: ${resume.resumeUrl}` : ''}`;
  }

  // 12. Contact / Email / Phone / Social / Google Sites
  if (/\b(contact|email|mail|phone|whatsapp|call|reach|address|location|dhaka|social|github|linkedin|website|google site|link|jogajog)\b/.test(q)) {
    const socialText = pubSocial.map((s) => `• ${s.platform}: ${s.url}`).join('\n');
    return [
      `Contact ${name}:`,
      `• Email: ${profile?.email || 'aiub.muhib@gmail.com'}`,
      profile?.phone ? `• Phone / WhatsApp: ${profile.phone}` : '',
      `• Location: ${profile?.location || 'Dhaka, Bangladesh'}`,
      profile?.googleSitesUrl ? `• Google Sites: ${profile.googleSitesUrl}` : '',
      socialText ? `\nSocial Channels:\n${socialText}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 13. Fuzzy keyword search across all sections so newly added custom topics also match
  const matchedLines: string[] = [];
  pubSkills.forEach((s) => {
    if (scoreMatch(tokens, `${s.name} ${s.category} ${s.description}`) >= 3) {
      matchedLines.push(`• Skill — ${s.name} (${s.proficiencyLabel}): ${s.description}`);
    }
  });
  pubResearch.forEach((r) => {
    if (scoreMatch(tokens, `${r.title} ${r.researchArea} ${r.abstract}`) >= 3) {
      matchedLines.push(`• Research — ${r.title}: ${r.abstract}`);
    }
  });
  pubExp.forEach((e) => {
    if (scoreMatch(tokens, `${e.position} ${e.organization} ${e.description}`) >= 3) {
      matchedLines.push(`• Experience — ${e.position} at ${e.organization}: ${e.description}`);
    }
  });
  pubServices.forEach((s) => {
    if (scoreMatch(tokens, `${s.title} ${s.description} ${s.features.join(' ')}`) >= 3) {
      matchedLines.push(`• Service — ${s.title}: ${s.description}`);
    }
  });
  if (data.sectionCustomizations) {
    Object.values(data.sectionCustomizations).forEach((sec) => {
      if (!sec) return;
      (sec.extraBlocks || [])
        .filter((b) => b.published)
        .forEach((b) => {
          if (scoreMatch(tokens, `${b.heading} ${b.subheading || ''} ${b.bodyText}`) >= 3) {
            matchedLines.push(`• ${sec.id.toUpperCase()} — ${b.heading}: ${b.bodyText}`);
          }
        });
    });
  }

  if (matchedLines.length > 0) {
    return `Here is what I found in ${name}'s live portfolio:\n${matchedLines.slice(0, 5).join('\n')}`;
  }

  // 14. Smart comprehensive summary fallback
  return [
    `${name} is a ${profile?.professionalTitle || 'Electrical & Electronic Engineering Student'} at ${profile?.university || 'AIUB'} (CGPA: ${profile?.cgpa || '3.78 / 4.00'}).`,
    `• Projects (${pubProjects.length}): ${pubProjects.slice(0, 3).map((p) => p.title).join(', ')}`,
    `• Core Skills (${pubSkills.length}): ${pubSkills.slice(0, 5).map((s) => s.name).join(', ')}`,
    `• Contact: ${profile?.email || 'aiub.muhib@gmail.com'} | ${profile?.location || 'Dhaka, Bangladesh'}`,
    `Try asking about a specific project, skills, CGPA/education, research papers, experience, certificates, or resume!`,
  ].join('\n');
}
