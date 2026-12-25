/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  MapPin,
  Phone,
  Copy,
  MessageSquare,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Tilt3DCard } from '../ui/Motion3DPrimitives';
import BrandSocialIcon, { getBrandVisualMeta } from '../ui/BrandSocialIcon';
import {
  SectionExtraBlocks,
  SectionHeaderStyled,
} from './SectionStudioRenderer';

export default function Contact() {
  const { sendMessage, profile, socialLinks } = usePortfolio();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile?.email || 'aiub58muhib@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await sendMessage(formData);
      setSubmitting(false);
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      setSubmitting(false);
      setError('Failed to send message. Please email directly at aiub58muhib@gmail.com or try again shortly.');
    }
  };

  const visibleSocialLinks = socialLinks.filter((link) => link.published !== false);

  return (
    <div className="relative min-h-[86vh] py-16 sm:py-20 overflow-hidden flex items-center">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-12">
        <SectionHeaderStyled
          sectionKey="contact"
          defaultKicker="AVAILABLE FOR COLLABORATION & RESEARCH"
          defaultHeading="Let's Connect Calmly"
          defaultSubheading="Reach out directly or visit any of my verified engineering, academic, and research profiles below."
          className="max-w-3xl"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Contact Information & Website Profiles with Calm Logos */}
          <div className="lg:col-span-5 space-y-6">
            <Tilt3DCard maxTilt={4}>
              <div className="peaceful-card-3d p-7 sm:p-8 rounded-3xl space-y-7">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-[var(--accent-primary)] uppercase tracking-wider">
                    Direct Contact
                  </span>
                  <h3 className="text-2xl font-semibold text-[var(--app-heading)]">
                    Get in Touch
                  </h3>
                </div>

                <div className="space-y-5">
                  <div className="flex items-start space-x-4 group">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-primary)] flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-grow overflow-hidden">
                      <span className="block text-[11px] font-mono text-[var(--app-muted)] uppercase">
                        Email Address
                      </span>
                      <div className="flex items-center justify-between mt-0.5 gap-2">
                        <a
                          href={`mailto:${profile?.email || 'aiub58muhib@gmail.com'}`}
                          className="text-[var(--app-heading)] hover:text-[var(--accent-primary)] font-medium truncate text-sm transition-colors"
                        >
                          {profile?.email || 'aiub58muhib@gmail.com'}
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="p-2 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-muted)] hover:text-[var(--app-heading)] transition-colors shrink-0"
                          title="Copy Email"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {copied && (
                        <span className="text-[11px] text-[var(--accent-secondary)] font-mono mt-1 block">
                          Copied to clipboard!
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-sage-soft)] border border-[#4f7f6e]/25 flex items-center justify-center text-[var(--accent-secondary)] flex-shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] font-mono text-[var(--app-muted)] uppercase">
                        Location
                      </span>
                      <span className="text-[var(--app-heading)] font-medium text-sm mt-0.5 block">
                        {profile?.location || 'Dhaka, Bangladesh'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-primary)] flex-shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] font-mono text-[var(--app-muted)] uppercase">
                        Phone / WhatsApp
                      </span>
                      <span className="text-[var(--app-heading)] font-medium text-sm mt-0.5 block">
                        {profile?.phone || '+880 1764262579'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Calm Website & Social Logo Cards */}
                <div className="pt-6 border-t border-[var(--app-border)] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[var(--app-muted)] uppercase tracking-wider">
                      Websites &amp; Profiles
                    </span>
                    <span className="text-[11px] font-mono text-[var(--app-muted)]">
                      {visibleSocialLinks.length} links
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {visibleSocialLinks.map((link) => {
                      const meta = getBrandVisualMeta(link.platform, link.url);
                      const isMail = link.url.startsWith('mailto:');
                      return (
                        <a
                          key={link.id || link.platform}
                          href={link.url}
                          target={isMail ? undefined : '_blank'}
                          rel={isMail ? undefined : 'noopener noreferrer'}
                          className="group flex items-center gap-3 p-3 rounded-2xl bg-[var(--app-surface-solid)] border border-[var(--app-border)] hover:border-[var(--accent-border)] hover:-translate-y-0.5 transition-all"
                        >
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${meta.badgeBgClass} ${meta.iconColorClass}`}
                          >
                            <BrandSocialIcon
                              platform={link.platform}
                              url={link.url}
                              className="w-[18px] h-[18px]"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[var(--app-heading)] truncate flex items-center gap-1">
                              <span className="truncate">{link.platform}</span>
                            </div>
                            <div className="text-[10px] font-mono text-[var(--app-muted)] truncate">
                              {meta.subtitle}
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-[var(--app-muted)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Tilt3DCard maxTilt={3}>
              <div className="peaceful-card-3d p-8 sm:p-10 rounded-3xl">
                {success ? (
                  <div className="py-20 text-center space-y-6">
                    <div className="w-20 h-20 rounded-full bg-[var(--accent-sage-soft)] border border-[#4f7f6e]/30 flex items-center justify-center text-[var(--accent-secondary)] mx-auto">
                      <CheckCircle className="w-10 h-10" />
                    </div>
                    <h3 className="text-3xl font-semibold text-[var(--app-heading)]">
                      Message Sent Successfully!
                    </h3>
                    <p className="text-[var(--app-text)] max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out. Your message has been delivered
                      to my inbox and recorded safely — I will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSuccess(false)}
                      className="px-8 py-4 rounded-2xl peaceful-btn-primary font-semibold keep-white"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center space-x-3 pb-4 border-b border-[var(--app-border)]">
                      <MessageSquare className="w-5 h-5 text-[var(--accent-primary)]" />
                      <h3 className="text-2xl font-semibold text-[var(--app-heading)]">
                        Send a Direct Message
                      </h3>
                    </div>

                    {error && (
                      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center space-x-3 text-sm">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[var(--app-heading)]">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="John Doe"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="w-full px-5 py-3.5 rounded-2xl bg-[var(--app-surface-solid)] border border-[var(--app-border-strong)] text-[var(--app-heading)] placeholder-[var(--app-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[var(--app-heading)]">
                          Your Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="john@example.com"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          className="w-full px-5 py-3.5 rounded-2xl bg-[var(--app-surface-solid)] border border-[var(--app-border-strong)] text-[var(--app-heading)] placeholder-[var(--app-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[var(--app-heading)]">
                        Subject
                      </label>
                      <input
                        type="text"
                        placeholder="Smart Grid Research / Solar PV Collaboration"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className="w-full px-5 py-3.5 rounded-2xl bg-[var(--app-surface-solid)] border border-[var(--app-border-strong)] text-[var(--app-heading)] placeholder-[var(--app-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[var(--app-heading)]">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Write your inquiry or project details here..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        className="w-full px-5 py-3.5 rounded-2xl bg-[var(--app-surface-solid)] border border-[var(--app-border-strong)] text-[var(--app-heading)] placeholder-[var(--app-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 px-9 py-4 rounded-2xl peaceful-btn-primary font-semibold disabled:opacity-50 keep-white"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {submitting ? 'Sending...' : 'Send Message'}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </Tilt3DCard>
          </div>
        </div>

        <SectionExtraBlocks sectionKey="contact" />
      </div>
    </div>
  );
}
