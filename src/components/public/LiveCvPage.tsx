/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Printer,
  RefreshCw,
  Mail,
  MapPin,
  Phone,
  Globe,
  ExternalLink,
  CheckCircle2,
  FileText,
  ArrowLeft,
  Shield,
} from 'lucide-react';
import { useLiveCvSync } from '../../services/cvSyncService';
import { downloadLiveCvPdf } from '../../utils/cvPdfGenerator';
import { usePortfolio } from '../../context/PortfolioContext';

export default function LiveCvPage() {
  const { isAdmin } = usePortfolio();
  const { snapshot, cvConfig, cvDigest, counts, mode, hasCustomPdf } = useLiveCvSync();
  const [downloading, setDownloading] = useState(false);
  const [downloadedNote, setDownloadedNote] = useState<string | null>(null);

  const { profile, education, experience, skills, projects, research, certificates, achievements, services, socialLinks, resume } = snapshot;

  const pubEdu = education.filter((e) => e.published !== false);
  const pubExp = experience.filter((e) => e.published !== false);
  const pubSkills = skills.filter((s) => s.published !== false);
  const pubProjects = projects.filter((p) => p.published !== false).slice(0, cvConfig.maxProjects);
  const pubResearch = research.filter((r) => r.published !== false);
  const pubCerts = certificates.filter((c) => c.published !== false);
  const pubAch = achievements.filter((a) => a.published !== false);
  const pubServices = services.filter((s) => s.published !== false);
  const pubSocial = socialLinks.filter((s) => s.published !== false && s.url);

  const groupedSkills = pubSkills.reduce<Record<string, typeof pubSkills>>((acc, s) => {
    const key = s.category || 'Other';
    acc[key] = acc[key] ? [...acc[key], s] : [s];
    return acc;
  }, {});

  const handleDownloadAutoPdf = async () => {
    setDownloading(true);
    setDownloadedNote(null);
    try {
      const res = await downloadLiveCvPdf(snapshot, cvConfig);
      setDownloadedNote(`Downloaded ${res.filename} (${res.pageCount} page${res.pageCount > 1 ? 's' : ''}) — synced with digest ${cvDigest}`);
    } catch {
      setDownloadedNote('Failed to generate PDF. Please try Print / Save as PDF instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Top Action Bar (hidden when printing) */}
      <div className="print:hidden flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl keep-white">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <Link to="/" className="inline-flex items-center gap-1 text-slate-300 hover:text-white">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </Link>
            <span className="text-slate-500">/</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Live Auto-Synced CV ({cvDigest})</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Interactive Resume / CV
          </h1>
          <p className="text-xs text-slate-300 font-mono">
            Auto-compiled from live CMS data: {counts.projects} projects • {counts.skills} skills • {counts.research} papers • {counts.experience} roles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode !== 'custom' && (
            <button
              type="button"
              onClick={handleDownloadAutoPdf}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-60 keep-white"
            >
              {downloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{downloading ? 'Generating PDF...' : 'Download Live CV (PDF)'}</span>
            </button>
          )}

          {hasCustomPdf && resume?.resumeUrl && (
            <a
              href={resume.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-sm font-medium transition-colors"
            >
              <FileText className="w-4 h-4 text-cyan-300" />
              <span>Uploaded PDF</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-sm font-medium transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-200" />
            <span>Print</span>
          </button>

          {isAdmin && (
            <Link
              to="/admin/resume"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-sm font-medium transition-colors"
            >
              <Shield className="w-4 h-4" />
              <span>Configure CV</span>
            </Link>
          )}
        </div>
      </div>

      {downloadedNote && (
        <div className="print:hidden p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{downloadedNote}</span>
        </div>
      )}

      {/* Printable A4 CV Sheet */}
      <article className="bg-white text-slate-900 rounded-3xl print:rounded-none shadow-2xl print:shadow-none overflow-hidden border border-slate-200 print:border-0">
        {/* Header */}
        <header
          className="bg-slate-900 text-white px-8 sm:px-10 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b-4 keep-white"
          style={{ borderBottomColor: cvConfig.accentHex }}
        >
          <div className="space-y-2 flex-1 min-w-0">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase text-white">
              {profile?.fullName || 'Muhib Ibn Shams'}
            </h2>
            <p className="text-base font-semibold text-blue-300">
              {profile?.professionalTitle || 'Electrical & Electronic Engineering Student'}
            </p>
            {cvConfig.tagline && (
              <p className="text-xs font-mono text-slate-300">{cvConfig.tagline}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-xs text-slate-200">
              {profile?.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-300" />
                  {profile.location}
                </span>
              )}
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Mail className="w-3.5 h-3.5 text-cyan-300" />
                  {profile.email}
                </a>
              )}
              {profile?.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-cyan-300" />
                  {profile.phone}
                </span>
              )}
              {profile?.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                  <Globe className="w-3.5 h-3.5 text-cyan-300" />
                  {profile.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>

          {cvConfig.includePortrait && profile?.profileImage && (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white/80 shadow-lg flex-shrink-0">
              <img
                src={profile.profileImage}
                alt={profile.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </header>

        <div className="p-8 sm:p-10 space-y-7 text-sm">
          {/* Social links */}
          {pubSocial.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono border-b border-slate-200 pb-4">
              {pubSocial.map((s) => (
                <a
                  key={s.id || s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline font-medium"
                  style={{ color: cvConfig.accentHex }}
                >
                  <span>{s.platform}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          )}

          {/* Quick Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-100 border border-slate-200 rounded-2xl p-4">
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500 font-bold">Institution</span>
              <span className="text-xs font-bold text-slate-900">{profile?.university || 'AIUB'}</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500 font-bold">CGPA</span>
              <span className="text-xs font-bold text-slate-900">{profile?.cgpa || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500 font-bold">Credits</span>
              <span className="text-xs font-bold text-slate-900">{profile?.completedCredits || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500 font-bold">Status</span>
              <span className="text-xs font-bold text-slate-900">{profile?.academicStatus || 'Student'}</span>
            </div>
          </div>

          {/* Summary */}
          {cvConfig.includeBio && (profile?.detailedBio || profile?.shortBio) && (
            <section className="space-y-2">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Professional Summary
              </h3>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {profile.detailedBio || profile.shortBio}
              </p>
            </section>
          )}

          {/* Education */}
          {cvConfig.includeEducation && pubEdu.length > 0 && (
            <section className="space-y-3">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Education
              </h3>
              {pubEdu.map((edu, idx) => (
                <div key={edu.id || idx} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h4 className="font-bold text-slate-900">{edu.degree}</h4>
                    <span className="text-xs font-mono text-slate-500">
                      {edu.startDate} – {edu.current ? 'Present' : edu.endDate}
                    </span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: cvConfig.accentHex }}>
                    {edu.institution} {edu.department ? `• ${edu.department}` : ''}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{edu.description}</p>
                  {edu.achievements?.length > 0 && (
                    <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5 pt-1">
                      {edu.achievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Experience */}
          {cvConfig.includeExperience && pubExp.length > 0 && (
            <section className="space-y-3">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Experience & Research Roles
              </h3>
              {pubExp.map((exp, idx) => (
                <div key={exp.id || idx} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h4 className="font-bold text-slate-900">{exp.position}</h4>
                    <span className="text-xs font-mono text-slate-500">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: cvConfig.accentHex }}>
                    {exp.organization} {exp.employmentType ? `(${exp.employmentType})` : ''}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{exp.description}</p>
                  {exp.skillsGained?.length > 0 && (
                    <p className="text-[11px] italic text-slate-500">
                      Skills: {exp.skillsGained.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Technical Skills */}
          {cvConfig.includeSkills && Object.keys(groupedSkills).length > 0 && (
            <section className="space-y-2.5">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Technical Skills & Engineering Tools
              </h3>
              <div className="space-y-1.5 text-xs">
                {Object.entries(groupedSkills).map(([cat, list]) => (
                  <p key={cat} className="text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">{cat}:</strong>{' '}
                    {list.map((s) => `${s.name}${s.proficiencyLabel ? ` (${s.proficiencyLabel})` : ''}`).join(', ')}
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {cvConfig.includeProjects && pubProjects.length > 0 && (
            <section className="space-y-3">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Selected Engineering Projects
              </h3>
              <div className="space-y-3">
                {pubProjects.map((proj, idx) => (
                  <div key={proj.id || proj.slug || idx} className="space-y-0.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="font-bold text-slate-900">{proj.title}</h4>
                      <span className="text-[11px] font-mono" style={{ color: cvConfig.accentHex }}>
                        {proj.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{proj.shortDescription}</p>
                    {proj.technologies?.length > 0 && (
                      <p className="text-[11px] italic text-slate-500">
                        Tech: {proj.technologies.join(', ')}
                        {proj.hardwareComponents?.length ? ` | Hardware: ${proj.hardwareComponents.slice(0, 4).join(', ')}` : ''}
                      </p>
                    )}
                    {proj.results && (
                      <p className="text-xs text-slate-800">
                        <strong>Result:</strong> {proj.results}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Research */}
          {cvConfig.includeResearch && pubResearch.length > 0 && (
            <section className="space-y-3">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Research & Publications
              </h3>
              {pubResearch.map((res, idx) => (
                <div key={res.id || idx} className="space-y-0.5">
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{res.title}</h4>
                  <p className="text-[11px] italic" style={{ color: cvConfig.accentHex }}>
                    {res.authors} — {res.journalOrConference} ({res.publicationDate})
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{res.abstract}</p>
                  {res.doi && (
                    <a
                      href={res.doi.startsWith('http') ? res.doi : `https://doi.org/${res.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono hover:underline inline-block"
                      style={{ color: cvConfig.accentHex }}
                    >
                      DOI: {res.doi}
                    </a>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Certificates */}
          {cvConfig.includeCertificates && pubCerts.length > 0 && (
            <section className="space-y-2">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Certifications & Training
              </h3>
              {pubCerts.map((cert, idx) => (
                <div key={cert.id || idx} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                  <div>
                    <strong className="text-slate-900">{cert.title}</strong>
                    <span className="text-slate-600"> — {cert.issuingOrganization}</span>
                  </div>
                  <span className="font-mono text-slate-500">{cert.issueDate}</span>
                </div>
              ))}
            </section>
          )}

          {/* Achievements */}
          {cvConfig.includeAchievements && pubAch.length > 0 && (
            <section className="space-y-2">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Awards & Honors
              </h3>
              {pubAch.map((ach, idx) => (
                <div key={ach.id || idx} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                  <div>
                    <strong className="text-slate-900">{ach.title}</strong>
                    <span className="text-slate-600"> — {ach.organization}</span>
                  </div>
                  <span className="font-mono text-slate-500">{ach.date}</span>
                </div>
              ))}
            </section>
          )}

          {/* Services */}
          {cvConfig.includeServices && pubServices.length > 0 && (
            <section className="space-y-2">
              <h3
                className="text-xs font-extrabold uppercase tracking-widest pb-1 border-b-2"
                style={{ color: cvConfig.accentHex, borderColor: cvConfig.accentHex }}
              >
                Engineering Services
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                {pubServices.map((srv, idx) => (
                  <li key={srv.id || idx}>
                    <strong className="text-slate-900">{srv.title}:</strong> {srv.description}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <footer className="px-8 sm:px-10 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
          <span>{profile?.fullName || 'Muhib Ibn Shams'} • Live Auto-Synced CV</span>
          <span>Version: {cvDigest} {resume?.lastUpdated ? `• Published ${resume.lastUpdated}` : ''}</span>
        </footer>
      </article>
    </div>
  );
}
