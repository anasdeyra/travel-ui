# How the lab works

Set up in `.storybook/preview.tsx`. This page says what a story gets and what it must opt into.

## Frame

The lab canvas is full screen, so a small component must not stretch. Set `parameters: { frame: { width: '26rem', card: true } }` on the meta.

- `width`: the container width in a real page, capped at the canvas width. The frame is centred both ways.
- `card`: draws the card the component sits on.
- `flush`: the card has no inline padding, so rows with a hover background reach the card edge. The component sets its own inline inset.
- A story overrides it, for example a narrower `width` for long text.
- No `frame` means full width, for page-level components.

Do not write width decorators.

## Toolbar

Audience, colour scheme and reduced motion. The defaults are `traveler`, `light` and no reduced motion. Stories are in English, left to right, in the [lab font](typography.md). `npm run test:dark` flips the scheme default to dark.

## Audience is opt-in

- Set `parameters: { audience: true }`. An `audience` arg, set in the story or edited in Controls, wins over the toolbar.
- Write args as an object in the story itself, not a shared constant or a spread. Storybook cannot save Controls edits to anything else.

## Every story, both schemes

The accessibility check runs on every story ([checks](checks.md)). So does a spoken-name check: visible-only text needs an accessible name, and a hidden name cannot be empty.
