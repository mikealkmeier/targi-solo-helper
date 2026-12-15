// Sets a new ?v= version on every local file reference (index.html, src/*.js), so that
// after a deploy the browser never combines new HTML with old cached scripts (#19).
// The deploy workflow runs it with the short commit SHA (#22): node scripts/bump-version.mjs <version>
// Without an argument it uses a timestamp.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Replaces every ?v=… in the text with the given version. */
export const bumpVersion = (text, version) => text.replace(/\?v=[\w-]+/g, `?v=${version}`);

/** The given version, or else the time `now` in UTC down to the minute (YYYYMMDDhhmm). */
export const versionFrom = (version, now) => version || now.toISOString().replace(/\D/g, '').slice(0, 12);

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = new URL('../', import.meta.url);
  const files = ['index.html', ...readdirSync(new URL('src', root)).filter((f) => f.endsWith('.js')).map((f) => `src/${f}`)];
  const version = versionFrom(process.argv[2], new Date());
  for (const file of files) {
    const url = new URL(file, root);
    writeFileSync(url, bumpVersion(readFileSync(url, 'utf8'), version));
  }
  console.log(`Version ${version} in ${files.join(', ')}`);
}
