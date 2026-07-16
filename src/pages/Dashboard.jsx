import React from 'react';
import { motion } from 'framer-motion';
import { Rocket } from 'lucide-react';
import { useGame } from '../context/GameContext';
import SpaceBackground from '../components/SpaceBackground';
import MissionCard from '../components/MissionCard';

const MISSIONS = [
  {
    num: 1,
    title: 'Fuel the Rocket',
    description: 'Show the right number of fingers to fuel up!',
    icon: '🚀',
    screen: 'mission1',
  },
  {
    num: 2,
    title: 'Repair the Ship',
    description: 'Trace shapes to repair the spaceship!',
    icon: '🔧',
    screen: 'mission2',
  },
  {
    num: 3,
    title: 'Collect Planets',
    description: 'Catch the right colored planets!',
    icon: '🪐',
    screen: 'mission3',
  },
];

/**
 * Mission dashboard — shows 3 mission cards and tracks progress.
 */
export default function Dashboard() {
  const { state, setScreen, allMissionsComplete, totalStars } = useGame();

  function getMissionStatus(missionNum) {
    const mission = state.missions[missionNum];
    if (mission.completed) return 'completed';

    // Mission 1 is always available
    if (missionNum === 1) return 'available';

    // Mission 2 requires mission 1
    if (missionNum === 2) {
      return state.missions[1].completed ? 'available' : 'locked';
    }

    // Mission 3 requires mission 1 (mission 2 is optional)
    if (missionNum === 3) {
      return state.missions[1].completed ? 'available' : 'locked';
    }

    return 'locked';
  }

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />

      <div className="relative z-10 w-full max-w-4xl px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1
            className="text-4xl md:text-5xl font-extrabold mb-2"
            style={{
              fontFamily: 'var(--font-heading)',
              background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Mission Control
          </h1>
          <p className="text-nebula-300 text-lg">
            ⭐ {totalStars} stars earned
          </p>
        </motion.div>

        {/* Mission cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {MISSIONS.map((mission) => {
            const status = getMissionStatus(mission.num);
            return (
              <MissionCard
                key={mission.num}
                missionNumber={mission.num}
                title={mission.title}
                description={mission.description}
                icon={mission.icon}
                status={status}
                stars={state.missions[mission.num].stars}
                onClick={() => setScreen(mission.screen)}
              />
            );
          })}
        </div>

        {/* Launch button (when all missions complete) */}
        {allMissionsComplete && (
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.5 }}
          >
            <motion.button
              className="btn-primary text-xl px-10 py-5"
              onClick={() => setScreen('launch')}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}
            >
              <Rocket className="w-6 h-6" />
              Launch the Rocket! 🚀
            </motion.button>
            <p className="text-nebula-400 text-sm mt-3">
              All missions complete! Time for liftoff!
            </p>
          </motion.div>
        )}

        {/* Central spaceship graphic */}
        {!allMissionsComplete && (
          <motion.div
            className="text-center mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-space-700/50 border border-nebula-500/20">
              <span className="text-2xl" style={{ animation: 'float-gentle 3s ease-in-out infinite' }}>
                🛸
              </span>
              <span className="text-nebula-300 text-sm">
                Complete missions to repair the spaceship!
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
