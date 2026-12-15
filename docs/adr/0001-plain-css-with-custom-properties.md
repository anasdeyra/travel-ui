# 1. Plain CSS with custom properties, in a cascade layer

**Status:** Accepted (2026-12-09). How CSS ships was changed by [ADR 0004](./0004-package-and-registry-layout.md): each component's CSS is copied with it, with no prebuilt stylesheet.

## Context

Components must drop into any React app: Tailwind, CSS Modules, CSS-in-JS or plain CSS, with or without server rendering.

## Decision

- All rules in `@layer travel-ui`, so any unlayered app style wins without specificity fights or `!important`.
- Class names start with `tui-`. No global element selectors, no reset.
- Design values come from `--tui-*` custom properties. Fonts inherit from the app.
- Logical properties only (`margin-inline-start`), so RTL needs no second stylesheet.

## Rejected

- **Tailwind:** apps must configure it to scan our files; useless without Tailwind.
- **CSS-in-JS:** runtime cost, SSR/RSC setup, extra peer deps.
- **Headless:** lightest, but every app re-invents the travel states.
- **CSS Modules:** needs bundler support; hashed names are hard to override.

## Consequences

- Zero runtime cost; works with any stack.
- Theming is limited to the tokens. Deeper changes use `className` or editing the source.
- Hard to reverse: switching would break every app's overrides.
