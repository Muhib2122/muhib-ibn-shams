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

export interface ChatContextMemory {
  lastProjectSlug?: string;
  lastTopic?: string;
}

export interface PortfolioChatAnswer {
  text: string;
  suggestedRoute?: string;
  suggestedLabel?: string;
  matchedProjectSlug?: string;
  matchedTopic?: string;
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

  const pubEdu = education.filter((e) => e.published !== false);
  const pubSkills = skills.filter((s) => s.published !== false);
  const pubProjects = projects.filter((p) => p.published !== false);
  const pubResearch = research.filter((r) => r.published !== false);
  const pubExp = experience.filter((e) => e.published !== false);
  const pubCerts = certificates.filter((c) => c.published !== false);
  const pubAch = achievements.filter((a) => a.published !== false);
  const pubServices = services.filter((s) => s.published !== false);
  const pubSocial = socialLinks.filter((s) => s.published !== false);

  const lines: string[] = [];

  if (profile) {
    lines.push(
      `[PROFILE] Name: ${profile.fullName} | Title: ${profile.professionalTitle} | University: ${profile.university} | Dept: ${profile.department} | Status: ${profile.academicStatus} | CGPA: ${profile.cgpa || 'N/A'} | Credits: ${profile.completedCredits || 'N/A'} | Location: ${profile.location} | Email: ${profile.email} | Phone: ${profile.phone || 'N/A'} | Website: ${profile.website || 'N/A'} | Google Sites: ${profile.googleSitesUrl}`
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
            `- ${e.degree} at ${e.institution} (${e.startDate} - ${e.endDate}): ${e.description}. Highlights: ${(e.achievements || []).join(', ')}`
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
            `- ${p.title} [${p.category}]: ${p.shortDescription} | Tech: ${(p.technologies || []).join(', ')} | Hardware: ${(p.hardwareComponents || []).join(', ')} | Software: ${(p.softwareTools || []).join(', ')}${p.objectives ? ` | Objectives: ${p.objectives}` : ''}${p.implementationDetails ? ` | Implementation: ${p.implementationDetails}` : ''}${p.roadmapPhases?.length ? ` | Roadmap: ${p.roadmapPhases.map((r) => `${r.phase} (${r.timeframe}: ${r.status})`).join('; ')}` : ''} | Results: ${p.results}`
        )
        .join('\n')}`
    );
  }

  if (pubResearch.length > 0) {
    lines.push(
      `[RESEARCH]\n${pubResearch
        .map(
          (r) =>
            `- "${r.title}" (${r.researchArea}, ${r.publicationDate}, ${r.journalOrConference}): ${r.abstract}${r.doi ? ` | DOI: ${r.doi}` : ''}${r.externalUrl ? ` | URL: ${r.externalUrl}` : ''}`
        )
        .join('\n')}`
    );
  }

  if (pubExp.length > 0) {
    lines.push(
      `[EXPERIENCE]\n${pubExp
        .map(
          (e) =>
            `- ${e.position} at ${e.organization} (${e.startDate} - ${e.current ? 'Present' : e.endDate}): ${e.description} | Skills: ${(e.skillsGained || []).join(', ')}`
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
        .map((s) => `- ${s.title}: ${s.description} (${(s.features || []).join(', ')})`)
        .join('\n')}`
    );
  }

  if (resume?.published !== false) {
    lines.push(`[RESUME/CV] Live Auto-Synced CV PDF at /cv (Updated: ${resume?.lastUpdated || 'live'}, Mode: ${resume?.mode || 'auto'})`);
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
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s.+/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SYNONYM_GROUPS: Record<string, string[]> = {
  solar: ['pv', 'photovoltaic', 'sun', 'panel', 'irradiance', 'renewable'],
  iot: ['esp32', 'esp8266', 'arduino', 'mqtt', 'sensor', 'telemetry', 'microcontroller', 'nodemcu'],
  grid: ['microgrid', 'power', 'distribution', 'voltage', 'load', 'energy'],
  sim: ['matlab', 'simulink', 'ltspice', 'multisim', 'proteus', 'simulation'],
  cv: ['resume', 'pdf', 'biodata', 'download'],
  contact: ['email', 'mail', 'phone', 'whatsapp', 'reach', 'jogajog', 'number', 'linkedin', 'github', 'researchgate'],
  edu: ['cgpa', 'gpa', 'credit', 'credits', 'aiub', 'university', 'varsity', 'degree', 'porashona', 'bsc'],
  research: ['paper', 'papers', 'journal', 'conference', 'thesis', 'doi', 'publication', 'publications', 'researchgate', 'orcid'],
};

function expandTokens(rawTokens: string[]): string[] {
  const expanded = new Set(rawTokens);
  for (const tok of rawTokens) {
    for (const [key, list] of Object.entries(SYNONYM_GROUPS)) {
      if (tok === key || list.includes(tok)) {
        expanded.add(key);
        list.forEach((s) => expanded.add(s));
      }
    }
  }
  return Array.from(expanded);
}

/**
 * Lightweight Dice-like character bigram similarity so minor typos
 * (e.g., "projct", "resarch", "matlb", "microgird") still match accurately.
 */
function fuzzyMatch(token: string, target: string): boolean {
  if (token.length < 4) return target.includes(token);
  if (target.includes(token)) return true;
  const words = target.split(' ');
  for (const w of words) {
    if (Math.abs(w.length - token.length) > 2) continue;
    if (w.slice(0, 3) === token.slice(0, 3) && w.length >= 4) {
      let common = 0;
      for (let i = 0; i < token.length - 1; i++) {
        if (w.includes(token.slice(i, i + 2))) common++;
      }
      if (common / Math.max(1, token.length - 1) >= 0.55) return true;
    }
  }
  return false;
}

function scoreMatch(queryTokens: string[], targetText: string, expandedTokens?: string[]): number {
  const target = normalize(targetText);
  let score = 0;
  for (const tok of queryTokens) {
    if (tok.length < 2) continue;
    if (target.includes(tok)) {
      score += tok.length >= 4 ? 4 : 1.5;
    } else if (fuzzyMatch(tok, target)) {
      score += 2;
    }
  }
  if (expandedTokens) {
    for (const tok of expandedTokens) {
      if (queryTokens.includes(tok) || tok.length < 3) continue;
      if (target.includes(tok)) score += 1.2;
    }
  }
  return score;
}

function formatProjectDetails(p: ProjectData, focus?: 'hardware' | 'results' | 'roadmap' | 'links' | 'all'): string {
  const parts: string[] = [`${p.title} (${p.category})`];
  if (!focus || focus === 'all') {
    parts.push(p.fullDescription || p.shortDescription);
  }
  if ((!focus || focus === 'all' || focus === 'hardware') && (p.hardwareComponents?.length || p.technologies?.length)) {
    if (p.technologies?.length) parts.push(`• Technologies: ${p.technologies.join(', ')}`);
    if (p.hardwareComponents?.length) parts.push(`• Hardware: ${p.hardwareComponents.join(', ')}`);
    if (p.softwareTools?.length) parts.push(`• Software: ${p.softwareTools.join(', ')}`);
  }
  if ((!focus || focus === 'all' || focus === 'roadmap') && p.roadmapPhases?.length) {
    parts.push(
      `• Roadmap:\n${p.roadmapPhases.map((r) => `  - ${r.phase} [${r.status}] (${r.timeframe}): ${r.summary}`).join('\n')}`
    );
  }
  if ((!focus || focus === 'all' || focus === 'results') && p.results) {
    parts.push(`• Key Results: ${p.results}`);
  }
  if ((!focus || focus === 'all' || focus === 'links') && (p.githubUrl || p.liveDemoUrl)) {
    if (p.githubUrl) parts.push(`• GitHub: ${p.githubUrl}`);
    if (p.liveDemoUrl) parts.push(`• Live Demo / Docs: ${p.liveDemoUrl}`);
  }
  return parts.join('\n');
}

/**
 * Rich, zero-API, live-synchronized portfolio answer engine.
 * Supports English + Banglish, typo tolerance, synonym expansion, multi-intent
 * questions (e.g., "CGPA and skills"), and follow-up project context memory.
 */
export function answerFromPortfolioRich(
  rawQuery: string,
  data: PortfolioSnapshot,
  memory?: ChatContextMemory
): PortfolioChatAnswer {
  const q = normalize(rawQuery);
  const rawTokens = q.split(' ').filter((t) => t.length >= 2);
  const expandedTokens = expandTokens(rawTokens);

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

  const pubEdu = education.filter((e) => e.published !== false);
  const pubSkills = skills.filter((s) => s.published !== false);
  const pubProjects = projects.filter((p) => p.published !== false);
  const pubResearch = research.filter((r) => r.published !== false);
  const pubExp = experience.filter((e) => e.published !== false);
  const pubCerts = certificates.filter((c) => c.published !== false);
  const pubAch = achievements.filter((a) => a.published !== false);
  const pubServices = services.filter((s) => s.published !== false);
  const pubSocial = socialLinks.filter((s) => s.published !== false);

  const name = profile?.fullName || 'Muhib Ibn Shams';

  // 1. Greeting (English & Banglish/Islamic)
  if (/^(hi|hello|hey|salam|assalamu|assalamualaikum|aoa|greetings|good morning|good afternoon|good evening|hlw|hlo|yo|kemon acho|kmn acho)\b/.test(q) && rawTokens.length <= 4) {
    return {
      text: `Hello! I'm synced live with ${name}'s EEE Portfolio (${pubProjects.length} projects, ${pubSkills.length} skills, ${pubResearch.length} papers, ${pubExp.length} roles).\nAsk me anything in English or Banglish — like "Projects", "CGPA koto?", "Skills & Tools", "Research papers", "CV dao", or "Contact info"!`,
      suggestedRoute: '/cv',
      suggestedLabel: 'Open Live CV',
    };
  }

  // 2. Thanks / closing
  if (/^(thanks|thank you|thx|tysm|dhonnobad|shukriya|bye|ok great|awesome|nice)\b/.test(q) && rawTokens.length <= 4) {
    return {
      text: `You're welcome! Let me know if you want to explore any project details, research publications, or download ${name}'s live auto-synced CV at /cv.`,
      suggestedRoute: '/cv',
      suggestedLabel: 'Download Live CV',
    };
  }

  // 3. Follow-up question about last discussed project
  if (memory?.lastProjectSlug) {
    const prevProj = pubProjects.find((p) => p.slug === memory.lastProjectSlug);
    if (prevProj) {
      if (/\b(hardware|component|components|sensor|sensors|parts|board|pin)\b/.test(q)) {
        return {
          text: formatProjectDetails(prevProj, 'hardware'),
          suggestedRoute: `/projects/${prevProj.slug}`,
          suggestedLabel: 'Open Project',
          matchedProjectSlug: prevProj.slug,
        };
      }
      if (/\b(result|results|outcome|efficiency|output|performance|labh)\b/.test(q)) {
        return {
          text: formatProjectDetails(prevProj, 'results'),
          suggestedRoute: `/projects/${prevProj.slug}`,
          suggestedLabel: 'Open Project',
          matchedProjectSlug: prevProj.slug,
        };
      }
      if (/\b(roadmap|phase|phases|timeline|plan|step|steps)\b/.test(q)) {
        return {
          text: formatProjectDetails(prevProj, 'roadmap'),
          suggestedRoute: `/projects/${prevProj.slug}`,
          suggestedLabel: 'Open Project',
          matchedProjectSlug: prevProj.slug,
        };
      }
      if (/\b(repo|github|demo|link|source|code)\b/.test(q) && rawTokens.length <= 4) {
        return {
          text: formatProjectDetails(prevProj, 'links'),
          suggestedRoute: `/projects/${prevProj.slug}`,
          suggestedLabel: 'Open Project',
          matchedProjectSlug: prevProj.slug,
        };
      }
    }
  }

  // 4. Direct match against a specific Project (including newly added CMS projects)
  const isAskingList = /\b(all projects|list projects|projects list|how many projects|koita project|sob project)\b/.test(q);
  if (!isAskingList) {
    let bestProject: { item: ProjectData; score: number } | null = null;
    for (const p of pubProjects) {
      const hay = `${p.title} ${p.slug} ${p.category} ${p.shortDescription} ${(p.technologies || []).join(' ')} ${(p.hardwareComponents || []).join(' ')} ${(p.softwareTools || []).join(' ')}`;
      const sc = scoreMatch(rawTokens, hay);
      if (sc >= 5 && (!bestProject || sc > bestProject.score)) {
        bestProject = { item: p, score: sc };
      }
    }
    if (bestProject) {
      const p = bestProject.item;
      return {
        text: `${formatProjectDetails(p, 'all')}\n\nTip: Ask "hardware?", "roadmap?", or "results?" for a quick breakdown of this project!`,
        suggestedRoute: `/projects/${p.slug}`,
        suggestedLabel: 'View Project Details',
        matchedProjectSlug: p.slug,
        matchedTopic: 'projects',
      };
    }
  }

  // 5. Direct match against a specific Research paper
  const isAskingResearchList = /\b(all papers|list papers|research list|how many papers|sob paper)\b/.test(q);
  if (!isAskingResearchList && pubResearch.length > 0 && rawTokens.length >= 2) {
    let bestPaper: { item: ResearchData; score: number } | null = null;
    for (const r of pubResearch) {
      const hay = `${r.title} ${r.researchArea} ${r.journalOrConference} ${r.authors} ${r.doi || ''}`;
      const sc = scoreMatch(rawTokens, hay);
      if (sc >= 7 && (!bestPaper || sc > bestPaper.score)) {
        bestPaper = { item: r, score: sc };
      }
    }
    if (bestPaper) {
      const r = bestPaper.item;
      return {
        text: [
          `Research Paper: "${r.title}"`,
          `• Area: ${r.researchArea}`,
          `• Authors: ${r.authors}`,
          `• Venue: ${r.journalOrConference} (${r.publicationDate})`,
          r.abstract ? `• Abstract: ${r.abstract}` : '',
          r.doi ? `• DOI: ${r.doi}` : '',
          r.externalUrl ? `• Link: ${r.externalUrl}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        suggestedRoute: '/research',
        suggestedLabel: 'Open Research Page',
        matchedTopic: 'research',
      };
    }
  }

  // 6. Multi-intent detection so combined questions ("CGPA and skills", "projects & CV") return ALL matching sections!
  const intents = {
    about: /\b(who is|about|muhib|introduce|bio|profile|ke|porichoy|background|somporke)\b/.test(q),
    edu: /\b(education|study|university|varsity|aiub|degree|cgpa|gpa|credit|credits|academic|porashona|dean|bsc|result|koto cgpa|cg)\b/.test(q),
    projects: /\b(project|projects|prototype|hardware|build|builds|work|works|kaj|projct|dekhao)\b/.test(q),
    skills: /\b(skill|skills|tech|technology|technologies|tool|tools|software|programming|matlab|simulink|autocad|multisim|ltspice|python|c\+\+|expertise|jane|pari)\b/.test(q),
    research: /\b(research|paper|papers|publication|publications|journal|conference|thesis|study|doi|resarch|researchgate|orcid|scholar)\b/.test(q),
    experience: /\b(experience|job|work history|intern|assistant|lab|role|career|organization|chakri|kajer)\b/.test(q),
    certs: /\b(certificate|certificates|certification|training|award|awards|achievement|achievements|honor|honors|prize|course|mathworks)\b/.test(q),
    services: /\b(service|services|consult|consultation|hire|freelance|offer|help)\b/.test(q),
    cv: /\b(resume|cv|download|pdf|biodata)\b/.test(q),
    contact: /\b(contact|email|mail|phone|whatsapp|call|reach|address|location|dhaka|social|github|linkedin|website|google site|link|jogajog|number|dao)\b/.test(q),
  };

  const sections: string[] = [];
  let suggestedRoute: string | undefined;
  let suggestedLabel: string | undefined;
  let matchedTopic: string | undefined;

  if (intents.about) {
    const title = profile?.professionalTitle || 'Electrical & Electronic Engineering Student';
    const article = /^[aeiou]/i.test(title) ? 'an' : 'a';
    sections.push(
      [
        `${name} is ${article} ${title} at ${profile?.university || 'AIUB'} (${profile?.department || 'EEE'}).`,
        profile?.detailedBio || profile?.shortBio || '',
        `• Location: ${profile?.location || 'Dhaka, Bangladesh'}`,
        profile?.cgpa ? `• CGPA: ${profile.cgpa}${profile?.completedCredits ? ` (${profile.completedCredits} completed)` : ''}` : '',
        `• Contact: ${profile?.email || 'aiub.muhib@gmail.com'}`,
      ]
        .filter(Boolean)
        .join('\n')
    );
    suggestedRoute ||= '/about';
    suggestedLabel ||= 'About Page';
    matchedTopic ||= 'about';
  }

  if (intents.edu) {
    const eduLines = pubEdu.map(
      (e) =>
        `• ${e.degree} — ${e.institution} (${e.startDate} – ${e.endDate})\n  ${e.description}${e.achievements?.length ? `\n  Highlights: ${e.achievements.join('; ')}` : ''}`
    );
    sections.push(
      [
        `Academic Standing (${name}):`,
        profile?.cgpa ? `• Current CGPA: ${profile.cgpa}` : '',
        profile?.completedCredits ? `• Completed Credits: ${profile.completedCredits}` : '',
        ...eduLines,
      ]
        .filter(Boolean)
        .join('\n')
    );
    suggestedRoute ||= '/education';
    suggestedLabel ||= 'View Education';
    matchedTopic ||= 'education';
  }

  if (intents.projects) {
    if (pubProjects.length === 0) {
      sections.push(`${name} currently has no published projects listed.`);
    } else {
      const list = pubProjects
        .map((p, idx) => `${idx + 1}. ${p.title} (${p.category}) — ${p.shortDescription}`)
        .join('\n');
      sections.push(`Engineering Projects (${pubProjects.length}):\n${list}\n\nAsk about any project name for hardware, roadmap, and results!`);
    }
    suggestedRoute ||= '/projects';
    suggestedLabel ||= 'Browse Projects';
    matchedTopic ||= 'projects';
  }

  if (intents.skills) {
    if (pubSkills.length === 0) {
      sections.push('Technical skills are currently being updated in the Admin CMS.');
    } else {
      const grouped = new Map<string, string[]>();
      pubSkills.forEach((s) => {
        const list = grouped.get(s.category) || [];
        list.push(`${s.name} (${s.proficiencyLabel})`);
        grouped.set(s.category, list);
      });
      const lines = Array.from(grouped.entries()).map(([cat, list]) => `• ${cat}: ${list.join(', ')}`);
      sections.push(`Technical Skills & Tools (${pubSkills.length}):\n${lines.join('\n')}`);
    }
    suggestedRoute ||= '/skills';
    suggestedLabel ||= 'View Skills';
    matchedTopic ||= 'skills';
  }

  if (intents.research) {
    if (pubResearch.length === 0) {
      sections.push('No published research papers are listed yet.');
    } else {
      const list = pubResearch
        .map(
          (r, i) =>
            `${i + 1}. "${r.title}" (${r.researchArea}, ${r.publicationDate})\n   Venue: ${r.journalOrConference}${r.doi ? `\n   DOI: ${r.doi}` : ''}`
        )
        .join('\n\n');
      sections.push(`Research & Publications (${pubResearch.length}):\n${list}`);
    }
    suggestedRoute ||= '/research';
    suggestedLabel ||= 'View Research';
    matchedTopic ||= 'research';
  }

  if (intents.experience) {
    if (pubExp.length === 0) {
      sections.push('No work experience entries are currently published.');
    } else {
      const list = pubExp
        .map(
          (e) =>
            `• ${e.position} at ${e.organization} (${e.startDate} – ${e.current ? 'Present' : e.endDate})\n  ${e.description}${e.skillsGained?.length ? `\n  Skills: ${e.skillsGained.join(', ')}` : ''}`
        )
        .join('\n\n');
      sections.push(`Engineering Experience (${pubExp.length}):\n${list}`);
    }
    suggestedRoute ||= '/experience';
    suggestedLabel ||= 'View Experience';
    matchedTopic ||= 'experience';
  }

  if (intents.certs) {
    const certLines = pubCerts.map(
      (c) => `• [Certificate] ${c.title} — ${c.issuingOrganization} (${c.issueDate})`
    );
    const achLines = pubAch.map(
      (a) => `• [Award] ${a.title} — ${a.organization} (${a.date}): ${a.description}`
    );
    sections.push([`Certifications & Achievements:`, ...certLines, ...achLines].join('\n'));
    suggestedRoute ||= '/achievements';
    suggestedLabel ||= 'View Achievements';
    matchedTopic ||= 'achievements';
  }

  if (intents.services) {
    if (pubServices.length === 0) {
      sections.push(`${name} collaborates on Renewable Energy Systems, Embedded IoT Prototyping, and MATLAB/Simulink Power Simulations.`);
    } else {
      const list = pubServices
        .map((s) => `• ${s.title}: ${s.description} (${(s.features || []).join(', ')})`)
        .join('\n');
      sections.push(`Engineering Services offered by ${name}:\n${list}`);
    }
    suggestedRoute ||= '/contact';
    suggestedLabel ||= 'Collaborate';
    matchedTopic ||= 'services';
  }

  if (intents.cv) {
    const hasCustom =
      resume?.resumeUrl &&
      resume.resumeUrl.trim() &&
      !resume.resumeUrl.includes('w3.org/WAI/ER/tests');
    sections.push(
      `Live Auto-Synced CV PDF (always updated whenever Admin CMS changes${resume?.lastUpdated ? ` • ${resume.lastUpdated}` : ''}):\nPreview & Download at /cv${hasCustom ? `\nUploaded PDF copy: ${resume.resumeUrl}` : ''}`
    );
    suggestedRoute = '/cv';
    suggestedLabel = 'Open Live CV / PDF';
    matchedTopic ||= 'cv';
  }

  if (intents.contact) {
    const socialText = pubSocial.map((s) => `• ${s.platform}: ${s.url}`).join('\n');
    sections.push(
      [
        `Contact ${name}:`,
        `• Email: ${profile?.email || 'aiub.muhib@gmail.com'}`,
        profile?.phone ? `• Phone / WhatsApp: ${profile.phone}` : '',
        `• Location: ${profile?.location || 'Dhaka, Bangladesh'}`,
        profile?.googleSitesUrl ? `• Google Sites: ${profile.googleSitesUrl}` : '',
        socialText ? `\nSocial Channels:\n${socialText}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    suggestedRoute ||= '/contact';
    suggestedLabel ||= 'Open Contact Form';
    matchedTopic ||= 'contact';
  }

  if (sections.length > 0) {
    return {
      text: sections.join('\n\n'),
      suggestedRoute,
      suggestedLabel,
      matchedTopic,
    };
  }

  // 7. Semantic / synonym fuzzy search across ALL CMS sections (including custom blocks!)
  const matchedEntries: Array<{ score: number; line: string; route?: string; label?: string }> = [];

  pubProjects.forEach((p) => {
    const sc = scoreMatch(
      rawTokens,
      `${p.title} ${p.category} ${p.shortDescription} ${p.fullDescription} ${(p.technologies || []).join(' ')} ${(p.hardwareComponents || []).join(' ')}`,
      expandedTokens
    );
    if (sc >= 3) {
      matchedEntries.push({
        score: sc,
        line: `• Project — ${p.title}: ${p.shortDescription}`,
        route: `/projects/${p.slug}`,
        label: 'Open Project',
      });
    }
  });
  pubSkills.forEach((s) => {
    const sc = scoreMatch(rawTokens, `${s.name} ${s.category} ${s.description}`, expandedTokens);
    if (sc >= 3) {
      matchedEntries.push({
        score: sc,
        line: `• Skill — ${s.name} (${s.proficiencyLabel}): ${s.description}`,
        route: '/skills',
        label: 'View Skills',
      });
    }
  });
  pubResearch.forEach((r) => {
    const sc = scoreMatch(rawTokens, `${r.title} ${r.researchArea} ${r.abstract} ${r.journalOrConference}`, expandedTokens);
    if (sc >= 3) {
      matchedEntries.push({
        score: sc,
        line: `• Research — ${r.title}: ${r.abstract.slice(0, 140)}`,
        route: '/research',
        label: 'View Research',
      });
    }
  });
  pubExp.forEach((e) => {
    const sc = scoreMatch(rawTokens, `${e.position} ${e.organization} ${e.description}`, expandedTokens);
    if (sc >= 3) {
      matchedEntries.push({
        score: sc,
        line: `• Experience — ${e.position} at ${e.organization}: ${e.description}`,
        route: '/experience',
        label: 'View Experience',
      });
    }
  });
  pubServices.forEach((s) => {
    const sc = scoreMatch(rawTokens, `${s.title} ${s.description} ${(s.features || []).join(' ')}`, expandedTokens);
    if (sc >= 3) {
      matchedEntries.push({
        score: sc,
        line: `• Service — ${s.title}: ${s.description}`,
        route: '/contact',
        label: 'Contact',
      });
    }
  });
  if (data.sectionCustomizations) {
    Object.values(data.sectionCustomizations).forEach((sec) => {
      if (!sec) return;
      (sec.extraBlocks || [])
        .filter((b) => b.published)
        .forEach((b) => {
          const sc = scoreMatch(rawTokens, `${b.heading} ${b.subheading || ''} ${b.bodyText}`, expandedTokens);
          if (sc >= 3) {
            matchedEntries.push({
              score: sc,
              line: `• ${sec.id.toUpperCase()} — ${b.heading}: ${b.bodyText}`,
            });
          }
        });
    });
  }

  if (matchedEntries.length > 0) {
    matchedEntries.sort((a, b) => b.score - a.score);
    const top = matchedEntries.slice(0, 5);
    return {
      text: `Here is what matches in ${name}'s live portfolio:\n${top.map((t) => t.line).join('\n')}`,
      suggestedRoute: top[0].route,
      suggestedLabel: top[0].label,
    };
  }

  // 8. Smart live summary fallback
  return {
    text: [
      `${name} — ${profile?.professionalTitle || 'EEE Student'} at ${profile?.university || 'AIUB'} (CGPA: ${profile?.cgpa || 'N/A'}).`,
      `• Projects (${pubProjects.length}): ${pubProjects.slice(0, 3).map((p) => p.title).join(', ') || 'See /projects'}`,
      `• Core Skills (${pubSkills.length}): ${pubSkills.slice(0, 5).map((s) => s.name).join(', ') || 'See /skills'}`,
      `• Research (${pubResearch.length}) • Experience (${pubExp.length}) • Live CV: /cv`,
      `Try asking: "Projects", "CGPA koto?", "Skills & Tools", "Research papers", "CV dao", or "Contact"!`,
    ].join('\n'),
    suggestedRoute: '/cv',
    suggestedLabel: 'Open Live CV',
  };
}

export function answerFromPortfolio(rawQuery: string, data: PortfolioSnapshot): string {
  return answerFromPortfolioRich(rawQuery, data).text;
}
