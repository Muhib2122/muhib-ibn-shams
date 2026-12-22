/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { isAuthorizedAdminUser } from '../../utils/adminAuth';

export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady, logoutAdmin } = usePortfolio();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-gray-400">Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/admin/login?next=${redirect}`} replace />;
  }

  if (!isAdmin || !isAuthorizedAdminUser(user)) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-gray-900 border border-red-500/30 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white">Unauthorized Account</h1>
          <p className="text-sm text-gray-300 leading-relaxed">
            Signed in as <span className="font-mono text-white">{user.email}</span>, which is not authorized to manage this portfolio CMS.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Portfolio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
