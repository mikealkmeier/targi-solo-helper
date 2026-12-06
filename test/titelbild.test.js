// #52: the Titelbild covers the app for a moment when the page opens.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { showTitelbild } from '../src/titelbild.js';
import { rule } from './style-rules.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

/** Stands in for the Titelbild element: an event target with a hidden flag. */
class FakeElement extends EventTarget {
  hidden = false;
}

/** A timer the test runs by hand: remembers the callback and its delay. */
function manualTimer() {
  const timer = (callback, ms) => {
    timer.callback = callback;
    timer.ms = ms;
  };
  return timer;
}

describe('Titelbild', () => {
  it('verschwindet nach zwei Sekunden', () => {
    const titelbild = new FakeElement();
    const timer = manualTimer();

    showTitelbild(titelbild, timer);
    expect(titelbild.hidden).toBe(false);
    expect(timer.ms).toBe(2000);

    timer.callback();
    expect(titelbild.hidden).toBe(true);
  });

  it('verschwindet per Tipp vor Ablauf der zwei Sekunden', () => {
    const titelbild = new FakeElement();
    showTitelbild(titelbild, manualTimer());

    titelbild.dispatchEvent(new Event('click'));

    expect(titelbild.hidden).toBe(true);
  });

  // Hidden on touch-down, the click that follows the same tap would land on
  // whatever lies beneath, e.g. „Runde 1 starten“.
  it('bleibt beim Aufsetzen des Fingers noch stehen, damit der Tipp nichts darunter trifft', () => {
    const titelbild = new FakeElement();
    showTitelbild(titelbild, manualTimer());

    titelbild.dispatchEvent(new Event('pointerdown'));
    titelbild.dispatchEvent(new Event('touchstart'));

    expect(titelbild.hidden).toBe(false);
  });
});

// Pinned until the browser check of #23 exists.
describe('Titelbild auf der Seite', () => {
  it('zeigt das Cover mit dem Alt-Text „Targi“', () => {
    const titelbild = html.match(/<div id="titelbild"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';

    expect(titelbild).toMatch(/<img src="assets\/cover\.webp\?v=[\w-]+" alt="Targi"/);
  });

  it('bedeckt das ganze Fenster über allem anderen', () => {
    expect(rule('.titelbild')).toMatchObject({ position: 'fixed', inset: '0', 'z-index': expect.any(String) });
  });

  it('zeigt das Cover ganz und unbeschnitten auf der Themenfarbe', () => {
    expect(rule('.titelbild')).toMatchObject({ background: 'var(--accent)' });
    expect(rule('.titelbild img')).toMatchObject({ 'object-fit': 'contain' });
  });
});
