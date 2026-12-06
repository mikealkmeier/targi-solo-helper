// Shared test helper: reads rules of style.css, for tests that pin a style rule
// until the real browser check of #23 exists.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

/**
 * Declarations of the top-level rule with exactly this selector, as a property map
 * without comments; undefined if there is no such rule.
 */
export function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`^${escaped}\\s*\\{([^}]*)\\}`, 'm'));
  if (!match) return undefined;
  return Object.fromEntries(
    match[1]
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split(';')
      .map((decl) => {
        const colon = decl.indexOf(':');
        return [decl.slice(0, colon).trim(), decl.slice(colon + 1).trim()];
      })
      .filter(([prop, value]) => prop && value),
  );
}
