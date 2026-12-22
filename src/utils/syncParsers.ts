/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { SyncProposalData, SyncSource, SyncTargetSection } from '../types';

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
  fileType: 'positions' | 'education' | 'skills' | 'certifications' | 'projects' | 'profile',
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
            certificateImage: '',
            verificationUrl: row['url'] || '',
            description: row['license number'] ? `Credential ID: ${row['license number']}` : `Issued by ${issuingOrganization || 'Verified Authority'}.`,
            order: 99,
            published: true,
          },
          `li-cert-${title}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          row['url'] || sourceUrl
        )
      );
    } else if (fileType === 'projects') {
      const title = row['title'] || '';
      if (!title) continue;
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
            shortDescription: (row['description'] || title).slice(0, 180),
            fullDescription: row['description'] || title,
            coverImage: '',
            galleryImages: [],
            category: 'Engineering',
            technologies: [],
            hardwareComponents: [],
            softwareTools: [],
            objectives: '',
            implementationDetails: '',
            results: '',
            liveDemoUrl: row['url'] || '',
            featured: false,
            published: true,
            order: 99,
          },
          `li-proj-${slug}`,
          row['url'] || sourceUrl
        )
      );
    } else if (fileType === 'profile') {
      const firstName = row['first name'] || '';
      const lastName = row['last name'] || '';
      const fullName = `${firstName} ${lastName}`.trim();
      const headline = row['headline'] || '';
      const summary = row['summary'] || '';
      const location = row['geo location'] || row['address'] || '';
      const proposed: Record<string, unknown> = {};
      if (fullName) proposed.fullName = fullName;
      if (headline) proposed.professionalTitle = headline;
      if (summary) {
        proposed.shortBio = summary.slice(0, 220);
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
    }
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
