/**
 * Count the number of extended fingers from MediaPipe hand landmarks.
 * Landmarks: 0=wrist, 4=thumb_tip, 8=index_tip, 12=middle_tip, 16=ring_tip, 20=pinky_tip
 */
export function countFingers(landmarks) {
  if (!landmarks || landmarks.length < 21) return 0;

  let count = 0;

  // Thumb: compare tip (4) to IP joint (3) using x-coordinate
  // For right hand: tip.x < ip.x means extended
  // For left hand: tip.x > ip.x means extended
  // Since webcam is mirrored, we check based on wrist-to-thumb direction
  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];
  const wrist = landmarks[0];
  const indexMCP = landmarks[5];

  // Determine hand orientation: if wrist.x < index MCP.x, likely right hand (mirrored)
  if (wrist.x < indexMCP.x) {
    // Right hand (mirrored): thumb extends to the right
    if (thumbTip.x > thumbIP.x) count++;
  } else {
    // Left hand (mirrored): thumb extends to the left
    if (thumbTip.x < thumbIP.x) count++;
  }

  // Other fingers: tip.y < pip.y means extended (y increases downward in MediaPipe)
  const fingerPairs = [
    [8, 6],   // Index: tip vs PIP
    [12, 10], // Middle: tip vs PIP
    [16, 14], // Ring: tip vs PIP
    [20, 18], // Pinky: tip vs PIP
  ];

  for (const [tipIdx, pipIdx] of fingerPairs) {
    if (landmarks[tipIdx].y < landmarks[pipIdx].y) {
      count++;
    }
  }

  return count;
}

/**
 * Get the index finger tip position in pixel coordinates.
 */
export function getPointerPosition(landmarks, videoWidth, videoHeight) {
  if (!landmarks || landmarks.length < 21) return null;
  const tip = landmarks[8]; // Index finger tip
  return {
    x: tip.x * videoWidth,
    y: tip.y * videoHeight,
  };
}

/**
 * Apply exponential smoothing to position.
 */
export function smoothPosition(current, previous, factor = 0.4) {
  if (!previous) return current;
  return {
    x: previous.x * (1 - factor) + current.x * factor,
    y: previous.y * (1 - factor) + current.y * factor,
  };
}

/**
 * Check if pointer is within threshold distance of a checkpoint.
 */
export function checkCheckpointProximity(pointer, checkpoint, threshold = 40) {
  if (!pointer || !checkpoint) return false;
  const dx = pointer.x - checkpoint.x;
  const dy = pointer.y - checkpoint.y;
  return Math.sqrt(dx * dx + dy * dy) < threshold;
}

/**
 * Generate checkpoint positions for shape tracing.
 */
export function generateShapeCheckpoints(shape, centerX, centerY, size) {
  const points = [];
  const numPoints = 12;

  switch (shape) {
    case 'circle':
      for (let i = 0; i < numPoints; i++) {
        const angle = (2 * Math.PI * i) / numPoints - Math.PI / 2;
        points.push({
          x: centerX + size * Math.cos(angle),
          y: centerY + size * Math.sin(angle),
        });
      }
      break;

    case 'triangle': {
      const vertices = [
        { x: centerX, y: centerY - size },
        { x: centerX + size * 0.866, y: centerY + size * 0.5 },
        { x: centerX - size * 0.866, y: centerY + size * 0.5 },
      ];
      for (let side = 0; side < 3; side++) {
        const start = vertices[side];
        const end = vertices[(side + 1) % 3];
        for (let i = 0; i < 4; i++) {
          const t = i / 4;
          points.push({
            x: start.x + (end.x - start.x) * t,
            y: start.y + (end.y - start.y) * t,
          });
        }
      }
      break;
    }

    case 'square': {
      const half = size * 0.8;
      const vertices = [
        { x: centerX - half, y: centerY - half },
        { x: centerX + half, y: centerY - half },
        { x: centerX + half, y: centerY + half },
        { x: centerX - half, y: centerY + half },
      ];
      for (let side = 0; side < 4; side++) {
        const start = vertices[side];
        const end = vertices[(side + 1) % 4];
        for (let i = 0; i < 3; i++) {
          const t = i / 3;
          points.push({
            x: start.x + (end.x - start.x) * t,
            y: start.y + (end.y - start.y) * t,
          });
        }
      }
      break;
    }

    default:
      break;
  }

  return points;
}
