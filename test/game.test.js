import { describe, expect, it } from 'vitest';
import { applyAction, currentStep, newGame, nextAction } from '../src/game.js';

/** Start roll: even → Micha places first, odd → Andy. */
const MICHA_STARTS = 2;
const ANDY_STARTS = 1;

const ACTION_FOR_STEP = { micha: 'michaPlaces', andy: 'andyPlaces' };

/** Plays the placement steps of one round, recording whose turn each step was. */
function playPlacements(game, die) {
  const steps = [];
  while (ACTION_FOR_STEP[currentStep(game)]) {
    steps.push(currentStep(game));
    game = applyAction(game, { type: ACTION_FOR_STEP[currentStep(game)] }, die);
  }
  return { game, steps };
}

/** A die that always rolls the same number. */
const constantDie = (roll) => () => roll;

/** A die that returns the given rolls in order and fails loudly when exhausted. */
function fixedDie(...rolls) {
  return () => {
    if (rolls.length === 0) throw new Error('fixedDie: no rolls left');
    return rolls.shift();
  };
}

describe('Startspieler', () => {
  it.each([2, 4, 6, 8, 10, 12])('gerader Wurf %i → Micha beginnt', (roll) => {
    expect(newGame({}, fixedDie(roll)).startPlayer).toBe('micha');
  });

  it.each([1, 3, 5, 7, 9, 11])('ungerader Wurf %i → Andy beginnt', (roll) => {
    expect(newGame({}, fixedDie(roll)).startPlayer).toBe('andy');
  });
});

describe('Setzablauf', () => {
  it('Micha beginnt: abwechselnd, je 3 Targi, dann Rundenende', () => {
    const { game, steps } = playPlacements(newGame({}, fixedDie(MICHA_STARTS)), constantDie(4));

    expect(steps).toEqual(['micha', 'andy', 'micha', 'andy', 'micha', 'andy']);
    expect(currentStep(game)).toBe('roundEnd');
  });

  it('Andy beginnt: abwechselnd, je 3 Targi, dann Rundenende', () => {
    const { game, steps } = playPlacements(newGame({}, fixedDie(ANDY_STARTS)), fixedDie(1, 6, 11));

    expect(steps).toEqual(['andy', 'micha', 'andy', 'micha', 'andy', 'micha']);
    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 8, 15]);
    expect(currentStep(game)).toBe('roundEnd');
  });

  it('wer nicht dran ist, kann nicht setzen', () => {
    const game = newGame({}, fixedDie(MICHA_STARTS));

    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(3))).toThrow();
  });

  it('nach je 3 Targi kann niemand mehr setzen', () => {
    const { game } = playPlacements(newGame({}, fixedDie(MICHA_STARTS)), constantDie(4));

    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(4))).toThrow();
  });
});

describe('Runden', () => {
  it('die Partie beginnt in Runde 1', () => {
    expect(newGame({}, fixedDie(MICHA_STARTS)).round).toBe(1);
  });

  it('Runde beenden zählt weiter, wechselt den Startspieler und beginnt neu zu setzen', () => {
    const { game } = playPlacements(newGame({}, fixedDie(MICHA_STARTS)), constantDie(4));
    const next = applyAction(game, { type: 'endRound' }, fixedDie());

    expect(next.round).toBe(2);
    expect(next.startPlayer).toBe('andy');
    expect(currentStep(next)).toBe('andy');
    expect(next.andyPlacements).toEqual([]);
  });

  it('der Startspieler wechselt nach jeder Runde', () => {
    let game = newGame({}, fixedDie(ANDY_STARTS));
    const firstSteps = [];
    for (let i = 0; i < 4; i++) {
      firstSteps.push(currentStep(game));
      game = applyAction(playPlacements(game, constantDie(7)).game, { type: 'endRound' }, fixedDie());
    }

    expect(firstSteps).toEqual(['andy', 'micha', 'andy', 'micha']);
    expect(game.round).toBe(5);
  });

  it('die Runde lässt sich erst nach je 3 Targi beenden', () => {
    const game = newGame({}, fixedDie(MICHA_STARTS));

    expect(() => applyAction(game, { type: 'endRound' }, fixedDie())).toThrow();
  });

  it('nach Runde 15 ist die Partie zu Ende und keine neue Runde beginnt', () => {
    let game = newGame({}, fixedDie(MICHA_STARTS));
    for (let i = 0; i < 14; i++) {
      game = applyAction(playPlacements(game, constantDie(9)).game, { type: 'endRound' }, fixedDie());
    }
    expect(game.round).toBe(15);
    expect(currentStep(game)).toBe('micha');

    game = applyAction(playPlacements(game, constantDie(9)).game, { type: 'endRound' }, fixedDie());

    expect(currentStep(game)).toBe('gameOver');
    expect(game.round).toBe(15);
    expect(() => applyAction(game, { type: 'endRound' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(9))).toThrow();
    expect(nextAction(game)).toBeNull();
  });
});

describe('nächste Aktion', () => {
  it('nennt je Schritt die Aktion, die weiterführt', () => {
    let game = newGame({}, fixedDie(MICHA_STARTS));
    expect(nextAction(game)).toBe('michaPlaces');

    game = applyAction(game, { type: 'michaPlaces' }, fixedDie());
    expect(nextAction(game)).toBe('andyPlaces');

    game = playPlacements(game, constantDie(5)).game;
    expect(nextAction(game)).toBe('endRound');
  });
});

describe('Einsetzwurf', () => {
  it('Andy setzt: Wurf 5 zeigt Karte 7, Pfeffer', () => {
    const game = newGame({}, fixedDie(ANDY_STARTS));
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
    const next = applyAction(newGame({}, fixedDie(ANDY_STARTS)), { type: 'andyPlaces' }, fixedDie(roll));

    expect(next.andyPlacements.at(-1)).toEqual({ roll, edgeCard: { number, name } });
  });

  it('mehrere Einsetzwürfe werden der Reihe nach festgehalten', () => {
    let game = newGame({}, fixedDie(ANDY_STARTS));
    const die = fixedDie(1, 12);
    game = applyAction(game, { type: 'andyPlaces' }, die);
    game = applyAction(game, { type: 'michaPlaces' }, die);
    game = applyAction(game, { type: 'andyPlaces' }, die);

    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 16]);
  });

  // Regression #10: rolls 10–12 pointed one card too low, roll 10 onto corner 13.
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('Wurf %i landet nicht auf einer Ecke', (roll) => {
    const next = applyAction(newGame({}, fixedDie(ANDY_STARTS)), { type: 'andyPlaces' }, fixedDie(roll));

    expect([1, 5, 9, 13]).not.toContain(next.andyPlacements.at(-1).edgeCard.number);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    const game = newGame({}, fixedDie(ANDY_STARTS));

    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(roll))).toThrow(RangeError);
  });
});

describe('Zustand', () => {
  it('übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = applyAction(newGame({}, fixedDie(ANDY_STARTS)), { type: 'andyPlaces' }, fixedDie(7));

    expect(JSON.parse(JSON.stringify(game))).toEqual(game);
  });

  it('ändert den Ausgangszustand nicht', () => {
    const game = newGame({}, fixedDie(ANDY_STARTS));
    const snapshot = structuredClone(game);
    applyAction(game, { type: 'andyPlaces' }, fixedDie(3));

    expect(game).toEqual(snapshot);
  });
});
