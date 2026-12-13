// #37: Übersicht and Aufgaben-Ansicht show the Hindernis as the last entry of the
// list of Aufgaben, set apart from them by a line above it and the accent colour:
// it is a hardship for the whole game, not a condition at game end. The entry
// itself comes from ui.js, which has no unit tests (spec, Testing Decisions).
// A real browser check follows with #23; until then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Hindernis in der Liste der Aufgaben', () => {
  const entry = rule('.tasks .hindrance');
  const line = rule('.tasks .hindrance::before');
  const name = rule('.tasks .hindrance strong');

  // The margin adds to the list's gap, so the space above is twice that between Aufgaben.
  // Both name the same custom property, so a new gap (#83) moves margin and line along.
  it('der Abstand darüber ist doppelt so groß wie zwischen den Aufgaben', () => {
    expect(rule('.tasks').gap).toBe('var(--task-gap)');
    expect(entry['margin-top']).toBe('var(--task-gap)');
  });

  it('eine Trennlinie in Akzentfarbe steht mitten im Abstand darüber', () => {
    expect(entry.position).toBe('relative');
    expect(line.content).toBe("''");
    expect(line.position).toBe('absolute');
    expect(line.top).toBe('calc(-1 * var(--task-gap) - 2px)');
    expect(line['border-top']).toBe('2px solid var(--accent)');
  });

  // Found in the hand check at 390×844: at -1px the line reached past the list,
  // which then scrolled sideways (overflow-y: auto makes overflow-x auto as well).
  it('die Trennlinie ragt nicht über die Liste hinaus, sie scrollt nie seitwärts', () => {
    expect(line.left).toBe('0');
    expect(line.right).toBe('0');
  });

  it('Rahmen und Name in Akzentfarbe, der Rahmen gestrichelt statt durchgezogen wie bei den Aufgaben', () => {
    expect(entry['border-color']).toBe('var(--accent)');
    expect(entry['border-style']).toBe('dashed');
    expect(name.color).toBe('var(--accent)');
  });
});
