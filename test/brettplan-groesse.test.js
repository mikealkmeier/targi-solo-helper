// Regression for #49: the Brettplan took half the window height (50dvh), assuming the
// rest fits into the other half. Since the Aufgaben button (#33) it no longer did, and
// on short desktop windows the buttons slid below the window edge. The Brettplan now
// takes the space the other elements leave, measured by its own section (.placement).
// A real browser check follows with #23; until then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

/** Any viewport-relative length unit (vh, dvh, svh, lvh, vmin, vmax, vb, vi …). */
const viewportUnit = /\d(?:[dsl]?v(?:h|w|b|i|min|max))\b/;

describe('Brettplan-Größe', () => {
  const column = rule('main');
  const placement = rule('.placement');
  const board = rule('.board');
  const legend = rule('.legend');

  // With only min-height, Chrome sees the flexed .placement as indefinite and
  // resolves 100cqh to 0: the Brettplan sat on its floor in every window.
  it('die Spalte ist genau fensterhoch, damit der übrige Platz messbar ist', () => {
    expect(column.height).toBe('100dvh');
  });

  it('der Platz für Brettplan und Legende nimmt den übrigen Platz und misst ihn', () => {
    expect(placement.flex).toBe('1');
    expect(placement['container-type']).toBe('size');
  });

  it('der Brettplan richtet sich nicht nach der Fensterhöhe', () => {
    for (const [prop, value] of Object.entries(board)) {
      expect(`${prop}: ${value}`).not.toMatch(viewportUnit);
    }
  });

  it('der Brettplan richtet sich nach Breite und Höhe des übrigen Platzes', () => {
    expect(board.width).toMatch(/\b100cqw\b/);
    expect(board.width).toMatch(/\b100cqh\b/);
  });

  // The Brettplan subtracts the legend's height; a legend taller than that would
  // push the buttons below the window edge again.
  it('der Brettplan zieht genau die Zeilenhöhe der Legende ab', () => {
    expect(legend['line-height']).toBe('var(--legend-line)');
    expect(board.width).toMatch(/- var\(--legend-line\)/);
  });

  // At the floor the content made the Brettplan 160 wide but 176 high, because
  // aspect-ratio keeps the content's height as the minimum unless min-height is set.
  it('der Brettplan bleibt quadratisch, auch an der Untergrenze', () => {
    expect(board['aspect-ratio']).toBe('1');
    expect(board['min-height']).toBe('0');
  });

  it('der Platz für Brettplan und Legende wird nie kleiner als die Untergrenze, darunter scrollt die Seite', () => {
    expect(placement['min-height']).toMatch(/var\(--board-min\)/);
    expect(board.width).toMatch(/max\(\s*var\(--board-min\)/);
  });
});
