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
    let game = newGame({}, fixedDie(ANDY_STARTS, 11));
    const seenSteps = new Set();
    for (;;) {
      seenSteps.add(currentStep(game));
      const snapshot = structuredClone(game);

      expect(tasks(game)).toEqual([{ area: 'victoryPoints', roll: 11, points: 40 }]);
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
