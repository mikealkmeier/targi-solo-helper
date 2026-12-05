// Spiellogik: the only test seam. Knows neither DOM nor storage.
// State is plain, JSON-serialisable data; the die is passed in as () => 1..12.

import { edgeCardForRoll } from './rules.js';

export function newGame(settings, die) {
  return {
    settings: { ...settings },
    andyPlacements: [],
  };
}

export function applyAction(state, action, die) {
  switch (action.type) {
    case 'andyPlaces': {
      const roll = die();
      return {
        ...state,
        andyPlacements: [...state.andyPlacements, { roll, edgeCard: edgeCardForRoll(roll) }],
      };
    }
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
