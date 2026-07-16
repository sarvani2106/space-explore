import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useInputMode } from '../hooks/useInputMode';
import { useFingerCount } from '../hooks/useFingerCount';
import SpaceBackground from '../components/SpaceBackground';
import WebcamFeed from '../components/WebcamFeed';
import ProgressBar from '../components/ProgressBar';
import NumberButtons from '../components/NumberButtons';
import ConfettiTrigger from '../components/ConfettiTrigger';
import InputModeToggle from '../components/InputModeToggle';

const TOTAL_ROUNDS = 4;

function generateTarget(previous) {
  let num;
  do {
    num = Math.floor(Math.random() * 5) + 1;
  } while (num === previous);
  return num;
}

export default function Mission1Fuel() {
  const { setScreen, completeMission } = useGame();
  const containerRef = useRef(null);
  const { mode, fingerCount, isLoading, setMode, setMouseFingerCount, videoRef, landmarks } = useInputMode(containerRef);
  const { currentCount, stableCount, holdProgress, resetStable } = useFingerCount(landmarks, 1200);

  const [round, setRound] = useState(0);
  const [target, setTarget] = useState(() => generateTarget(0));
  const [starsEarned, setStarsEarned] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [fireConfetti, setFireConfetti] = useState(false);
  const [missionComplete, setMissionComplete] = useState(false);

  // For mouse mode, use mouseFingerCount; for camera, use stableCount from landmarks
  const effectiveFingerCount = mode === 'mouse' ? fingerCount : currentCount;
  const effectiveStable = mode === 'mouse' ? fingerCount : stableCount;

  // Check answer
  useEffect(() => {
    if (showSuccess || missionComplete) return;
    
    if (mode === 'mouse') {
      // In mouse mode, immediate check when a number button is pressed
      if (fingerCount !== null && fingerCount === target) {
        handleCorrect();
      }
    } else {
      // In camera mode, use debounced stable count
      if (stableCount !== null && stableCount === target) {
        handleCorrect();
      }
    }
  }, [stableCount, fingerCount, mode]);

  function handleCorrect() {
    setShowSuccess(true);
    setFireConfetti(true);
    setStarsEarned(prev => prev + 1);

    setTimeout(() => {
      setFireConfetti(false);
      setShowSuccess(false);
      resetStable();
      if (mode === 'mouse') setMouseFingerCount(null);

      const nextRound = round + 1;
      if (nextRound >= TOTAL_ROUNDS) {
        setMissionComplete(true);
      } else {
        setRound(nextRound);
        setTarget(generateTarget(target));
      }
    }, 1500);
  }

  // Mission complete handler
  useEffect(() => {
    if (missionComplete) {
      setTimeout(() => {
        completeMission(1, starsEarned);
        setScreen('dashboard');
      }, 2500);
    }
  }, [missionComplete]);

  const progressPercent = (round / TOTAL_ROUNDS) * 100;

  // Hold progress for camera mode visual
  const cameraHoldActive = mode === 'camera' && currentCount === target && !showSuccess;

  return (
    <motion.div
      ref={containerRef}
      className="relative w-full h-full flex flex-col overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />
      <InputModeToggle mode={mode} onToggle={() => setMode(mode === 'camera' ? 'mouse' : 'camera')} />
      <ConfettiTrigger fire={fireConfetti} type="stars" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-4 p-4">
        <button
          onClick={() => setScreen('dashboard')}
          className="flex items-center gap-1 text-nebula-300 hover:text-white transition text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex-1">
          <ProgressBar value={progressPercent} label="Fuel Level" showRocket />
        </div>
        <div className="text-stellar-400 font-bold text-sm">⭐ {starsEarned}</div>
      </div>

      {/* Main game area */}
      <div className="relative z-10 flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-8 max-w-xl w-full px-4">
          {/* Mission complete overlay */}
          <AnimatePresence>
            {missionComplete && (
              <motion.div
                className="mission-complete-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="text-center"
                >
                  <div className="text-6xl mb-4">🚀</div>
                  <h2 className="text-3xl font-extrabold text-white mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                    Mission Complete!
                  </h2>
                  <p className="text-nebula-300 text-lg">⭐ {starsEarned} stars earned!</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Target prompt */}
          {!missionComplete && (
            <>
              <motion.div
                className="text-center"
                key={target}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <p className="text-nebula-300 text-lg mb-2">Show this many fingers:</p>
                <div className="relative inline-flex items-center justify-center">
                  {/* Hold progress ring (camera mode) */}
                  {cameraHoldActive && (
                    <svg className="absolute w-32 h-32" viewBox="0 0 100 100">
                      <circle
                        cx="50" cy="50" r="45"
                        fill="none" stroke="rgba(124, 58, 237, 0.2)" strokeWidth="4"
                      />
                      <circle
                        cx="50" cy="50" r="45"
                        fill="none" stroke="#fbbf24" strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={`${holdProgress * 283} 283`}
                        transform="rotate(-90 50 50)"
                        style={{ transition: 'stroke-dasharray 0.1s' }}
                      />
                    </svg>
                  )}
                  <span className="text-7xl font-extrabold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
                    {target}
                  </span>
                </div>
                <p className="text-nebula-400 text-sm mt-3">
                  {mode === 'camera' ? 'Hold your fingers steady...' : 'Click a number below or press 1-5'}
                </p>
              </motion.div>

              {/* Success feedback */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    className="text-center"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                  >
                    <span className="text-4xl">🎉</span>
                    <p className="text-xl font-bold text-cosmic-green mt-2" style={{ fontFamily: 'var(--font-heading)' }}>
                      Great Job!
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Current detection display */}
              {!showSuccess && (
                <div className="text-center">
                  <p className="text-nebula-400 text-sm">Detected:</p>
                  <p className="text-3xl font-bold text-nebula-300">
                    {effectiveFingerCount !== null ? effectiveFingerCount : '—'}
                  </p>
                </div>
              )}

              {/* Number buttons for mouse mode */}
              <NumberButtons
                visible={mode === 'mouse'}
                activeNumber={fingerCount}
                onSelect={(num) => setMouseFingerCount(num)}
              />
            </>
          )}
        </div>
      </div>

      {/* Webcam feed (bottom right) */}
      <div className="absolute bottom-4 right-4 z-20 w-48 h-36 rounded-xl overflow-hidden">
        <WebcamFeed
          videoRef={videoRef}
          isLoading={isLoading}
          isDetecting={currentCount !== null}
          mode={mode}
        />
      </div>

      {/* Round indicator */}
      {!missionComplete && (
        <div className="relative z-10 text-center pb-4">
          <span className="text-nebula-400 text-xs">
            Round {round + 1} of {TOTAL_ROUNDS}
          </span>
        </div>
      )}
    </motion.div>
  );
}
