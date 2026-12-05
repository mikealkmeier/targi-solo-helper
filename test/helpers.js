// Shared test helpers: fixed dice for the Spiellogik seam.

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
