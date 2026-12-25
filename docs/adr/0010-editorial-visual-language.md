# 10. Editorial look: blue accent, Apple neutrals, lively springs

**Status:** Accepted (2026-12-12). Changes [ADR 0003](./0003-css-spring-motion-tokens.md) (spring values, height motion) and [design requirements](../requirements/design.md).

## Context

The first look (grey, violet accent, small radii, barely visible springs) felt flat. Goal: clean and editorial like Apple and Tailwind UI, visibly springy motion, blue accent. Everything must stay overridable through tokens and pass NFR-A2 contrast in both schemes.

## Decision

1. Rewrite `tokens.css`, then restyle components and the docs site on it.
2. **Accent:** `#0066CC` light, `#0A84FF` dark. Not Apple's `#007AFF`: 4.02:1 on white fails.
3. **Dark accent fills use a near-black label:** white on bright blue fails (3.65:1), black passes (5.76:1). No separate fill token, so an accent-only override still works (NFR-V4).
4. **Neutrals.** Light: text `#1D1D1F`, muted `#636366`, page `#F5F5F7`, surface `#FFFFFF`. Dark: page `#000000`, surface `#1C1C1E`, text `#F5F5F7`, muted `#A1A1A6`.
5. **Status.** Light: positive `#1F8037`, negative `#D70015`, warning `#B25000`. Dark: `#30D158`, `#FF453A`, `#FF9F0A`.
6. **Surfaces:** 1px hairline plus a soft wide shadow. Not borderless: invisible on a white host page.
7. **Type:** components inherit the app font. The lab and docs site use bundled fonts (Inter, Noto Sans Arabic, Noto Sans JP), not `system-ui`, so Chromatic matches a local run ([typography](../dev/typography.md)). Adds `2xl` (1.5rem), `3xl` (2rem), bold, and tighter tracking for display text.
8. **Radius:** 8, 12, 18, 24 px. Cards 18, inner tiles 12, buttons and chips pill (replaced by [ADR 0014](./0014-one-control-shape.md)).
9. **Density:** airy by default; `[data-tui-density="compact"]` switches spacing tokens only.
10. **Springs:** spatial damping 0.7 (about 4.6% overshoot), effects 1.0. Press scale 0.97.
11. **One disclosure pattern (native `details`) may animate height** through `interpolate-size` and `::details-content`. Height uses the effects easing, not the spring, because overshoot shrinks the content back ([disclosure rules](../dev/patterns/disclosure.md)). Lists, hover and press stay on transform, opacity and colour.
12. **Extra motion:** price bump on reprice, hover lift on selectable cards (pointer only), list enter stagger (first 8 items, about 30 ms apart), springy chevrons and checks. All off under reduced motion.

## Rejected

- **Apple `#007AFF`:** fails contrast on white.
- **Tailwind blue-600/500:** reads violet and "SaaS".
- **White labels on a deeper dark fill:** needs a fill token an accent-only override would miss.
- **Borderless tonal cards:** vanish on white pages.
- **Bouncier springs (0.6):** prices wobble in dense lists.
- **No height motion at all:** rows below an opening panel jump.

## Consequences

- Every Chromatic baseline changes; built-CSS tests allow the disclosure exception.
- New tokens (display sizes, tracking, radius `xl`, density). Not breaking yet: nobody has installed the library.
- Height motion must never be used on list items.
- Density is a token switch, not a per-component or per-story concern. One whole-library compact pass runs in Sprint 3 (roadmap). Do not add compact stories or density props.
