import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Check, Star } from 'lucide-react';

/**
 * Dashboard card for each mission with status indicators.
 */
export default function MissionCard({ missionNumber, title, description, icon, status, stars = 0, onClick }) {
  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';
  const isAvailable = status === 'available';

  return (
    <motion.div
      className={`glass-card relative overflow-hidden cursor-pointer select-none ${
        isLocked ? 'opacity-50 cursor-not-allowed' : ''
      } ${isAvailable ? 'animate-[pulse-glow_3s_ease-in-out_infinite]' : ''}`}
      style={{
        borderColor: isCompleted
          ? 'rgba(52, 211, 153, 0.4)'
          : isAvailable
          ? 'rgba(124, 58, 237, 0.4)'
          : 'rgba(124, 58, 237, 0.1)',
      }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: isLocked ? 0.5 : 1, y: 0 }}
      transition={{ duration: 0.5, delay: missionNumber * 0.15 }}
      whileHover={!isLocked ? { scale: 1.03, y: -4 } : {}}
      whileTap={!isLocked ? { scale: 0.98 } : {}}
      onClick={!isLocked ? onClick : undefined}
    >
      {/* Status badge */}
      <div className="absolute top-3 right-3">
        {isLocked && <Lock className="w-5 h-5 text-nebula-400/50" />}
        {isCompleted && (
          <div className="w-6 h-6 rounded-full bg-cosmic-green/20 flex items-center justify-center">
            <Check className="w-4 h-4 text-cosmic-green" />
          </div>
        )}
        {isAvailable && (
          <span className="text-[10px] font-bold text-stellar-400 bg-stellar-500/15 px-2 py-0.5 rounded-full">
            READY
          </span>
        )}
      </div>

      {/* Mission icon */}
      <div className="text-4xl mb-3">{icon}</div>

      {/* Mission info */}
      <div className="text-xs text-nebula-400 font-medium mb-1">
        Mission {missionNumber}
      </div>
      <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        {title}
      </h3>
      <p className="text-sm text-nebula-300/70 mb-3">{description}</p>

      {/* Stars display */}
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i <= stars
                ? 'text-stellar-400 fill-stellar-400'
                : 'text-nebula-400/30'
            }`}
          />
        ))}
      </div>

      {/* Completed green glow at bottom */}
      {isCompleted && (
        <div
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(52, 211, 153, 0.5), transparent)' }}
        />
      )}
    </motion.div>
  );
}
