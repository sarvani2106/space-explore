import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useInputMode } from '../hooks/useInputMode';
import { generateShapeCheckpoints, checkCheckpointProximity } from '../services/gestureUtils';
import SpaceBackground from '../components/SpaceBackground';
import WebcamFeed from '../components/WebcamFeed';
import ShapeTracer from '../components/ShapeTracer';
import ConfettiTrigger from '../components/ConfettiTrigger';
import InputModeToggle from '../components/InputModeToggle';

const SHAPES = ['circle', 'triangle', 'square'];
const SHAPE_LABELS = {
  circle: { name: 'Circle', emoji: '⭕', part: 'thrusters' },
  triangle: { name: 'Triangle', emoji: '🔺', part: 'shields' },
  square: { name: 'Square', emoji: '🟦', part: 'navigation' },
};
const PROXIMITY_THRESHOLD = 45; // pixels
const COMPLETION_THRESHOLD = 0.8; // 80%

export default function Mission2Repair() {
  const { setScreen, completeMission } = useGame();
  const containerRef = useRef(null);
  const gameAreaRef = useRef(null);
  const { mode, pointer, isTracing, setMode, videoRef, isLoading } = useInputMode(containerRef);

  const [shapeIndex, setShapeIndex] = useState(0);
  const [activeCheckpointIndex, setActiveCheckpointIndex] = useState(0);
  const [completedIndices, setCompletedIndices] = useState([]);
  const [starsEarned, setStarsEarned] = useState(0);
  const [fireConfetti, setFireConfetti] = useState(false);
  const [shapeComplete, setShapeComplete] = useState(false);
  const [missionComplete, setMissionComplete] = useState(false);

  const currentShape = SHAPES[shapeIndex];
  const shapeInfo = SHAPE_LABELS[currentShape];

  // Generate checkpoints based on game area size
  const checkpoints = useMemo(() => {
    const area = gameAreaRef.current;
    if (!area) {
      // Default size before mount
      return generateShapeCheckpoints(currentShape, 400, 300, 120);
    }
    const rect = area.getBoundingClientRect();
    return generateShapeCheckpoints(
      currentShape,
      rect.width / 2,
      rect.height / 2,
      Math.min(rect.width, rect.height) * 0.3
    );
  }, [currentShape, shapeIndex]);

  // Check pointer proximity to active checkpoint
  useEffect(() => {
    if (shapeComplete || missionComplete) return;
    if (activeCheckpointIndex >= checkpoints.length) return;

    // In camera mode, always check. In mouse mode, check when mouse is down (tracing)
    const shouldCheck = mode === 'camera' || isTracing;
    if (!shouldCheck) return;

    const activeCP = checkpoints[activeCheckpointIndex];
    if (checkCheckpointProximity(pointer, activeCP, PROXIMITY_THRESHOLD)) {
      const newCompleted = [...completedIndices, activeCheckpointIndex];
      setCompletedIndices(newCompleted);

      // Check if shape is complete
      const completionRate = newCompleted.length / checkpoints.length;
      if (completionRate >= COMPLETION_THRESHOLD) {
        handleShapeComplete();
      } else {
        setActiveCheckpointIndex(activeCheckpointIndex + 1);
      }
    }
  }, [pointer.x, pointer.y, isTracing]);

  function handleShapeComplete() {
    setShapeComplete(true);
    setFireConfetti(true);
    setStarsEarned(prev => prev + 1);

    setTimeout(() => {
      setFireConfetti(false);
      setShapeComplete(false);

      const nextShape = shapeIndex + 1;
      if (nextShape >= SHAPES.length) {
        setMissionComplete(true);
      } else {
        setShapeIndex(nextShape);
        setActiveCheckpointIndex(0);
        setCompletedIndices([]);
      }
    }, 2000);
  }

  // Mission complete
  useEffect(() => {
    if (missionComplete) {
      setTimeout(() => {
        completeMission(2, starsEarned);
        setScreen('dashboard');
      }, 2500);
    }
  }, [missionComplete]);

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
        <div className="flex-1 text-center">
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
            {shapeInfo.emoji} Trace the {shapeInfo.name} to repair the {shapeInfo.part}!
          </h2>
          <p className="text-nebula-400 text-xs mt-1">
            {mode === 'camera' ? 'Move your index finger along the dots' : 'Click and drag along the dots'}
          </p>
        </div>
        <div className="text-stellar-400 font-bold text-sm">⭐ {starsEarned}/{SHAPES.length}</div>
      </div>

      {/* Shape progress indicators */}
      <div className="relative z-10 flex justify-center gap-3 pb-2">
        {SHAPES.map((s, i) => (
          <div
            key={s}
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              i < shapeIndex
                ? 'bg-cosmic-green/20 text-cosmic-green'
                : i === shapeIndex
                ? 'bg-nebula-500/30 text-nebula-300 border border-nebula-500/50'
                : 'bg-space-700/50 text-nebula-400/50'
            }`}
          >
            {SHAPE_LABELS[s].emoji} {SHAPE_LABELS[s].name}
          </div>
        ))}
      </div>

      {/* Game area */}
      <div ref={gameAreaRef} className="relative z-10 flex-1 mx-4 mb-4">
        <ShapeTracer
          shape={currentShape}
          checkpoints={checkpoints}
          activeIndex={activeCheckpointIndex}
          completedIndices={completedIndices}
          pointerPosition={pointer}
        />
      </div>

      {/* Shape complete overlay */}
      <AnimatePresence>
        {shapeComplete && (
          <motion.div
            className="mission-complete-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' }}
              className="text-center"
            >
              <div className="text-5xl mb-3">{shapeInfo.emoji}</div>
              <h3 className="text-2xl font-bold text-cosmic-green" style={{ fontFamily: 'var(--font-heading)' }}>
                {shapeInfo.name} Complete!
              </h3>
              <p className="text-nebula-300 mt-1">{shapeInfo.part} repaired! ⭐</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission complete overlay */}
      <AnimatePresence>
        {missionComplete && (
          <motion.div
            className="mission-complete-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="text-center"
            >
              <div className="text-6xl mb-4">🔧</div>
              <h2 className="text-3xl font-extrabold text-white mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                Ship Repaired!
              </h2>
              <p className="text-nebula-300 text-lg">⭐ {starsEarned} stars earned!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Webcam feed */}
      <div className="absolute bottom-4 right-4 z-20 w-40 h-30 rounded-xl overflow-hidden">
        <WebcamFeed videoRef={videoRef} isLoading={isLoading} isDetecting={true} mode={mode} />
      </div>
    </motion.div>
  );
}
