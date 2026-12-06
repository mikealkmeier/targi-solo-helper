import { describe, expect, it } from 'vitest';
import { applyAction, boardPlan, currentStep, newGame, nextAction, shownRound, statusNote } from '../src/game.js';
import { ANDY_STARTS, MICHA_STARTS, constantDie, fixedDie } from './helpers.js';

const robberCardsOn = (plan) => plan.filter((cell) => cell.robber).map((cell) => cell.card);
const andyCardsOn = (plan) => plan.filter((cell) => cell.andyMark).map((cell) => cell.card);

/** Plays on (paying any Überfall on the way) until all Targi of `round` are placed, at its round end. */
function playUntilRoundEnd(game, round, die = constantDie(9)) {
  while (!(game.round === round && currentStep(game) === 'roundEnd')) {
    game = applyAction(game, { type: nextAction(game) }, die);
  }
  return game;
}

/**
 * The start roll for a game in which `starter` starts the given round. The start
 * player alternates, so in even rounds the other player starts round 1.
 */
function startRollFor(starter, round) {
  const startsOddRounds = round % 2 === 1;
  return (starter === 'micha') === startsOddRounds ? MICHA_STARTS : ANDY_STARTS;
}

/** A new game in which `starter` starts the given round; Andy rolls 9 if he starts round 1. */
const gameWithStarter = (starter, round) => newGame({}, fixedDie(startRollFor(starter, round), 9));

const BOTH_STARTERS = [
  ['Micha', 'micha'],
  ['Andy', 'andy'],
];

describe('Überfall', () => {
  // Round, corner of its Überfall, the Räuber's card once it is paid.
  const RAIDS = [
    [4, 5, 6],
    [7, 9, 10],
    [10, 13, 14],
  ];
  const RAIDS_BY_STARTER = RAIDS.flatMap((raid) => BOTH_STARTERS.map((starter) => [...raid, ...starter]));

  it.each(RAIDS_BY_STARTER)(
    'Runde %i: nach „Runde beenden“ kommt der Überfall mit dem Räuber auf Ecke %i, ohne Einsetzwurf (%s beginnt)',
    (round, corner, _card, _name, starter) => {
      const game = playUntilRoundEnd(gameWithStarter(starter, round), round - 1);

      // fixedDie() has no rolls: ending the round must not roll for Andy.
      const raid = applyAction(game, { type: 'endRound' }, fixedDie());

      expect(raid.round).toBe(round);
      expect(raid.startPlayer).toBe(starter);
      expect(currentStep(raid)).toBe('raid');
      expect(nextAction(raid)).toBe('raidPaid');
      expect(raid.andyPlacements).toEqual([]);
      expect(robberCardsOn(boardPlan(raid))).toEqual([corner]);
      expect(andyCardsOn(boardPlan(raid))).toEqual([]);
    },
  );

  it.each(RAIDS_BY_STARTER)(
    'Runde %i: nach „Überfall bezahlt“ zieht der Räuber von Ecke %i auf Karte %i, die Runde beginnt (%s beginnt)',
    (round, _corner, card, _name, starter) => {
      let game = playUntilRoundEnd(gameWithStarter(starter, round), round - 1);
      game = applyAction(game, { type: 'endRound' }, fixedDie());

      // W12 5 → Karte 7, never the Räuber's card in rounds 4, 7 and 10. fixedDie fails if Micha's round rolls.
      game = applyAction(game, { type: 'raidPaid' }, starter === 'andy' ? fixedDie(5) : fixedDie());

      expect(currentStep(game)).toBe('micha');
      expect(robberCardsOn(boardPlan(game))).toEqual([card]);
      expect(game.andyPlacements).toEqual(
        starter === 'andy' ? [{ roll: 5, edgeCard: { number: 7, name: 'Pfeffer' } }] : [],
      );
    },
  );

  it.each(BOTH_STARTERS)('nur zu Beginn der Runden 4, 7 und 10 und nach Runde 12 kommt ein Überfall (%s beginnt Runde 1)', (_, starter) => {
    let game = gameWithStarter(starter, 1);
    const raidsAfterRound = [];
    for (let round = 1; round <= 12; round++) {
      game = applyAction(playUntilRoundEnd(game, round), { type: 'endRound' }, constantDie(9));
      if (nextAction(game) === 'raidPaid') {
        raidsAfterRound.push(round);
        game = applyAction(game, { type: 'raidPaid' }, constantDie(9));
      }
    }

    expect(raidsAfterRound).toEqual([3, 6, 9, 12]);
    expect(currentStep(game)).toBe('gameOver');
  });

  it.each(BOTH_STARTERS)('%s beginnt Runde 1: nach Runde 12 kommt der letzte Überfall mit dem Räuber auf Karte 1, dann Spielende', (_, starter) => {
    let game = playUntilRoundEnd(gameWithStarter(starter, 1), 12);
    game = applyAction(game, { type: 'endRound' }, fixedDie());

    expect(currentStep(game)).toBe('finalRaid');
    expect(nextAction(game)).toBe('raidPaid');
    expect(robberCardsOn(boardPlan(game))).toEqual([1]);
    expect(andyCardsOn(boardPlan(game))).toEqual([]);

    game = applyAction(game, { type: 'raidPaid' }, fixedDie());

    expect(currentStep(game)).toBe('gameOver');
    expect(nextAction(game)).toBeNull();
  });

  it('der Zustand im Überfall übersteht eine JSON-Hin-und-Rück-Umwandlung', () => {
    let game = playUntilRoundEnd(newGame({}, fixedDie(MICHA_STARTS)), 3);
    game = applyAction(game, { type: 'endRound' }, constantDie(9));
    const copy = JSON.parse(JSON.stringify(game));

    expect(copy).toEqual(game);
    expect(currentStep(copy)).toBe('raid');
  });
});

describe('Statuszeile und Rundenanzeige beim Überfall', () => {
  it.each([
    ['Micha', 'micha', 4, 'michaStarts'],
    ['Andy', 'andy', 4, 'andyStarts'],
    ['Micha', 'micha', 13, 'michaStarts'],
    ['Andy', 'andy', 13, 'andyStarts'],
  ])('%s beginnt Runde %i: die zweite Zeile nennt den Startspieler', (_, starter, round, note) => {
    let game = playUntilRoundEnd(gameWithStarter(starter, round), round - 1);
    game = applyAction(game, { type: 'endRound' }, fixedDie());

    expect(nextAction(game)).toBe('raidPaid');
    expect(statusNote(game)).toBe(note);
  });

  it('beim Überfall in Runde 4 zeigt die Rundenanzeige Runde 4', () => {
    let game = playUntilRoundEnd(newGame({}, fixedDie(MICHA_STARTS)), 3);
    game = applyAction(game, { type: 'endRound' }, constantDie(9));

    expect(shownRound(game)).toBe(4);
  });

  it('beim letzten Überfall und danach zeigt die Rundenanzeige keine Runde mehr (Spielende)', () => {
    let game = playUntilRoundEnd(newGame({}, fixedDie(MICHA_STARTS)), 12);
    expect(shownRound(game)).toBe(12);

    game = applyAction(game, { type: 'endRound' }, constantDie(9));
    expect(currentStep(game)).toBe('finalRaid');
    expect(shownRound(game)).toBeNull();

    game = applyAction(game, { type: 'raidPaid' }, constantDie(9));
    expect(shownRound(game)).toBeNull();
  });
});
