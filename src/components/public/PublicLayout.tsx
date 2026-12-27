/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import Navbar from './Navbar';
import Footer from './Footer';
import GeminiChatbot from './GeminiChatbot';
import SubpageEngineeringBackdrop from '../3d/SubpageEngineeringBackdrop';
import {
  EngineeringModelId,
  getRouteDefaultModel,
} from '../../three/types';
import { usePortfolio } from '../../context/PortfolioContext';
import { trackPortfolioVisit } from '../../services/viewerTrackingService';
import { AlertTriangle } from 'lucide-react';
import {
  Page3DTransition,
  ScrollProgressRail,
} from '../ui/Motion3DPrimitives';

export interface PublicStudioContextValue {
  activeModel: EngineeringModelId;
  setActiveModel: (id: EngineeringModelId) => void;
  autoShuffle: boolean;
  setAutoShuffle: (val: boolean) => void;
  toggleAutoShuffle: () => void;
  inspectMode: boolean;
  setInspectMode: (val: boolean) => void;
  toggleInspectMode: () => void;
  show3d: boolean;
}

export default function PublicLayout() {
  const location = useLocation();
  const { hero, siteSettings } = usePortfolio();

  const routeModel = getRouteDefaultModel(location.pathname);
  const configuredAutoShuffle = siteSettings?.autoShuffle3d ?? true;

  const [activeModel, setActiveModelState] =
    useState<EngineeringModelId>(routeModel);
  const [autoShuffle, setAutoShuffleState] = useState<boolean>(
    configuredAutoShuffle
  );
  const [inspectMode, setInspectMode] = useState(false);

  const isCvRoute = location.pathname === '/cv' || location.pathname === '/resume';
  const show3d =
    !isCvRoute && hero?.enable3d !== false && siteSettings?.enable3dBackground !== false;

  // Sync default 3D apparatus when navigating across pages, track anonymous visit & scroll smoothly
  useEffect(() => {
    setActiveModelState(routeModel);
    setInspectMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void trackPortfolioVisit(location.pathname);
  }, [location.pathname, routeModel]);

  useEffect(() => {
    setAutoShuffleState(configuredAutoShuffle);
  }, [configuredAutoShuffle]);

  const setActiveModel = useCallback((id: EngineeringModelId) => {
    setActiveModelState(id);
  }, []);

  const setAutoShuffle = useCallback((val: boolean) => {
    setAutoShuffleState(val);
  }, []);

  const toggleAutoShuffle = useCallback(() => {
    setAutoShuffleState((v) => !v);
  }, []);

  const toggleInspectMode = useCallback(() => {
    setInspectMode((v) => !v);
  }, []);

  const outletContext = useMemo<PublicStudioContextValue>(
    () => ({
      activeModel,
      setActiveModel,
      autoShuffle,
      setAutoShuffle,
      toggleAutoShuffle,
      inspectMode,
      setInspectMode,
      toggleInspectMode,
      show3d,
    }),
    [
      activeModel,
      setActiveModel,
      autoShuffle,
      setAutoShuffle,
      toggleAutoShuffle,
      inspectMode,
      toggleInspectMode,
      show3d,
    ]
  );

  return (
    <div className="relative min-h-screen theme-shell text-gray-100 flex flex-col selection:bg-blue-500 selection:text-white">
      <ScrollProgressRail />
      {show3d &&
        location.pathname !== '/' &&
        location.pathname !== '/user-panel' && (
          <SubpageEngineeringBackdrop
            activeModel={activeModel}
            autoShuffle={autoShuffle}
          />
        )}

      <div className="relative z-10 flex flex-col min-h-screen">
        {siteSettings?.maintenanceMode && (
          <div className="bg-amber-600 text-white text-xs font-mono py-2 px-4 text-center flex items-center justify-center gap-2 keep-white">
            <AlertTriangle className="w-4 h-4" />
            <span>
              Portfolio maintenance or live content update is currently in
              progress.
            </span>
          </div>
        )}
        <Navbar />
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <Page3DTransition key={location.pathname}>
              <Outlet context={outletContext} />
            </Page3DTransition>
          </AnimatePresence>
        </main>
        <Footer />
      </div>

      {!inspectMode && <GeminiChatbot />}
    </div>
  );
}
