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

/** The one action that moves the game on from each step; none once the game is over. */
const ACTION_FOR_STEP = { micha: 'michaPlaces', andy: 'andyPlaces', roundEnd: 'endRound' };

/** The action type that moves the game on, or null after the last round. */
export function nextAction(state) {
  return ACTION_FOR_STEP[currentStep(state)] ?? null;
}

function expectNextAction(state, actionType) {
  if (nextAction(state) !== actionType) {
    throw new Error(`${actionType} not allowed at step ${currentStep(state)}`);
  }
}

export function applyAction(state, action, die) {
  switch (action.type) {
    case 'michaPlaces':
      expectNextAction(state, action.type);
      return { ...state, michaPlaced: state.michaPlaced + 1 };
    case 'andyPlaces': {
      expectNextAction(state, action.type);
      const roll = die();
      return {
        ...state,
        andyPlacements: [...state.andyPlacements, { roll, edgeCard: edgeCardForRoll(roll) }],
      };
    }
    case 'endRound':
      expectNextAction(state, action.type);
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
