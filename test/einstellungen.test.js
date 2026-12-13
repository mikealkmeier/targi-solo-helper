// docs/spec.md, "Einstellungen": below the Siegpunktaufgabe one switch per area
// Micha can choose, in the order the Spiellogik rolls them, each preselected on (#36).
// The switches are fixed markup in index.html; ui.js reads them by id and has no unit tests.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const settings = html.match(/<section id="settings"[\s\S]*?<\/section>/)?.[0] ?? '';

/** The switches of the Einstellungen in markup order: id, label text, whether checked and disabled. */
const switches = [...settings.matchAll(/<label class="setting">\s*<input([^>]*)>\s*<span>([^<]*)/g)].map(
  ([, attributes, label]) => ({
    id: attributes.match(/id="([^"]+)"/)?.[1] ?? null,
    label: label.trim(),
    checked: /\bchecked\b/.test(attributes),
    disabled: /\bdisabled\b/.test(attributes),
  }),
);

describe('Einstellungen', () => {
  it('Siegpunktaufgabe, Ressourcen, Räuber/Auslage, Reihen: in dieser Reihenfolge, alle vorgewählt an', () => {
    expect(switches).toEqual([
      { id: null, label: 'Siegpunktaufgabe', checked: true, disabled: true },
      { id: 'setting-resources', label: 'Ressourcen', checked: true, disabled: false },
      { id: 'setting-robber-tableau', label: 'Räuber/Auslage', checked: true, disabled: false },
      { id: 'setting-rows', label: 'Reihen', checked: true, disabled: false },
    ]);
  });
});
