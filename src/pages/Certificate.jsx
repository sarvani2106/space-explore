import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import SpaceBackground from '../components/SpaceBackground';

const BADGE_CONFIG = {
  'star-commander': {
    emoji: '🌟',
    title: 'Star Commander',
    message: "Incredible! You're a true Star Commander!",
    gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
    borderColor: 'rgba(251, 191, 36, 0.5)',
    glowColor: 'rgba(251, 191, 36, 0.3)',
  },
  'space-explorer': {
    emoji: '🚀',
    title: 'Space Explorer',
    message: 'Amazing work, Space Explorer!',
    gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
    borderColor: 'rgba(124, 58, 237, 0.5)',
    glowColor: 'rgba(124, 58, 237, 0.3)',
  },
  'junior-astronaut': {
    emoji: '🧑‍🚀',
    title: 'Junior Astronaut',
    message: 'Great job, Junior Astronaut!',
    gradient: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
    borderColor: 'rgba(96, 165, 250, 0.5)',
    glowColor: 'rgba(96, 165, 250, 0.3)',
  },
};

/**
 * Certificate / Badge screen — the final reward!
 */
export default function Certificate() {
  const { state, resetGame, setScreen, totalStars } = useGame();
  const badge = BADGE_CONFIG[state.badge] || BADGE_CONFIG['junior-astronaut'];

  return (
    <motion.div
      className="relative w-full h-full flex items-center justify-center overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />

      <motion.div
        className="relative z-10 max-w-md w-full mx-4"
        initial={{ scale: 0, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
      >
        {/* Certificate card */}
        <div
          className="glass-card text-center relative overflow-hidden"
          style={{
            borderColor: badge.borderColor,
            boxShadow: `0 0 40px ${badge.glowColor}, 0 0 80px ${badge.glowColor}`,
          }}
        >
          {/* Decorative top bar */}
          <div
            className="absolute top-0 left-0 right-0 h-1.5"
            style={{ background: badge.gradient }}
          />

          {/* Badge icon */}
          <motion.div
            className="text-7xl mb-4 mt-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.6 }}
          >
            {badge.emoji}
          </motion.div>

          {/* Certificate header */}
          <p className="text-nebula-400 text-xs uppercase tracking-widest mb-2">
            Certificate of Achievement
          </p>

          {/* Badge title */}
          <h1
            className="text-3xl font-extrabold text-white mb-3"
            style={{
              fontFamily: 'var(--font-heading)',
              background: badge.gradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {badge.title}
          </h1>

          {/* Congratulatory message */}
          <p className="text-lg text-nebula-300 mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
            {badge.message}
          </p>

          {/* Stars summary */}
          <div className="flex justify-center gap-1 mb-4">
            {Array.from({ length: 10 }, (_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < totalStars
                    ? 'text-stellar-400 fill-stellar-400'
                    : 'text-nebula-400/30'
                }`}
              />
            ))}
          </div>
          <p className="text-stellar-400 font-bold text-lg mb-6">
            ⭐ {totalStars} / 10 Stars
          </p>

          {/* Mission breakdown */}
          <div className="border-t border-nebula-500/20 pt-4 mb-6">
            <p className="text-nebula-400 text-xs mb-3 uppercase tracking-wider">
              Mission Results
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { num: 1, name: 'Fuel', emoji: '🚀' },
                { num: 2, name: 'Repair', emoji: '🔧' },
                { num: 3, name: 'Planets', emoji: '🪐' },
              ].map((m) => (
                <div key={m.num} className="text-center">
                  <div className="text-2xl mb-1">{m.emoji}</div>
                  <p className="text-nebula-400 text-xs">{m.name}</p>
                  <div className="flex justify-center gap-0.5 mt-1">
                    {[1, 2, 3, 4].map((i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i <= state.missions[m.num].stars
                            ? 'text-stellar-400 fill-stellar-400'
                            : 'text-nebula-400/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Play again button */}
          <motion.button
            className="btn-secondary"
            onClick={() => {
              resetGame();
              setScreen('splash');
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw className="w-4 h-4" />
            Play Again 🔄
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
