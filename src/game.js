// Spiellogik: the only test seam. Knows neither DOM nor storage.
// State is plain, JSON-serialisable data; the die is passed in as () => 1..12.

import { edgeCardForRoll, ringCell } from './rules.js';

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

const CARD_COUNT = 16;
const CORNER_CARDS = [1, 5, 9, 13];

/** The Räuber stands on card r + 1 in round r. */
const robberCard = (round) => round + 1;

/**
 * The Brettplan: one entry per card of the Kartenring, with its grid cell,
 * Andy's mark from this round's Einsetzwürfe ('current' for the latest,
 * 'earlier' for the others, null if none) and whether the Räuber stands there.
 */
export function boardPlan(state) {
  const robber = robberCard(state.round);
  const andyCards = state.andyPlacements.map((placement) => placement.edgeCard.number);
  const currentCard = andyCards.at(-1);
  return Array.from({ length: CARD_COUNT }, (_, i) => {
    const card = i + 1;
    let andy = null;
    if (card === currentCard) andy = 'current';
    else if (andyCards.includes(card)) andy = 'earlier';
    return {
      card,
      ...ringCell(card),
      corner: CORNER_CARDS.includes(card),
      andy,
      robber: card === robber,
    };
  });
}
