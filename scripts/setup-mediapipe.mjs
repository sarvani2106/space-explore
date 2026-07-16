/**
 * Setup MediaPipe local files for production builds.
 * Copies WASM runtime and hand landmarker model from node_modules
 * to public/mediapipe/ so they're served as static assets.
 *
 * If the model file doesn't exist locally, it downloads it from
 * Google's storage API.
 */

import { copyFileSync, mkdirSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const wasmSrc = join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const wasmDest = join(root, 'public', 'mediapipe', 'wasm');
const modelDest = join(root, 'public', 'mediapipe', 'hand_landmarker.task');

// Ensure directories exist
mkdirSync(wasmDest, { recursive: true });

// Copy WASM files
if (existsSync(wasmSrc)) {
  const files = readdirSync(wasmSrc);
  for (const file of files) {
    const src = join(wasmSrc, file);
    const dest = join(wasmDest, file);
    if (!existsSync(dest)) {
      copyFileSync(src, dest);
      console.log(`  Copied: ${file}`);
    }
  }
  console.log(`✓ MediaPipe WASM files ready (${files.length} files)`);
} else {
  console.warn('⚠ MediaPipe WASM source not found in node_modules');
}

// Check model file
if (existsSync(modelDest)) {
  console.log('✓ MediaPipe hand_landmarker.task model ready');
} else {
  console.log('⏬ Downloading hand_landmarker.task model...');
  const url = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());

    const { writeFileSync } = await import('fs');
    writeFileSync(modelDest, buffer);
    console.log(`✓ Model downloaded (${(buffer.length / 1024 / 1024).toFixed(1)} MB)`);
  } catch (err) {
    console.error(`✗ Failed to download model: ${err.message}`);
    console.error('  Please manually download from:');
    console.error(`  ${url}`);
    console.error(`  Save to: public/mediapipe/hand_landmarker.task`);
    process.exit(1);
  }
}

console.log('✓ MediaPipe setup complete\n');
