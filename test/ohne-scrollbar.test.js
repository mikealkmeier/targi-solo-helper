// #83: in Safari on the iPhone 13 (390×664 with address and tool bar) no page shows a
// scrollbar, not even the list of Aufgaben with every area switched on and the longest
// texts. The entries get more compact for it, the Einstellungen get shorter switch rows.
// Measured by hand in a 390×664 iframe; a real browser check follows with #23, until
// then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Aufgaben kompakt: Stilregeln, mit denen die längste Liste bei 390×664 passt', () => {
  const entry = rule('.tasks li');

  it('die Schrift der Einträge ist 1rem, nicht kleiner', () => {
    expect(entry['font-size']).toBe('1rem');
  });

  it('Zeilenhöhe 1.2, Innenabstand 0.375rem 0.75rem, kein Abstand zwischen Bereich und Text', () => {
    expect(entry['line-height']).toBe('1.2');
    expect(entry.padding).toBe('0.375rem 0.75rem');
    expect(entry.gap).toBe('0');
  });

  // That the list's gap is this property pins hindernis-anzeige.test.js.
  it('Abstand zwischen den Einträgen 0.375rem', () => {
    expect(rule('.tasks')['--task-gap']).toBe('0.375rem');
  });
});

describe('Einstellungen passen bei 390×664 ohne Scrollbar', () => {
  it('jede Schalterzeile ist so hoch wie die Mindest-Tippfläche, nicht höher', () => {
    expect(rule('.setting')['min-height']).toBe('var(--tap-target)');
  });

  it('Abstand zwischen den Schalterzeilen 0.5rem', () => {
    expect(rule('.settings').gap).toBe('0.5rem');
  });
});
