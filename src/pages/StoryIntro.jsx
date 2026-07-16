import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import SpaceBackground from '../components/SpaceBackground';

const STORY_LINES = [
  { emoji: '🌌', text: 'Far away in the galaxy...' },
  { emoji: '🚀', text: 'A brave spaceship was on a mission to explore new planets.' },
  { emoji: '💥', text: 'Oh no! The spaceship got damaged!' },
  { emoji: '🌟', text: 'Can YOU help us complete the missions and save the space journey?' },
];

/**
 * Story introduction screen with sequential text reveals.
 */
export default function StoryIntro() {
  const { setScreen } = useGame();
  const [visibleLines, setVisibleLines] = useState(0);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const timers = STORY_LINES.map((_, i) =>
      setTimeout(() => setVisibleLines(i + 1), (i + 1) * 1200)
    );

    const btnTimer = setTimeout(
      () => setShowButton(true),
      (STORY_LINES.length + 1) * 1200
    );

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(btnTimer);
    };
  }, []);

  return (
    <motion.div
      className="relative w-full h-full flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />

      <div className="relative z-10 max-w-lg w-full px-6">
        {/* Damaged spaceship icon */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <span className="text-6xl" style={{ animation: 'float-gentle 3s ease-in-out infinite' }}>
            🛸
          </span>
        </motion.div>

        {/* Story card */}
        <div className="glass-card">
          <div className="space-y-4">
            <AnimatePresence>
              {STORY_LINES.slice(0, visibleLines).map((line, i) => (
                <motion.div
                  key={i}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="text-2xl flex-shrink-0 mt-0.5">{line.emoji}</span>
                  <p className="text-lg text-nebula-300 leading-relaxed" style={{ fontFamily: 'var(--font-heading)' }}>
                    {line.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* CTA button */}
          <AnimatePresence>
            {showButton && (
              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <button
                  className="btn-primary"
                  onClick={() => setScreen('dashboard')}
                >
                  Let's Go, Astronaut! 🧑‍🚀
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
