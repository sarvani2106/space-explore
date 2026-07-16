import { useState, useEffect, useRef } from 'react';
import { countFingers } from '../services/gestureUtils';

/**
 * Debounced finger counting hook.
 * Only confirms a finger count after it's been held stable for `holdDuration` ms.
 */
export function useFingerCount(landmarks, holdDuration = 1000) {
  const [currentCount, setCurrentCount] = useState(null);
  const [stableCount, setStableCount] = useState(null);
  const [holdProgress, setHoldProgress] = useState(0);

  const holdStartRef = useRef(null);
  const lastCountRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const count = landmarks ? countFingers(landmarks) : null;
    setCurrentCount(count);

    if (count === null) {
      holdStartRef.current = null;
      lastCountRef.current = null;
      setHoldProgress(0);
      return;
    }

    // If the count changed, reset the hold timer
    if (count !== lastCountRef.current) {
      lastCountRef.current = count;
      holdStartRef.current = Date.now();
      setStableCount(null);
      setHoldProgress(0);
    }
  }, [landmarks]);

  // Animate hold progress
  useEffect(() => {
    function tick() {
      if (holdStartRef.current && lastCountRef.current !== null) {
        const elapsed = Date.now() - holdStartRef.current;
        const progress = Math.min(elapsed / holdDuration, 1);
        setHoldProgress(progress);

        if (progress >= 1) {
          setStableCount(lastCountRef.current);
          holdStartRef.current = null; // Stop tracking once stable
          return;
        }
      }
      animFrameRef.current = requestAnimationFrame(tick);
    }

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [holdDuration]);

  // Reset stable count when it's consumed
  function resetStable() {
    setStableCount(null);
    setHoldProgress(0);
    holdStartRef.current = null;
    lastCountRef.current = null;
  }

  return { currentCount, stableCount, holdProgress, resetStable };
}
