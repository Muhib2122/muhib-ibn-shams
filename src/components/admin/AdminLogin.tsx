/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  Shield,
  Lock,
  ArrowLeft,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { APP_PANEL_MODE, getPublicHomeHref } from '../../utils/panelUrls';
import { isAuthorizedAdminUser } from '../../utils/adminAuth';

const FIREBASE_AUTH_SETTINGS_URL =
  'https://console.firebase.google.com/project/gen-lang-client-0957335843/authentication/settings';

function formatAuthError(err: unknown): {
  code: string;
  message: string;
  isUnauthorizedDomain?: boolean;
} {
  const rec = err as { code?: string; message?: string };
  const code = String(rec?.code || '').trim();
  const host = typeof window !== 'undefined' ? window.location.hostname : 'muhib-ibn-shams-admin.vercel.app';

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        isUnauthorizedDomain: true,
        message: `Domain "${host}" is NOT added to Firebase Authorized Domains for project gen-lang-client-0957335843.`,
      };
    case 'auth/popup-blocked':
      return {
        code,
        message: 'Browser blocked the Google Sign-In popup. Switching to full-page redirect login or please allow popups.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message: 'Google Sign-In popup was closed before completing login. Please try again.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'Another sign-in popup was already open. Please click Sign in once.',
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message: 'Google Sign-In provider is disabled in Firebase Console → Authentication → Sign-in method.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'Network error contacting Firebase Auth. Please check your internet connection and try again.',
      };
    default:
      return {
        code: code || 'auth/unknown',
        message: rec?.message || 'Google Sign-In failed or was cancelled. Please try again.',
      };
  }
}

export default function AdminLogin() {
  const { loginAdmin, logoutAdmin, user, isAdmin } = usePortfolio();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [errorInfo, setErrorInfo] = useState<{
    code: string;
    message: string;
    isUnauthorizedDomain?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedHost, setCopiedHost] = useState(false);

  const rawNext = searchParams.get('next') || '/admin/dashboard';
  const safeNext = rawNext.startsWith('/admin') ? rawNext : '/admin/dashboard';
  const publicHome = getPublicHomeHref();
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : 'muhib-ibn-shams-admin.vercel.app';

  const handleCopyHost = () => {
    navigator.clipboard?.writeText(currentHost);
    setCopiedHost(true);
    window.setTimeout(() => setCopiedHost(false), 2500);
  };

  const handleLogin = async () => {
    setLoading(true);
    setErrorInfo(null);
    try {
      await loginAdmin();
      navigate(safeNext, { replace: true });
    } catch (err) {
      setErrorInfo(formatAuthError(err));
      setLoading(false);
    }
  };

  if (user) {
    const authorized = isAdmin && isAuthorizedAdminUser(user);
    return (
      <div className="min-h-screen theme-shell peaceful-auth flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl peaceful-card-3d text-center space-y-6">
          <div
            className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto ${
              authorized
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                : 'bg-red-500/10 border-red-500/30 text-red-500'
            }`}
          >
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">
            {authorized ? 'Already Authenticated' : 'Wrong Google Account'}
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed">
            {authorized ? (
              <>You are logged in as <span className="font-mono text-white">{user.email}</span>.</>
            ) : (
              <>
                Signed in as <span className="font-mono text-white">{user.email}</span>, which is not authorized. Please sign out and sign in with <span className="font-mono text-[var(--accent-primary)]">aiub58muhib@gmail.com</span>.
              </>
            )}
          </p>
          <div className="flex gap-3">
            {authorized ? (
              <Link
                to="/admin/dashboard"
                className="flex-1 py-3 rounded-xl peaceful-btn-primary font-semibold transition-all text-center keep-white"
              >
                Go to Dashboard
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-500 transition-all keep-white"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            )}
            {APP_PANEL_MODE === 'admin' ? (
              <a
                href={publicHome}
                className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-200 font-semibold hover:bg-gray-700 transition-all text-center"
              >
                Public Site
              </a>
            ) : (
              <Link
                to="/"
                className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-200 font-semibold hover:bg-gray-700 transition-all text-center"
              >
                Home
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen theme-shell peaceful-auth flex items-center justify-center p-4">
      <div className="max-w-md w-full p-8 sm:p-10 rounded-[28px] peaceful-card-3d space-y-8">
        <div className="flex items-center justify-between">
          {APP_PANEL_MODE === 'admin' ? (
            <a href={publicHome} className="text-sm text-gray-400 hover:text-[var(--accent-primary)] inline-flex items-center space-x-1.5 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portfolio</span>
            </a>
          ) : (
            <Link to="/" className="text-sm text-gray-400 hover:text-[var(--accent-primary)] inline-flex items-center space-x-1.5 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portfolio</span>
            </Link>
          )}
          <span className="text-xs font-medium text-[var(--accent-secondary)] bg-[var(--accent-sage-soft)] px-3 py-1 rounded-full border border-[#4f7f6e]/25">
            Admin Studio
          </span>
        </div>

        <div className="text-center space-y-3">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white mx-auto keep-white"
            style={{
              background: 'linear-gradient(145deg, #d88764 0%, #4f7f6e 100%)',
              boxShadow: '0 14px 28px -10px rgba(184, 99, 63, 0.48), inset 0 1px 0 rgba(255,245,236,0.45)',
            }}
          >
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-semibold text-white tracking-tight">Welcome Back</h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            Sign in with your authorized Google account (<span className="font-medium text-white">aiub58muhib@gmail.com</span>).
          </p>
        </div>

        {errorInfo && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 space-y-3 text-sm">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <div className="font-mono text-[11px] text-red-400 uppercase">{errorInfo.code}</div>
                <p className="leading-relaxed">{errorInfo.message}</p>
              </div>
            </div>

            {errorInfo.isUnauthorizedDomain && (
              <div className="pt-2 border-t border-red-500/20 space-y-2">
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-950 border border-gray-800">
                  <code className="text-xs text-cyan-300 truncate">{currentHost}</code>
                  <button
                    type="button"
                    onClick={handleCopyHost}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-300 hover:text-white shrink-0"
                  >
                    {copiedHost ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedHost ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <a
                  href={FIREBASE_AUTH_SETTINGS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                >
                  <span>Open Firebase Authorized Domains Settings</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
        </button>

        <p className="text-center text-xs text-gray-500 font-mono">
          Restricted access. Authorized administrator only.
        </p>
      </div>
    </div>
  );
}
