# 10. Editorial visual language: blue accent, Apple neutrals, lively springs

- **Status:** Accepted (2026-12-12)
- **Amends:** [ADR 0003](./0003-css-spring-motion-tokens.md) (spring values, height motion), SRD §4.1 and §4.2

## Context

The first default look (Sprint 0) was a cool grey palette with a violet accent, small radii and a calm spring (damping 0.8, press scale 0.99) that was barely visible. The goal is now a clean editorial look in the spirit of Apple and Tailwind UI, with springy, visibly alive motion in the spirit of Apple and Material 3, and a blue accent. The library is still consumed inside other people's apps, so every choice must stay overridable through `--tui-*` tokens (ADR 0001) and must pass NFR-A2 contrast in both schemes.

## Decision

1. **Scope.** Rewrite `tokens.css` first, restyle all components on the new tokens, then reskin the docs site on the same tokens. ADR 0001 (plain CSS in `@layer travel-ui`) and ADR 0003 (CSS spring tokens, no motion library) stay.
2. **Accent.** `#0066CC` in light, `#0A84FF` in dark. Apple's `#007AFF` is not used: it is 4.02:1 on white and fails NFR-A2.
3. **Accent fills in dark carry a near-black label.** White on any bright blue fails 4.5:1 (3.65:1 on `#0A84FF`); black is 5.76:1. No separate fill token, so an accent-only override still works (NFR-V4).
4. **Neutrals follow Apple.** Muted is one step darker than apple.com in light and one step lighter in dark, so it keeps 4.5:1 on a pressed state layer. Light: text `#1D1D1F`, muted `#636366`, page `#F5F5F7`, raised surface `#FFFFFF`. Dark: page `#000000`, raised surface `#1C1C1E`, text `#F5F5F7`, muted `#A1A1A6`.
5. **Status colors follow Apple's high-contrast set.** Light: positive `#1F8037` (Apple's `#248A3D` darkened, because it is 4.40:1 on white), negative `#D70015`, warning `#B25000`. Dark: `#30D158`, `#FF453A`, `#FF9F0A`.
6. **Surfaces separate with a hairline and a soft shadow.** A 1px border hairline plus a wide, soft shadow. Not tonal and borderless: a host app may put components on a white page, where a tonal card disappears.
7. **Type.** Components keep `--tui-font-family: inherit` (ADR 0001). The docs site sets the system stack (`-apple-system`, SF Pro, Inter, `system-ui`); no font is downloaded. The scale gains two display sizes (`2xl` 1.5rem, `3xl` 2rem), a bold weight and negative letter-spacing tokens for display text.
8. **Shape.** Radius scale 8, 12, 18 and 24 px. Cards use 18 px, inner tiles 12 px. Buttons and chips are pills.
9. **Density.** Airy by default. `[data-tui-density="compact"]` on any ancestor switches the spacing tokens to a compact set for dense B2B screens. Only tokens change; component code does not.
10. **Springs.** Spatial damping goes from 0.8 to 0.7 (about 4.6% overshoot); effects stay critically damped (1.0). Press scale goes from 0.99 to 0.97.
11. **Height may spring for one disclosure.** A single disclosure (PriceBreakdown, LegSummary details) may animate its block size through `interpolate-size` and `::details-content`. Browsers without them open without height motion. Lists, hover and press stay on `transform`, `opacity` and color.
12. **Extra motion.** Price bump on repricing (scale through 1.06 and back, color crossfade), hover lift on OfferCard and RoomOption (pointer devices only, shadow on a pseudo-element faded with opacity), list enter stagger (first 8 items, about 30 ms apart, through a `--tui-index` custom property), and springy chevrons and check marks. All are removed under reduced motion (FR-M4).

## Alternatives

- **Apple `#007AFF` accent:** the recognisable Apple blue, but fails text contrast on white.
- **Tailwind blue-600 / blue-500:** passes, but reads more violet and more "SaaS tool".
- **Deeper dark-mode fill with white labels:** more Apple-like, but needs a separate fill token that an accent-only override would miss.
- **Tonal, borderless cards:** the cleanest Apple look, but invisible on a white host page.
- **Bouncy springs (damping 0.6) or a role split:** more playful, but prices and times wobble in dense result lists.
- **Keep NFR-M1 strict for disclosures:** zero layout cost, but rows below an opening panel jump, which is the least alive moment in the library.

## Consequences

- Every Chromatic baseline changes, and builtCss tests that forbid height transitions are rewritten for the disclosure exception.
- Token values change and new tokens appear (display sizes, tracking, radius `xl`, density). No consumer has installed the library yet, so this is not a breaking change in practice; after v1 it would be.
- Height motion costs layout on one element at a time. It must not be applied to list items.
- Density adds a second set of spacing values that every component story must be checked against.
