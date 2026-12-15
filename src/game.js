// Spiellogik: the only test seam. Knows neither DOM nor storage.
// State is plain, JSON-serialisable data; the die is passed in as () => 1..12.

import {
  CARD_COUNT,
  CORNER_CARDS,
  edgeCardForRoll,
  hindranceForRoll,
  nextEdgeCardAfterRoll,
  raidCorner,
  resourcesForRoll,
  ringCell,
  robberTableauForRoll,
  robberCard,
  rowsForRoll,
  victoryPointsForRoll,
} from './rules.js?v=202612150918';

// The Einstellungen show Michas Startwaren before a game exists; they are no part of its state.
export { startingGoods } from './rules.js?v=202612150918';

/**
 * The areas Micha can switch on, in the fixed order their Aufgaben are rolled,
 * each with its table. Further areas go at the end, so fixed dice of existing
 * tests stay valid.
 */
const SWITCHABLE_AREAS = [
  ['resources', resourcesForRoll],
  ['robberTableau', robberTableauForRoll],
  ['rows', rowsForRoll],
];

/**
 * A new game: the start player first, then the Aufgaben in fixed order: the
 * Siegpunktaufgabe, which is always part of the game, then one per area switched
 * on in the settings ({ resources: true, robberTableau: true, rows: true }), in
 * the order of SWITCHABLE_AREAS. Last the Hindernis, if switched on ({ hindrance:
 * true }); it is no Aufgabe, so it stays out of tasks(). A missing setting counts
 * as off. The game opens with the Übersicht; nobody places, and Andy does not
 * roll, before „startGame“.
 */
export function newGame(settings, die) {
  const startPlayer = die() % 2 === 0 ? 'micha' : 'andy';
  const victoryRoll = die();
  const gameTasks = [{ area: 'victoryPoints', roll: victoryRoll, points: victoryPointsForRoll(victoryRoll) }];
  for (const [area, forRoll] of SWITCHABLE_AREAS) {
    if (!settings[area]) continue;
    const roll = die();
    gameTasks.push({ area, roll, ...forRoll(roll) });
  }
  let gameHindrance = null;
  if (settings.hindrance) {
    const roll = die();
    gameHindrance = { roll, ...hindranceForRoll(roll) };
  }
  const game = {
    settings: { ...settings },
    startPlayer,
    tasks: gameTasks,
    hindrance: gameHindrance,
    overviewDue: true,
    round: 1,
    raidDue: false,
    michaPlaced: 0,
    andyPlacements: [],
    // Set by „Zwölfte Stammeskarte“: the game ends with this round, with a Rundenbonus.
    endedWithTwelfthCard: false,
    // Set by „Auswerten“: Michas Siegpunkte and the areas of the Aufgaben he ticked.
    evaluation: null,
  };
  return game;
}

/** The game's Aufgaben in fixed order, each with its roll and effective entry. Reading them changes nothing. */
export const tasks = (state) => state.tasks;

/**
 * The game's Hindernis with its roll and effective entry, or null if switched off.
 * A hardship for the whole game, not checked at game end. Reading it changes nothing.
 */
export const hindrance = (state) => state.hindrance;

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
 * What happens next: 'overview' before round 1 (Aufgaben and start player),
 * 'raid' at the start of a round whose Überfall is still to
 * be paid ('finalRaid' for the fourth, which ends the game), 'micha' places a
 * Targi, 'roundEnd' once both have placed all Targi, or 'checklist' („Partie zu Ende“) after the fourth Überfall or once Micha ended the
 * game with his twelfth Stammeskarte, then 'result' after „Auswerten“. Andy has no step of his own: his Einsetzwurf happens within
 * the action that makes it his turn.
 */
export function currentStep(state) {
  if (state.overviewDue) return 'overview';
  if (state.evaluation) return 'result';
  if (state.endedWithTwelfthCard) return 'checklist';
  if (state.raidDue) return pastLastRound(state) ? 'finalRaid' : 'raid';
  if (pastLastRound(state)) return 'checklist';
  return nextPlacer(state) ? 'micha' : 'roundEnd';
}

/**
 * The phase of the Partie (GLOSSARY.md): 'preparation' in the Übersicht,
 * 'roundPlay' from round 1 up to and including the fourth Überfall, 'gameEnd' after
 * it or after the twelfth Stammeskarte.
 * The Einstellungen belong to the Vorbereitung too, but come before a game exists.
 */
export function currentPhase(state) {
  const step = currentStep(state);
  if (step === 'overview') return 'preparation';
  return step === 'checklist' || step === 'result' ? 'gameEnd' : 'roundPlay';
}

/**
 * Whether the game has reached the start of round 13: only the fourth Überfall
 * falls there, no one places any more.
 */
const pastLastRound = (state) => state.round > LAST_ROUND;

/**
 * The round for the Rundenanzeige, or null from the fourth Überfall on and
 * throughout the Spielende (the UI shows „Spielende“).
 */
export const shownRound = (state) =>
  pastLastRound(state) || currentPhase(state) === 'gameEnd' ? null : state.round;

/**
 * The Rundenbonus in the Spielende: 12 − round when Micha ended the game with
 * his twelfth Stammeskarte, 0 after the last round; null before the Spielende.
 */
export function roundBonus(state) {
  if (currentPhase(state) !== 'gameEnd') return null;
  return state.endedWithTwelfthCard ? LAST_ROUND - state.round : 0;
}

const START_NOTE = { micha: 'michaStarts', andy: 'andyStarts' };

/**
 * The second line of the Statuszeile: at round end the reminder to discard
 * Andy's cards (solo rule), otherwise who starts the round, also during an
 * Überfall, since paying begins with the start player; null once the game is over.
 */
export function statusNote(state) {
  const step = currentStep(state);
  if (currentPhase(state) === 'gameEnd') return null;
  return step === 'roundEnd' ? 'discardAndyCards' : START_NOTE[state.startPlayer];
}

/** The one action that moves the game on from each step; none once the Ergebnis shows. */
const ACTION_FOR_STEP = {
  checklist: 'evaluate',
  overview: 'startGame',
  raid: 'raidPaid',
  finalRaid: 'raidPaid',
  micha: 'michaPlaces',
  roundEnd: 'endRound',
};

/** The action type that moves the game on, or null once the Ergebnis shows. */
export function nextAction(state) {
  return ACTION_FOR_STEP[currentStep(state)] ?? null;
}

/**
 * Whether Micha can end the game with his twelfth Stammeskarte: only at the
 * Rundenende, where he lays out Stammeskarten; the game ends with that round.
 */
export const canEndWithTwelfthCard = (state) => currentStep(state) === 'roundEnd';

/**
 * The Aufgaben Micha ticks at the Spielende: every Aufgabe but the
 * Siegpunktaufgabe, which the app checks from his Siegpunkte. The Hindernis is
 * no Aufgabe and never in it. Empty before the Spielende.
 */
export function checklist(state) {
  if (currentPhase(state) !== 'gameEnd') return [];
  return state.tasks.filter((task) => task !== victoryTask(state));
}

/** The Siegpunktaufgabe, part of every game. */
export const victoryTask = (state) => state.tasks.find((task) => task.area === 'victoryPoints');

/** Whether a number can be Michas Siegpunkte: a whole number from 0. */
export const isValidVictoryPoints = (victoryPoints) => Number.isInteger(victoryPoints) && victoryPoints >= 0;

/**
 * „Auswerten“ carries Michas Siegpunkte, a whole number from 0, and the areas of
 * the Aufgaben he ticked, each one of the checklist.
 */
function validEvaluation(state, { victoryPoints, fulfilled }) {
  if (!isValidVictoryPoints(victoryPoints)) {
    throw new Error(`Siegpunkte must be a whole number from 0: ${victoryPoints}`);
  }
  const areas = checklist(state).map((task) => task.area);
  const unknown = fulfilled.filter((area) => !areas.includes(area));
  if (unknown.length > 0) throw new Error(`Not on the checklist: ${unknown.join(', ')}`);
  return { victoryPoints, fulfilled: [...fulfilled] };
}

/**
 * The Ergebnis after „Auswerten“, null before: Sieg if Siegpunkte plus
 * Rundenbonus (the total) reach the Siegpunktaufgabe and every further Aufgabe is ticked,
 * otherwise Niederlage. Each Aufgabe comes with whether it is fulfilled.
 */
export function result(state) {
  if (!state.evaluation) return null;
  const { victoryPoints, fulfilled } = state.evaluation;
  const bonus = roundBonus(state);
  const total = victoryPoints + bonus;
  const resultTasks = state.tasks.map((task) => ({
    ...task,
    fulfilled: task === victoryTask(state) ? total >= task.points : fulfilled.includes(task.area),
  }));
  return {
    victory: resultTasks.every((task) => task.fulfilled),
    victoryPoints,
    roundBonus: bonus,
    total,
    tasks: resultTasks,
  };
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
    justRolled: placerOf(state, placed - 1) === 'andy',
  };
}

/**
 * The Randkarte Andy actually places on: the rolled one, or, if the Räuber stands
 * there, the next Randkarte clockwise (solo rule).
 */
function andyEdgeCard(roll, round) {
  const rolled = edgeCardForRoll(roll);
  return rolled.number === robberCard(round) ? nextEdgeCardAfterRoll(roll) : rolled;
}

/** Whenever it is Andy's turn to place, his Einsetzwurf happens at once; never in the Übersicht or during an Überfall. */
function andyPlacesIfHisTurn(state, die) {
  if (currentStep(state) !== 'micha' || nextPlacer(state) !== 'andy') return state;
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
    case 'endRound': {
      expectNextAction(state, action.type);
      const round = state.round + 1;
      return {
        ...state,
        round,
        raidDue: raidCorner(round) !== null,
        startPlayer: otherPlayer(state.startPlayer),
        michaPlaced: 0,
        andyPlacements: [],
      };
    }
    case 'startGame':
      expectNextAction(state, action.type);
      return { ...state, overviewDue: false };
    case 'raidPaid':
      expectNextAction(state, action.type);
      return { ...state, raidDue: false };
    case 'evaluate':
      expectNextAction(state, action.type);
      return { ...state, evaluation: validEvaluation(state, action) };
    // The second way on from the Rundenende, besides „Runde beenden“.
    case 'twelfthCard':
      if (!canEndWithTwelfthCard(state)) throw new Error(`twelfthCard not allowed at step ${currentStep(state)}`);
      return { ...state, endedWithTwelfthCard: true };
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
 * 'earlier' for the others, null if none) and whether the Räuber stands there:
 * on the corner during an Überfall and after the fourth, which ends the game.
 */
export function boardPlan(state) {
  const onCorner = state.raidDue || pastLastRound(state);
  const robber = onCorner ? raidCorner(state.round) : robberCard(state.round);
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
