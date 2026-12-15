# Risks

| Risk | Answer |
|------|--------|
| The data model does not fit a provider | Reject the hypothesis and record the limit. No provider branch. |
| Some browsers lack `Intl.DurationFormat` or Temporal | Small built-in duration fallback. Times are place-local, so no zone math. |
| Chromatic free tier runs out | Snapshot only changed stories (TurboSnap); else Playwright screenshots. |
| App CSS resets break components | Cascade layer and prefixed classes; a story renders each component under a hostile reset. |
| Bundle grows past budget | Size budgets per component in CI. |

## Open questions

1. Provider adapters (for example Amadeus NDC to the data model): in this repo as separate packages later?
2. npm package names. `@travel-ui/core` and `@travel-ui/cli` are working names; decide before publishing ([ADR 0004](../adr/0004-package-and-registry-layout.md)).
3. Does a hotel catalogue follow the flight one?
4. Docs site: page layout for the new catalogue, and which framework for a later docs app (Vite SPA, Astro or Next.js).

Decided: browsers (NFR-3 in [quality.md](../requirements/quality.md)), licence MIT.
