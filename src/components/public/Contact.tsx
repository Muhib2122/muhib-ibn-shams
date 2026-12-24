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
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Tilt3DCard } from '../ui/Motion3DPrimitives';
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
    navigator.clipboard.writeText(profile?.email || 'aiub.muhib@gmail.com');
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
      const [emailOutcome, dbOutcome] = await Promise.allSettled([
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        }).then(async (r) => {
          const data = (await r.json().catch(() => ({}))) as { ok?: boolean; status?: string; error?: string };
          if (!r.ok || data.ok === false) {
            throw new Error(data.error || `HTTP ${r.status}`);
          }
          return data;
        }),
        sendMessage(formData),
      ]);

      const emailOk = emailOutcome.status === 'fulfilled';
      const dbOk = dbOutcome.status === 'fulfilled';

      if (!emailOk && !dbOk) {
        throw new Error('Both email and database delivery failed.');
      }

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
      setError('Failed to send message. Please email directly at aiub.muhib@gmail.com or try again shortly.');
    }
  };

  return (
    <div className="relative min-h-[88vh] py-20 overflow-hidden flex items-center">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-16">
        <SectionHeaderStyled
          sectionKey="contact"
          defaultKicker="AVAILABLE FOR COLLABORATION & RESEARCH"
          defaultHeading="Let's Build Something Impactful"
          defaultSubheading="Reach out for renewable energy system inquiries, smart grid research, or embedded hardware collaborations."
          className="max-w-3xl"
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          {/* Contact Information & Direct Actions */}
          <div className="space-y-6">
            <Tilt3DCard maxTilt={5}>
              <div className="portfolio-card p-8 rounded-3xl bg-gray-950/90 border border-gray-800 space-y-8 shadow-2xl">
                <div className="space-y-2">
                  <span className="text-xs font-mono text-blue-400 uppercase tracking-wider">
                    Direct Contact
                  </span>
                  <h3 className="text-2xl font-bold text-white">
                    Get in Touch
                  </h3>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4 group">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0 group-hover:scale-110 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-grow overflow-hidden">
                      <span className="block text-xs font-mono text-gray-400 uppercase">
                        Email Address
                      </span>
                      <div className="flex items-center justify-between mt-1">
                        <a
                          href={`mailto:${profile?.email}`}
                          className="text-white hover:text-blue-400 font-medium truncate text-sm"
                        >
                          {profile?.email || 'aiub.muhib@gmail.com'}
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors"
                          title="Copy Email"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      {copied && (
                        <span className="text-[10px] text-green-400 font-mono mt-1 block">
                          Copied to clipboard!
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 flex-shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-xs font-mono text-gray-400 uppercase">
                        Location
                      </span>
                      <span className="text-white font-medium text-sm mt-0.5 block">
                        {profile?.location || 'Dhaka, Bangladesh'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-xs font-mono text-gray-400 uppercase">
                        Phone / WhatsApp
                      </span>
                      <span className="text-white font-medium text-sm mt-0.5 block">
                        {profile?.phone || '+880 1700 000000'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-800 space-y-4">
                  <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                    Social Channels
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {socialLinks
                      .filter((link) => link.published !== false)
                      .map((link) => (
                        <a
                          key={link.id || link.platform}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-gray-950 border border-gray-800 text-sm text-gray-300 hover:text-white hover:border-blue-500/50 transition-all font-mono"
                        >
                          {link.platform}
                        </a>
                      ))}
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Tilt3DCard maxTilt={3}>
              <div className="portfolio-card p-8 sm:p-12 rounded-3xl bg-gray-950/90 border border-gray-800 shadow-2xl">
                {success ? (
                  <div className="py-20 text-center space-y-6">
                    <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 mx-auto">
                      <CheckCircle className="w-10 h-10" />
                    </div>
                    <h3 className="text-3xl font-bold text-white">
                      Transmission Successful!
                    </h3>
                    <p className="text-gray-300 max-w-md mx-auto leading-relaxed">
                      Thank you for your message. It has been securely recorded
                      in the database, and I will respond to your inquiry
                      shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSuccess(false)}
                      className="px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-lg shadow-blue-600/25 keep-white"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center space-x-3 pb-4 border-b border-gray-800">
                      <MessageSquare className="w-6 h-6 text-blue-400" />
                      <h3 className="text-2xl font-bold text-white">
                        Direct Transmission Form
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
                        <label className="text-sm font-medium text-gray-300">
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
                          className="w-full px-5 py-4 rounded-2xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">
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
                          className="w-full px-5 py-4 rounded-2xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">
                        Subject
                      </label>
                      <input
                        type="text"
                        placeholder="Smart Grid Research / Solar PV Collaboration"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className="w-full px-5 py-4 rounded-2xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={6}
                        placeholder="Write your inquiry or project details here..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        className="w-full px-5 py-4 rounded-2xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold shadow-xl shadow-blue-600/30 transition-all disabled:opacity-50 transform hover:-translate-y-0.5 keep-white"
                    >
                      <Send className="w-5 h-5" />
                      <span>
                        {submitting ? 'Transmitting...' : 'Send Message'}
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
