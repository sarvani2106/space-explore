import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import SpaceBackground from '../components/SpaceBackground';

/**
 * Splash screen — the first thing kids see.
 * Big animated title, floating rocket, and start button.
 */
export default function Splash() {
  const { setScreen } = useGame();

  const stars = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    x: 10 + Math.random() * 80,
    y: 10 + Math.random() * 80,
    size: 16 + Math.random() * 20,
    delay: i * 0.2,
  }));

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />

      {/* Decorative scattered stars */}
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute text-stellar-300/40 pointer-events-none select-none"
          style={{ left: `${star.x}%`, top: `${star.y}%`, fontSize: `${star.size}px` }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + star.delay, duration: 0.5 }}
        >
          ✦
        </motion.div>
      ))}

      <div className="relative z-10 flex flex-col items-center text-center px-4">
        {/* Floating rocket */}
        <motion.div
          className="text-8xl mb-6 select-none"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ animation: 'float-gentle 4s ease-in-out infinite' }}
        >
          🚀
        </motion.div>

        {/* Title */}
        <motion.h1
          className="text-5xl md:text-7xl font-extrabold mb-3 select-none"
          style={{
            fontFamily: 'var(--font-heading)',
            background: 'linear-gradient(135deg, #a78bfa, #f472b6, #fbbf24)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          SPACE EXPLORERS
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-xl md:text-2xl text-stellar-400 mb-10 font-medium"
          style={{ fontFamily: 'var(--font-heading)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          A Learning Adventure
        </motion.p>

        {/* Start button */}
        <motion.button
          className="btn-primary text-xl px-10 py-5"
          onClick={() => setScreen('story')}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 1.0 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          style={{
            animation: 'pulse-glow 3s ease-in-out infinite',
          }}
        >
          Start Adventure! 🚀
        </motion.button>

        {/* Tagline */}
        <motion.p
          className="text-nebula-400/50 text-xs mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          Learn through play, movement, and space adventures ✨
        </motion.p>
      </div>
    </motion.div>
  );
}
