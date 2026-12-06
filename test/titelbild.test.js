// #52: the Titelbild covers the app for a moment when the page opens.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { showTitleImage } from '../src/title-image.js';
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
    const titleImage = new FakeElement();
    const timer = manualTimer();

    showTitleImage(titleImage, timer);
    expect(titleImage.hidden).toBe(false);
    expect(timer.ms).toBe(2000);

    timer.callback();
    expect(titleImage.hidden).toBe(true);
  });

  it('verschwindet per Tipp vor Ablauf der zwei Sekunden', () => {
    const titleImage = new FakeElement();
    showTitleImage(titleImage, manualTimer());

    titleImage.dispatchEvent(new Event('click'));

    expect(titleImage.hidden).toBe(true);
  });

  // Hidden on touch-down, the click that follows the same tap would land on
  // whatever lies beneath, e.g. „Runde 1 starten“.
  it('bleibt beim Aufsetzen des Fingers noch stehen, damit der Tipp nichts darunter trifft', () => {
    const titleImage = new FakeElement();
    showTitleImage(titleImage, manualTimer());

    titleImage.dispatchEvent(new Event('pointerdown'));
    titleImage.dispatchEvent(new Event('touchstart'));

    expect(titleImage.hidden).toBe(false);
  });
});

// Pinned until the browser check of #23 exists.
describe('Titelbild auf der Seite', () => {
  it('zeigt das Schachtelcover mit dem Alt-Text „Targi“', () => {
    const titleImage = html.match(/<div id="title-image"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';

    expect(titleImage).toMatch(/<img src="assets\/cover\.webp\?v=[\w-]+" alt="Targi"/);
  });

  it('bedeckt das ganze Fenster über allem anderen', () => {
    expect(rule('.title-image')).toMatchObject({ position: 'fixed', inset: '0', 'z-index': expect.any(String) });
  });

  it('zeigt das Schachtelcover ganz und unbeschnitten auf der Themenfarbe', () => {
    expect(rule('.title-image')).toMatchObject({ background: 'var(--accent)' });
    expect(rule('.title-image img')).toMatchObject({ 'object-fit': 'contain' });
  });
});
