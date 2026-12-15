# Accessibility

Target: WCAG 2.2 level AA.

- **NFR-A1** Zero axe violations in the Storybook tests (`a11y: { test: 'error' }`).
- **NFR-A2** Text contrast at least 4.5:1 (3:1 for large text and UI edges), in light and dark.
- **NFR-A3** Interactive targets at least 24 × 24 px (WCAG 2.5.8).
- **NFR-A4** Focus always visible and never hidden (WCAG 2.4.7, 2.4.11), using the shared focus-ring token.
- **FR-A1** Interactive parts document their keyboard model and test it in a `play` function.
- **FR-A2** Codes and symbols have accessible names: IATA codes, Day offsets, ratings, stops.
- **FR-A3** Async changes are announced through a polite live region.
- **FR-A4** Complex interactive parts are checked by hand with VoiceOver (Safari) and NVDA (Firefox) before Accepted.
