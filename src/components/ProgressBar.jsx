import React from 'react';
import { motion } from 'framer-motion';

/**
 * Rocket fuel gauge / mission progress bar with glow effects.
 */
export default function ProgressBar({ value = 0, label = 'Progress', showRocket = true }) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-nebula-300 font-[family-name:var(--font-heading)]">
            {label}
          </span>
          <span className="text-sm font-bold text-stellar-400">
            {Math.round(clampedValue)}%
          </span>
        </div>
      )}
      <div className="progress-track relative">
        <motion.div
          className="progress-fill relative"
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            boxShadow: clampedValue > 50
              ? '0 0 20px rgba(6, 182, 212, 0.6), 0 0 40px rgba(251, 191, 36, 0.3)'
              : '0 0 12px rgba(6, 182, 212, 0.4)',
          }}
        />
        {showRocket && clampedValue > 5 && (
          <motion.span
            className="absolute top-1/2 -translate-y-1/2 text-lg"
            animate={{ left: `${clampedValue - 3}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            🚀
          </motion.span>
        )}
      </div>
    </div>
  );
}
