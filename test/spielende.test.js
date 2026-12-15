// #6: Spielende and Ergebnis. Micha ends the game after the last round or with his
// twelfth Stammeskarte, enters his Siegpunkte, ticks the further Aufgaben, and the
// app shows Sieg or Niederlage.
import { describe, expect, it } from 'vitest';
import {
  applyAction,
  canEndWithTwelfthCard,
  checklist,
  currentPhase,
  currentStep,
  newGame,
  nextAction,
  result,
  roundBonus,
  shownRound,
  statusNote,
  victoryTask,
} from '../src/game.js';
import { MICHA_STARTS, constantDie, fixedDie, startedGame } from './helpers.js';

const die = constantDie(9);

/** Plays until the Rundenende of the given round; pays every Überfall on the way. */
function playToRoundEnd(game, round) {
  while (!(currentStep(game) === 'roundEnd' && game.round === round)) {
    game = applyAction(game, { type: nextAction(game) }, die);
  }
  return game;
}

/** Plays every round and pays the fourth Überfall. */
function playToLastRoundEnd(game) {
  while (currentStep(game) !== 'checklist') game = applyAction(game, { type: nextAction(game) }, die);
  return game;
}

describe('Spielende mit der zwölften Stammeskarte', () => {
  it('ist im Schritt Rundenende möglich und führt zur Checkliste „Partie zu Ende“ in der Phase Spielende', () => {
    const game = applyAction(playToRoundEnd(startedGame(MICHA_STARTS), 9), { type: 'twelfthCard' }, die);

    expect(currentStep(game)).toBe('checklist');
    expect(currentPhase(game)).toBe('gameEnd');
    expect(shownRound(game)).toBeNull();
  });

  it.each([
    [9, 3],
    [1, 11],
    [12, 0],
  ])('in Runde %i bringt sie einen Rundenbonus von %i', (round, bonus) => {
    const game = applyAction(playToRoundEnd(startedGame(MICHA_STARTS), round), { type: 'twelfthCard' }, die);

    expect(roundBonus(game)).toBe(bonus);
  });

  it('ist nur im Schritt Rundenende möglich, nicht beim Setzen, im Überfall oder in der Übersicht', () => {
    const overview = newGame({}, fixedDie(MICHA_STARTS, 6));
    const placing = startedGame(MICHA_STARTS);
    const raid = applyAction(playToRoundEnd(placing, 3), { type: 'endRound' }, die);

    expect(currentStep(overview)).toBe('overview');
    expect(currentStep(raid)).toBe('raid');
    for (const game of [overview, placing, raid]) {
      expect(canEndWithTwelfthCard(game)).toBe(false);
      expect(() => applyAction(game, { type: 'twelfthCard' }, die)).toThrow();
    }
    expect(canEndWithTwelfthCard(playToRoundEnd(placing, 3))).toBe(true);
  });

  it('würfelt nicht für Andy', () => {
    const atRoundEnd = playToRoundEnd(startedGame(MICHA_STARTS), 1);
    const game = applyAction(atRoundEnd, { type: 'twelfthCard' }, () => {
      throw new Error('rolled');
    });

    expect(game.andyPlacements).toEqual(atRoundEnd.andyPlacements);
  });
});

describe('Spielende nach der letzten Runde', () => {
  it('nach dem vierten Überfall: Checkliste „Partie zu Ende“ ohne Rundenbonus', () => {
    const game = playToLastRoundEnd(startedGame(MICHA_STARTS));

    expect(currentPhase(game)).toBe('gameEnd');
    expect(roundBonus(game)).toBe(0);
  });

  it('die zwölfte Stammeskarte ist dann nicht mehr möglich', () => {
    const game = playToLastRoundEnd(startedGame(MICHA_STARTS));

    expect(() => applyAction(game, { type: 'twelfthCard' }, die)).toThrow();
  });
});

/**
 * Every area and the Hindernis on: Siegpunktaufgabe 34 (roll 5), Ressourcen
 * „2 Datteln“, Räuber/Auslage „mindestens 10 Stammeskarten“, Reihen
 * „mindestens 1 Reihe verschieden“, Hindernis 1. Micha starts.
 */
const fullGame = () =>
  applyAction(
    newGame(
      { resources: true, robberTableau: true, rows: true, hindrance: true },
      fixedDie(MICHA_STARTS, 5, 1, 3, 1, 1),
    ),
    { type: 'startGame' },
    fixedDie(),
  );

/** Ends the full game with the twelfth Stammeskarte at the end of round 9: Rundenbonus 3. */
const endedInRound9 = () => applyAction(playToRoundEnd(fullGame(), 9), { type: 'twelfthCard' }, die);

const ALL_FURTHER = ['resources', 'robberTableau', 'rows'];

const evaluate = (game, victoryPoints, fulfilled) =>
  applyAction(game, { type: 'evaluate', victoryPoints, fulfilled }, die);

describe('Checkliste am Spielende', () => {
  it('nennt nur die weiteren Aufgaben, nicht die Siegpunktaufgabe und nicht das Hindernis', () => {
    expect(checklist(endedInRound9()).map((task) => task.area)).toEqual(ALL_FURTHER);
  });

  it('weiter geht es mit „Auswerten“; die zweite Zeile der Statuszeile ist leer', () => {
    const game = endedInRound9();

    expect(nextAction(game)).toBe('evaluate');
    expect(statusNote(game)).toBeNull();
  });

  it('ist vor dem Spielende leer', () => {
    expect(checklist(fullGame())).toEqual([]);
  });
});

describe('Ergebnis', () => {
  it('Sieg mit Rundenbonus: 31 + 3 erreicht genau die Siegpunktaufgabe 34, alle weiteren Aufgaben abgehakt', () => {
    const game = evaluate(endedInRound9(), 31, ALL_FURTHER);

    expect(currentStep(game)).toBe('result');
    expect(currentPhase(game)).toBe('gameEnd');
    expect(nextAction(game)).toBeNull();
    expect(result(game)).toEqual({
      victory: true,
      victoryPoints: 31,
      roundBonus: 3,
      total: 34,
      tasks: [
        { area: 'victoryPoints', roll: 5, points: 34, fulfilled: true },
        { area: 'resources', roll: 1, entry: 1, goods: '2 Datteln', fulfilled: true },
        { area: 'robberTableau', roll: 3, condition: 'mindestens 10 Stammeskarten ausgelegt', fulfilled: true },
        { area: 'rows', roll: 1, condition: 'mindestens 1 Reihe verschieden', fulfilled: true },
      ],
    });
  });

  it('Niederlage knapp an der Siegpunktgrenze: 30 + 3 ist einer zu wenig', () => {
    const game = evaluate(endedInRound9(), 30, ALL_FURTHER);

    expect(result(game).victory).toBe(false);
    expect(result(game).tasks[0].fulfilled).toBe(false);
  });

  it('Niederlage, wenn eine weitere Aufgabe nicht abgehakt ist, trotz genug Siegpunkten', () => {
    const game = evaluate(endedInRound9(), 50, ['resources', 'rows']);

    expect(result(game).victory).toBe(false);
    expect(result(game).tasks.map((task) => task.fulfilled)).toEqual([true, true, false, true]);
  });

  it('nach der letzten Runde zählen die Siegpunkte ohne Rundenbonus', () => {
    const atEnd = playToLastRoundEnd(fullGame());

    expect(result(evaluate(atEnd, 34, ALL_FURTHER))).toMatchObject({ victory: true, roundBonus: 0 });
    expect(result(evaluate(atEnd, 33, ALL_FURTHER))).toMatchObject({ victory: false, roundBonus: 0 });
  });

  it('ohne weitere Aufgaben entscheidet nur die Siegpunktaufgabe', () => {
    const game = playToLastRoundEnd(startedGame(MICHA_STARTS));

    expect(checklist(game)).toEqual([]);
    expect(result(evaluate(game, 35, [])).victory).toBe(true);
  });

  it('die Siegpunktaufgabe ist in jeder Partie dabei, auch ohne weitere Bereiche', () => {
    expect(victoryTask(fullGame())).toEqual({ area: 'victoryPoints', roll: 5, points: 34 });
    expect(victoryTask(startedGame(MICHA_STARTS))).toEqual({ area: 'victoryPoints', roll: 6, points: 35 });
  });

  it('gibt es erst nach „Auswerten“', () => {
    expect(result(endedInRound9())).toBeNull();
  });

  it('übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert', () => {
    const game = evaluate(endedInRound9(), 31, ['rows']);

    expect(JSON.parse(JSON.stringify(game))).toEqual(game);
  });

  it.each([
    ['ohne Siegpunkte', undefined, []],
    ['mit negativen Siegpunkten', -1, []],
    ['mit Siegpunkten als Bruch', 2.5, []],
    ['mit einer Aufgabe, die nicht in der Checkliste steht', 40, ['victoryPoints']],
  ])('„Auswerten“ %s ist nicht möglich', (_, victoryPoints, fulfilled) => {
    expect(() => evaluate(endedInRound9(), victoryPoints, fulfilled)).toThrow();
  });

  it('„Auswerten“ ist vor dem Spielende nicht möglich', () => {
    expect(() => evaluate(playToRoundEnd(fullGame(), 9), 40, ALL_FURTHER)).toThrow();
  });
});
