# 3. Spring motion through CSS tokens, no motion library

- **Status:** Accepted (2026-12-09); spring values and disclosure height motion amended by [ADR 0010](./0010-editorial-visual-language.md)

## Context

The default look must feel alive, with spring-based interactions inspired by Material Design 3. The PRD also requires React as the only runtime dependency, an atom under 2 kB and the full library under 30 kB (min + gzip). ADR 0001 puts all styling in plain CSS with `--tui-*` custom properties.

## Decision

- Motion is expressed as CSS tokens: `--tui-motion-spatial-*` (position, size, shape; may overshoot) and `--tui-motion-effects-*` (color, opacity; no overshoot). Each token pairs a duration with a `linear()` easing that samples a spring curve.
- Components animate only `transform`, `opacity` and colors.
- `prefers-reduced-motion: reduce` removes spatial motion; effects may remain as short crossfades.
- Small React hooks are allowed for enter, exit and reordering animations, within the size budgets.

## Alternatives

- **JS motion library (for example `motion/react`):** real physics and interruptible springs, but a runtime dependency of tens of kilobytes that breaks the PRD size and dependency goals.
- **Motion on the docs site only:** lighter components, but consumers would get a static default and re-invent the interactions.

## Consequences

- Zero runtime cost; consumers retune or disable motion by overriding tokens.
- `linear()` springs are not interruptible with velocity like physics springs. A state change mid-animation restarts from the current value.
- Browsers without `linear()` fall back to a plain easing.
- Consumers' overrides depend on the token names, so renaming them later is a breaking change.
