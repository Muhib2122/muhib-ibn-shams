/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CvAutoConfig } from '../types';
import type { PortfolioSnapshot } from './portfolioChatEngine';

export const DEFAULT_CV_AUTO_CONFIG: CvAutoConfig = {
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
  maxProjects: 8,
  accentHex: '#b8633f',
  tagline: 'B.Sc. EEE (AIUB) • Embedded Systems • Power Systems • Full-Stack Web',
};

export function resolveCvConfig(snapshot: PortfolioSnapshot): CvAutoConfig {
  const saved = snapshot.resume?.autoConfig;
  return {
    ...DEFAULT_CV_AUTO_CONFIG,
    ...(saved || {}),
    maxProjects:
      typeof saved?.maxProjects === 'number' && saved.maxProjects > 0
        ? saved.maxProjects
        : DEFAULT_CV_AUTO_CONFIG.maxProjects,
    accentHex:
      typeof saved?.accentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.accentHex)
        ? saved.accentHex
        : DEFAULT_CV_AUTO_CONFIG.accentHex,
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [184, 99, 63];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [
    Number.isFinite(r) ? r : 184,
    Number.isFinite(g) ? g : 99,
    Number.isFinite(b) ? b : 63,
  ];
}

function safeText(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeFilename(name: string): string {
  const base = safeText(name || 'Muhib_Ibn_Shams')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${base || 'Muhib_Ibn_Shams'}_Resume.pdf`;
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export interface GeneratedCvResult {
  blob: Blob;
  filename: string;
  pageCount: number;
}

/**
 * Generates an ATS-friendly, multi-page A4 engineering CV PDF directly from
 * live PortfolioContext / Firestore state. Any upload, edit, add, or delete
 * in the Admin Panel is immediately reflected the next time this runs.
 */
export async function generateLiveCvPdf(
  snapshot: PortfolioSnapshot,
  overrideConfig?: Partial<CvAutoConfig>
): Promise<GeneratedCvResult> {
  const { jsPDF } = await import('jspdf');

  const config: CvAutoConfig = {
    ...resolveCvConfig(snapshot),
    ...(overrideConfig || {}),
  };
  const [accentR, accentG, accentB] = hexToRgb(config.accentHex);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 16;

  let y = 0;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 16;
      // subtle top bar on continuation pages
      doc.setFillColor(accentR, accentG, accentB);
      doc.rect(0, 0, pageWidth, 2.2, 'F');
    }
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(14);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(accentR, accentG, accentB);
    doc.text(safeText(title).toUpperCase(), marginX, y);
    y += 1.6;
    doc.setDrawColor(accentR, accentG, accentB);
    doc.setLineWidth(0.45);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 4.5;
  };

  const writeWrapped = (
    text: string,
    x: number,
    maxW: number,
    lineHeight: number,
    opts?: { fontSize?: number; style?: 'normal' | 'bold' | 'italic'; color?: [number, number, number] }
  ) => {
    const clean = safeText(text);
    if (!clean) return;
    doc.setFont('helvetica', opts?.style || 'normal');
    doc.setFontSize(opts?.fontSize || 9);
    const [cr, cg, cb] = opts?.color || [51, 65, 85];
    doc.setTextColor(cr, cg, cb);
    const lines = doc.splitTextToSize(clean, maxW) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  const profile = snapshot.profile;
  const fullName = safeText(profile?.fullName || 'Muhib Ibn Shams');
  const titleText = safeText(profile?.professionalTitle || 'Electrical & Electronic Engineering Student');
  const pubSocial = snapshot.socialLinks.filter((s) => s.published !== false && s.url);

  // Header Banner
  const headerH = 38;
  doc.setFillColor(36, 30, 27);
  doc.rect(0, 0, pageWidth, headerH, 'F');
  doc.setFillColor(accentR, accentG, accentB);
  doc.rect(0, headerH - 1.5, pageWidth, 1.5, 'F');

  let portraitLoaded = false;
  if (config.includePortrait) {
    const imgUrl = profile?.profileImage || snapshot.hero?.profileImage || '';
    const imgData = await loadImageAsDataUrl(imgUrl);
    if (imgData) {
      try {
        const format = imgData.includes('image/png') ? 'PNG' : 'JPEG';
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.6);
        doc.roundedRect(pageWidth - marginX - 24, 6.5, 24, 24, 3, 3, 'S');
        doc.addImage(imgData, format, pageWidth - marginX - 23.5, 7, 23, 23, undefined, 'FAST');
        portraitLoaded = true;
      } catch {
        portraitLoaded = false;
      }
    }
  }

  const headerTextW = portraitLoaded ? contentWidth - 29 : contentWidth;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(250, 242, 232);
  doc.text(fullName.toUpperCase(), marginX, 13);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(232, 184, 154);
  doc.text(safeText(titleText).slice(0, 95), marginX, 19);

  if (config.tagline?.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(213, 201, 188);
    doc.text(safeText(config.tagline).slice(0, 100), marginX, 24);
  }

  // Contact row inside header
  const contactParts = [
    profile?.location,
    profile?.email,
    profile?.phone,
    profile?.website,
  ]
    .map((v) => safeText(v || ''))
    .filter(Boolean);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(226, 232, 240);
  const contactLine = contactParts.join('   |   ');
  const wrappedContact = doc.splitTextToSize(contactLine, headerTextW) as string[];
  doc.text(wrappedContact.slice(0, 2), marginX, 30);

  y = headerH + 6;

  // Social links strip under header
  if (pubSocial.length > 0) {
    let sx = marginX;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    pubSocial.slice(0, 6).forEach((link, idx) => {
      const label = safeText(link.platform);
      if (!label) return;
      const w = doc.getTextWidth(label);
      if (sx + w > pageWidth - marginX) {
        sx = marginX;
        y += 4;
      }
      doc.setTextColor(accentR, accentG, accentB);
      doc.textWithLink(label, sx, y, { url: link.url });
      sx += w;
      if (idx < Math.min(pubSocial.length, 6) - 1) {
        doc.setTextColor(148, 163, 184);
        doc.text('  |  ', sx, y);
        sx += doc.getTextWidth('  |  ');
      }
    });
    y += 3.5;
  }

  // Academic Quick-Facts bar
  const facts: Array<[string, string]> = [];
  if (profile?.university) facts.push(['INSTITUTION', safeText(profile.university)]);
  facts.push(['DEPARTMENT', 'EEE (Faculty of Engineering)']);
  if (profile?.cgpa) facts.push(['TIMELINE', safeText(profile.cgpa)]);
  if (profile?.academicStatus) facts.push(['STATUS', safeText(profile.academicStatus)]);

  if (facts.length > 0) {
    ensureSpace(13);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, contentWidth, 11, 2, 2, 'FD');
    const colW = contentWidth / facts.length;
    facts.forEach(([lbl, val], idx) => {
      const cx = marginX + idx * colW + 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(lbl, cx, y + 4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(15, 23, 42);
      const clipped = doc.splitTextToSize(val, colW - 5)[0] || val;
      doc.text(clipped, cx, y + 8.3);
    });
    y += 14;
  }

  // Profile / Summary
  if (config.includeBio && (profile?.detailedBio || profile?.shortBio)) {
    drawSectionTitle('Professional Summary');
    writeWrapped(profile.detailedBio || profile.shortBio, marginX, contentWidth, 4.1, {
      fontSize: 8.8,
      color: [51, 65, 85],
    });
    y += 1.5;
  }

  // Professional Experience
  const pubExp = snapshot.experience.filter((e) => e.published !== false);
  if (config.includeExperience && pubExp.length > 0) {
    drawSectionTitle('Professional Experience');
    for (const exp of pubExp) {
      ensureSpace(15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(safeText(exp.position), marginX, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      const dateStr = `${safeText(exp.startDate)} - ${exp.current ? 'Present' : safeText(exp.endDate)}`;
      doc.text(dateStr, pageWidth - marginX, y, { align: 'right' });
      y += 4;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.6);
      doc.setTextColor(accentR, accentG, accentB);
      doc.text(
        safeText(`${exp.organization}${exp.employmentType ? `  (${exp.employmentType})` : ''}`),
        marginX,
        y
      );
      y += 3.8;

      if (exp.description) {
        writeWrapped(exp.description, marginX, contentWidth, 3.8, {
          fontSize: 8.3,
          color: [71, 85, 105],
        });
      }
      if (exp.skillsGained?.length) {
        writeWrapped(`Key Competencies: ${exp.skillsGained.join(', ')}`, marginX, contentWidth, 3.6, {
          fontSize: 7.9,
          style: 'italic',
          color: [71, 85, 105],
        });
      }
      y += 2;
    }
  }

  // Education
  const pubEdu = snapshot.education.filter((e) => e.published !== false);
  if (config.includeEducation && pubEdu.length > 0) {
    drawSectionTitle('Education');
    for (const edu of pubEdu) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(safeText(edu.degree), marginX, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      const dateStr = `${safeText(edu.startDate)} - ${edu.current ? 'Present' : safeText(edu.endDate)}`;
      doc.text(dateStr, pageWidth - marginX, y, { align: 'right' });
      y += 4;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.6);
      doc.setTextColor(accentR, accentG, accentB);
      doc.text(
        safeText(`${edu.institution}${edu.department ? `  |  ${edu.department}` : ''}`),
        marginX,
        y
      );
      y += 3.8;

      if (edu.description) {
        writeWrapped(edu.description, marginX, contentWidth, 3.8, {
          fontSize: 8.3,
          color: [71, 85, 105],
        });
      }
      if (edu.achievements?.length) {
        for (const ach of edu.achievements) {
          writeWrapped(`- ${ach}`, marginX + 2.5, contentWidth - 2.5, 3.7, {
            fontSize: 8.1,
            color: [51, 65, 85],
          });
        }
      }
      y += 2;
    }
  }

  // Technical Projects
  const pubProjects = snapshot.projects
    .filter((p) => p.published !== false)
    .slice(0, config.maxProjects);
  if (config.includeProjects && pubProjects.length > 0) {
    drawSectionTitle('Technical Projects');
    for (const proj of pubProjects) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.4);
      doc.setTextColor(15, 23, 42);
      doc.text(safeText(proj.title), marginX, y);

      if (proj.category) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        doc.setTextColor(accentR, accentG, accentB);
        doc.text(safeText(proj.category), pageWidth - marginX, y, { align: 'right' });
      }
      y += 3.8;

      if (proj.shortDescription) {
        writeWrapped(proj.shortDescription, marginX, contentWidth, 3.7, {
          fontSize: 8.2,
          color: [51, 65, 85],
        });
      }

      const techSummary = [
        proj.technologies?.length ? `Tech: ${proj.technologies.join(', ')}` : '',
        proj.hardwareComponents?.length ? `Hardware: ${proj.hardwareComponents.slice(0, 5).join(', ')}` : '',
        proj.softwareTools?.length ? `Tools: ${proj.softwareTools.slice(0, 5).join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('  |  ');
      if (techSummary) {
        writeWrapped(techSummary, marginX, contentWidth, 3.5, {
          fontSize: 7.7,
          style: 'italic',
          color: [100, 116, 139],
        });
      }

      if (proj.results) {
        writeWrapped(`Impact: ${proj.results}`, marginX, contentWidth, 3.6, {
          fontSize: 8.0,
          color: [15, 23, 42],
        });
      }

      if (proj.githubUrl || proj.liveDemoUrl) {
        ensureSpace(4.2);
        let lx = marginX;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        if (proj.githubUrl) {
          doc.setTextColor(accentR, accentG, accentB);
          doc.textWithLink('GitHub Repo', lx, y, { url: proj.githubUrl });
          lx += doc.getTextWidth('GitHub Repo') + 6;
        }
        if (proj.liveDemoUrl) {
          doc.setTextColor(accentR, accentG, accentB);
          doc.textWithLink('Live Demo / Docs', lx, y, { url: proj.liveDemoUrl });
        }
        y += 3.6;
      }

      y += 2;
    }
  }

  // Publications
  const pubResearch = snapshot.research.filter((r) => r.published !== false);
  if (config.includeResearch && pubResearch.length > 0) {
    drawSectionTitle('Publications & Research');
    for (const res of pubResearch) {
      ensureSpace(15);
      writeWrapped(res.title, marginX, contentWidth, 3.9, {
        fontSize: 9.2,
        style: 'bold',
        color: [15, 23, 42],
      });
      writeWrapped(
        `${res.authors}  |  ${res.journalOrConference} (${res.publicationDate})`,
        marginX,
        contentWidth,
        3.6,
        { fontSize: 8.0, style: 'italic', color: [accentR, accentG, accentB] }
      );
      if (res.abstract) {
        const clippedAbstract =
          res.abstract.length > 320 ? `${res.abstract.slice(0, 317)}...` : res.abstract;
        writeWrapped(clippedAbstract, marginX, contentWidth, 3.6, {
          fontSize: 8.0,
          color: [71, 85, 105],
        });
      }
      if (res.doi || res.externalUrl || res.pdfUrl) {
        ensureSpace(4.2);
        let rx = marginX;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(accentR, accentG, accentB);
        if (res.doi) {
          const doiText = `DOI: ${safeText(res.doi)}`;
          const doiUrl = res.doi.startsWith('http') ? res.doi : `https://doi.org/${res.doi}`;
          doc.textWithLink(doiText, rx, y, { url: doiUrl });
          rx += doc.getTextWidth(doiText) + 6;
        }
        if (res.externalUrl) {
          doc.textWithLink('Paper Link', rx, y, { url: res.externalUrl });
          rx += doc.getTextWidth('Paper Link') + 6;
        }
        if (res.pdfUrl && res.pdfUrl.startsWith('http')) {
          doc.textWithLink('PDF', rx, y, { url: res.pdfUrl });
        }
        y += 3.6;
      }
      y += 1.8;
    }
  }

  // Technical Skills & Languages
  const pubSkills = snapshot.skills.filter((s) => s.published !== false);
  if (config.includeSkills && pubSkills.length > 0) {
    drawSectionTitle('Technical Skills & Languages');
    const grouped = new Map<string, string[]>();
    for (const sk of pubSkills) {
      const cat = safeText(sk.category || 'Other');
      const list = grouped.get(cat) || [];
      list.push(`${safeText(sk.name)}${sk.proficiencyLabel ? ` (${safeText(sk.proficiencyLabel)})` : ''}`);
      grouped.set(cat, list);
    }
    for (const [cat, items] of grouped.entries()) {
      ensureSpace(6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(15, 23, 42);
      const label = `${cat}: `;
      const lw = doc.getTextWidth(label);
      doc.text(label, marginX, y);
      const lines = doc.splitTextToSize(items.join(', '), contentWidth - lw) as string[];
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(51, 65, 85);
      if (lines.length > 0) {
        doc.text(lines[0], marginX + lw, y);
        y += 3.8;
        for (let i = 1; i < lines.length; i++) {
          ensureSpace(4.2);
          doc.text(lines[i], marginX + 2, y);
          y += 3.8;
        }
      }
      y += 0.8;
    }
    ensureSpace(5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(15, 23, 42);
    const langLabel = 'Languages: ';
    const langLw = doc.getTextWidth(langLabel);
    doc.text(langLabel, marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(51, 65, 85);
    doc.text('Bengali (Native), English (Fluent - Written & Spoken), Arabic (Reading)', marginX + langLw, y);
    y += 5;
  }

  // Certificates & Training
  const pubCerts = snapshot.certificates.filter((c) => c.published !== false);
  if (config.includeCertificates && pubCerts.length > 0) {
    drawSectionTitle('Certifications & Training');
    for (const cert of pubCerts) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.9);
      doc.setTextColor(15, 23, 42);
      doc.text(safeText(cert.title), marginX, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(100, 116, 139);
      doc.text(safeText(cert.issueDate), pageWidth - marginX, y, { align: 'right' });
      y += 3.7;
      writeWrapped(
        `${cert.issuingOrganization}${cert.description ? ` - ${cert.description}` : ''}`,
        marginX,
        contentWidth,
        3.5,
        { fontSize: 8.0, color: [71, 85, 105] }
      );
      y += 1.2;
    }
  }

  // Achievements & Honors
  const pubAch = snapshot.achievements.filter((a) => a.published !== false);
  if (config.includeAchievements && pubAch.length > 0) {
    drawSectionTitle('Awards & Achievements');
    for (const ach of pubAch) {
      ensureSpace(9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.9);
      doc.setTextColor(15, 23, 42);
      doc.text(safeText(ach.title), marginX, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(100, 116, 139);
      doc.text(safeText(ach.date), pageWidth - marginX, y, { align: 'right' });
      y += 3.7;
      writeWrapped(
        `${ach.organization}${ach.description ? ` - ${ach.description}` : ''}`,
        marginX,
        contentWidth,
        3.5,
        { fontSize: 8.0, color: [71, 85, 105] }
      );
      y += 1.2;
    }
  }

  // Services
  const pubServices = snapshot.services.filter((s) => s.published !== false);
  if (config.includeServices && pubServices.length > 0) {
    drawSectionTitle('Engineering Services & Consulting');
    for (const srv of pubServices) {
      ensureSpace(8);
      writeWrapped(
        `${srv.title}: ${srv.description}${srv.features?.length ? ` (${srv.features.join(', ')})` : ''}`,
        marginX,
        contentWidth,
        3.6,
        { fontSize: 8.2, color: [51, 65, 85] }
      );
      y += 0.8;
    }
  }

  // Footer with auto-sync watermark and page numbers on every page
  const pageCount = doc.getNumberOfPages();
  const stamp = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${fullName}  |  Live Auto-Synced Resume (${stamp})`,
      marginX,
      pageHeight - 7
    );
    doc.text(`Page ${p} of ${pageCount}`, pageWidth - marginX, pageHeight - 7, {
      align: 'right',
    });
  }

  const blob = doc.output('blob');
  return {
    blob,
    filename: safeFilename(fullName),
    pageCount,
  };
}

export async function downloadLiveCvPdf(
  snapshot: PortfolioSnapshot,
  overrideConfig?: Partial<CvAutoConfig>
): Promise<GeneratedCvResult> {
  const result = await generateLiveCvPdf(snapshot, overrideConfig);
  const url = URL.createObjectURL(result.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = result.filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return result;
}
