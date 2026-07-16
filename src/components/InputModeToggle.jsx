import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Mouse } from 'lucide-react';

/**
 * Small toggle button to switch between camera and mouse input modes.
 */
export default function InputModeToggle({ mode, onToggle }) {
  return (
    <motion.button
      className="fixed top-4 right-4 z-40 flex items-center gap-2 px-3 py-2 rounded-full
                 bg-space-700/80 backdrop-blur-sm border border-nebula-500/20
                 text-nebula-300 text-xs font-medium
                 hover:bg-space-600/80 hover:border-nebula-500/40 transition-all"
      onClick={onToggle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={mode === 'camera' ? 'Switch to Mouse Mode' : 'Switch to Camera Mode'}
    >
      <motion.div
        key={mode}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        exit={{ rotate: 90, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {mode === 'camera' ? (
          <Mouse className="w-4 h-4" />
        ) : (
          <Camera className="w-4 h-4" />
        )}
      </motion.div>
      <span>{mode === 'camera' ? 'Use Mouse' : 'Use Camera'}</span>
    </motion.button>
  );
}
