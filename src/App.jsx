import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { GameProvider, useGame } from './context/GameContext';

// Pages
import Splash from './pages/Splash';
import StoryIntro from './pages/StoryIntro';
import Dashboard from './pages/Dashboard';
import Mission1Fuel from './pages/Mission1Fuel';
import Mission2Repair from './pages/Mission2Repair';
import Mission3Planets from './pages/Mission3Planets';
import LaunchReward from './pages/LaunchReward';
import Certificate from './pages/Certificate';

/**
 * Screen router — renders the current screen based on game state.
 * Uses AnimatePresence for smooth page transitions.
 */
function ScreenRouter() {
  const { state } = useGame();

  const screens = {
    splash: Splash,
    story: StoryIntro,
    dashboard: Dashboard,
    mission1: Mission1Fuel,
    mission2: Mission2Repair,
    mission3: Mission3Planets,
    launch: LaunchReward,
    certificate: Certificate,
  };

  const CurrentScreen = screens[state.screen] || Splash;

  return (
    <AnimatePresence mode="wait">
      <CurrentScreen key={state.screen} />
    </AnimatePresence>
  );
}

/**
 * Root App component — wraps everything with GameProvider.
 */
export default function App() {
  return (
    <GameProvider>
      <div className="w-full h-full bg-space-900">
        <ScreenRouter />
      </div>
    </GameProvider>
  );
}
