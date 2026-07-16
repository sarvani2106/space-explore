import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const COLOR_MAP = {
  red: { bg: '#f87171', glow: 'rgba(248, 113, 113, 0.4)' },
  blue: { bg: '#60a5fa', glow: 'rgba(96, 165, 250, 0.4)' },
  green: { bg: '#34d399', glow: 'rgba(52, 211, 153, 0.4)' },
  yellow: { bg: '#fbbf24', glow: 'rgba(251, 191, 36, 0.4)' },
  pink: { bg: '#f472b6', glow: 'rgba(244, 114, 182, 0.4)' },
};

/**
 * Animated floating planet for Mission 3 planet collection.
 */
export default function Planet({ color, x, y, size = 50, label, caught = false, id }) {
  const colorData = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <AnimatePresence>
      {!caught && (
        <motion.div
          className="planet"
          style={{
            left: x,
            top: y,
            width: size,
            height: size,
            background: `radial-gradient(circle at 35% 35%, ${colorData.bg}ee, ${colorData.bg}aa, ${colorData.bg}66)`,
            boxShadow: `inset -4px -4px 12px rgba(0,0,0,0.3), 0 4px 16px ${colorData.glow}`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {label && <span className="text-xs font-bold uppercase">{label}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
