import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// Every colour token must survive the build as a native light-dark() declaration (ADR 0005): the minifier may not
// rewrite it into prefers-color-scheme variables, or an app's `color-scheme` stops driving the palette.
// Runs only once `npm run build` has produced dist/; CI and `npm run checkpoint` run it right after the build.
const dist = fileURLToPath(new URL('../../dist/travel-ui.css', import.meta.url));
const tokens = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8');

// Tokens that declare light-dark() in source.
const colorTokens = [...tokens.matchAll(/(--tui-color-[\w-]+):\s*light-dark\(/g)].map((m) => m[1]!);

describe.skipIf(!existsSync(dist))('built CSS colour tokens', () => {
  const css = existsSync(dist) ? readFileSync(dist, 'utf8') : '';

  it('finds the colour tokens in source', () => {
    expect(colorTokens.length).toBeGreaterThan(0);
  });

  it.each(colorTokens)('keeps native light-dark() for %s', (token) => {
    expect(css).toMatch(new RegExp(`${token}:\\s*light-dark\\(`));
  });
});
