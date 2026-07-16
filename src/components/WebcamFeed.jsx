import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Loader2 } from 'lucide-react';

/**
 * Webcam video preview with hand landmark overlay.
 * Shows loading state, detection hints, and mode badge.
 *
 * IMPORTANT: The <video> element is ALWAYS rendered (even in mouse mode)
 * so that videoRef connects reliably. It's just visually hidden.
 */
export default function WebcamFeed({ videoRef, canvasRef, isLoading, isDetecting, mode, className = '' }) {
  const isCamera = mode === 'camera';

  return (
    <motion.div
      className={`webcam-container ${className}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{ minHeight: '100px' }}
    >
      {/* Video element — ALWAYS in DOM, hidden when in mouse mode */}
      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: isCamera ? 1 : 0,
          position: isCamera ? 'relative' : 'absolute',
          pointerEvents: 'none',
        }}
      />

      {/* Canvas overlay for landmarks */}
      {canvasRef && (
        <canvas
          ref={canvasRef}
          style={{
            display: isCamera ? 'block' : 'none',
          }}
        />
      )}

      {/* Loading state */}
      <AnimatePresence>
        {isLoading && isCamera && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center bg-space-800/80 rounded-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Loader2 className="w-8 h-8 text-nebula-400 animate-spin mb-2" />
            <p className="text-nebula-300 text-sm font-medium">Loading hand tracking...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mouse mode placeholder */}
      {!isCamera && (
        <div className="flex flex-col items-center justify-center w-full h-full bg-space-800/60 rounded-xl p-4">
          <Camera className="w-10 h-10 text-nebula-400/50 mb-2" />
          <p className="text-nebula-300/70 text-xs text-center">Mouse Mode Active</p>
          <p className="text-nebula-300/50 text-[10px] text-center mt-1">Use mouse & keyboard</p>
        </div>
      )}

      {/* Hand detection hint */}
      <AnimatePresence>
        {!isDetecting && !isLoading && isCamera && (
          <motion.div
            className="absolute bottom-2 left-0 right-0 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <span className="text-xs bg-space-800/80 text-nebula-300 px-3 py-1 rounded-full">
              ✋ Show your hand!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode badge */}
      <div className="absolute top-2 right-2">
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${
          !isCamera
            ? 'bg-stellar-500/20 text-stellar-400'
            : 'bg-cosmic-green/20 text-cosmic-green'
        }`}>
          {!isCamera ? '🖱 Mouse' : '📷 Camera'}
        </span>
      </div>
    </motion.div>
  );
}
