# 4. Package and registry layout

- **Status:** Accepted (2026-12-09). The package names below are working names. They are not a pending decision of this ADR.

> Note (2026-12-12): the component catalogue was removed and is being re-planned. Component-specific parts of this ADR are historical.

## Context

[PRD §6.1](../PRD.md) chooses hybrid distribution: component source is installed into the consumer's repository, while shared types and helpers and the installer CLI come from npm. The unscoped npm name `travel-ui` belongs to another publisher, so the package names must change. The repository is currently a single package (Storybook plus component source), which cannot express this split.

## Decision

- **npm workspaces.** The root `package.json` declares `"workspaces": ["packages/*"]`.
- **`packages/core` is `@travel-ui/core`** (working name, TBD). It holds the Normalized data model types, the `messages` helper and, later, the money, time and duration formatters. It is ESM-only, has `"sideEffects": false`, is React-free and reads no browser globals at module scope. Until the name is decided it is a private, source-only internal package (`exports` points at `src/index.ts`). It gains a `dist` build and publish configuration when the name is decided.
- **`packages/cli` is `@travel-ui/cli`** (working name, TBD). It is a stub. The bin name is decided together with the package name. The registry content is bundled inside the CLI package and versioned with it. There is no registry server: `npx @travel-ui/cli@<version> add <Name>` pins a version.
- **The root package is the lab.** It holds Storybook and the library source. It is `private: true` and never published. `npm run build` is the size-budget and type check of the whole library.
- **Import path rules.**
  1. Component source in root `src/**` imports shared code only as `@travel-ui/core` (bare specifier). Never a relative path into `packages/`, never a deep path.
  2. A component imports another component by relative path (`../../<Group>/<Name>/<Name>`). The registry installs relative imports together with the component, and `@travel-ui/core` becomes an npm dependency of the consumer.
  3. `packages/core` imports nothing from root `src/` and nothing from `react` or `react-dom`, and reads no browser globals at module scope (server rendering safe, SRD NFR-2).
  4. Nothing imports `packages/cli`.
  5. Stories and `src/fixtures.ts` follow rule 1.
- **Enforcement.** The `exports` map exposes only `.`, so deep imports fail to resolve. A CI step greps for relative imports into `packages/` and for React imports in `packages/core`.
- **Registry metadata is generated at build time** from each component's import graph: a relative import means a co-installed component, `@travel-ui/core` means an npm dependency. A hand-written `registry.json` beside a component is allowed only for extras that imports cannot show (for example the carrier logo SVG files).
- **CSS (amends [ADR 0001](./0001-plain-css-with-custom-properties.md)).** Each component's `*.css` file is copied with the component. `tokens.css` is copied once, on the first `add`. `@layer travel-ui`, the `tui-` prefix, `--tui-*` tokens and logical properties are unchanged. There is no prebuilt `travel-ui/styles.css`.
- **Locale.** Components take `locale` and `messages` props (`LocaleProps` from `@travel-ui/core`) and default to `'en'`. There is no provider and no context.
- **Installed layout** mirrors the repository (`<dir>/<Group>/<Name>/<Name>.tsx`, `<dir>/styles/tokens.css`), so relative imports work without rewriting. See [CLI spec](../CLI.md).

## Alternatives

- **`src/core/` now, workspaces later.** No tooling change today, but the code later moves paths and every import is rewritten.
- **One unscoped package with the CLI and a `/core` subpath.** One version to track, but the CLI's dependencies would land in every consumer's `node_modules`, and the unscoped name is taken.
- **Conventional npm component package.** Rejected in PRD §6.1: consumers could not change component internals.
- **Registry served as JSON from GitHub Pages.** Needs hosting and version negotiation between the CLI and the registry.

## Consequences

- One lockfile and one `npm ci` install everything.
- The lab consumes core from source, so tests need no build step first.
- Size budgets measure the library with `@travel-ui/core` bundled, which is what a consumer ships.
- The names must be decided before publishing, because the docs, the CLI bin and the `npx` command all use them.
- Publishing happens under the decided names.
