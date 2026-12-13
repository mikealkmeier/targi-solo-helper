// Regression for #65: on small phones the Übersicht grew with its Aufgaben, pushed
// „Runde 1 starten“ below where „Aufgaben auswürfeln“ stood and made the page scroll.
// Now the list of Aufgaben scrolls in itself, in the Übersicht and in the dialog, and
// the Weiter-Knopf and „Schließen“ stay put. A hint shows that the list goes on.
// A real browser check follows with #23; until then this pins the style rules.
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

describe('Liste der Aufgaben scrollt in sich', () => {
  const overview = rule('.overview');
  const tasks = rule('.tasks');
  const openDialog = rule('.tasks-dialog[open]');

  // Without min-height: 0 a flex item never gets smaller than its content.
  it('die Übersicht nimmt den Platz des Brettplans und wächst nie darüber hinaus', () => {
    expect(overview.flex).toBe('1');
    expect(overview['min-height']).toBe('0');
  });

  it('in der Übersicht steht die Liste mittig, solange sie passt', () => {
    expect(overview.display).toBe('flex');
    expect(overview['flex-direction']).toBe('column');
    expect(overview['justify-content']).toBe('center');
  });

  it('die Liste scrollt, wenn sie nicht passt, sonst gibt es keinen Scrollbalken', () => {
    expect(tasks['min-height']).toBe('0');
    expect(tasks['overflow-y']).toBe('auto');
  });

  it('die Einträge werden nicht gestaucht, die Liste scrollt stattdessen', () => {
    expect(rule('.tasks li')['flex-shrink']).toBe('0');
  });

  // Covers that scroll with the content hide the fixed shadows while nothing is hidden.
  it('ein Verlauf zeigt an, dass die Liste weitergeht, nur wenn Inhalt verdeckt ist', () => {
    expect(tasks['background-attachment']).toBe('local, local, scroll, scroll');
  });

  // The UA lets an open modal dialog scroll as a whole, so „Schließen“ scrolled away.
  it('im Dialog scrollt nur die Liste, Überschrift und „Schließen“ bleiben stehen', () => {
    expect(openDialog.display).toBe('flex');
    expect(openDialog['flex-direction']).toBe('column');
    expect(openDialog['max-height']).toBe('calc(100dvh - 2rem)');
    expect(rule('.tasks-dialog h2')['flex-shrink']).toBe('0');
    expect(rule('.tasks-dialog form')['flex-shrink']).toBe('0');
  });

  // display on .tasks-dialog itself would override the UA's hiding of a closed dialog.
  it('ein geschlossener Dialog bleibt verborgen', () => {
    expect(rule('.tasks-dialog').display).toBeUndefined();
  });
});
