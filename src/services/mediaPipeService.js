import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

let handLandmarker = null;
let initPromise = null;

export async function getHandLandmarker() {
  if (handLandmarker) return handLandmarker;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      console.log('[MediaPipe] Loading WASM runtime...');
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      console.log('[MediaPipe] WASM loaded. Creating HandLandmarker...');

      // Try GPU first, fall back to CPU if GPU fails
      try {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        console.log('[MediaPipe] HandLandmarker ready (GPU)');
      } catch (gpuError) {
        console.warn('[MediaPipe] GPU delegate failed, falling back to CPU:', gpuError.message);
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        console.log('[MediaPipe] HandLandmarker ready (CPU fallback)');
      }

      return handLandmarker;
    } catch (error) {
      console.error('[MediaPipe] Initialization failed:', error);
      initPromise = null;
      throw new Error(`MediaPipe initialization failed: ${error.message}`);
    }
  })();

  return initPromise;
}

export function disposeHandLandmarker() {
  if (handLandmarker) {
    handLandmarker.close();
    handLandmarker = null;
    initPromise = null;
  }
}
