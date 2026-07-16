import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import SpaceBackground from '../components/SpaceBackground';
import ConfettiTrigger from '../components/ConfettiTrigger';

/**
 * Rocket launch celebration screen — the dramatic payoff!
 * Auto-plays a countdown sequence and launches the rocket.
 */
export default function LaunchReward() {
  const { setScreen, awardBadge, totalStars } = useGame();
  const [phase, setPhase] = useState('ready'); // ready | countdown | shake | launch | celebrate | badge
  const [countdown, setCountdown] = useState(3);
  const [fireConfetti, setFireConfetti] = useState(false);

  // Auto-advance through phases
  useEffect(() => {
    const timers = [];

    // Phase 1: Show rocket (2s)
    timers.push(setTimeout(() => setPhase('countdown'), 2000));

    // Phase 2: Countdown 3..2..1 (3s)
    timers.push(setTimeout(() => setCountdown(3), 2000));
    timers.push(setTimeout(() => setCountdown(2), 3000));
    timers.push(setTimeout(() => setCountdown(1), 4000));

    // Phase 3: Shake (1s)
    timers.push(setTimeout(() => setPhase('shake'), 5000));

    // Phase 4: Launch (2s)
    timers.push(setTimeout(() => setPhase('launch'), 6000));

    // Phase 5: Celebrate with confetti
    timers.push(setTimeout(() => {
      setPhase('celebrate');
      setFireConfetti(true);
    }, 7500));

    // Phase 6: Badge reveal
    timers.push(setTimeout(() => setPhase('badge'), 9000));

    return () => timers.forEach(clearTimeout);
  }, []);

  function handleContinue() {
    awardBadge();
    setScreen('certificate');
  }

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SpaceBackground />
      <ConfettiTrigger fire={fireConfetti} type="fireworks" />

      <div className="relative z-10 flex flex-col items-center">
        {/* Rocket */}
        {(phase === 'ready' || phase === 'countdown' || phase === 'shake' || phase === 'launch') && (
          <motion.div
            className="text-center"
            animate={
              phase === 'shake'
                ? { x: [-4, 4, -4, 4, 0] }
                : phase === 'launch'
                ? { y: '-120vh' }
                : {}
            }
            transition={
              phase === 'shake'
                ? { duration: 0.5, repeat: 2 }
                : phase === 'launch'
                ? { duration: 2, ease: 'easeIn' }
                : {}
            }
          >
            <div className="text-[120px] leading-none select-none">🚀</div>

            {/* Flame effect during shake/launch */}
            {(phase === 'shake' || phase === 'launch') && (
              <motion.div
                className="text-5xl -mt-4"
                animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
                transition={{ repeat: Infinity, duration: 0.3 }}
              >
                🔥
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Countdown numbers */}
        {phase === 'countdown' && (
          <motion.div
            key={countdown}
            className="absolute text-9xl font-extrabold text-stellar-400"
            style={{ fontFamily: 'var(--font-heading)', top: '60%' }}
            initial={{ scale: 2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {countdown}
          </motion.div>
        )}

        {/* Celebration / Badge reveal */}
        {(phase === 'celebrate' || phase === 'badge') && (
          <motion.div
            className="text-center"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            <div className="text-7xl mb-4">🎆</div>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-white mb-4"
              style={{
                fontFamily: 'var(--font-heading)',
                background: 'linear-gradient(135deg, #fbbf24, #f472b6, #a78bfa)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Mission Complete!
            </h1>
            <p className="text-xl text-nebula-300 mb-2">⭐ {totalStars} Stars Earned</p>
            <p className="text-nebula-400 mb-8">You saved the space journey!</p>
          </motion.div>
        )}

        {/* Continue button */}
        {phase === 'badge' && (
          <motion.button
            className="btn-primary text-lg"
            onClick={handleContinue}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            See Your Certificate! 🏅
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
