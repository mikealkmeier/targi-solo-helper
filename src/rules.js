// Tables of the Solo-Regel, paraphrased in our own words (see docs/spec.md).

/** Rejects anything a twelve-sided die cannot roll. */
function assertW12(roll) {
  if (!Number.isInteger(roll) || roll < 1 || roll > 12) throw new RangeError(`Invalid W12 roll: ${roll}`);
}

/** Einsetzwurf (W12) → Randkarte where Andy places a Targi figure. Index = roll − 1. */
const EDGE_CARDS = [
  { number: 1, name: 'Adliger' },
  { number: 2, name: 'Datteln' },
  { number: 3, name: 'Salz' },
  { number: 5, name: 'Händler' },
  { number: 6, name: 'Pfeffer' },
  { number: 7, name: 'Datteln' },
  { number: 9, name: 'Fata Morgana' },
  { number: 10, name: 'Silberschmied' },
  { number: 11, name: 'Pfeffer' },
  { number: 13, name: 'Karawane' },
  { number: 14, name: 'Stammeserweiterung' },
  { number: 15, name: 'Salz' },
];

export function edgeCardForRoll(roll) {
  const card = EDGE_CARDS[roll - 1];
  if (!Number.isInteger(roll) || !card) throw new RangeError(`Invalid W12 roll: ${roll}`);
  return { ...card };
}

/**
 * The next Randkarte clockwise after the one this roll points to. The table runs
 * clockwise over the Randkarten only, so that is the next roll's card, skipping
 * the corners; after roll 12 (card 15) comes roll 1 (card 1).
 */
export function nextEdgeCardAfterRoll(roll) {
  edgeCardForRoll(roll); // rejects an invalid roll, which the wrap-around would hide
  return edgeCardForRoll((roll % EDGE_CARDS.length) + 1);
}

/**
 * Siegpunktaufgabe (W12) → minimum Siegpunkte at game end. The roll counts as it
 * falls: 1–10 → 30–39 (roll + 29), 11 and 12 → 40.
 */
export function victoryPointsForRoll(roll) {
  assertW12(roll);
  return Math.min(roll + 29, 40);
}

/** Ressourcen: effective entry (odd roll) → what Micha must own at game end. */
const RESOURCES = {
  1: '2 Datteln',
  3: '2 Salz',
  5: '2 Pfeffer',
  7: '1 Gold',
  9: '1 Gold und 1 beliebige Ware',
  11: '3 beliebige Waren',
};

/** Grundspiel-Regel: an even roll counts as the next lower odd one. */
function baseGameEntry(roll) {
  assertW12(roll);
  return roll % 2 === 0 ? roll - 1 : roll;
}

/** Ressourcenaufgabe (W12) → effective entry and the goods to own at game end (Grundspiel-Regel). */
export function resourcesForRoll(roll) {
  const entry = baseGameEntry(roll);
  return { entry, goods: RESOURCES[entry] };
}

/**
 * The condition at game end in a six-entry table read as the roll falls, one
 * entry per two rolls (1–2 → index 0, …, 11–12 → index 5).
 */
function conditionPerTwoRolls(table, roll) {
  assertW12(roll);
  return { condition: table[Math.floor((roll - 1) / 2)] };
}

/**
 * Räuber/Auslage: condition at game end, one entry per two rolls. The Räuber entries count him at game end; the fourth
 * Überfall takes him past card 15. 1–2 names Ecke 16 itself, where the game
 * ends at the latest, so it is always met (docs/spec.md, Further Notes, #69).
 */
const ROBBER_TABLEAU = [
  'Räuber höchstens auf der letzten Überfallkarte (Ecke 16)',
  'mindestens 10 Stammeskarten ausgelegt',
  'Räuber höchstens auf Salz (Karte 15)',
  'mindestens 11 Stammeskarten ausgelegt',
  'Räuber höchstens auf Stammeserweiterung (Karte 14)',
  'mindestens 12 Stammeskarten ausgelegt',
];

/** Aufgabe Räuber/Auslage (W12) → the condition at game end. The roll counts as it falls. */
export const robberTableauForRoll = (roll) => conditionPerTwoRolls(ROBBER_TABLEAU, roll);

/** Reihen: condition on the Reihen of the Auslage at game end, one entry per two rolls. */
const ROWS = [
  'mindestens 1 Reihe mit unterschiedlichen Karten',
  'mindestens 1 Reihe mit gleichen Karten',
  'mindestens 1 Reihe mit unterschiedlichen und 1 Reihe mit gleichen Karten',
  'mindestens 2 Reihen mit unterschiedlichen Karten',
  'mindestens 2 Reihen mit gleichen Karten',
  '3 Reihen, alle mit unterschiedlichen oder alle mit gleichen Karten',
];

/** Aufgabe Reihen (W12) → the condition at game end. The roll counts as it falls. */
export const rowsForRoll = (roll) => conditionPerTwoRolls(ROWS, roll);

/**
 * Hindernis: effective entry (odd roll) → the hardship that holds for the whole
 * game. Where the German and English solo rules differ, the German one counts (3: second Überfall).
 */
const HINDRANCES = {
  1: 'ohne die üblichen Startwaren beginnen, nur mit den 4 Siegpunkten',
  3: 'den zweiten Überfall doppelt bezahlen',
  5: 'keine eigene Targi-Figur gegenüber dem Räuber einsetzen',
  7: 'die erste ausgelegte Stammeskarte verliert ihre Fähigkeit (umdrehen)',
  9: 'bei jedem Überfall 1 Siegpunkt oder 1 Ware zusätzlich abgeben, jedes Mal frei wählbar',
  11: 'am Spielende bringt jede Reihe mit Bonuspunkten 1 Punkt weniger',
};

/** Hindernis (W12) → effective entry and the hardship (Grundspiel-Regel). It is no Aufgabe. */
export function hindranceForRoll(roll) {
  const entry = baseGameEntry(roll);
  return { entry, effect: HINDRANCES[entry] };
}

/**
 * Startwaren: what Micha lays out before the game, in the order the Einstellungen
 * show them. Always the usual ones, even if the Hindernis takes them away (#62).
 */
export const startingGoods = [
  { count: 2, name: 'Datteln' },
  { count: 2, name: 'Salz' },
  { count: 2, name: 'Pfeffer' },
  { count: 1, name: 'Gold' },
  { count: 4, name: 'Siegpunkte' },
];

/**
 * Kartenring → Brettplan cell in a 5×5 grid (row, col from 0). The numbers are
 * those printed on the board's cards (#70): corner 16 top left, card 1 to its
 * right, clockwise; the corners 4, 8, 12 and 16 sit on the grid corners.
 * Index = card − 1.
 */
const RING_CELLS = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [1, 4], [2, 4], [3, 4], [4, 4],
  [4, 3], [4, 2], [4, 1], [4, 0],
  [3, 0], [2, 0], [1, 0], [0, 0],
];

/** Number of cards in the Kartenring. */
export const CARD_COUNT = RING_CELLS.length;

/** The corners of the Kartenring; the other twelve are the Randkarten. */
export const CORNER_CARDS = [4, 8, 12, 16];

/**
 * The Räuber's card while placing in round r. He moves one card per round from
 * card 1 in round 1; a corner triggers an Überfall and he moves straight on, so
 * he skips one card every three rounds: r + ⌊(r − 1) / 3⌋. Valid for rounds
 * 1 to LAST_ROUND (12); the fourth Überfall ends the game before round 13.
 */
export const robberCard = (round) => round + Math.floor((round - 1) / 3);

/**
 * Überfälle: the round at whose start the Räuber reaches a corner → that corner.
 * The fourth, at the start of round 13, ends the game.
 */
const RAID_CORNERS = { 4: 4, 7: 8, 10: 12, 13: 16 };

/** The corner of the Überfall at the start of the given round, or null if there is none. */
export const raidCorner = (round) => RAID_CORNERS[round] ?? null;

export function ringCell(card) {
  const cell = RING_CELLS[card - 1];
  if (!Number.isInteger(card) || !cell) throw new RangeError(`Invalid card: ${card}`);
  const [row, col] = cell;
  return { row, col };
}
