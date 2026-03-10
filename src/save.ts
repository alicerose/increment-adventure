import { GAME_VERSION, SAVE_KEY } from './data';
import { createInitialState, sanitizeState } from './state';
import type { GameState } from './types';

export const saveGame = (state: GameState): boolean => {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
};

export const loadGame = (): GameState => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as GameState;
    if (parsed.version !== GAME_VERSION) return createInitialState();
    return sanitizeState(parsed);
  } catch {
    return createInitialState();
  }
};
