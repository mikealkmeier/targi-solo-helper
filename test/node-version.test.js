// #45: the Node version lives in package.json only. The workflow and the README
// refer to it there, so a Vitest update changes one place.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));
const vitestPkg = JSON.parse(read('node_modules/vitest/package.json'));
const workflow = read('.github/workflows/test.yml');

describe('Node-Version an einer Stelle', () => {
  it('package.json nennt die Node-Version unter engines.node', () => {
    expect(pkg.engines?.node).toEqual(expect.any(String));
  });

  it('engines.node ist die Spanne, die Vitest verlangt', () => {
    expect(pkg.engines.node).toBe(vitestPkg.engines.node);
  });

  it('der Workflow liest die Version aus package.json', () => {
    expect(workflow).toMatch(/^\s*node-version-file: package\.json\s*$/m);
  });

  it('der Workflow nennt keine eigene Versionsnummer', () => {
    expect(workflow).not.toMatch(/^\s*node-version:/m);
  });

  it('die README verweist unter „Entwicklung“ auf engines.node in package.json', () => {
    const entwicklung = read('README.md').split(/^## /m).find((s) => s.startsWith('Entwicklung'));
    expect(entwicklung).toMatch(/`engines\.node` in `package\.json`/);
  });
});
