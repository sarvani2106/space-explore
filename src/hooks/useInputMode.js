import { useState, useEffect, useRef, useCallback } from 'react';
import { useHandTracking } from './useHandTracking';
import { countFingers, getPointerPosition, smoothPosition } from '../services/gestureUtils';

/**
 * Unified input abstraction — camera OR mouse.
 *
 * Key design: the webcam stream and MediaPipe tracking are separate concerns.
 * Even if MediaPipe fails, the webcam can still show a preview. Only if the
 * webcam itself fails (permission denied / no camera) do we switch to mouse.
 */
export function useInputMode(containerRef) {
  const [mode, setMode] = useState('camera');
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [mouseFingerCount, setMouseFingerCount] = useState(null);
  const [isTracing, setIsTracing] = useState(false);
  const [webcamReady, setWebcamReady] = useState(false);
  const videoRef = useRef(null);
  const prevPointerRef = useRef(null);
  const streamRef = useRef(null);

  // ─── Webcam initialization ───────────────────────────────────
  // Runs once on mount. Does NOT depend on `mode` — we keep the
  // stream alive even if MediaPipe fails, so the user sees their
  // camera feed. Only switches to mouse if getUserMedia fails.
  useEffect(() => {
    let cancelled = false;

    async function startWebcam() {
      try {
        console.log('[Webcam] Requesting camera access...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        });

        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        console.log('[Webcam] Stream obtained, waiting for video element...');

        // Wait for video element to be available (it mounts after first render)
        const waitForVideo = () => {
          return new Promise((resolve) => {
            const check = () => {
              if (videoRef.current) {
                resolve(videoRef.current);
              } else {
                requestAnimationFrame(check);
              }
            };
            check();
          });
        };

        const video = await waitForVideo();
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        video.srcObject = stream;
        video.onloadedmetadata = () => {
          video.play().then(() => {
            console.log(`[Webcam] Playing: ${video.videoWidth}x${video.videoHeight}`);
            setWebcamReady(true);
          }).catch(err => {
            console.warn('[Webcam] play() failed:', err.message);
          });
        };
      } catch (err) {
        if (!cancelled) {
          console.warn('[Webcam] Access denied or unavailable:', err.message);
          setMode('mouse');
        }
      }
    }

    startWebcam();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
    };
  }, []); // Run once — not on mode changes

  // ─── Hand tracking ───────────────────────────────────────────
  // Always pass the real videoRef. useHandTracking will gracefully
  // handle cases where the video isn't playing yet.
  const { landmarks, isLoading, error: trackingError, isDetecting } = useHandTracking(videoRef);

  // Log tracking errors but do NOT auto-switch to mouse.
  // The user can manually switch if they want.
  useEffect(() => {
    if (trackingError) {
      console.warn('[Tracking] MediaPipe error:', trackingError);
      console.warn('[Tracking] Camera feed still active. Use mouse mode toggle or keyboard for input.');
    }
  }, [trackingError]);

  // ─── Camera mode: process landmarks → pointer + fingerCount ──
  useEffect(() => {
    if (mode !== 'camera' || !landmarks) return;

    const video = videoRef.current;
    const container = containerRef?.current;
    if (!video || !container || !video.videoWidth) return;

    const pos = getPointerPosition(landmarks, video.videoWidth, video.videoHeight);
    if (!pos) return;

    // Map video coordinates to container coordinates
    const containerRect = container.getBoundingClientRect();
    const scaleX = containerRect.width / video.videoWidth;
    const scaleY = containerRect.height / video.videoHeight;

    // Mirror X since webcam is mirrored
    const mappedPos = {
      x: containerRect.width - (pos.x * scaleX),
      y: pos.y * scaleY,
    };

    const smoothed = smoothPosition(mappedPos, prevPointerRef.current, 0.5);
    prevPointerRef.current = smoothed;
    setPointer(smoothed);
  }, [mode, landmarks, containerRef]);

  // ─── Mouse mode: track mouse + keyboard ──────────────────────
  useEffect(() => {
    if (mode !== 'mouse') return;

    const container = containerRef?.current;
    if (!container) return;

    function handleMouseMove(e) {
      const rect = container.getBoundingClientRect();
      setPointer({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }

    function handleMouseDown() { setIsTracing(true); }
    function handleMouseUp() { setIsTracing(false); }

    function handleKeyDown(e) {
      const num = parseInt(e.key, 10);
      if (num >= 0 && num <= 5) {
        setMouseFingerCount(num);
      }
    }

    function handleKeyUp(e) {
      const num = parseInt(e.key, 10);
      if (num >= 0 && num <= 5) {
        setMouseFingerCount(null);
      }
    }

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mousedown', handleMouseDown);
    container.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mousedown', handleMouseDown);
      container.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [mode, containerRef]);

  // ─── Derived values ──────────────────────────────────────────
  const cameraFingerCount = landmarks ? countFingers(landmarks) : null;
  const fingerCount = mode === 'camera' ? cameraFingerCount : mouseFingerCount;
  const cameraTracing = mode === 'camera' && isDetecting;

  return {
    mode,
    pointer,
    fingerCount,
    isTracing: mode === 'camera' ? cameraTracing : isTracing,
    isLoading: mode === 'camera' ? isLoading : false,
    error: mode === 'camera' ? trackingError : null,
    isDetecting,
    webcamReady,
    setMode,
    setMouseFingerCount,
    landmarks,
    videoRef,
  };
}
