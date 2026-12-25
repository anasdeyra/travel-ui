# Repo layout and import rules

## Folders

```
src/<Group>/<Name>/  one component: .tsx, .css, .stories.tsx, .mdx, fixtures.ts (for example src/offer/PriceBreakdown/)
src/shared/          internal parts components share: buttons, chips, fields, menus, dates, icons, hover tip, icon Specs
src/index.ts         public exports
src/styles/          tokens.css (--tui-* tokens), token and built-CSS tests
src/foundations/     stories of the tokens and the shared parts, not in dist
src/site/            tests for the docs site, not in dist
packages/core/src/   @travel-ui/core: data model types, messages helper, money, date, time and duration formatters, date and phone input, countries
packages/cli/        @travel-ui/cli: installer CLI (stub)
assets/carriers/     airline logos from `npm run logos` (not MIT, see ADR 0005)
assets/brand/        site logo and favicon (placeholder)
scripts/             download-carrier-logos.mjs
.storybook/          config, theme, doc blocks for MDX pages (blocks/)
```

Package names are working names ([ADR 0004](../adr/0004-package-and-registry-layout.md)).

## Import rules

Numbering follows ADR 0004. Each rule says how it is enforced.

1. `src/**` imports shared code only as `@travel-ui/core`. No relative or deep paths into `packages/`. **Checked by:** the "Import rules" step in `.github/workflows/ci.yml`, and `exports` in `packages/core`.
2. Components import each other by relative path. **Convention.**
3. `packages/core` imports nothing from `src/`, `react` or `react-dom`. **Checked by:** the same CI step. It also reads no browser globals at load. **Convention:** nothing checks that.
4. Nothing imports `packages/cli`. **Checked by:** the same CI step.

The CI step is a `grep`. It runs only in CI, not in `npm run checkpoint`.
