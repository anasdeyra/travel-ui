import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// Guards the scheme probe against minifier rewrites (ADR 0005). Skipped locally until `npm run build` has produced
// dist/; in CI (CI set) a missing dist fails instead of skipping.
const file = fileURLToPath(new URL('../../../dist/travel-ui.css', import.meta.url));

describe.skipIf(!existsSync(file) && !process.env['REQUIRE_DIST'])('built CSS scheme probe', () => {
  const css = existsSync(file) ? readFileSync(file, 'utf8') : '';

  it('keeps native light-dark() for --tui-carrier-logo-scheme', () => {
    expect(css).toMatch(/--tui-carrier-logo-scheme:\s*light-dark\(/);
  });

  it('is not rewritten into prefers-color-scheme variables', () => {
    // tokens.css legitimately yields one --lightningcss- pair on :root; only the probe's own declarations matter.
    const probes = css.match(/--tui-carrier-logo-scheme:[^;}]*/g) ?? [];
    expect(probes.length).toBeGreaterThan(0);
    for (const probe of probes) expect(probe).not.toContain('lightningcss');
  });
});
