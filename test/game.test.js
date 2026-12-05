import { describe, expect, it } from 'vitest';
import { applyAction, newGame } from '../src/game.js';

/** A die that returns the given rolls in order and fails loudly when exhausted. */
function fixedDie(...rolls) {
  return () => {
    if (rolls.length === 0) throw new Error('fixedDie: no rolls left');
    return rolls.shift();
  };
}

describe('Einsetzwurf', () => {
  it('Andy setzt: Wurf 5 zeigt Karte 7, Pfeffer', () => {
    const game = newGame({}, fixedDie());
    const next = applyAction(game, { type: 'andyPlaces' }, fixedDie(5));

    expect(next.andyPlacements).toEqual([{ roll: 5, edgeCard: { number: 7, name: 'Pfeffer' } }]);
  });

  // Table from docs/spec.md, "Einsetzwurf → Randkarte".
  it.each([
    [1, 2, 'Adliger'],
    [2, 3, 'Datteln'],
    [3, 4, 'Salz'],
    [4, 6, 'Händler'],
    [5, 7, 'Pfeffer'],
    [6, 8, 'Datteln'],
    [7, 10, 'Fata Morgana'],
    [8, 11, 'Silberschmied'],
    [9, 12, 'Pfeffer'],
    [10, 14, 'Karawane'],
    [11, 15, 'Stammeserweiterung'],
    [12, 16, 'Salz'],
  ])('Wurf %i → Karte %i, %s', (roll, number, name) => {
    const next = applyAction(newGame({}, fixedDie()), { type: 'andyPlaces' }, fixedDie(roll));

    expect(next.andyPlacements.at(-1)).toEqual({ roll, edgeCard: { number, name } });
  });

  it('mehrere Einsetzwürfe werden der Reihe nach festgehalten', () => {
    let game = newGame({}, fixedDie());
    const die = fixedDie(1, 12);
    game = applyAction(game, { type: 'andyPlaces' }, die);
    game = applyAction(game, { type: 'andyPlaces' }, die);

    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 16]);
  });

  // Regression #10: rolls 10–12 pointed one card too low, roll 10 onto corner 13.
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('Wurf %i landet nicht auf einer Ecke', (roll) => {
    const next = applyAction(newGame({}, fixedDie()), { type: 'andyPlaces' }, fixedDie(roll));

    expect([1, 5, 9, 13]).not.toContain(next.andyPlacements.at(-1).edgeCard.number);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    const game = newGame({}, fixedDie());

    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(roll))).toThrow(RangeError);
  });
});

describe('Zustand', () => {
  it('übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = applyAction(newGame({}, fixedDie()), { type: 'andyPlaces' }, fixedDie(7));

    expect(JSON.parse(JSON.stringify(game))).toEqual(game);
  });

  it('ändert den Ausgangszustand nicht', () => {
    const game = newGame({}, fixedDie());
    const snapshot = structuredClone(game);
    applyAction(game, { type: 'andyPlaces' }, fixedDie(3));

    expect(game).toEqual(snapshot);
  });
});
