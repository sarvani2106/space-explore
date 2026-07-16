import { useState, useEffect, useRef, useCallback } from 'react';
import { getHandLandmarker } from '../services/mediaPipeService';

/**
 * Custom hook that connects webcam video to MediaPipe HandLandmarker.
 * Processes frames via requestAnimationFrame and returns detected landmarks.
 */
export function useHandTracking(videoRef) {
  const [landmarks, setLandmarks] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const handLandmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastTimestampRef = useRef(-1);

  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const hl = await getHandLandmarker();
        if (!cancelled) {
          handLandmarkerRef.current = hl;
          setIsLoading(false);
          console.log('[HandTracking] MediaPipe ready, starting frame processing');
        }
      } catch (err) {
        if (!cancelled) {
          console.error('[HandTracking] Init failed:', err.message);
          setError(err.message);
          setIsLoading(false);
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  // Process video frames in a requestAnimationFrame loop
  useEffect(() => {
    if (isLoading || error) return;

    let running = true;

    function processFrame() {
      if (!running) return;

      const video = videoRef?.current;
      const hl = handLandmarkerRef.current;

      // Only process when video is actually playing and has frames
      if (video && hl && video.readyState >= 2 && video.videoWidth > 0) {
        const now = performance.now();
        // MediaPipe requires strictly increasing timestamps
        if (now > lastTimestampRef.current) {
          lastTimestampRef.current = now;
          try {
            const results = hl.detectForVideo(video, now);
            if (results.landmarks && results.landmarks.length > 0) {
              setLandmarks(results.landmarks[0]);
              setIsDetecting(true);
            } else {
              setLandmarks(null);
              setIsDetecting(false);
            }
          } catch (e) {
            // Detection errors are transient (frame timing, etc) — don't crash
            console.warn('[HandTracking] Frame error:', e.message);
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(processFrame);
    }

    animationFrameRef.current = requestAnimationFrame(processFrame);

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isLoading, error, videoRef]);

  return { landmarks, isLoading, error, isDetecting };
}
