import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// lightningcss lowers `:dir(rtl)` to a `:lang(ar), ...` list (vite.config.ts excludes Features.DirSelector). That
// list mirrors the arrows by page language, not by `dir`, so dir=rtl with lang=en would keep them pointing the wrong
// way. Skipped locally until `npm run build` has produced dist/; in CI (REQUIRE_DIST set) a missing dist fails.
const file = fileURLToPath(new URL('../../dist/travel-ui.css', import.meta.url));

describe.skipIf(!existsSync(file) && !process.env['REQUIRE_DIST'])('built CSS direction selectors', () => {
  const built = existsSync(file) ? readFileSync(file, 'utf8') : '';

  it.each(['.tui-segment__line', '.tui-connection-info__arrow'])('keeps native :dir(rtl) on %s', (selector) => {
    expect(built).toContain(`${selector}:dir(rtl)`);
    expect(built).not.toContain(`${selector}:is(:lang(`);
  });
});
