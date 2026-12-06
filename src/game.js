// Spiellogik: the only test seam. Knows neither DOM nor storage.
// State is plain, JSON-serialisable data; the die is passed in as () => 1..12.

import { CARD_COUNT, CORNER_CARDS, edgeCardForRoll, ringCell, robberCard } from './rules.js?v=202612060942';

/** A new game; if Andy starts round 1, it already contains his first Einsetzwurf. */
export function newGame(settings, die) {
  const game = {
    settings: { ...settings },
    startPlayer: die() % 2 === 0 ? 'micha' : 'andy',
    round: 1,
    michaPlaced: 0,
    andyPlacements: [],
    allRoundsPlayed: false,
  };
  return andyPlacesIfHisTurn(game, die);
}

const TARGI_PER_PLAYER = 3;
export const LAST_ROUND = 12;

const otherPlayer = (player) => (player === 'micha' ? 'andy' : 'micha');

/** Targi placed this round, by both players together. */
const placedThisRound = (state) => state.michaPlaced + state.andyPlacements.length;

/**
 * Who places the n-th Targi of the round (0-based): the start player first,
 * then alternating.
 */
const placerOf = (state, n) => (n % 2 === 0 ? state.startPlayer : otherPlayer(state.startPlayer));

/** Whose turn it is to place, or null once both have placed all Targi. */
function nextPlacer(state) {
  const placed = placedThisRound(state);
  return placed < 2 * TARGI_PER_PLAYER ? placerOf(state, placed) : null;
}

/**
 * What happens next: 'micha' places a Targi, 'roundEnd' once both have placed
 * all Targi, or 'gameOver' after the last round has ended. Andy has no step of
 * his own: his Einsetzwurf happens within the action that makes it his turn.
 */
export function currentStep(state) {
  if (state.allRoundsPlayed) return 'gameOver';
  return nextPlacer(state) ? 'micha' : 'roundEnd';
}

const START_NOTE = { micha: 'michaStarts', andy: 'andyStarts' };

/**
 * The second line of the Statuszeile: at round end the reminder to discard
 * Andy's cards (solo rule), otherwise who starts the round; null once the game is over.
 */
export function statusNote(state) {
  const step = currentStep(state);
  if (step === 'gameOver') return null;
  return step === 'roundEnd' ? 'discardAndyCards' : START_NOTE[state.startPlayer];
}

/** The one action that moves the game on from each step; none once the game is over. */
const ACTION_FOR_STEP = { micha: 'michaPlaces', roundEnd: 'endRound' };

/** The action type that moves the game on, or null after the last round. */
export function nextAction(state) {
  return ACTION_FOR_STEP[currentStep(state)] ?? null;
}

function expectNextAction(state, actionType) {
  if (nextAction(state) !== actionType) {
    throw new Error(`${actionType} not allowed at step ${currentStep(state)}`);
  }
}

/**
 * Andy's latest Einsetzwurf of this round for display, or null before his first:
 * roll, edge card, which of his rolls it is (nth of `of`), and whether the
 * latest action rolled it (then Micha still has to put Andy's Targi on the board).
 */
export function andyRoll(state) {
  const latest = state.andyPlacements.at(-1);
  if (!latest) return null;
  const placed = placedThisRound(state);
  return {
    ...latest,
    nth: state.andyPlacements.length,
    of: TARGI_PER_PLAYER,
    justRolled: !state.allRoundsPlayed && placerOf(state, placed - 1) === 'andy',
  };
}

/**
 * The Randkarte Andy actually places on: the rolled one, or, if the Räuber stands
 * there, the next Randkarte clockwise (solo rule). The table runs clockwise over
 * the Randkarten, so that is the next roll's card, after roll 12 roll 1 again.
 */
function andyEdgeCard(roll, round) {
  const rolled = edgeCardForRoll(roll);
  return rolled.number === robberCard(round) ? edgeCardForRoll((roll % 12) + 1) : rolled;
}

/** Whenever it is Andy's turn, his Einsetzwurf happens at once. */
function andyPlacesIfHisTurn(state, die) {
  if (nextPlacer(state) !== 'andy') return state;
  const roll = die();
  return {
    ...state,
    andyPlacements: [...state.andyPlacements, { roll, edgeCard: andyEdgeCard(roll, state.round) }],
  };
}

/** The state after the action itself, before Andy's Einsetzwurf it may trigger. */
function actionResult(state, action) {
  switch (action.type) {
    case 'michaPlaces':
      expectNextAction(state, action.type);
      return { ...state, michaPlaced: state.michaPlaced + 1 };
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

/** The state after the action, including Andy's Einsetzwurf if the action makes it his turn. */
export function applyAction(state, action, die) {
  return andyPlacesIfHisTurn(actionResult(state, action), die);
}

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
    let andyMark = null;
    if (card === currentCard) andyMark = 'current';
    else if (andyCards.includes(card)) andyMark = 'earlier';
    return {
      card,
      ...ringCell(card),
      corner: CORNER_CARDS.includes(card),
      andyMark,
      robber: card === robber,
    };
  });
}
