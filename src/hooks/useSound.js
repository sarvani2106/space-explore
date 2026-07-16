import { useRef, useState, useCallback } from 'react';

const SOUND_MAP = {
  success: '/sounds/success.mp3',
  fail: '/sounds/fail.mp3',
  launch: '/sounds/launch.mp3',
  click: '/sounds/click.mp3',
  complete: '/sounds/complete.mp3',
};

export function useSound() {
  const [isEnabled, setIsEnabled] = useState(true);
  const audioCache = useRef({});

  const play = useCallback((soundKey) => {
    if (!isEnabled) return;

    try {
      // Reuse or create Audio object
      if (!audioCache.current[soundKey]) {
        const src = SOUND_MAP[soundKey];
        if (!src) return;
        audioCache.current[soundKey] = new Audio(src);
      }

      const audio = audioCache.current[soundKey];
      audio.currentTime = 0;
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Silently handle autoplay restriction
      });
    } catch (e) {
      // Silently handle missing files
    }
  }, [isEnabled]);

  const setEnabled = useCallback((enabled) => {
    setIsEnabled(enabled);
  }, []);

  return { play, setEnabled, isEnabled };
}
