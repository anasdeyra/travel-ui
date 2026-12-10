import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { build } from 'vite';
import type { Rolldown } from 'vite';
import { beforeAll, describe, expect, it } from 'vitest';

// Guards the disclosure motion against minifier rewrites (ADR 0007, NFR-M1). Vite's CSS minifier must keep the
// ::details-content panel and its allow-discrete transition, and the state-layer tokens must stay native light-dark().

describe('PriceBreakdown.css through the library build minifier', () => {
  let css = '';

  beforeAll(async () => {
    // Same CSS pipeline and minifier as `npm run build`, on this file alone: the component is in the built CSS only
    // once src/index.ts exports it. No config file, so the dts plugin does not run.
    const out = (await build({
      configFile: false,
      logLevel: 'silent',
      build: { write: false, rolldownOptions: { input: fileURLToPath(new URL('./PriceBreakdown.css', import.meta.url)) } },
    })) as Rolldown.RolldownOutput;
    css = out.output.flatMap((o) => (o.type === 'asset' && o.fileName.endsWith('.css') ? [String(o.source)] : [])).join('');
  }, 30_000);

  it('keeps the ::details-content panel, open and closed', () => {
    expect(css).toMatch(/\.tui-price-breakdown__details::details-content\s*\{/);
    expect(css).toMatch(/\.tui-price-breakdown__details\[open\]::details-content\s*\{/);
  });

  it('keeps the discrete content-visibility transition', () => {
    expect(css).toMatch(/content-visibility var\(--tui-motion-effects-default\)\s*allow-discrete/);
  });

  it('never transitions the height (NFR-M1)', () => {
    expect(css).not.toMatch(/block-size\s+var\(--tui-motion|height\s+var\(--tui-motion|interpolate-size/);
  });
});

// The shipped file. Skipped locally until `npm run build` has produced dist/; in CI (REQUIRE_DIST set) a missing dist
// fails instead of skipping.
const file = fileURLToPath(new URL('../../../dist/travel-ui.css', import.meta.url));

describe.skipIf(!existsSync(file) && !process.env['REQUIRE_DIST'])('built CSS state layers', () => {
  const built = existsSync(file) ? readFileSync(file, 'utf8') : '';

  it('keeps native light-dark() for the hover and pressed state layers', () => {
    expect(built).toMatch(/--tui-color-state-hover:\s*light-dark\(/);
    expect(built).toMatch(/--tui-color-state-pressed:\s*light-dark\(/);
  });

  it('keeps ::details-content when the component is in the build', () => {
    if (built.includes('.tui-price-breakdown')) expect(built).toMatch(/\.tui-price-breakdown__details::details-content/);
  });
});
