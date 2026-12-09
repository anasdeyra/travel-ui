# 1. Plain CSS with custom properties, in a cascade layer

- **Status:** Accepted (2026-12-09); CSS distribution amended by [ADR 0004](./0004-package-and-registry-layout.md)

> Superseded in part by [ADR 0004](./0004-package-and-registry-layout.md) (CSS distribution).

## Context

The library must drop into any existing React app with no friction. Consumers may use Tailwind, CSS Modules, CSS-in-JS or plain CSS, and may render on the server.

## Decision

Ship one prebuilt stylesheet, `travel-ui/styles.css`. All rules sit in `@layer travel-ui`, use `tui-` prefixed class names, read design values from `--tui-*` custom properties, and use logical properties for RTL.

## Alternatives

- **Tailwind classes:** forces consumers to configure Tailwind to scan the package; unusable for non-Tailwind apps.
- **CSS-in-JS:** runtime cost and SSR/RSC setup.
- **Headless:** lightest, but every adopter re-invents the travel states the library exists to standardize.

## Consequences

- Zero runtime styling cost; works with any stack and with server rendering.
- Consumer styles win over ours without `!important`, because un-layered rules beat layered ones.
- Theming is limited to what custom properties expose. Deeper changes go through `className`.
- Changing approach later would break every consumer's overrides, so this is hard to reverse.
