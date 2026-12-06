// #43: the Aufgaben button sits in the Kopfleiste, far from the Weiter-Knopf,
// so a tap on the phone never hits the wrong one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const header = html.match(/<header class="topbar">([\s\S]*?)<\/header>/)?.[1] ?? '';

describe('Kopfleiste', () => {
  it('zeigt den Titel „Targi“, dann den Knopf „Aufgaben“, dann die Rundenanzeige', () => {
    const title = header.indexOf('<h1>Targi</h1>');
    const button = header.indexOf('id="show-tasks"');
    const round = header.indexOf('id="round"');

    expect(title).toBeGreaterThanOrEqual(0);
    expect(button).toBeGreaterThan(title);
    expect(round).toBeGreaterThan(button);
  });

  it('unter dem Weiter-Knopf steht kein Knopf mehr', () => {
    const belowNext = html.match(/id="next"[\s\S]*?<\/button>([\s\S]*?)<dialog/)?.[1];

    expect(belowNext).toBeDefined();
    expect(belowNext).not.toMatch(/<button/);
  });

  it('der Browser-Tab-Titel bleibt „Targi Solo-Helfer“', () => {
    expect(html).toMatch(/<title>Targi Solo-Helfer<\/title>/);
  });
});
