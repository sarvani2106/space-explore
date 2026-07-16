import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

/**
 * Wrapper that fires canvas-confetti effects.
 * Triggers when the `fire` prop transitions to true.
 */
export default function ConfettiTrigger({ fire, type = 'burst' }) {
  const prevFire = useRef(false);

  useEffect(() => {
    // Only fire when transitioning from false -> true
    if (fire && !prevFire.current) {
      switch (type) {
        case 'stars':
          // Gold and silver star confetti
          confetti({
            particleCount: 60,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#fbbf24', '#f59e0b', '#fde68a', '#e5e7eb', '#d1d5db'],
            shapes: ['star'],
            scalar: 1.2,
          });
          break;

        case 'fireworks':
          // Multi-burst fireworks effect
          const duration = 2000;
          const end = Date.now() + duration;

          (function frame() {
            confetti({
              particleCount: 4,
              angle: 60 + Math.random() * 60,
              spread: 55,
              origin: { x: Math.random(), y: Math.random() * 0.5 },
              colors: ['#7c3aed', '#f472b6', '#06b6d4', '#fbbf24', '#34d399', '#f87171'],
            });

            if (Date.now() < end) {
              requestAnimationFrame(frame);
            }
          })();
          break;

        case 'burst':
        default:
          // Quick burst
          confetti({
            particleCount: 80,
            spread: 100,
            origin: { y: 0.65 },
            colors: ['#7c3aed', '#a78bfa', '#f472b6', '#06b6d4', '#fbbf24'],
          });
          break;
      }
    }
    prevFire.current = fire;
  }, [fire, type]);

  // No DOM rendered
  return null;
}
