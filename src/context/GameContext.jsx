import React, { createContext, useContext, useReducer, useEffect, useMemo } from 'react';
import { saveProgress, loadProgress, clearProgress, saveHighScore } from '../services/storageService';

const GameContext = createContext(null);

const initialState = {
  screen: 'splash',
  score: 0,
  stars: 0,
  inputMode: 'camera',
  missions: {
    1: { completed: false, stars: 0 },
    2: { completed: false, stars: 0 },
    3: { completed: false, stars: 0 },
  },
  badge: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };

    case 'COMPLETE_MISSION': {
      const { missionNum, starsEarned } = action.payload;
      const newMissions = {
        ...state.missions,
        [missionNum]: { completed: true, stars: starsEarned },
      };
      const totalStars = Object.values(newMissions).reduce((sum, m) => sum + m.stars, 0);
      return {
        ...state,
        missions: newMissions,
        stars: totalStars,
      };
    }

    case 'ADD_SCORE':
      return { ...state, score: state.score + action.payload };

    case 'ADD_STARS':
      return { ...state, stars: state.stars + action.payload };

    case 'AWARD_BADGE': {
      const totalStars = Object.values(state.missions).reduce((sum, m) => sum + m.stars, 0);
      let badge = 'junior-astronaut';
      if (totalStars >= 10) badge = 'star-commander';
      else if (totalStars >= 7) badge = 'space-explorer';
      saveHighScore(state.score);
      return { ...state, badge };
    }

    case 'SET_INPUT_MODE':
      return { ...state, inputMode: action.payload };

    case 'RESET_GAME':
      clearProgress();
      return { ...initialState };

    case 'LOAD_STATE':
      return { ...state, ...action.payload };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Load saved progress on mount
  useEffect(() => {
    const saved = loadProgress();
    if (saved) {
      dispatch({ type: 'LOAD_STATE', payload: saved });
    }
  }, []);

  // Save progress when missions change
  useEffect(() => {
    const hasProgress = Object.values(state.missions).some(m => m.completed);
    if (hasProgress) {
      saveProgress({
        score: state.score,
        stars: state.stars,
        missions: state.missions,
        badge: state.badge,
      });
    }
  }, [state.missions, state.score, state.stars, state.badge]);

  const actions = useMemo(() => ({
    setScreen: (screen) => dispatch({ type: 'SET_SCREEN', payload: screen }),
    completeMission: (missionNum, starsEarned) =>
      dispatch({ type: 'COMPLETE_MISSION', payload: { missionNum, starsEarned } }),
    addScore: (points) => dispatch({ type: 'ADD_SCORE', payload: points }),
    addStars: (count) => dispatch({ type: 'ADD_STARS', payload: count }),
    awardBadge: () => dispatch({ type: 'AWARD_BADGE' }),
    resetGame: () => dispatch({ type: 'RESET_GAME' }),
    setInputMode: (mode) => dispatch({ type: 'SET_INPUT_MODE', payload: mode }),
  }), []);

  const computed = useMemo(() => ({
    allMissionsComplete: Object.values(state.missions).every(m => m.completed),
    totalStars: Object.values(state.missions).reduce((sum, m) => sum + m.stars, 0),
  }), [state.missions]);

  const value = useMemo(() => ({
    state,
    ...actions,
    ...computed,
  }), [state, actions, computed]);

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
