// #52, ADR 0001: images from the game live shrunk in assets/, each with its source
// in assets/QUELLEN.md, so one can be found and removed if the publisher asks.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const assets = new URL('../assets/', import.meta.url);
const SOURCES = 'QUELLEN.md';
const MAX_BYTES = 200 * 1024;

const images = () => readdirSync(assets).filter((file) => file !== SOURCES);

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True if QUELLEN.md has a line „- `file`: source“ with a non-empty source. */
const hasSource = (sources, file) => new RegExp(`^- \`${escapeRegExp(file)}\`:\\s*\\S`, 'm').test(sources);

describe('Bilder in assets/', () => {
  it('das Titelbild liegt dort', () => {
    expect(images()).toContain('cover.webp');
  });

  it('jedes Bild ist kleiner als 200 KB', () => {
    const tooBig = images().filter((file) => statSync(new URL(file, assets)).size >= MAX_BYTES);
    expect(tooBig).toEqual([]);
  });

  it('QUELLEN.md nennt für jedes Bild eine Quelle', () => {
    const sources = readFileSync(new URL(SOURCES, assets), 'utf8');
    expect(images().filter((file) => !hasSource(sources, file))).toEqual([]);
  });
});
