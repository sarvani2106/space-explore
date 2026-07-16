import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * On-screen number buttons for demo mode (Mission 1 finger count fallback).
 * Shows 5 large buttons labeled 1-5.
 */
export default function NumberButtons({ onSelect, activeNumber, visible }) {
  const handEmojis = ['☝️', '✌️', '🤟', '🖖', '🖐️'];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="flex gap-3 items-end justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.3 }}
        >
          {[1, 2, 3, 4, 5].map((num, i) => (
            <motion.button
              key={num}
              className={`number-btn ${activeNumber === num ? 'active' : ''}`}
              onClick={() => onSelect(num)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-lg leading-none">{handEmojis[i]}</span>
                <span className="text-xl font-extrabold leading-none">{num}</span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
