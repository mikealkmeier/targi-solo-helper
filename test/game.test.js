import { describe, expect, it } from 'vitest';
import { andyRoll, applyAction, currentPhase, currentStep, newGame, nextAction, statusNote } from '../src/game.js';
import { edgeCardForRoll } from '../src/rules.js';
import { ANDY_STARTS, MICHA_STARTS, constantDie, fixedDie, nextButtonAction, startedGame } from './helpers.js';

/** Taps „Gesetzt“ until the round's placements are done, recording what each tap changed. */
function playPlacements(game, die) {
  const taps = [];
  while (currentStep(game) === 'micha') {
    const before = game;
    game = applyAction(game, { type: 'michaPlaces' }, die);
    taps.push({
      micha: game.michaPlaced - before.michaPlaced,
      andy: game.andyPlacements.length - before.andyPlacements.length,
    });
  }
  return { game, taps };
}

/** Ends the round after all placements and pays the Überfall if one is due. */
function finishRound(game, die) {
  game = applyAction(playPlacements(game, die).game, { type: 'endRound' }, die);
  return nextAction(game) === 'raidPaid' ? applyAction(game, { type: 'raidPaid' }, die) : game;
}

/** Micha starts; all 12 rounds are played and ended, the fourth Überfall is paid. */
function playToGameOver() {
  const die = constantDie(9);
  let game = startedGame(MICHA_STARTS);
  for (let i = 0; i < 12; i++) game = finishRound(game, die);
  return game;
}

const MICHA_THEN_ANDY = { micha: 1, andy: 1 };
const MICHA_ONLY = { micha: 1, andy: 0 };

describe('Startspieler', () => {
  it.each([2, 4, 6, 8, 10, 12])('gerader Wurf %i → Micha beginnt', (roll) => {
    expect(newGame({}, fixedDie(roll, 6)).startPlayer).toBe('micha');
  });

  it.each([1, 3, 5, 7, 9, 11])('ungerader Wurf %i → Andy beginnt', (roll) => {
    expect(newGame({}, fixedDie(roll, 6)).startPlayer).toBe('andy');
  });
});

describe('Setzablauf', () => {
  it('Micha beginnt: ein Tipp setzt Michas Targi und würfelt gleich für Andy', () => {
    const game = applyAction(startedGame(MICHA_STARTS), { type: 'michaPlaces' }, fixedDie(5));

    expect(game.michaPlaced).toBe(1);
    expect(game.andyPlacements).toEqual([{ roll: 5, edgeCard: { number: 6, name: 'Pfeffer' } }]);
    expect(currentStep(game)).toBe('micha');
  });

  it('Micha beginnt: Runde 1 beginnt ohne Einsetzwurf', () => {
    expect(startedGame(MICHA_STARTS).andyPlacements).toEqual([]);
  });

  it('Andy beginnt: Runde 1 beginnt mit seinem ersten Einsetzwurf', () => {
    const game = startedGame(ANDY_STARTS, 2);

    expect(game.andyPlacements).toEqual([{ roll: 2, edgeCard: { number: 2, name: 'Datteln' } }]);
    expect(currentStep(game)).toBe('micha');
  });

  it('Micha beginnt: drei Tipps, jeder mit Andys Wurf, dann Rundenende', () => {
    const { game, taps } = playPlacements(startedGame(MICHA_STARTS), fixedDie(2, 6, 11));

    expect(taps).toEqual([MICHA_THEN_ANDY, MICHA_THEN_ANDY, MICHA_THEN_ANDY]);
    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 7, 14]);
    expect(currentStep(game)).toBe('roundEnd');
  });

  it('Andy beginnt: Michas dritter Tipp führt ohne weiteren Wurf zum Rundenende', () => {
    // fixedDie fails when exhausted: a fourth roll would throw.
    const { game, taps } = playPlacements(startedGame(ANDY_STARTS, 2), fixedDie(6, 11));

    expect(taps).toEqual([MICHA_THEN_ANDY, MICHA_THEN_ANDY, MICHA_ONLY]);
    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 7, 14]);
    expect(currentStep(game)).toBe('roundEnd');
  });

  it('Andy hat keine eigene Aktion mehr', () => {
    const game = startedGame(MICHA_STARTS);

    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(3))).toThrow();
    const afterTap = applyAction(game, { type: 'michaPlaces' }, fixedDie(3));
    expect(() => applyAction(afterTap, { type: 'andyPlaces' }, fixedDie(3))).toThrow();
  });

  it('nach je 3 Targi kann niemand mehr setzen', () => {
    const { game } = playPlacements(startedGame(MICHA_STARTS), constantDie(4));

    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(4))).toThrow();
  });
});

describe('Runden', () => {
  it('die Partie beginnt in Runde 1', () => {
    expect(startedGame(MICHA_STARTS).round).toBe(1);
  });

  it('Runde beenden zählt weiter, wechselt den Startspieler und Andy würfelt gleich seinen ersten Wurf', () => {
    const { game } = playPlacements(startedGame(MICHA_STARTS), constantDie(4));
    const next = applyAction(game, { type: 'endRound' }, fixedDie(12));

    expect(next.round).toBe(2);
    expect(next.startPlayer).toBe('andy');
    expect(next.michaPlaced).toBe(0);
    expect(next.andyPlacements).toEqual([{ roll: 12, edgeCard: { number: 15, name: 'Salz' } }]);
    expect(currentStep(next)).toBe('micha');
  });

  it('beginnt Micha die neue Runde, wird beim Rundenwechsel nicht gewürfelt', () => {
    const { game } = playPlacements(startedGame(ANDY_STARTS, 4), constantDie(4));
    const next = applyAction(game, { type: 'endRound' }, fixedDie());

    expect(next.startPlayer).toBe('micha');
    expect(next.andyPlacements).toEqual([]);
    expect(currentStep(next)).toBe('micha');
  });

  it('der Startspieler wechselt nach jeder Runde', () => {
    const die = constantDie(7);
    let game = startedGame(ANDY_STARTS, 7);
    const startPlayers = [];
    for (let i = 0; i < 4; i++) {
      startPlayers.push(game.startPlayer);
      game = finishRound(game, die);
    }

    expect(startPlayers).toEqual(['andy', 'micha', 'andy', 'micha']);
    expect(game.round).toBe(5);
  });

  it('die Runde lässt sich erst nach je 3 Targi beenden', () => {
    const game = startedGame(MICHA_STARTS);

    expect(() => applyAction(game, { type: 'endRound' }, fixedDie())).toThrow();
  });

  // Regression #27: the game ran 15 rounds although the fourth Überfall ends it before round 13.
  it('nach Runde 12 und dem vierten Überfall ist die Partie zu Ende, keine Runde mit Einsetzen beginnt', () => {
    const die = constantDie(9);
    let game = startedGame(MICHA_STARTS);
    for (let i = 0; i < 11; i++) game = finishRound(game, die);
    expect(game.round).toBe(12);
    expect(currentStep(game)).toBe('micha');

    // fixedDie() has no rolls: neither ending the last round nor the last Überfall may roll for Andy.
    game = applyAction(playPlacements(game, die).game, { type: 'endRound' }, fixedDie());
    expect(currentStep(game)).toBe('finalRaid');
    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie())).toThrow();

    game = applyAction(game, { type: 'raidPaid' }, fixedDie());

    expect(currentStep(game)).toBe('checklist');
    expect(game.andyPlacements).toEqual([]);
    expect(() => applyAction(game, { type: 'raidPaid' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'endRound' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'michaPlaces' }, fixedDie())).toThrow();
    expect(() => applyAction(game, { type: 'andyPlaces' }, fixedDie(9))).toThrow();
    expect(nextAction(game)).toBe('evaluate');
  });
});

describe('Schritt und nächste Aktion', () => {
  it('nennt je Schritt die Aktion, die weiterführt', () => {
    let game = startedGame(MICHA_STARTS);
    expect(nextAction(game)).toBe('michaPlaces');

    game = applyAction(game, { type: 'michaPlaces' }, fixedDie(5));
    expect(nextAction(game)).toBe('michaPlaces');

    game = playPlacements(game, constantDie(5)).game;
    expect(nextAction(game)).toBe('endRound');
  });

  it.each([
    ['Micha', MICHA_STARTS],
    ['Andy', ANDY_STARTS],
  ])('%s beginnt: über zwei Runden ist nie Andys Schritt dran', (_, start) => {
    const die = constantDie(3);
    let game = startedGame(start, 3);
    const steps = new Set([currentStep(game)]);
    for (let i = 0; i < 2 * 4; i++) {
      game = applyAction(game, { type: nextAction(game) }, die);
      steps.add(currentStep(game));
    }

    expect([...steps].sort()).toEqual(['micha', 'roundEnd']);
  });
});

// Regression #15: the reminder sat in its own box above the button and pushed it off screen.
describe('zweite Zeile der Statuszeile', () => {
  it('am Rundenende erinnert sie, Andys Karten abzuwerfen', () => {
    const { game } = playPlacements(startedGame(MICHA_STARTS), constantDie(4));

    expect(statusNote(game)).toBe('discardAndyCards');
  });

  it.each([
    ['Micha', MICHA_STARTS, 'michaStarts'],
    ['Andy', ANDY_STARTS, 'andyStarts'],
  ])('beim Setzen nennt sie den Startspieler: %s', (_, start, note) => {
    let game = startedGame(start, 4);
    const notes = new Set([statusNote(game)]);
    while (currentStep(game) === 'micha') {
      game = applyAction(game, { type: 'michaPlaces' }, constantDie(4));
      if (currentStep(game) === 'micha') notes.add(statusNote(game));
    }

    expect([...notes]).toEqual([note]);
  });

  it('nach dem Rundenende nennt sie wieder den Startspieler der neuen Runde', () => {
    const { game } = playPlacements(startedGame(MICHA_STARTS), constantDie(4));

    expect(statusNote(applyAction(game, { type: 'endRound' }, constantDie(4)))).toBe('andyStarts');
  });

  it('bei Spielende ist sie leer', () => {
    const game = playToGameOver();

    expect(currentStep(game)).toBe('checklist');
    expect(statusNote(game)).toBeNull();
  });
});

describe('Andys Wurf in der Anzeige', () => {
  it('vor Andys erstem Wurf der Runde gibt es keinen', () => {
    expect(andyRoll(startedGame(MICHA_STARTS))).toBeNull();
  });

  it('nach Michas Tipp: Andys Wurf, der wievielte von 3, frisch gewürfelt', () => {
    let game = startedGame(MICHA_STARTS);
    game = applyAction(game, { type: 'michaPlaces' }, fixedDie(5));
    game = applyAction(game, { type: 'michaPlaces' }, fixedDie(5));

    expect(andyRoll(game)).toEqual({
      roll: 5,
      edgeCard: { number: 6, name: 'Pfeffer' },
      nth: 2,
      of: 3,
      justRolled: true,
    });
  });

  it('Andy beginnt: der erste Wurf der Partie ist frisch', () => {
    expect(andyRoll(startedGame(ANDY_STARTS, 7))).toMatchObject({ nth: 1, justRolled: true });
  });

  it('Micha beginnt: Michas dritter Tipp bringt Andys dritten Wurf, frisch zum Rundenende', () => {
    const { game } = playPlacements(startedGame(MICHA_STARTS), fixedDie(1, 2, 3));

    expect(currentStep(game)).toBe('roundEnd');
    expect(andyRoll(game)).toMatchObject({ roll: 3, nth: 3, justRolled: true });
  });

  it('Andy beginnt: zum Rundenende ist Andys dritter Wurf nicht mehr frisch', () => {
    const { game } = playPlacements(startedGame(ANDY_STARTS, 1), fixedDie(2, 3));

    expect(currentStep(game)).toBe('roundEnd');
    expect(andyRoll(game)).toMatchObject({ roll: 3, nth: 3, justRolled: false });
  });

  it('nach der letzten Runde ist kein Wurf mehr frisch', () => {
    const game = playToGameOver();

    expect(currentStep(game)).toBe('checklist');
    expect(andyRoll(game)?.justRolled ?? false).toBe(false);
  });
});

/** Micha starts and taps once: Andy rolls the given number. */
const afterFirstTap = (roll) =>
  applyAction(startedGame(MICHA_STARTS), { type: 'michaPlaces' }, fixedDie(roll));

describe('Einsetzwurf', () => {
  it('Wurf 5 zeigt Karte 6, Pfeffer', () => {
    expect(afterFirstTap(5).andyPlacements).toEqual([{ roll: 5, edgeCard: { number: 6, name: 'Pfeffer' } }]);
  });

  // Table from docs/spec.md, "Einsetzwurf → Randkarte". The table alone: on the
  // Räuber's card Andy moves on (#29, see board.test.js).
  it.each([
    [1, 1, 'Adliger'],
    [2, 2, 'Datteln'],
    [3, 3, 'Salz'],
    [4, 5, 'Händler'],
    [5, 6, 'Pfeffer'],
    [6, 7, 'Datteln'],
    [7, 9, 'Fata Morgana'],
    [8, 10, 'Silberschmied'],
    [9, 11, 'Pfeffer'],
    [10, 13, 'Karawane'],
    [11, 14, 'Stammeserweiterung'],
    [12, 15, 'Salz'],
  ])('Wurf %i → Karte %i, %s', (roll, number, name) => {
    expect(edgeCardForRoll(roll)).toEqual({ number, name });
  });

  it('mehrere Einsetzwürfe werden der Reihe nach festgehalten', () => {
    let game = startedGame(ANDY_STARTS, 2);
    game = applyAction(game, { type: 'michaPlaces' }, fixedDie(12));

    expect(game.andyPlacements.map((p) => p.edgeCard.number)).toEqual([2, 15]);
  });

  // Regression #10: rolls 10–12 pointed one card too low, roll 10 onto a corner (corner 12 since #70).
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('Wurf %i landet nicht auf einer Ecke', (roll) => {
    expect([4, 8, 12, 16]).not.toContain(afterFirstTap(roll).andyPlacements.at(-1).edgeCard.number);
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    expect(() => afterFirstTap(roll)).toThrow(RangeError);
  });
});

describe('Zustand', () => {
  it('übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = afterFirstTap(7);

    expect(JSON.parse(JSON.stringify(game))).toEqual(game);
  });

  it('ändert den Ausgangszustand nicht', () => {
    const game = startedGame(MICHA_STARTS);
    const snapshot = structuredClone(game);
    applyAction(game, { type: 'michaPlaces' }, fixedDie(3));

    expect(game).toEqual(snapshot);
  });
});

// #86: the three phases of a Partie (GLOSSARY.md), named in the code as in the glossary.
describe('Phase der Partie', () => {
  it('über eine ganze Partie: Übersicht ist Vorbereitung, Überfälle, Setzen und Rundenende sind Rundenablauf, danach Spielende', () => {
    const die = constantDie(9);
    let game = newGame({}, fixedDie(MICHA_STARTS, 6));
    const phases = new Map([[currentStep(game), currentPhase(game)]]);
    while (nextButtonAction(game)) {
      game = applyAction(game, nextButtonAction(game), die);
      phases.set(currentStep(game), currentPhase(game));
    }

    expect(Object.fromEntries(phases)).toEqual({
      overview: 'preparation',
      micha: 'roundPlay',
      roundEnd: 'roundPlay',
      raid: 'roundPlay',
      finalRaid: 'roundPlay',
      checklist: 'gameEnd',
      result: 'gameEnd',
    });
  });
});
