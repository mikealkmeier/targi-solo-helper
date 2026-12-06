import { describe, expect, it } from 'vitest';
import { applyAction, boardPlan, currentStep, newGame, nextAction } from '../src/game.js';
import { CORNER_CARDS, ringCell, robberCard } from '../src/rules.js';
import { MICHA_STARTS, constantDie, fixedDie } from './helpers.js';

const ALL_CARDS = Array.from({ length: 16 }, (_, i) => i + 1);

/** Applies the next action n times. */
function advance(game, n, die = constantDie(1)) {
  for (let i = 0; i < n; i++) game = applyAction(game, { type: nextAction(game) }, die);
  return game;
}

/** A game at the given round's first placement, after its Überfall if one is due. */
function gameInRound(round) {
  let game = newGame({}, fixedDie(MICHA_STARTS));
  while (!(game.round === round && currentStep(game) === 'micha')) game = advance(game, 1);
  return game;
}

const cellOf = (plan, card) => plan.find((cell) => cell.card === card);
const markedRobberCards = (plan) => plan.filter((cell) => cell.robber).map((cell) => cell.card);
const andyMarks = (plan) =>
  Object.fromEntries(plan.filter((cell) => cell.andyMark).map((cell) => [cell.card, cell.andyMark]));

// Regression #27: the Räuber stood on card r + 1 and so on the corners 5, 9 and 13.
describe('Räuber', () => {
  const ROBBER_BY_ROUND = [2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15, 16];

  it.each(ROBBER_BY_ROUND.map((card, i) => [i + 1, card]))('robberCard: Runde %i → Karte %i', (round, card) => {
    expect(robberCard(round)).toBe(card);
  });

  it('der Räuber steht in keiner Runde auf einer Ecke', () => {
    for (let round = 1; round <= 12; round++) {
      expect(CORNER_CARDS, `Runde ${round}`).not.toContain(robberCard(round));
    }
  });

  it.each([
    [1, 2],
    [4, 6],
    [12, 16],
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

  it('die Ecken 1, 5, 9 und 13 liegen auf den Rasterecken, im Uhrzeigersinn ab oben links', () => {
    expect(ringCell(1)).toEqual({ row: 0, col: 0 });
    expect(ringCell(5)).toEqual({ row: 0, col: 4 });
    expect(ringCell(9)).toEqual({ row: 4, col: 4 });
    expect(ringCell(13)).toEqual({ row: 4, col: 0 });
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
    // Micha starts; each tap rolls for Andy: W12 1 → Karte 2, W12 7 → Karte 10
    const game = advance(gameInRound(1), 2, fixedDie(1, 7));

    expect(andyMarks(boardPlan(game))).toEqual({ 2: 'earlier', 10: 'current' });
  });

  it('dieselbe Karte zweimal gewürfelt: die Zelle zeigt den aktuellen Wurf', () => {
    const game = advance(gameInRound(1), 2, fixedDie(5, 5));

    expect(andyMarks(boardPlan(game))).toEqual({ 7: 'current' });
  });

  it('würfelt Andy die Räuberkarte, zeigt die Zelle beide Markierungen', () => {
    // Runde 1: Räuber auf Karte 2, W12 1 → Karte 2
    const game = advance(gameInRound(1), 1, fixedDie(1));

    expect(cellOf(boardPlan(game), 2)).toMatchObject({ andyMark: 'current', robber: true });
  });

  it('nach dem Rundenende sind die Würfe der Vorrunde nicht mehr markiert', () => {
    // Runde 1: W12 9 → Karte 12, dreimal; Andy beginnt Runde 2: W12 1 → Karte 2
    const game = advance(gameInRound(1), 4, fixedDie(9, 9, 9, 1));

    expect(game.round).toBe(2);
    expect(andyMarks(boardPlan(game))).toEqual({ 2: 'current' });
  });
});

describe('Brettplan', () => {
  it('zeigt alle 16 Karten, gedämpft sind genau die Ecken 1, 5, 9 und 13', () => {
    const plan = boardPlan(gameInRound(1));

    expect(plan.map((cell) => cell.card)).toEqual(ALL_CARDS);
    expect(plan.filter((cell) => cell.corner).map((cell) => cell.card)).toEqual([1, 5, 9, 13]);
  });
});
