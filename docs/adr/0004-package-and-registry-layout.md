# 4. Package and registry layout

**Status:** Accepted (2026-12-09). Package names are working names. Component-specific parts predate the 2026-12-12 catalogue reset.

## Context

Components ship as source; shared code and the CLI ship on npm ([stack](../product/stack.md)). The npm name `travel-ui` is taken. A single package cannot express that split.

## Decision

- **npm workspaces:** `"workspaces": ["packages/*"]`.
- **`packages/core` = `@travel-ui/core`:** data model types, `messages` helper, formatters. ESM only, `"sideEffects": false`, no React, no browser globals at load. Private and source-only (`exports` → `src/index.ts`) until the name is decided; then it gets a `dist` build.
- **`packages/cli` = `@travel-ui/cli`:** a stub. The registry is bundled in the CLI and versioned with it, so `npx @travel-ui/cli@<version> add <Name>` pins a version. No registry server.
- **Root package is the lab:** Storybook and component source, `private: true`, never published. `npm run build` checks types and size.
- **Imports:**
  1. `src/**` (stories and `src/fixtures.ts` too) imports shared code only as `@travel-ui/core`. No relative or deep paths into `packages/`.
  2. Components import each other by relative path. The CLI installs those together.
  3. `packages/core` imports nothing from `src/`, `react` or `react-dom`, and reads no browser globals at load (NFR-2).
  4. Nothing imports `packages/cli`.
- **Enforcement:** `exports` exposes only `.`, so deep imports fail. CI greps for relative imports into `packages/` and React imports in core.
- **Registry metadata is generated** from imports: relative import = co-installed component, `@travel-ui/core` = npm dependency. A hand-written `registry.json` only for extras like logo files.
- **CSS (changes ADR 0001):** each component's `.css` is copied with it; `tokens.css` once on the first `add`. No prebuilt stylesheet.
- **Locale:** `locale` and `messages` props (`LocaleProps`), default `'en'`. No provider.
- **Installed layout** mirrors the repo ([CLI install](../cli/install.md)).

## Rejected

- **`src/core/` now, workspaces later:** every import rewritten later.
- **One package with a `/core` subpath:** CLI dependencies land in every app; name taken.
- **Plain npm component package:** apps could not change internals.
- **Registry as JSON on GitHub Pages:** needs hosting and version negotiation.

## Consequences

- One lockfile, one `npm ci`.
- The lab reads core from source; tests need no build first.
- Size budgets include core, as an app would ship it.
- Names must be decided before publishing: docs, CLI bin and `npx` command all use them.
