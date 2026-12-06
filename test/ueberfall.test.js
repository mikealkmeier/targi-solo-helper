import { describe, expect, it } from 'vitest';
import { applyAction, boardPlan, currentStep, newGame, nextAction, shownRound, statusNote } from '../src/game.js';
import { ANDY_STARTS, MICHA_STARTS, constantDie, fixedDie } from './helpers.js';

const robberCardsOn = (plan) => plan.filter((cell) => cell.robber).map((cell) => cell.card);
const andyCardsOn = (plan) => plan.filter((cell) => cell.andyMark).map((cell) => cell.card);

/** Taps „Gesetzt“ until the round's placements are done. */
function playPlacements(game, die) {
  while (currentStep(game) === 'micha') game = applyAction(game, { type: 'michaPlaces' }, die);
  return game;
}

/** Plays and ends rounds (paying any Überfall on the way) until `round` is reached, at its first step. */
function playUntilRoundEnd(game, round, die = constantDie(9)) {
  while (!(game.round === round && currentStep(game) === 'roundEnd')) {
    game = applyAction(game, { type: nextAction(game) }, die);
  }
  return game;
}

/** Start roll for the start player of the given round: the start player alternates. */
const startRollFor = (startsRound, round) => {
  const startsRoundOne = round % 2 === 1 ? startsRound : startsRound === 'micha' ? 'andy' : 'micha';
  return startsRoundOne === 'micha' ? MICHA_STARTS : ANDY_STARTS;
};

describe('Überfall', () => {
  it.each([
    ['Micha', 'micha'],
    ['Andy', 'andy'],
  ])('%s beginnt Runde 4: nach „Runde beenden“ in Runde 3 kommt der Überfall, ohne Einsetzwurf', (_, starter) => {
    let game = newGame({}, fixedDie(startRollFor(starter, 4), 9));
    game = playUntilRoundEnd(game, 3);

    // fixedDie() has no rolls: ending the round must not roll for Andy.
    game = applyAction(game, { type: 'endRound' }, fixedDie());

    expect(game.round).toBe(4);
    expect(game.startPlayer).toBe(starter);
    expect(currentStep(game)).toBe('raid');
    expect(nextAction(game)).toBe('raidPaid');
    expect(game.andyPlacements).toEqual([]);
  });

  it.each([
    [4, 5, 6],
    [7, 9, 10],
    [10, 13, 14],
  ])('Runde %i: der Brettplan zeigt den Räuber beim Überfall auf Ecke %i, danach auf Karte %i', (round, corner, card) => {
    let game = playUntilRoundEnd(newGame({}, fixedDie(MICHA_STARTS)), round - 1);
    game = applyAction(game, { type: 'endRound' }, constantDie(9));

    expect(currentStep(game)).toBe('raid');
    expect(robberCardsOn(boardPlan(game))).toEqual([corner]);
    expect(andyCardsOn(boardPlan(game))).toEqual([]);

    game = applyAction(game, { type: 'raidPaid' }, constantDie(9));

    expect(currentStep(game)).toBe('micha');
    expect(robberCardsOn(boardPlan(game))).toEqual([card]);
  });

  it('beginnt Andy die Runde, ist sein erster Einsetzwurf erst mit „Überfall bezahlt“ gewürfelt', () => {
    let game = newGame({}, fixedDie(startRollFor('andy', 7), 9));
    game = applyAction(playUntilRoundEnd(game, 6), { type: 'endRound' }, fixedDie());

    // W12 5 → Karte 7; the Räuber stands on card 10 in round 7, so Andy need not move past him.
    game = applyAction(game, { type: 'raidPaid' }, fixedDie(5));

    expect(game.andyPlacements).toEqual([{ roll: 5, edgeCard: { number: 7, name: 'Pfeffer' } }]);
    expect(currentStep(game)).toBe('micha');
  });

  it('beginnt Micha die Runde, wird mit „Überfall bezahlt“ nicht gewürfelt', () => {
    let game = newGame({}, fixedDie(startRollFor('micha', 10), 9));
    game = applyAction(playUntilRoundEnd(game, 9), { type: 'endRound' }, fixedDie());

    game = applyAction(game, { type: 'raidPaid' }, fixedDie());

    expect(game.andyPlacements).toEqual([]);
    expect(currentStep(game)).toBe('micha');
  });

  it('nur zu Beginn der Runden 4, 7 und 10 und nach Runde 12 kommt ein Überfall', () => {
    let game = newGame({}, fixedDie(MICHA_STARTS));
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

  it.each([
    ['Micha', MICHA_STARTS],
    ['Andy', ANDY_STARTS],
  ])('%s beginnt Runde 1: nach Runde 12 kommt der letzte Überfall mit dem Räuber auf Karte 1, dann Spielende', (_, start) => {
    let game = playUntilRoundEnd(newGame({}, fixedDie(start, 9)), 12);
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
    let game = newGame({}, fixedDie(startRollFor(starter, round), 9));
    game = applyAction(playUntilRoundEnd(game, round - 1), { type: 'endRound' }, fixedDie());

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
