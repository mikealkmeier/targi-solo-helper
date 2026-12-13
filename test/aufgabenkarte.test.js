// #77: the roll of an Aufgabe stands in brackets behind its area, „Ressourcen
// (Wurf 6, gilt als 5)“, instead of on a line of its own, saving a line per entry.
// A real browser check follows with #23; until then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Aufgabenkarte: Wurf in Klammern hinter dem Bereich', () => {
  const roll = rule('.task-roll');

  // A display of its own (block, flex) would put the roll on a line of its own again.
  it('die Klammer steht in der Zeile des Bereichs, klein und grau wie die frühere Wurfzeile', () => {
    expect(roll.display).toBeUndefined();
    expect(roll['font-size']).toBe('0.875rem');
    expect(roll.opacity).toBe('0.75');
  });

  it('die Klammer bricht nie in sich um, sie rutscht nur als Ganzes in die nächste Zeile', () => {
    expect(roll['white-space']).toBe('nowrap');
  });
});
