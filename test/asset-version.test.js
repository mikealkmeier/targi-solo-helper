// Regression for #19: after a deploy, Chrome combined the new index.html with old
// cached scripts, render() threw on a missing element and the Brettplan stayed empty.
// Every local reference carries the same ?v= version, so new HTML always loads new files.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bumpVersion, versionFrom } from '../scripts/bump-version.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

/** Local files the page loads: href/src in index.html and relative imports in src/. */
function localReferences() {
  const html = [...read('index.html').matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  const imports = readdirSync(new URL('../src', import.meta.url))
    .filter((file) => file.endsWith('.js'))
    .flatMap((file) => [...read(`src/${file}`).matchAll(/from '(\.[^']+)'/g)].map((m) => m[1]));
  return [...html, ...imports].filter((ref) => !/^[a-z]+:/i.test(ref));
}

describe('Versionsnummer an den Dateiverweisen', () => {
  it('die Seite lädt eigene Dateien', () => {
    expect(localReferences()).toEqual(
      expect.arrayContaining([expect.stringMatching(/^style\.css/), expect.stringMatching(/^src\/ui\.js/)]),
    );
  });

  it('jeder lokale Verweis trägt eine Versionsnummer', () => {
    const missing = localReferences().filter((ref) => !/\?v=[\w-]+$/.test(ref));
    expect(missing).toEqual([]);
  });

  it('alle Verweise tragen dieselbe Versionsnummer', () => {
    const versions = new Set(localReferences().map((ref) => ref.split('?v=')[1]));
    expect(versions.size).toBe(1);
  });
});

describe('bumpVersion', () => {
  it('ersetzt jede Versionsnummer durch die neue', () => {
    const text = `<script src="src/ui.js?v=1"></script>\nimport { a } from './game.js?v=1';`;

    expect(bumpVersion(text, '202612061200')).toBe(
      `<script src="src/ui.js?v=202612061200"></script>\nimport { a } from './game.js?v=202612061200';`,
    );
  });

  it('lässt Text ohne Versionsnummer unverändert', () => {
    expect(bumpVersion('const v = 1;', '2')).toBe('const v = 1;');
  });
});

// #22: der Deploy-Workflow übergibt die kurze Commit-SHA; von Hand bleibt der Zeitstempel.
describe('versionFrom', () => {
  it('nimmt die übergebene Version', () => {
    expect(versionFrom('81987e5', new Date('2026-12-15T09:30:00Z'))).toBe('81987e5');
  });

  it('ohne Argument den Zeitstempel bis zur Minute', () => {
    expect(versionFrom(undefined, new Date('2026-12-15T09:30:45Z'))).toBe('202612150930');
  });
});
