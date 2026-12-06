// Regression for #25: on a phone a long step text wrapped onto two lines, the first
// line of the Statuszeile grew and the Brettplan jumped. The step text now always
// takes exactly two text lines, whether it needs one or two.
// A real browser check follows with #23; until then this pins the style rule.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

/** Declarations of the rule whose selector is exactly `selector`, as a property map. */
function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'm'));
  if (!match) return undefined;
  return Object.fromEntries(
    match[1]
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split(';')
      .map((decl) => decl.split(':').map((part) => part.trim()))
      .filter(([prop, value]) => prop && value),
  );
}

/** A length in rem as a number, or NaN for any other unit. */
const rem = (value) => (/^[\d.]+rem$/.test(value ?? '') ? parseFloat(value) : NaN);

describe('Statuszeile, erste Zeile (Schritttext)', () => {
  const step = rule('.step');

  it('hat eine Stilregel', () => {
    expect(step).toBeDefined();
  });

  it('ist fest genau zwei Textzeilen hoch', () => {
    const lineHeight = rem(step['line-height']);
    expect(lineHeight).toBeGreaterThan(0);
    expect(rem(step.height)).toBe(2 * lineHeight);
  });

  it('zentriert einen einzeiligen Text vertikal im Zwei-Zeilen-Raum', () => {
    expect(step.display).toBe('flex');
    expect(step['align-items']).toBe('center');
    expect(step['justify-content']).toBe('center');
  });

  it('behält die Schriftgröße', () => {
    expect(step['font-size']).toBe('1.5rem');
  });
});
