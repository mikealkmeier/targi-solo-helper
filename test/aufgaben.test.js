import { describe, expect, it } from 'vitest';
import { applyAction, currentStep, newGame, nextAction, shownRound, statusNote, tasks } from '../src/game.js';
import { ANDY_STARTS, MICHA_STARTS, fixedDie } from './helpers.js';

/** A new game whose Siegpunktaufgabe roll is the given number. */
const gameWithVictoryRoll = (roll) => newGame({}, fixedDie(MICHA_STARTS, roll));

describe('Siegpunktaufgabe', () => {
  // Table from docs/spec.md, "Siegpunktaufgabe": the roll counts as it falls.
  it.each([
    [1, 30],
    [2, 31],
    [3, 32],
    [4, 33],
    [5, 34],
    [6, 35],
    [7, 36],
    [8, 37],
    [9, 38],
    [10, 39],
    [11, 40],
    [12, 40],
  ])('Wurf %i → mindestens %i Siegpunkte', (roll, points) => {
    expect(tasks(gameWithVictoryRoll(roll))).toEqual([{ area: 'victoryPoints', roll, points }]);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    expect(() => gameWithVictoryRoll(roll)).toThrow(RangeError);
  });
});

/** The Aufgaben of a new game with Ressourcen switched on: start roll, Siegpunktaufgabe roll 6, then the given Ressourcen roll. */
const tasksWithResourcesRoll = (roll) => tasks(newGame({ resources: true }, fixedDie(MICHA_STARTS, 6, roll)));

describe('Ressourcenaufgabe', () => {
  // Table from docs/spec.md, "Ressourcen": an even roll counts as the next lower odd one (Grundspiel-Regel).
  it.each([
    [1, 1, '2 Datteln'],
    [2, 1, '2 Datteln'],
    [3, 3, '2 Salz'],
    [4, 3, '2 Salz'],
    [5, 5, '2 Pfeffer'],
    [6, 5, '2 Pfeffer'],
    [7, 7, '1 Gold'],
    [8, 7, '1 Gold'],
    [9, 9, '1 Gold und 1 beliebige Ware'],
    [10, 9, '1 Gold und 1 beliebige Ware'],
    [11, 11, '3 beliebige Waren'],
    [12, 11, '3 beliebige Waren'],
  ])('Wurf %i gilt als %i → am Spielende %s besitzen', (roll, entry, goods) => {
    expect(tasksWithResourcesRoll(roll)).toEqual([
      { area: 'victoryPoints', roll: 6, points: 35 },
      { area: 'resources', roll, entry, goods },
    ]);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    expect(() => tasksWithResourcesRoll(roll)).toThrow(RangeError);
  });

  it.each([
    ['ausgeschaltet', { resources: false }],
    ['nicht angegeben', {}],
  ])('%s: keine Ressourcenaufgabe und kein Wurf dafür', (_, settings) => {
    // fixedDie fails when exhausted: a third roll would throw.
    const game = newGame(settings, fixedDie(MICHA_STARTS, 6));

    expect(tasks(game)).toEqual([{ area: 'victoryPoints', roll: 6, points: 35 }]);
  });

  it('wird nach Startspieler und Siegpunktaufgabe gewürfelt', () => {
    const game = newGame({ resources: true }, fixedDie(ANDY_STARTS, 12, 4));

    expect(game.startPlayer).toBe('andy');
    expect(tasks(game)).toEqual([
      { area: 'victoryPoints', roll: 12, points: 40 },
      { area: 'resources', roll: 4, entry: 3, goods: '2 Salz' },
    ]);
  });
});

/** The Aufgaben of a new game with only Räuber/Auslage switched on: start roll, Siegpunktaufgabe roll 6, then the given roll. */
const tasksWithRobberTableauRoll = (roll) => tasks(newGame({ robberTableau: true }, fixedDie(MICHA_STARTS, 6, roll)));

describe('Aufgabe Räuber/Auslage', () => {
  // Table from docs/spec.md, "Räuber/Auslage", and its reading under Further Notes: the roll counts as it falls.
  const BY_ROUND_9 = 'Partie endet spätestens in Runde 9 (Räuber höchstens auf der letzten Überfallkarte)';
  const TEN_CARDS = 'am Spielende mindestens 10 Stammeskarten ausgelegt';
  const TWELFTH_CARD =
    'Partie endet mit der 12. Stammeskarte spätestens in Runde 12, nicht durch den vierten Überfall (Räuber höchstens auf Salz (Karte 16))';
  const ELEVEN_CARDS = 'am Spielende mindestens 11 Stammeskarten ausgelegt';
  const BY_ROUND_11 = 'Partie endet spätestens in Runde 11 (Räuber höchstens auf Stammeserweiterung (Karte 15))';
  const TWELVE_CARDS = 'am Spielende mindestens 12 Stammeskarten ausgelegt';
  it.each([
    [1, BY_ROUND_9],
    [2, BY_ROUND_9],
    [3, TEN_CARDS],
    [4, TEN_CARDS],
    [5, TWELFTH_CARD],
    [6, TWELFTH_CARD],
    [7, ELEVEN_CARDS],
    [8, ELEVEN_CARDS],
    [9, BY_ROUND_11],
    [10, BY_ROUND_11],
    [11, TWELVE_CARDS],
    [12, TWELVE_CARDS],
  ])('Wurf %i → %s', (roll, condition) => {
    expect(tasksWithRobberTableauRoll(roll)).toEqual([
      { area: 'victoryPoints', roll: 6, points: 35 },
      { area: 'robberTableau', roll, condition },
    ]);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    expect(() => tasksWithRobberTableauRoll(roll)).toThrow(RangeError);
  });

  it.each([
    ['ausgeschaltet', { robberTableau: false }],
    ['nicht angegeben', {}],
  ])('%s: keine Aufgabe Räuber/Auslage und kein Wurf dafür', (_, settings) => {
    // fixedDie fails when exhausted: a third roll would throw.
    const game = newGame(settings, fixedDie(MICHA_STARTS, 6));

    expect(tasks(game)).toEqual([{ area: 'victoryPoints', roll: 6, points: 35 }]);
  });

  it('wird nach Startspieler, Siegpunktaufgabe und Ressourcen gewürfelt', () => {
    const game = newGame({ resources: true, robberTableau: true }, fixedDie(ANDY_STARTS, 12, 4, 7));

    expect(game.startPlayer).toBe('andy');
    expect(tasks(game)).toEqual([
      { area: 'victoryPoints', roll: 12, points: 40 },
      { area: 'resources', roll: 4, entry: 3, goods: '2 Salz' },
      { area: 'robberTableau', roll: 7, condition: 'am Spielende mindestens 11 Stammeskarten ausgelegt' },
    ]);
  });
});

describe('Übersicht vor Runde 1', () => {
  it.each([
    ['Micha', MICHA_STARTS, 'micha', 'michaStarts'],
    ['Andy', ANDY_STARTS, 'andy', 'andyStarts'],
  ])('%s beginnt: die neue Partie beginnt mit der Übersicht, sie nennt Startspieler und Siegpunktaufgabe', (_, start, starter, note) => {
    const game = newGame({}, fixedDie(start, 6));

    expect(currentStep(game)).toBe('overview');
    expect(nextAction(game)).toBe('startGame');
    expect(game.startPlayer).toBe(starter);
    expect(statusNote(game)).toBe(note);
    expect(tasks(game)).toEqual([{ area: 'victoryPoints', roll: 6, points: 35 }]);
    expect(shownRound(game)).toBe(1);
  });

  it.each([
    ['Micha', MICHA_STARTS],
    ['Andy', ANDY_STARTS],
  ])('%s beginnt: in der Übersicht ist noch kein Einsetzwurf gewürfelt und niemand setzt', (_, start) => {
    // fixedDie fails when exhausted: an Einsetzwurf while creating the game would throw.
    const game = newGame({}, fixedDie(start, 6));

    expect(game.andyPlacements).toEqual([]);
    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie(3))).toThrow();
    expect(() => applyAction(game, { type: 'endRound' }, fixedDie(3))).toThrow();
  });

  it('Andy beginnt: erst der Tipp in der Übersicht würfelt seinen ersten Einsetzwurf', () => {
    const game = applyAction(newGame({}, fixedDie(ANDY_STARTS, 6)), { type: 'startGame' }, fixedDie(2));

    expect(game.round).toBe(1);
    expect(currentStep(game)).toBe('micha');
    expect(game.andyPlacements).toEqual([{ roll: 2, edgeCard: { number: 3, name: 'Datteln' } }]);
  });

  it('Micha beginnt: der Tipp in der Übersicht startet Runde 1 ohne Würfelwurf', () => {
    // fixedDie() has no rolls: starting the game must not roll for Andy.
    const game = applyAction(newGame({}, fixedDie(MICHA_STARTS, 6)), { type: 'startGame' }, fixedDie());

    expect(game.round).toBe(1);
    expect(currentStep(game)).toBe('micha');
    expect(game.andyPlacements).toEqual([]);
  });

  it('nach dem Start gibt es keine Übersicht mehr', () => {
    const game = applyAction(newGame({}, fixedDie(MICHA_STARTS, 6)), { type: 'startGame' }, fixedDie());

    expect(() => applyAction(game, { type: 'startGame' }, fixedDie())).toThrow();
  });
});

describe('Aufgaben-Ansicht', () => {
  it('ist in jedem Schritt der Partie abrufbar, bleibt gleich und ändert den Zustand nicht', () => {
    const die = () => 9;
    let game = newGame({ resources: true }, fixedDie(ANDY_STARTS, 11, 8));
    const seenSteps = new Set();
    for (;;) {
      seenSteps.add(currentStep(game));
      const snapshot = structuredClone(game);

      expect(tasks(game)).toEqual([
        { area: 'victoryPoints', roll: 11, points: 40 },
        { area: 'resources', roll: 8, entry: 7, goods: '1 Gold' },
      ]);
      expect(game).toEqual(snapshot);

      if (!nextAction(game)) break;
      game = applyAction(game, { type: nextAction(game) }, die);
    }

    expect([...seenSteps].sort()).toEqual(['finalRaid', 'gameOver', 'micha', 'overview', 'raid', 'roundEnd']);
  });
});

describe('Zustand', () => {
  it('übersteht in der Übersicht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = newGame({}, fixedDie(ANDY_STARTS, 3));
    const copy = JSON.parse(JSON.stringify(game));

    expect(copy).toEqual(game);
    expect(currentStep(copy)).toBe('overview');
    expect(tasks(copy)).toEqual([{ area: 'victoryPoints', roll: 3, points: 32 }]);
  });
});
