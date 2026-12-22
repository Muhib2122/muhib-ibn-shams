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

const DEFAULT_PANEL = (import.meta.env.VITE_APP_PANEL || 'all').toLowerCase();

export default function App() {
  const indexElement =
    DEFAULT_PANEL === 'admin' ? (
      <Navigate to="/admin/dashboard" replace />
    ) : DEFAULT_PANEL === 'user-panel' ? (
      <Navigate to="/user-panel" replace />
    ) : (
      <Home />
    );

  return (
    <PortfolioProvider>
      <ThemeSyncBridge />
      <ChatbotContextSyncBridge />
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={indexElement} />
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

          {/* Admin CMS Routes (Protected) */}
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

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PortfolioProvider>
  );
}
