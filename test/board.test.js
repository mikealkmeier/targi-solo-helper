import { describe, expect, it } from 'vitest';
import { applyAction, boardPlan, currentStep, nextAction } from '../src/game.js';
import { CORNER_CARDS, ringCell, robberCard } from '../src/rules.js';
import { MICHA_STARTS, constantDie, fixedDie, startedGame } from './helpers.js';

const ALL_CARDS = Array.from({ length: 16 }, (_, i) => i + 1);

/** Applies the next action n times. */
function advance(game, n, die = constantDie(1)) {
  for (let i = 0; i < n; i++) game = applyAction(game, { type: nextAction(game) }, die);
  return game;
}

/** A game at the given round's first placement, after its Überfall if one is due. */
function gameInRound(round) {
  let game = startedGame(MICHA_STARTS);
  while (!(game.round === round && currentStep(game) === 'micha')) game = advance(game, 1);
  return game;
}

const cellOf = (plan, card) => plan.find((cell) => cell.card === card);
const markedRobberCards = (plan) => plan.filter((cell) => cell.robber).map((cell) => cell.card);
const andyMarks = (plan) =>
  Object.fromEntries(plan.filter((cell) => cell.andyMark).map((cell) => [cell.card, cell.andyMark]));

// Regression #27: the Räuber stood on card r + 1 and so on corners (4, 8 and 12 since #70).
describe('Räuber', () => {
  const ROBBER_BY_ROUND = [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15];

  it.each(ROBBER_BY_ROUND.map((card, i) => [i + 1, card]))('robberCard: Runde %i → Karte %i', (round, card) => {
    expect(robberCard(round)).toBe(card);
  });

  it('der Räuber steht in keiner Runde auf einer Ecke', () => {
    for (let round = 1; round <= 12; round++) {
      expect(CORNER_CARDS, `Runde ${round}`).not.toContain(robberCard(round));
    }
  });

  it.each([
    [1, 1],
    [4, 5],
    [12, 15],
  ])('Brettplan: Runde %i → Räuber auf Karte %i', (round, card) => {
    const game = gameInRound(round);

    expect(game.round).toBe(round);
    expect(markedRobberCards(boardPlan(game))).toEqual([card]);
  });
});

describe('Brettplan-Tabelle', () => {
  it('jede der 16 Karten hat eine eigene Ringzelle', () => {
    const cells = ALL_CARDS.map((card) => {
      const { row, col } = ringCell(card);
      return `${row},${col}`;
    });

    expect(new Set(cells).size).toBe(16);
  });

  it('die Ecken 16, 4, 8 und 12 liegen auf den Rasterecken, im Uhrzeigersinn ab oben links', () => {
    expect(ringCell(16)).toEqual({ row: 0, col: 0 });
    expect(ringCell(4)).toEqual({ row: 0, col: 4 });
    expect(ringCell(8)).toEqual({ row: 4, col: 4 });
    expect(ringCell(12)).toEqual({ row: 4, col: 0 });
  });

  // #70: the cards count like the printed numbers on the board, 1 right of the corner 16.
  it('Karte 1 liegt rechts neben Ecke 16, Karte 15 darunter', () => {
    expect(ringCell(1)).toEqual({ row: 0, col: 1 });
    expect(ringCell(15)).toEqual({ row: 1, col: 0 });
  });

  it('keine Karte liegt in der Mitte', () => {
    for (const card of ALL_CARDS) {
      const { row, col } = ringCell(card);
      const inCenter = row >= 1 && row <= 3 && col >= 1 && col <= 3;
      expect(inCenter, `Karte ${card}`).toBe(false);
    }
  });

  it('jede Zelle liegt im 5×5-Raster', () => {
    for (const card of ALL_CARDS) {
      const { row, col } = ringCell(card);
      expect([row, col].every((n) => Number.isInteger(n) && n >= 0 && n <= 4), `Karte ${card}`).toBe(true);
    }
  });

  it.each([0, 17, 2.5])('ungültige Karte %s wird abgelehnt', (card) => {
    expect(() => ringCell(card)).toThrow(RangeError);
  });
});

describe('Andys Einsetzwürfe auf dem Brettplan', () => {
  it('vor dem ersten Wurf der Runde ist nichts von Andy markiert', () => {
    expect(andyMarks(boardPlan(gameInRound(1)))).toEqual({});
  });

  it('der aktuelle Wurf ist „current“, die früheren der Runde „earlier“', () => {
    // Micha starts; each tap rolls for Andy: W12 2 → Karte 2, W12 7 → Karte 9
    const game = advance(gameInRound(1), 2, fixedDie(2, 7));

    expect(andyMarks(boardPlan(game))).toEqual({ 2: 'earlier', 9: 'current' });
  });

  it('dieselbe Karte zweimal gewürfelt: die Zelle zeigt den aktuellen Wurf', () => {
    const game = advance(gameInRound(1), 2, fixedDie(5, 5));

    expect(andyMarks(boardPlan(game))).toEqual({ 6: 'current' });
  });

  // Regression #29: Andy placed on the Räuber's card, and the cell showed both marks.
  it('würfelt Andy die Räuberkarte, setzt er auf die nächste Randkarte', () => {
    // Runde 1: Räuber auf Karte 1, W12 1 → Karte 1 → ausweichen auf Karte 2
    const game = advance(gameInRound(1), 1, fixedDie(1));
    const plan = boardPlan(game);

    expect(game.andyPlacements).toEqual([{ roll: 1, edgeCard: { number: 2, name: 'Datteln' } }]);
    expect(andyMarks(plan)).toEqual({ 2: 'current' });
    expect(cellOf(plan, 1)).toMatchObject({ andyMark: null, robber: true });
  });

  // Round, Räuber's card = rolled card, roll, the next Randkarte clockwise.
  it.each([
    [3, 3, 3, 5, 'Händler'],
    [6, 7, 6, 9, 'Fata Morgana'],
    [9, 11, 9, 13, 'Karawane'],
    [12, 15, 12, 1, 'Adliger'],
  ])('Runde %i, Räuber auf Karte %i: W12 %i → Karte %i, %s, über die Ecke hinweg', (round, robber, roll, number, name) => {
    const game = advance(gameInRound(round), 1, fixedDie(roll));

    expect(robberCard(round)).toBe(robber);
    expect(game.andyPlacements.at(-1)).toEqual({ roll, edgeCard: { number, name } });
  });

  // Runde 1, Räuber auf Karte 1: W12 2–12 zeigen ihre Karte aus der Spec-Tabelle.
  it.each([
    [2, 2],
    [3, 3],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 9],
    [8, 10],
    [9, 11],
    [10, 13],
    [11, 14],
    [12, 15],
  ])('Würfe auf andere Karten bleiben, wie sie sind: W12 %i → Karte %i', (roll, number) => {
    const game = advance(gameInRound(1), 1, fixedDie(roll));

    expect(game.andyPlacements.at(-1).edgeCard.number).toBe(number);
  });

  it('die Zelle des Räubers trägt in keiner Runde Andys Markierung', () => {
    for (let round = 1; round <= 12; round++) {
      for (let roll = 1; roll <= 12; roll++) {
        const game = advance(gameInRound(round), 1, fixedDie(roll));
        const robberCell = boardPlan(game).find((cell) => cell.robber);
        expect(robberCell.andyMark, `Runde ${round}, W12 ${roll}`).toBeNull();
      }
    }
  });

  it('nach dem Rundenende sind die Würfe der Vorrunde nicht mehr markiert', () => {
    // Runde 1: W12 9 → Karte 11, dreimal; Andy beginnt Runde 2: W12 1 → Karte 1
    const game = advance(gameInRound(1), 4, fixedDie(9, 9, 9, 1));

    expect(game.round).toBe(2);
    expect(andyMarks(boardPlan(game))).toEqual({ 1: 'current' });
  });
});

describe('Brettplan', () => {
  it('zeigt alle 16 Karten, gedämpft sind genau die Ecken 4, 8, 12 und 16', () => {
    const plan = boardPlan(gameInRound(1));

    expect(plan.map((cell) => cell.card)).toEqual(ALL_CARDS);
    expect(plan.filter((cell) => cell.corner).map((cell) => cell.card)).toEqual([4, 8, 12, 16]);
  });

  it('die Zelle oben links zeigt 16, rechts daneben 1', () => {
    const plan = boardPlan(gameInRound(1));
    const at = (row, col) => plan.find((cell) => cell.row === row && cell.col === col).card;

    expect(at(0, 0)).toBe(16);
    expect(at(0, 1)).toBe(1);
  });
});
