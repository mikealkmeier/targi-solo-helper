import { describe, expect, it } from 'vitest';
import { applyAction, hindrance, newGame, nextAction, tasks } from '../src/game.js';
import { ANDY_STARTS, MICHA_STARTS, fixedDie } from './helpers.js';

/** A new game with only the Hindernis switched on: start roll, Siegpunktaufgabe roll 6, then the given Hindernis roll. */
const gameWithHindranceRoll = (roll) => newGame({ hindrance: true }, fixedDie(MICHA_STARTS, 6, roll));

describe('Hindernis', () => {
  // Table from docs/spec.md, "Hindernis": an even roll counts as the next lower odd one (Grundspiel-Regel).
  const NO_STARTING_GOODS = 'ohne die üblichen Startwaren beginnen, nur mit den 4 Siegpunkten';
  const SECOND_RAID_TWICE = 'den zweiten Überfall doppelt bezahlen';
  const NOT_OPPOSITE_ROBBER = 'keine eigene Targi-Figur gegenüber dem Räuber einsetzen';
  const FIRST_CARD_FACE_DOWN = 'die erste ausgelegte Stammeskarte verliert ihre Fähigkeit (umdrehen)';
  const EXTRA_PER_RAID = 'bei jedem Überfall 1 Siegpunkt oder 1 Ware zusätzlich abgeben, jedes Mal frei wählbar';
  const ROW_BONUS_LESS = 'am Spielende bringt jede Reihe mit Bonuspunkten 1 Punkt weniger';
  it.each([
    [1, 1, NO_STARTING_GOODS],
    [2, 1, NO_STARTING_GOODS],
    [3, 3, SECOND_RAID_TWICE],
    [4, 3, SECOND_RAID_TWICE],
    [5, 5, NOT_OPPOSITE_ROBBER],
    [6, 5, NOT_OPPOSITE_ROBBER],
    [7, 7, FIRST_CARD_FACE_DOWN],
    [8, 7, FIRST_CARD_FACE_DOWN],
    [9, 9, EXTRA_PER_RAID],
    [10, 9, EXTRA_PER_RAID],
    [11, 11, ROW_BONUS_LESS],
    [12, 11, ROW_BONUS_LESS],
  ])('Wurf %i gilt als %i → %s', (roll, entry, effect) => {
    expect(hindrance(gameWithHindranceRoll(roll))).toEqual({ roll, entry, effect });
  });

  it.each([0, 13, 2.5])('ein Würfel außerhalb 1–12 (%s) wird abgelehnt', (roll) => {
    expect(() => gameWithHindranceRoll(roll)).toThrow(RangeError);
  });

  it.each([
    ['ausgeschaltet', { hindrance: false }],
    ['nicht angegeben', {}],
  ])('%s: kein Hindernis und kein Wurf dafür', (_, settings) => {
    // fixedDie fails when exhausted: a third roll would throw.
    const game = newGame(settings, fixedDie(MICHA_STARTS, 6));

    expect(hindrance(game)).toBeNull();
  });

  it('zählt nicht zu den Aufgaben, die am Spielende geprüft werden', () => {
    const game = gameWithHindranceRoll(5);

    expect(tasks(game)).toEqual([{ area: 'victoryPoints', roll: 6, points: 35 }]);
  });

  it('wird nach Startspieler, Siegpunktaufgabe, Ressourcen, Räuber/Auslage und Reihen gewürfelt', () => {
    const game = newGame(
      { resources: true, robberTableau: true, rows: true, hindrance: true },
      fixedDie(ANDY_STARTS, 12, 4, 7, 9, 10),
    );

    expect(game.startPlayer).toBe('andy');
    expect(tasks(game).map((task) => [task.area, task.roll])).toEqual([
      ['victoryPoints', 12],
      ['resources', 4],
      ['robberTableau', 7],
      ['rows', 9],
    ]);
    expect(hindrance(game)).toEqual({ roll: 10, entry: 9, effect: EXTRA_PER_RAID });
  });

  it('bleibt in jedem Schritt der Partie gleich, Ansehen ändert den Zustand nicht', () => {
    const die = () => 9;
    let game = newGame({ hindrance: true }, fixedDie(ANDY_STARTS, 11, 4));
    for (;;) {
      const snapshot = structuredClone(game);

      expect(hindrance(game)).toEqual({ roll: 4, entry: 3, effect: SECOND_RAID_TWICE });
      expect(game).toEqual(snapshot);

      if (!nextAction(game)) break;
      game = applyAction(game, { type: nextAction(game) }, die);
    }
  });

  it('übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = gameWithHindranceRoll(8);

    expect(JSON.parse(JSON.stringify(game))).toEqual(game);
  });
});
