// Regression for #25: on a phone a long step text wrapped onto two lines, the first
// line of the Statuszeile grew and the Brettplan jumped. In Rundenablauf and
// Spielende the step text takes exactly two text lines, whether it needs one or two.
// #86: in the Vorbereitung (Einstellungen, Übersicht) the text never wraps, so there
// the first line is one text line high and the list below gets the space.
// A real browser check follows with #23; until then this pins the style rule.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

/** A length in rem as a number, or NaN for any other unit. */
const rem = (value) => (/^[\d.]+rem$/.test(value ?? '') ? parseFloat(value) : NaN);

describe('Statuszeile, erste Zeile', () => {
  const step = rule('.step');
  const preparation = rule('.step[data-phase="preparation"]');

  it('hat eine Stilregel', () => {
    expect(step).toBeDefined();
  });

  it('ist in Rundenablauf und Spielende fest genau zwei Textzeilen hoch', () => {
    const lineHeight = rem(step['line-height']);
    expect(lineHeight).toBeGreaterThan(0);
    expect(rem(step.height)).toBe(2 * lineHeight);
  });

  it('ist in der Vorbereitung fest genau eine Textzeile hoch und ändert sonst nichts', () => {
    expect(preparation).toEqual({ height: step['line-height'] });
  });

  it('zentriert in Rundenablauf und Spielende einen einzeiligen Text vertikal im Zwei-Zeilen-Raum', () => {
    expect(step.display).toBe('flex');
    expect(step['align-items']).toBe('center');
    expect(step['justify-content']).toBe('center');
  });

  it('behält die Schriftgröße', () => {
    expect(step['font-size']).toBe('1.5rem');
  });
});
