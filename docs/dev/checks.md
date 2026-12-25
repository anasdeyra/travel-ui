# Checks

Work is not done until every check passes. `npm run checkpoint` runs the first six rows. CI (`.github/workflows/ci.yml`) runs them as separate steps, plus the two rows marked CI only.

| Command | What it checks |
|---------|----------------|
| `npm run typecheck` | TypeScript strict. |
| `npm test` | Every story as a test (`play` plus the accessibility check, light scheme) and the unit tests. |
| `npm run test:dark` | The same stories in the dark scheme. |
| `npm run build` | Builds `dist/` (not published) for the next two rows. |
| `REQUIRE_DIST=1 npx vitest run --project unit builtCss` | Built CSS keeps native `light-dark()` for every colour token. |
| `npm run size` | Size budgets in `.size-limit.json`. They measure built JS with core. CSS is not measured. |
| Import rules | CI only. See [repo layout](repo.md#import-rules). |
| Chromatic | CI only (`visual` job). Visual changes must be approved. |

## Also

| Command | Does |
|---------|------|
| `npm run storybook` | Lab at http://localhost:6006. |
| `npm run build-storybook` | Static site into `storybook-static/`. CI builds it in the `site` job. |
| `npx vitest run --project unit` | Unit tests only (`packages/*/src`, `src/**/*.test.ts`). |
| `npm run shots` | Screenshots every story, popover, phone and dark state into `screenshots/`. Add a prefix to narrow: `-- search`. |
| `npm run logos` | Downloads airline logos. |

## Rules

- Accessibility violations fail `npm test` and `npm run test:dark` (`a11y: { test: 'error' }` in `.storybook/preview.tsx`). **Checked by:** those commands.
- Any disabled accessibility rule has a comment saying why. **Convention.**
- When several failures share a cause, fix the shared code, not each caller. **Convention.**
