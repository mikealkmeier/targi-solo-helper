// Shared test helpers: fixed dice for the Spiellogik seam.

import { applyAction, newGame } from '../src/game.js';

/** Start roll: even → Micha places first, odd → Andy. */
export const MICHA_STARTS = 2;
export const ANDY_STARTS = 1;

/** A die that always rolls the same number. */
export const constantDie = (roll) => () => roll;

/** A die that returns the given rolls in order and fails loudly when exhausted. */
export function fixedDie(...rolls) {
  return () => {
    if (rolls.length === 0) throw new Error('fixedDie: no rolls left');
    return rolls.shift();
  };
}

/** Siegpunktaufgabe roll for games whose Aufgaben the test does not look at. */
const ANY_VICTORY_ROLL = 6;

/**
 * A new game past the Übersicht, at round 1's first placement: the start roll,
 * then the rolls for the tap that starts round 1 (Andy's first Einsetzwurf if he starts).
 */
export const startedGame = (startRoll, ...startRolls) =>
  applyAction(newGame({}, fixedDie(startRoll, ANY_VICTORY_ROLL)), { type: 'startGame' }, fixedDie(...startRolls));
