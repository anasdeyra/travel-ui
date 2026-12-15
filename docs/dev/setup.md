# Setup

## Folders

```
packages/core/src/   @travel-ui/core: data model types, messages helper, money/time/duration formatters
packages/cli/        @travel-ui/cli: installer CLI (stub)
assets/carriers/     airline logos from `npm run logos` (not MIT, see ADR 0005)
assets/brand/        site logo and favicon (placeholder)
scripts/             download-carrier-logos.mjs
.storybook/          config, theme, doc blocks for MDX pages (blocks/)
src/foundations/     token stories
src/site/            site-only tests, not in dist
src/styles/tokens.css  --tui-* tokens
src/index.ts         public exports
```

Package names are working names ([ADR 0004](../adr/0004-package-and-registry-layout.md)).

## Import rules

1. `src/**` imports shared code only as `@travel-ui/core`. No relative or deep paths into `packages/`.
2. `packages/core` imports nothing from `src/`, `react` or `react-dom`, and reads no browser globals at load.
3. Nothing imports `packages/cli`.

## Commands

| Command | Does |
|---------|------|
| `npm run storybook` | Lab at http://localhost:6006 |
| `npm test` | Every story as a test (`play` + accessibility), plus unit tests |
| `npm run test:dark` | Same, in the dark scheme |
| `npx vitest run --project unit` | Unit tests only (`packages/core`, site blocks) |
| `npm run typecheck` | TypeScript strict |
| `npm run build` | Build `dist/` for type and size checks (not published) |
| `npm run size` | Size budgets |
| `npm run checkpoint` | All of the above plus built-CSS checks. Fails CI on any failure |
| `npm run build-storybook` | Static site into `storybook-static/` |
| `npm run logos` | Download airline logos |
