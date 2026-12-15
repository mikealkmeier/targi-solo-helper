// #6: the screens of the Spielende and the button „Zwölfte Stammeskarte“. Markup and
// style rules pinned until the real browser check of #23; measured by hand in a
// 390×664 iframe (checklist with the longest texts: 293 of 359 px).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rule } from './style-rules.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

/** The opening tag of the element with this id, or '' if there is none. */
const tagOf = (id) => html.match(new RegExp(`<[a-z]+ [^>]*id="${id}"[^>]*>`))?.[0] ?? '';

describe('Knopf „Zwölfte Stammeskarte“', () => {
  const endRow = html.match(/<div id="twelfth-card-row"[^>]*>\s*<button([^>]*)>([^<]*)<\/button>\s*<\/div>/);

  it('steht als kleiner Knopf in einer eigenen Zeile', () => {
    expect(endRow?.[2]).toBe('Zwölfte Stammeskarte');
    expect(endRow?.[1]).toMatch(/\bid="twelfth-card"/);
    expect(endRow?.[1]).toMatch(/\bclass="secondary"/);
  });

  it('seine Zeile folgt auf den Brettplan; bis zum Weiter-Knopf kommen im Markup nur noch Checkliste und Ergebnis', () => {
    const order = ['placement', 'twelfth-card-row', 'checklist', 'result', 'next'].map((id) => html.indexOf(`id="${id}"`));

    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('seine Zeile behält die Höhe der Mindest-Tippfläche, auch wenn der Knopf ausgeblendet ist, damit der Brettplan nicht springt', () => {
    expect(rule('.twelfth-card-row')['min-height']).toBe('var(--tap-target)');
  });
});

describe('Checkliste am Spielende', () => {
  it('fragt „Deine Siegpunkte“ als ganze Zahl ab 0 ab', () => {
    const section = html.match(/<section id="checklist"[\s\S]*?<\/section>/)?.[0] ?? '';

    expect(section).toContain('<strong>Deine Siegpunkte</strong>');
    expect(section).toMatch(/<input id="victory-points"/);
    expect(tagOf('victory-points')).toMatch(/type="number"/);
    expect(tagOf('victory-points')).toMatch(/min="0"/);
    expect(tagOf('victory-points')).toMatch(/step="1"/);
  });

  it('wächst nie über den Platz des Brettplans hinaus und scrollt in kleineren Fenstern in sich, ohne die Zeilen zu stauchen', () => {
    const checklist = rule('.checklist');

    expect(checklist.flex).toBe('1');
    expect(checklist['min-height']).toBe('0');
    expect(checklist['overflow-y']).toBe('auto');
    expect(checklist['justify-content']).toBe('safe center');
    expect(rule('.checklist > *')['flex-shrink']).toBe('0');
  });

  it('Zeilen kompakt wie die Aufgaben: Innenabstand 0.375rem 0.75rem, Schrift 1rem, Abstand 0.375rem, mindestens so hoch wie die Tippfläche', () => {
    expect(rule('.checklist .setting')).toEqual({ padding: '0.375rem 0.75rem', 'font-size': '1rem' });
    expect(rule('.setting')['min-height']).toBe('var(--tap-target)');
    expect(rule('.checklist').gap).toBe('0.375rem');
    expect(rule('.checklist-tasks').gap).toBe('0.375rem');
  });

  it('darunter steht die Siegpunktaufgabe klein, 0.875rem wie „immer dabei“', () => {
    expect(tagOf('victory-target')).toMatch(/class="setting-note"/);
    expect(rule('.checklist-task .setting-note')).toEqual({ 'font-size': '0.875rem' });
    expect(rule('.setting-note')['font-size']).toBe('0.875rem');
  });

  it('„Auswerten“ ist ausgegraut, solange die Siegpunkte fehlen', () => {
    expect(rule('button.primary:disabled')).toEqual({ opacity: '0.5', filter: 'none' });
  });

  it('ein zweizeiliger Text staucht die Checkbox nicht', () => {
    expect(rule('.checklist .setting input')['flex-shrink']).toBe('0');
  });
});

describe('Ergebnis', () => {
  it('zeigt die Aufgaben als Liste wie die Übersicht', () => {
    expect(tagOf('result')).toMatch(/class="overview"/);
    expect(html).toMatch(/<section id="result"[^>]*>\s*<ul id="result-tasks" class="tasks"><\/ul>/);
  });

  it('eine nicht erfüllte Aufgabe sagt es in Akzentfarbe', () => {
    expect(rule('.tasks li[data-missed] .task-roll')).toMatchObject({ color: 'var(--accent)', 'font-weight': '700' });
  });
});
