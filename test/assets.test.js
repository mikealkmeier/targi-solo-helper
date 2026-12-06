// #52, ADR 0001: images from the game live shrunk in assets/, each with its source
// in assets/QUELLEN.md, so one can be found and removed if the publisher asks.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const assets = new URL('../assets/', import.meta.url);
const SOURCES = 'QUELLEN.md';
const MAX_BYTES = 200 * 1024;

const images = () => (existsSync(assets) ? readdirSync(assets).filter((file) => file !== SOURCES) : []);

describe('Bilder in assets/', () => {
  it('das Titelbild liegt dort', () => {
    expect(images()).toContain('cover.webp');
  });

  it('jedes Bild ist kleiner als 200 KB', () => {
    const tooBig = images().filter((file) => statSync(new URL(file, assets)).size >= MAX_BYTES);
    expect(tooBig).toEqual([]);
  });

  it('QUELLEN.md nennt für jedes Bild eine Quelle', () => {
    const lines = readFileSync(new URL(SOURCES, assets), 'utf8').split('\n');
    const withoutSource = images().filter(
      (file) => !lines.some((line) => line.includes(`\`${file}\``) && /:\s*\S/.test(line.split(`\`${file}\``)[1])),
    );
    expect(withoutSource).toEqual([]);
  });
});
