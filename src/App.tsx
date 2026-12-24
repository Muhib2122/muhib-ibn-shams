/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { useChatbotContextSync } from './services/chatbotSyncService';
import { applySiteThemeToDocument } from './utils/themeUtils';

// Public Components
import PublicLayout from './components/public/PublicLayout';
import Home from './components/public/Home';
import About from './components/public/About';
import Education from './components/public/Education';
import Skills from './components/public/Skills';
import Projects from './components/public/Projects';
import ProjectDetail from './components/public/ProjectDetail';
import Research from './components/public/Research';
import Experience from './components/public/Experience';
import Achievements from './components/public/Achievements';
import Contact from './components/public/Contact';
import UserPanel from './components/public/UserPanel';
import LiveCvPage from './components/public/LiveCvPage';

// Admin Components
import AdminLogin from './components/admin/AdminLogin';
import AdminLayout from './components/admin/AdminLayout';
import RequireAdmin from './components/admin/RequireAdmin';
import AdminOverview from './components/admin/AdminOverview';
import AdminProfile from './components/admin/AdminProfile';
import AdminHero from './components/admin/AdminHero';
import AdminEducation from './components/admin/AdminEducation';
import AdminSkills from './components/admin/AdminSkills';
import AdminProjects from './components/admin/AdminProjects';
import AdminResearch from './components/admin/AdminResearch';
import AdminExperience from './components/admin/AdminExperience';
import AdminCertificates from './components/admin/AdminCertificates';
import AdminAchievements from './components/admin/AdminAchievements';
import AdminResume from './components/admin/AdminResume';
import AdminServices from './components/admin/AdminServices';
import AdminMessages from './components/admin/AdminMessages';
import AdminSocialLinks from './components/admin/AdminSocialLinks';
import AdminSettings from './components/admin/AdminSettings';
import AdminImport from './components/admin/AdminImport';
import AdminSectionStudio from './components/admin/AdminSectionStudio';
import AdminSyncCenter from './components/admin/AdminSyncCenter';
import {
  ADMIN_PANEL_URL,
  APP_PANEL_MODE,
  PUBLIC_PANEL_URL,
} from './utils/panelUrls';

function ChatbotContextSyncBridge() {
  useChatbotContextSync();
  return null;
}

function ThemeSyncBridge() {
  const { siteSettings } = usePortfolio();

  useEffect(() => {
    applySiteThemeToDocument(siteSettings);
  }, [siteSettings]);

  return null;
}

function ExternalRedirect({ to, label }: { to: string; label: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);

  return (
    <div className="min-h-screen theme-shell flex items-center justify-center p-6">
      <div className="text-center space-y-3 peaceful-card-3d rounded-3xl px-8 py-6">
        <div className="w-8 h-8 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-[var(--app-text)]">Redirecting to {label}...</p>
        <a href={to} className="text-xs text-[var(--accent-primary)] hover:underline break-all">
          {to}
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <ThemeSyncBridge />
      {APP_PANEL_MODE !== 'admin' && <ChatbotContextSyncBridge />}
      <BrowserRouter>
        {APP_PANEL_MODE === 'admin' ? (
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route path="dashboard" element={<AdminOverview />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="hero" element={<AdminHero />} />
              <Route path="education" element={<AdminEducation />} />
              <Route path="skills" element={<AdminSkills />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="research" element={<AdminResearch />} />
              <Route path="experience" element={<AdminExperience />} />
              <Route path="certificates" element={<AdminCertificates />} />
              <Route path="achievements" element={<AdminAchievements />} />
              <Route path="resume" element={<AdminResume />} />
              <Route path="sync" element={<AdminSyncCenter />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="messages" element={<AdminMessages />} />
              <Route path="social-links" element={<AdminSocialLinks />} />
              <Route path="import" element={<AdminImport />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="sections" element={<AdminSectionStudio />} />
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
            <Route path="/cv" element={<ExternalRedirect to={`${PUBLIC_PANEL_URL}/cv`} label="Live CV" />} />
            <Route path="/user-panel" element={<ExternalRedirect to={`${PUBLIC_PANEL_URL}/user-panel`} label="User Panel" />} />
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        ) : (
          <Routes>
            {/* Public Website & 3D User Panel Routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="education" element={<Education />} />
              <Route path="skills" element={<Skills />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:slug" element={<ProjectDetail />} />
              <Route path="research" element={<Research />} />
              <Route path="experience" element={<Experience />} />
              <Route path="achievements" element={<Achievements />} />
              <Route path="contact" element={<Contact />} />
              <Route path="cv" element={<LiveCvPage />} />
              <Route path="user-panel" element={<UserPanel />} />
            </Route>

            {APP_PANEL_MODE === 'public' ? (
              <>
                <Route
                  path="/admin/sync"
                  element={<ExternalRedirect to={`${ADMIN_PANEL_URL}/admin/sync`} label="Admin Sync Center" />}
                />
                <Route
                  path="/admin/*"
                  element={<ExternalRedirect to={`${ADMIN_PANEL_URL}/admin/dashboard`} label="Admin Panel" />}
                />
                <Route
                  path="/admin"
                  element={<ExternalRedirect to={`${ADMIN_PANEL_URL}/admin/dashboard`} label="Admin Panel" />}
                />
              </>
            ) : (
              <>
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <AdminLayout />
                    </RequireAdmin>
                  }
                >
                  <Route path="dashboard" element={<AdminOverview />} />
                  <Route path="profile" element={<AdminProfile />} />
                  <Route path="hero" element={<AdminHero />} />
                  <Route path="education" element={<AdminEducation />} />
                  <Route path="skills" element={<AdminSkills />} />
                  <Route path="projects" element={<AdminProjects />} />
                  <Route path="research" element={<AdminResearch />} />
                  <Route path="experience" element={<AdminExperience />} />
                  <Route path="certificates" element={<AdminCertificates />} />
                  <Route path="achievements" element={<AdminAchievements />} />
                  <Route path="resume" element={<AdminResume />} />
                  <Route path="sync" element={<AdminSyncCenter />} />
                  <Route path="services" element={<AdminServices />} />
                  <Route path="messages" element={<AdminMessages />} />
                  <Route path="social-links" element={<AdminSocialLinks />} />
                  <Route path="import" element={<AdminImport />} />
                  <Route path="settings" element={<AdminSettings />} />
                  <Route path="sections" element={<AdminSectionStudio />} />
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                </Route>
              </>
            )}

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </BrowserRouter>
    </PortfolioProvider>
  );
}
