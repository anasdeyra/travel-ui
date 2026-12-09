import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// Every colour token must survive the build as a native light-dark() declaration (ADR 0005): the minifier may not
// rewrite it into prefers-color-scheme variables, or an app's `color-scheme` stops driving the palette.
// Skipped locally until `npm run build` has produced dist/. In CI (CI set) a missing dist fails instead of skipping.
const dist = fileURLToPath(new URL('../../dist/travel-ui.css', import.meta.url));
const tokens = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8');

// Tokens that declare light-dark() in source.
const colorTokens = [...tokens.matchAll(/(--tui-color-[\w-]+):\s*light-dark\(/g)].map((m) => m[1]!);

describe.skipIf(!existsSync(dist) && !process.env['REQUIRE_DIST'])('built CSS colour tokens', () => {
  const css = existsSync(dist) ? readFileSync(dist, 'utf8') : '';

  it('has no lightningcss light-dark rewrite', () => {
    // The unused `--lightningcss-light/dark` pair on :root is harmless; any var(--lightningcss-...) usage means a token was rewritten.
    expect(css).not.toContain('var(--lightningcss-');
  });

  it('finds the colour tokens in source', () => {
    expect(colorTokens.length).toBeGreaterThan(0);
  });

  it.each(colorTokens)('keeps native light-dark() for %s', (token) => {
    expect(css).toMatch(new RegExp(`${token}:\\s*light-dark\\(`));
  });
});
