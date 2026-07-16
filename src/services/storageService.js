const PROGRESS_KEY = 'space-explorers-progress';
const HIGH_SCORE_KEY = 'space-explorers-highscore';

export function saveProgress(state) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save progress:', e);
  }
}

export function loadProgress() {
  try {
    const data = localStorage.getItem(PROGRESS_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.warn('Failed to load progress:', e);
    return null;
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(HIGH_SCORE_KEY);
  } catch (e) {
    console.warn('Failed to clear progress:', e);
  }
}

export function saveHighScore(score) {
  try {
    const current = getHighScore();
    if (score > current) {
      localStorage.setItem(HIGH_SCORE_KEY, String(score));
    }
  } catch (e) {
    console.warn('Failed to save high score:', e);
  }
}

export function getHighScore() {
  try {
    return parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);
  } catch (e) {
    return 0;
  }
}
