import { describe, expect, it } from 'vitest';
import { startingGoods } from '../src/game.js';

describe('Startwaren', () => {
  // Michas Startwaren from docs/spec.md, "Einstellungen", in the order the block shows them.
  it('2 Datteln, 2 Salz, 2 Pfeffer, 1 Gold, 4 Siegpunkte', () => {
    expect(startingGoods).toEqual([
      { count: 2, name: 'Datteln' },
      { count: 2, name: 'Salz' },
      { count: 2, name: 'Pfeffer' },
      { count: 1, name: 'Gold' },
      { count: 4, name: 'Siegpunkte' },
    ]);
  });

  it('lassen sich nicht verändern', () => {
    expect(Object.isFrozen(startingGoods)).toBe(true);
    expect(startingGoods.every(Object.isFrozen)).toBe(true);
  });
});
