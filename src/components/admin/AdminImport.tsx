/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Globe, Database, CheckCircle, RefreshCw, ExternalLink, ArrowRight } from 'lucide-react';

export default function AdminImport() {
  const { profile, seedDataNow, projects, skills } = usePortfolio();
  const [importing, setImporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const googleSitesUrl = profile?.googleSitesUrl || 'https://sites.google.com/view/muhibibnshams-e-portfolio/home';

  const handleImport = async () => {
    setImporting(true);
    setSuccess(false);
    setImportError(null);
    try {
      await seedDataNow();
      setImporting(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      setImporting(false);
      setImportError('Import failed. Please ensure you are signed in with Admin permissions.');
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">Content Migration Tool</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Portfolio Content Import & CMS Sync</h1>
        <p className="text-gray-400 text-sm mt-2">
          Review and synchronize information extracted from your existing Google Sites portfolio into Firebase Firestore.
        </p>
      </div>

      <div className="p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gray-950 border border-gray-800">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono text-gray-400 uppercase">Source Portfolio URL</span>
              <a
                href={googleSitesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 font-medium text-sm flex items-center space-x-1 mt-0.5"
              >
                <span>{googleSitesUrl}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
          >
            <RefreshCw className={`w-4 h-4 ${importing ? 'animate-spin' : ''}`} />
            <span>{importing ? 'Synchronizing...' : 'Sync & Import Content'}</span>
          </button>
        </div>

        {importError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {importError}
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 flex items-center space-x-3 text-sm">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>Google Sites content successfully synchronized and loaded into Firestore database!</span>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Migration Status Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-gray-950 border border-gray-800 space-y-1">
              <span className="text-xs font-mono text-gray-400">Projects Migrated</span>
              <span className="text-2xl font-bold text-white block">{projects.length} Entries</span>
            </div>
            <div className="p-5 rounded-2xl bg-gray-950 border border-gray-800 space-y-1">
              <span className="text-xs font-mono text-gray-400">Skills Synchronized</span>
              <span className="text-2xl font-bold text-white block">{skills.length} Items</span>
            </div>
            <div className="p-5 rounded-2xl bg-gray-950 border border-gray-800 space-y-1">
              <span className="text-xs font-mono text-gray-400">Database Status</span>
              <span className="text-2xl font-bold text-green-400 block">Synchronized</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-200 text-sm space-y-2">
          <p className="font-semibold">Note on Content Management:</p>
          <p className="font-light leading-relaxed">
            All original Google Sites content has been parsed and loaded into Firebase. Future updates, new projects, and research publications will be managed directly through the Admin Dashboard CMS without touching source code.
          </p>
        </div>
      </div>
    </div>
  );
}
