import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useInputMode } from '../hooks/useInputMode';
import SpaceBackground from '../components/SpaceBackground';
import WebcamFeed from '../components/WebcamFeed';
import ConfettiTrigger from '../components/ConfettiTrigger';
import InputModeToggle from '../components/InputModeToggle';

const COLORS = ['red', 'blue', 'green'];
const COLOR_DISPLAY = { red: '🔴', blue: '🔵', green: '🟢' };
const COLOR_HEX = { red: '#f87171', blue: '#60a5fa', green: '#34d399', yellow: '#fbbf24', pink: '#f472b6' };
const ALL_COLORS = ['red', 'blue', 'green', 'yellow', 'pink'];
const ROUND_DURATION = 20; // seconds
const TOTAL_ROUNDS = 3;

function spawnPlanets(targetColor) {
  const planets = [];
  const count = 10;
  // 4 target + 6 distractors
  const targetCount = 4;
  const colors = [];
  for (let i = 0; i < targetCount; i++) colors.push(targetColor);
  const distractors = ALL_COLORS.filter(c => c !== targetColor);
  for (let i = 0; i < count - targetCount; i++) {
    colors.push(distractors[Math.floor(Math.random() * distractors.length)]);
  }
  // Shuffle
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }

  for (let i = 0; i < count; i++) {
    planets.push({
      id: `${Date.now()}-${i}`,
      color: colors[i],
      x: 60 + Math.random() * (window.innerWidth - 180),
      y: -60 - Math.random() * 300, // start above screen
      size: 50 + Math.random() * 15,
      speed: 0.8 + Math.random() * 0.6, // pixels per frame
      caught: false,
    });
  }
  return planets;
}

export default function Mission3Planets() {
  const { setScreen, completeMission } = useGame();
  const containerRef = useRef(null);
  const { mode, pointer, setMode, videoRef, isLoading } = useInputMode(containerRef);

  const [round, setRound] = useState(0);
  const [targetColor, setTargetColor] = useState(COLORS[0]);
  const [planets, setPlanets] = useState(() => spawnPlanets(COLORS[0]));
  const [score, setScore] = useState(0);
  const [correctCatches, setCorrectCatches] = useState(0);
  const [totalCatches, setTotalCatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [fireConfetti, setFireConfetti] = useState(false);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [missionComplete, setMissionComplete] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'correct' | 'wrong', x, y }

  const animRef = useRef(null);
  const timerRef = useRef(null);

  // Timer countdown
  useEffect(() => {
    if (missionComplete) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Round over
          clearInterval(timerRef.current);
          nextRound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [round, missionComplete]);

  // Animate planets falling
  useEffect(() => {
    if (missionComplete) return;
    function animate() {
      setPlanets(prev => prev.map(p => ({
        ...p,
        y: p.caught ? p.y : p.y + p.speed,
      })));
      animRef.current = requestAnimationFrame(animate);
    }
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [round, missionComplete]);

  // Collision detection
  useEffect(() => {
    if (missionComplete) return;
    setPlanets(prev => {
      let updated = false;
      const newPlanets = prev.map(p => {
        if (p.caught) return p;
        const dx = pointer.x - (p.x + p.size / 2);
        const dy = pointer.y - (p.y + p.size / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < p.size / 2 + 25) {
          updated = true;
          if (p.color === targetColor) {
            setScore(s => Math.max(0, s + 10));
            setCorrectCatches(c => c + 1);
            setTotalCatches(c => c + 1);
            setFireConfetti(true);
            setTimeout(() => setFireConfetti(false), 200);
            setFeedback({ type: 'correct', x: p.x, y: p.y });
            setTimeout(() => setFeedback(null), 800);
          } else {
            setScore(s => Math.max(0, s - 5));
            setTotalCatches(c => c + 1);
            setShakeScreen(true);
            setTimeout(() => setShakeScreen(false), 300);
            setFeedback({ type: 'wrong', x: p.x, y: p.y });
            setTimeout(() => setFeedback(null), 800);
          }
          return { ...p, caught: true };
        }
        return p;
      });
      return updated ? newPlanets : prev;
    });
  }, [pointer.x, pointer.y]);

  function nextRound() {
    const nextR = round + 1;
    if (nextR >= TOTAL_ROUNDS) {
      setMissionComplete(true);
      return;
    }
    setRound(nextR);
    setTargetColor(COLORS[nextR]);
    setPlanets(spawnPlanets(COLORS[nextR]));
    setTimeLeft(ROUND_DURATION);
  }

  // Mission complete
  useEffect(() => {
    if (missionComplete) {
      const accuracy = totalCatches > 0 ? correctCatches / totalCatches : 0;
      let starsEarned = 1;
      if (accuracy >= 0.8) starsEarned = 3;
      else if (accuracy >= 0.6) starsEarned = 2;

      setTimeout(() => {
        completeMission(3, starsEarned);
        setScreen('dashboard');
      }, 2500);
    }
  }, [missionComplete]);

  const accuracy = totalCatches > 0 ? Math.round((correctCatches / totalCatches) * 100) : 100;

  return (
    <motion.div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden cursor-none ${shakeScreen ? 'animate-[shake_0.3s]' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />
      <InputModeToggle mode={mode} onToggle={() => setMode(mode === 'camera' ? 'mouse' : 'camera')} />
      <ConfettiTrigger fire={fireConfetti} type="burst" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-4 p-4">
        <button
          onClick={() => setScreen('dashboard')}
          className="flex items-center gap-1 text-nebula-300 hover:text-white transition text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex-1 flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-nebula-400 text-xs">Target</p>
            <p className="text-lg font-bold" style={{ color: COLOR_HEX[targetColor], fontFamily: 'var(--font-heading)' }}>
              {COLOR_DISPLAY[targetColor]} {targetColor.toUpperCase()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-nebula-400 text-xs">Score</p>
            <p className="text-lg font-bold text-stellar-400" style={{ fontFamily: 'var(--font-heading)' }}>{score}</p>
          </div>
          <div className="text-center">
            <p className="text-nebula-400 text-xs">Time</p>
            <p className={`text-lg font-bold ${timeLeft <= 5 ? 'text-cosmic-red' : 'text-aurora-400'}`} style={{ fontFamily: 'var(--font-heading)' }}>
              <Clock className="w-4 h-4 inline mr-1" />{timeLeft}s
            </p>
          </div>
        </div>

        <div className="text-nebula-400 text-xs">
          Round {round + 1}/{TOTAL_ROUNDS}
        </div>
      </div>

      {/* Target instruction */}
      <motion.div
        className="relative z-10 text-center py-2"
        key={targetColor}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
          Catch the <span style={{ color: COLOR_HEX[targetColor] }}>{targetColor.toUpperCase()}</span> planets!
        </h2>
      </motion.div>

      {/* Planets */}
      {planets.map(p => (
        !p.caught && p.y < window.innerHeight + 60 && (
          <div
            key={p.id}
            className="planet"
            style={{
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              background: `radial-gradient(circle at 35% 35%, ${COLOR_HEX[p.color]}ee, ${COLOR_HEX[p.color]}88)`,
              zIndex: 5,
            }}
          >
            <span className="text-xs font-bold uppercase">{p.color}</span>
          </div>
        )
      ))}

      {/* Collection ring (pointer) */}
      <div
        className="absolute rounded-full pointer-events-none z-20"
        style={{
          left: pointer.x - 30,
          top: pointer.y - 30,
          width: 60,
          height: 60,
          border: `3px solid ${COLOR_HEX[targetColor]}`,
          boxShadow: `0 0 20px ${COLOR_HEX[targetColor]}66, inset 0 0 20px ${COLOR_HEX[targetColor]}22`,
          borderRadius: '50%',
          transition: 'left 0.05s, top 0.05s',
        }}
      />

      {/* Feedback popups */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className="absolute z-30 pointer-events-none"
            style={{ left: feedback.x, top: feedback.y }}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -40, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className={`text-lg font-bold ${feedback.type === 'correct' ? 'text-cosmic-green' : 'text-cosmic-red'}`}>
              {feedback.type === 'correct' ? '+10 ✨' : '-5 ❌'}
            </span>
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
              <div className="text-6xl mb-4">🪐</div>
              <h2 className="text-3xl font-extrabold text-white mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                Mission Complete!
              </h2>
              <p className="text-nebula-300 text-lg">Score: {score} · Accuracy: {accuracy}%</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Webcam feed (bottom right) */}
      <div className="absolute bottom-4 right-4 z-20 w-40 h-30 rounded-xl overflow-hidden">
        <WebcamFeed
          videoRef={videoRef}
          isLoading={isLoading}
          isDetecting={true}
          mode={mode}
        />
      </div>
    </motion.div>
  );
}
