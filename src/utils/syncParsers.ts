/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  AchievementData,
  CertificateData,
  EducationData,
  ExperienceData,
  HighlightData,
  ProfileData,
  ProjectData,
  ResearchData,
  SkillData,
  SyncProposalData,
  SyncSource,
  SyncTargetSection,
} from '../types';
import {
  canonicalCertificateKeys,
  canonicalEducationKeys,
  canonicalExperienceKeys,
  canonicalHighlightKeys,
  canonicalProjectKeys,
  canonicalSkillKey,
  dedupeKey,
  extractGoogleDriveFileId,
} from './mediaUrl';

const KNOWN_DRIVE_IMAGES: Record<string, string> = {
  '1lu6m1qsvvjheluq3mktgm5o6g71nslrm': '/images/real/microbe-genome-cert.jpg',
  '1ghmoxlgoygy7ct-ngobstfladpi5foa1': '/images/real/cosmic-spectrum-cert.png',
  '1w1y2x8p3ipveufmk3_up7pj57gfjw8ef': '/images/real/erasmus-mundus-cert.png',
  '1evh80pooladqrm0ox_vyfvofy_s7rku7': '/images/real/ysdi-ncc-cert.png',
};

function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.replace(/[.,;:\s]+$/, '')}.`;
}

/**
 * RFC-4180 compliant minimal CSV parser (handles quoted commas & escaped quotes).
 */
export function parseCsvRows(csvText: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const text = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\n') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) record[h] = (cols[idx] || '').trim();
    });
    return record;
  });
}

function makeBaseProposal(
  source: SyncSource,
  targetSection: SyncTargetSection,
  title: string,
  summary: string,
  proposedData: Record<string, unknown>,
  externalId?: string,
  sourceUrl?: string
): Omit<SyncProposalData, 'id'> {
  return {
    source,
    targetSection,
    action: 'create',
    title,
    summary,
    externalId,
    sourceUrl,
    beforeData: null,
    proposedData,
    diffFields: Object.keys(proposedData).filter((k) => {
      const v = proposedData[k];
      return v !== undefined && v !== null && String(v).trim() !== '';
    }),
    status: 'pending',
    emailStatus: 'skipped',
  };
}

/**
 * Parses LinkedIn official Data Export CSVs (Positions, Education, Skills,
 * Certifications, Projects, Profile) into Pending Sync Proposals requiring approval.
 */
export function parseLinkedInCsv(
  fileType: 'positions' | 'education' | 'skills' | 'certifications' | 'projects' | 'profile' | 'shares',
  csvText: string,
  sourceUrl?: string
): Array<Omit<SyncProposalData, 'id'>> {
  const rows = parseCsvRows(csvText);
  const proposals: Array<Omit<SyncProposalData, 'id'>> = [];

  for (const row of rows) {
    if (fileType === 'positions') {
      const position = row['title'] || row['position'] || '';
      const organization = row['company name'] || row['organization'] || '';
      if (!position || !organization) continue;
      const startDate = row['started on'] || row['start date'] || '';
      const endDate = row['finished on'] || row['end date'] || 'Present';
      const current = !row['finished on'] || endDate.toLowerCase() === 'present';
      proposals.push(
        makeBaseProposal(
          'linkedin',
          'experience',
          `${position} @ ${organization}`,
          `New experience imported from LinkedIn Positions (${startDate || 'N/A'} - ${endDate}).`,
          {
            position,
            organization,
            employmentType: row['location'] || 'Full-time / Role',
            startDate,
            endDate: current ? 'Present' : endDate,
            current,
            description: row['description'] || `${position} at ${organization}.`,
            skillsGained: [],
            order: 99,
            published: true,
          },
          `li-pos-${position}-${organization}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          sourceUrl
        )
      );
    } else if (fileType === 'education') {
      const institution = row['school name'] || row['institution'] || '';
      const degree = row['degree name'] || row['degree'] || '';
      if (!institution) continue;
      proposals.push(
        makeBaseProposal(
          'linkedin',
          'education',
          `${degree || 'Degree'} — ${institution}`,
          `Education record imported from LinkedIn.`,
          {
            institution,
            degree: degree || 'Academic Program',
            department: row['activities'] || row['notes'] || '',
            startDate: row['start date'] || '',
            endDate: row['end date'] || 'Present',
            current: !row['end date'],
            description: row['notes'] || row['activities'] || `${degree} at ${institution}`,
            achievements: [],
            order: 99,
            published: true,
          },
          `li-edu-${institution}-${degree}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          sourceUrl
        )
      );
    } else if (fileType === 'skills') {
      const name = row['name'] || row['skill'] || '';
      if (!name) continue;
      proposals.push(
        makeBaseProposal(
          'linkedin',
          'skills',
          `Skill: ${name}`,
          `New technical skill imported from LinkedIn Skills.`,
          {
            name,
            category: 'Electrical Engineering',
            description: `Imported from LinkedIn profile skills.`,
            icon: 'Cpu',
            proficiencyLabel: 'Proficient',
            order: 99,
            published: true,
          },
          `li-skill-${name}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          sourceUrl
        )
      );
    } else if (fileType === 'certifications') {
      const title = row['name'] || row['title'] || '';
      const issuingOrganization = row['authority'] || row['organization'] || '';
      if (!title) continue;
      const certUrl = row['url'] || '';
      const driveId = (certUrl ? extractGoogleDriveFileId(certUrl) : null)?.toLowerCase() || '';
      const mappedImg = driveId ? KNOWN_DRIVE_IMAGES[driveId] || '' : '';
      proposals.push(
        makeBaseProposal(
          'linkedin',
          'certificates',
          `Cert: ${title}`,
          `Certification imported from LinkedIn (${issuingOrganization || 'Issuer'}).`,
          {
            title,
            issuingOrganization: issuingOrganization || 'LinkedIn Certification',
            issueDate: row['started on'] || row['issue date'] || '',
            certificateImage: mappedImg,
            verificationUrl: certUrl,
            description: row['license number'] ? `Credential ID: ${row['license number']}` : `Issued by ${issuingOrganization || 'Verified Authority'}.`,
            order: 99,
            published: true,
          },
          `li-cert-${title}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          certUrl || sourceUrl
        )
      );
    } else if (fileType === 'projects') {
      const title = row['title'] || '';
      const rawDesc = (row['description'] || '').trim();
      const projUrl = (row['url'] || '').trim();
      if (!title || (!rawDesc && !projUrl)) continue;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `project-${Date.now()}`;
      proposals.push(
        makeBaseProposal(
          'linkedin',
          'projects',
          `Project: ${title}`,
          `Project imported from LinkedIn Projects.`,
          {
            title,
            slug,
            shortDescription: trimAtWordBoundary(rawDesc || title, 180),
            fullDescription: rawDesc || title,
            coverImage: '',
            galleryImages: [],
            category: 'Engineering',
            technologies: [],
            hardwareComponents: [],
            softwareTools: [],
            objectives: '',
            implementationDetails: '',
            results: '',
            liveDemoUrl: projUrl,
            featured: false,
            published: true,
            order: 99,
          },
          `li-proj-${slug}`,
          projUrl || sourceUrl
        )
      );
    } else if (fileType === 'profile') {
      const firstName = row['first name'] || '';
      const lastName = row['last name'] || '';
      const fullName = `${firstName} ${lastName}`.trim();
      const headline = row['headline'] || '';
      const summary = row['summary'] || '';
      const location = (row['geo location'] || row['address'] || '').replace(/Dhaka,\s*Dhaka,\s*Bangladesh/i, 'Dhaka, Bangladesh');
      const proposed: Record<string, unknown> = {};
      if (fullName) proposed.fullName = fullName;
      if (headline) proposed.professionalTitle = headline;
      if (summary) {
        proposed.shortBio = trimAtWordBoundary(summary, 220);
        proposed.detailedBio = summary;
      }
      if (location) proposed.location = location;
      if (Object.keys(proposed).length > 0) {
        proposals.push({
          ...makeBaseProposal(
            'linkedin',
            'profile',
            'LinkedIn Profile Update',
            'Headline, summary, or location update from LinkedIn Profile.csv.',
            proposed,
            'li-profile-main',
            sourceUrl
          ),
          action: 'update',
        });
      }
    } else if (fileType === 'shares') {
      const commentary = (row['sharecommentary'] || row['commentary'] || row['post text'] || row['text'] || '').trim();
      const postUrl = (row['sharelink'] || row['post url'] || row['url'] || row['sharedurl'] || '').trim();
      const publishedDate = (row['date'] || row['published date'] || '').trim().split(' ')[0] || '';
      const impressionsRaw = (row['impressions'] || row['reach'] || row['views'] || '').trim();
      const reactionsNum = parseInt(row['likes'] || row['reactions'] || '', 10);
      const commentsNum = parseInt(row['comments'] || '', 10);
      const repostsNum = parseInt(row['reposts'] || row['shares'] || '', 10);
      if (!commentary && !postUrl) continue;

      const firstLine = commentary.split(/\n+/)[0]?.trim() || 'LinkedIn Highlight';
      const title = trimAtWordBoundary(firstLine, 84).replace(/\.$/, '');
      const summary = trimAtWordBoundary(commentary || firstLine, 190);
      const tags = Array.from(
        new Set(
          (commentary.match(/#([A-Za-z0-9_]+)/g) || [])
            .map((t) => t.replace(/^#/, ''))
            .slice(0, 5)
        )
      );

      proposals.push(
        makeBaseProposal(
          'linkedin',
          'highlights',
          `Post: ${title}`,
          `LinkedIn post highlight (${publishedDate || 'Recent'}${impressionsRaw ? ` · ${impressionsRaw} reach` : ''}).`,
          {
            title,
            summary,
            postText: commentary,
            category: 'LinkedIn Post',
            sourceLabel: 'LinkedIn Post',
            sourceUrl: postUrl || sourceUrl || '',
            mediaImage: '',
            publishedDate,
            impressions: impressionsRaw || undefined,
            reactions: Number.isFinite(reactionsNum) ? reactionsNum : undefined,
            comments: Number.isFinite(commentsNum) ? commentsNum : undefined,
            reposts: Number.isFinite(repostsNum) ? repostsNum : undefined,
            tags: tags.length > 0 ? tags : ['LinkedIn', 'Engineering'],
            pinned: Boolean(impressionsRaw),
            featured: true,
            published: true,
            order: 99,
          },
          `li-post-${title}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 64),
          postUrl || sourceUrl
        )
      );
    }
  }

  if (fileType === 'shares') {
    const parseReachScore = (p: Omit<SyncProposalData, 'id'>) => {
      const imp = String(p.proposedData?.impressions || '').replace(/[^0-9.]/g, '');
      const impNum = parseFloat(imp) || 0;
      const reactNum = Number(p.proposedData?.reactions || 0);
      return impNum * 10 + reactNum;
    };
    proposals.sort((a, b) => parseReachScore(b) - parseReachScore(a));
  }

  return proposals;
}

/**
 * Parses BibTeX exports (from ResearchGate, Google Scholar, IEEE, ORCID)
 * into Pending Sync Proposals targeting the `research` collection.
 */
export function parseBibtexToProposals(
  bibtex: string,
  source: SyncSource = 'researchgate',
  sourceUrl?: string
): Array<Omit<SyncProposalData, 'id'>> {
  const proposals: Array<Omit<SyncProposalData, 'id'>> = [];
  const entries = bibtex.split(/@(?=\w+\s*\{)/).slice(1);

  for (const raw of entries) {
    const keyMatch = raw.match(/^\w+\s*\{\s*([^,]+),/);
    const extKey = keyMatch?.[1]?.trim() || '';

    const extractField = (field: string): string => {
      const regex = new RegExp(`\\b${field}\\s*=\\s*(?:\\{([^{}]*(?:\\{[^{}]*\\}[^{}]*)*)\\}|"([^"]*)"|([^,\\n}]+))`, 'i');
      const m = raw.match(regex);
      return (m?.[1] || m?.[2] || m?.[3] || '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    };

    const title = extractField('title');
    if (!title) continue;

    const authors = extractField('author').replace(/\s+and\s+/gi, ', ') || 'Muhib Ibn Shams';
    const journal =
      extractField('journal') ||
      extractField('booktitle') ||
      extractField('publisher') ||
      'ResearchGate Publication';
    const year = extractField('year') || '';
    const month = extractField('month') || '';
    const publicationDate = year ? (month ? `${year}-${month}` : year) : '';
    const doi = extractField('doi');
    const url = extractField('url') || sourceUrl || '';
    const abstract = extractField('abstract') || `Publication imported from ${source === 'researchgate' ? 'ResearchGate' : source.toUpperCase()}.`;
    const keywords = extractField('keywords');
    const researchArea = keywords ? keywords.split(/[,;]/)[0].trim() : 'Electrical & Electronic Engineering';

    proposals.push(
      makeBaseProposal(
        source,
        'research',
        title,
        `New publication detected from ${source === 'researchgate' ? 'ResearchGate' : source.toUpperCase()} (${journal}${year ? `, ${year}` : ''}).`,
        {
          title,
          abstract,
          researchArea,
          authors,
          journalOrConference: journal,
          publicationDate,
          doi,
          externalUrl: url,
          pdfUrl: '',
          published: true,
          order: 99,
        },
        extKey || doi || `rg-${title.slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        url
      )
    );
  }

  return proposals;
}

export interface PortfolioMatchSnapshot {
  profile: ProfileData | null;
  education: EducationData[];
  skills: SkillData[];
  projects: ProjectData[];
  research: ResearchData[];
  experience: ExperienceData[];
  certificates: CertificateData[];
  achievements: AchievementData[];
  highlights?: HighlightData[];
}

export function annotateDuplicateProposals<T extends Omit<SyncProposalData, 'id'> & { id?: string }>(
  proposals: T[],
  snapshot: PortfolioMatchSnapshot
): T[] {
  return proposals.map((prop) => {
    const p = (prop.proposedData || {}) as Record<string, unknown>;
    let matched: Record<string, unknown> | null = null;

    if (prop.targetSection === 'profile' && snapshot.profile) {
      matched = snapshot.profile as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'highlights' && Array.isArray(snapshot.highlights)) {
      const targetKeys = new Set(
        canonicalHighlightKeys(
          String(p.title || prop.title || ''),
          String(p.sourceUrl || prop.sourceUrl || '')
        )
      );
      const found = snapshot.highlights.find((h) =>
        canonicalHighlightKeys(h.title, h.sourceUrl).some((k) => targetKeys.has(k))
      );
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'certificates') {
      const targetKeys = new Set(
        canonicalCertificateKeys(
          String(p.title || prop.title || ''),
          String(p.verificationUrl || prop.sourceUrl || ''),
          String(p.certificateImage || '')
        )
      );
      const found = snapshot.certificates.find((c) =>
        canonicalCertificateKeys(c.title, c.verificationUrl, c.certificateImage).some((k) =>
          targetKeys.has(k)
        )
      );
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'education') {
      const targetKeys = new Set(
        canonicalEducationKeys(String(p.degree || prop.title || ''), String(p.institution || ''))
      );
      const found = snapshot.education.find((e) =>
        canonicalEducationKeys(e.degree, e.institution).some((k) => targetKeys.has(k))
      );
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'experience') {
      const targetKeys = new Set(
        canonicalExperienceKeys(String(p.position || prop.title || ''), String(p.organization || ''))
      );
      const found = snapshot.experience.find((e) =>
        canonicalExperienceKeys(e.position, e.organization).some((k) => targetKeys.has(k))
      );
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'skills') {
      const k = canonicalSkillKey(String(p.name || prop.title || ''));
      const found = snapshot.skills.find((s) => canonicalSkillKey(s.name) === k);
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'projects') {
      const targetKeys = new Set(
        canonicalProjectKeys(
          String(p.title || prop.title || ''),
          String(p.slug || ''),
          String(p.githubUrl || ''),
          String(p.liveDemoUrl || prop.sourceUrl || '')
        )
      );
      const found = snapshot.projects.find((proj) =>
        canonicalProjectKeys(proj.title, proj.slug, proj.githubUrl, proj.liveDemoUrl).some((k) =>
          targetKeys.has(k)
        )
      );
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'research') {
      const tKey = dedupeKey(String(p.title || prop.title || ''));
      const doiKey = String(p.doi || '').trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
      const found = snapshot.research.find((r) => {
        const rDoi = String(r.doi || '').trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
        return (doiKey && rDoi && doiKey === rDoi) || (tKey && dedupeKey(r.title) === tKey);
      });
      if (found) matched = found as unknown as Record<string, unknown>;
    } else if (prop.targetSection === 'achievements') {
      const tKey = dedupeKey(String(p.title || prop.title || ''));
      const found = snapshot.achievements.find((a) => dedupeKey(a.title) === tKey);
      if (found) matched = found as unknown as Record<string, unknown>;
    }

    if (!matched) return prop;

    return {
      ...prop,
      action: 'update',
      beforeData: matched,
      summary: prop.summary.startsWith('[Update Existing]')
        ? prop.summary
        : `[Update Existing] ${prop.summary}`,
    };
  });
}
