# 3. Spring motion through CSS tokens, no motion library

**Status:** Accepted (2026-12-09). Spring values and disclosure height changed by [ADR 0010](./0010-editorial-visual-language.md). Runtime dependency rule changed by [ADR 0013](./0013-react-aria-for-interactive-controls.md).

## Context

The default look should feel alive, with springy motion like Material 3. React must stay the only runtime dependency, within small size budgets.

## Decision

- Motion is CSS tokens: `--tui-motion-spatial-*` (position, size; may overshoot) and `--tui-motion-effects-*` (colour, opacity; no overshoot). Each pairs a duration with a `linear()` easing that samples a spring.
- Only `transform`, `opacity` and colour animate.
- Reduced motion removes spatial motion; effects may stay as short fades.
- Small React hooks are allowed for enter, exit and reorder animations, within budget.

## Rejected

- **JS motion library (`motion/react`):** real physics, but tens of kB and a runtime dependency.
- **Motion on the docs site only:** apps would get a static default and rebuild the motion.

## Consequences

- Zero runtime cost; apps retune or turn off motion through tokens.
- `linear()` springs restart from the current value when interrupted; no velocity carry-over.
- Browsers without `linear()` get a plain easing.
- Renaming tokens later breaks apps' overrides.
