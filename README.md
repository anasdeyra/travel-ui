# travel-ui

Lightweight, customizable React components built for travel applications.

Travel-specific UI designed to work with your data and existing design system.

**Storybook:** [anasdeyra.github.io/travel-ui](https://anasdeyra.github.io/travel-ui/)

## Status

The component catalogue was removed on 2026-12-12 and is being re-planned around a small number of large, meaningful components, pages and flows. What remains is the foundation: design tokens, the shared data model and formatters in `packages/core`, the airline logo assets and the Storybook lab. See the [PRD](./docs/PRD.md) and [SRD](./docs/SRD.md).

## Repository layout

The repository uses npm workspaces. `packages/core` holds the shared Normalized data model types and helpers (`@travel-ui/core`), and `packages/cli` holds the registry CLI (`@travel-ui/cli`, a stub). The repository root is the Storybook lab and the library source. See [ADR 0004](./docs/adr/0004-package-and-registry-layout.md) and the [CLI spec](./docs/CLI.md).

## Licence

The code is MIT licensed. The airline marks in `assets/carriers/` are trademarks of their owners and are not covered by the MIT licence; see [ADR 0005](./docs/adr/0005-carrier-logos-from-soaring-symbols.md) and the [disclaimer](./assets/carriers/DISCLAIMER.md) before use.
