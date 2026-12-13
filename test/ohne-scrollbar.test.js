// #83: in Safari on the iPhone 13 (390×664 with address and tool bar) no page shows a
// scrollbar, not even the list of Aufgaben with every area switched on and the longest
// texts. The entries get more compact for it, the Einstellungen get shorter switch rows.
// Measured by hand in a 390×664 iframe; a real browser check follows with #23, until
// then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Aufgaben kompakt: die längste Liste passt bei 390×664', () => {
  const entry = rule('.tasks li');

  it('die Schrift der Einträge ist 1rem, nicht kleiner', () => {
    expect(entry['font-size']).toBe('1rem');
  });

  it('enge Zeilen und weniger Innenabstand als vorher (0.75rem 1rem)', () => {
    expect(entry['line-height']).toBe('1.2');
    expect(entry.padding).toBe('0.375rem 0.75rem');
    expect(entry.gap).toBe('0');
  });

  it('weniger Abstand zwischen den Einträgen als vorher (0.75rem)', () => {
    expect(rule('.tasks')['--task-gap']).toBe('0.375rem');
    expect(rule('.tasks').gap).toBe('var(--task-gap)');
  });
});

describe('Einstellungen passen bei 390×664 ohne Scrollbar', () => {
  it('jede Schalterzeile ist so hoch wie die Mindest-Tippfläche, nicht höher', () => {
    expect(rule('.setting')['min-height']).toBe('var(--tap-target)');
  });

  it('weniger Abstand zwischen den Schalterzeilen als vorher (0.75rem)', () => {
    expect(rule('.settings').gap).toBe('0.5rem');
  });
});
