// Spiellogik: the only test seam. Knows neither DOM nor storage.
// State is plain, JSON-serialisable data; the die is passed in as () => 1..12.

import { edgeCardForRoll } from './rules.js';

export function newGame(settings, die) {
  return {
    settings: { ...settings },
    startPlayer: die() % 2 === 0 ? 'micha' : 'andy',
    round: 1,
    michaPlaced: 0,
    andyPlacements: [],
    allRoundsPlayed: false,
  };
}

const TARGI_PER_PLAYER = 3;
export const LAST_ROUND = 15;

const otherPlayer = (player) => (player === 'micha' ? 'andy' : 'micha');

/**
 * What happens next: 'micha' or 'andy' places a Targi, 'roundEnd' once both
 * have placed all Targi, or 'gameOver' after the last round has ended.
 */
export function currentStep(state) {
  if (state.allRoundsPlayed) return 'gameOver';
  const placed = state.michaPlaced + state.andyPlacements.length;
  if (placed === 2 * TARGI_PER_PLAYER) return 'roundEnd';
  return placed % 2 === 0 ? state.startPlayer : otherPlayer(state.startPlayer);
}

function expectStep(state, step, action) {
  const actual = currentStep(state);
  if (actual !== step) throw new Error(`${action.type} not allowed at step ${actual}`);
}

export function applyAction(state, action, die) {
  switch (action.type) {
    case 'michaPlaces':
      expectStep(state, 'micha', action);
      return { ...state, michaPlaced: state.michaPlaced + 1 };
    case 'andyPlaces': {
      expectStep(state, 'andy', action);
      const roll = die();
      return {
        ...state,
        andyPlacements: [...state.andyPlacements, { roll, edgeCard: edgeCardForRoll(roll) }],
      };
    }
    case 'endRound':
      expectStep(state, 'roundEnd', action);
      if (state.round === LAST_ROUND) return { ...state, allRoundsPlayed: true };
      return {
        ...state,
        round: state.round + 1,
        startPlayer: otherPlayer(state.startPlayer),
        michaPlaced: 0,
        andyPlacements: [],
      };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
