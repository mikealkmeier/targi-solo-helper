// #77: the roll of an Aufgabe stands in brackets behind its area, „Ressourcen
// (Wurf 6, gilt als 5)“, instead of on a line of its own, saving a line per entry.
// The brackets themselves come from ui.js, which has no unit tests (spec, Testing
// Decisions). A real browser check follows with #23; until then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Aufgaben: Wurf in Klammern hinter dem Bereich', () => {
  const titleLine = rule('.task-title');
  const roll = rule('.task-roll');

  // A flex row or column would stack or squeeze area and roll; a block lets them flow inline.
  it('Bereich und Wurf teilen sich eine Textzeile: die Zeile ist ein Block, der Wurf hat kein eigenes display', () => {
    expect(titleLine.display).toBe('block');
    expect(roll.display).toBeUndefined();
  });

  // Kept on purpose with #83: still smaller than the entry's 1rem, which ohne-scrollbar.test.js pins.
  it('der Wurf bleibt so klein und blass wie die frühere Wurfzeile: 0.875rem, Deckkraft 0.75', () => {
    expect(roll['font-size']).toBe('0.875rem');
    expect(roll.opacity).toBe('0.75');
  });

  it('die Klammer bricht nie in sich um, sie rutscht nur als Ganzes in die nächste Zeile', () => {
    expect(roll['white-space']).toBe('nowrap');
  });
});
