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

Locale, audience, direction, colour scheme, font (the lab font, or one of seven very different ones, see [typography](typography.md)), reduced motion. The defaults are `en`, `traveler`, `ltr`, `light`, the lab font and no reduced motion. `npm run test:dark` flips the scheme default to dark.

## Locale and audience are opt-in

- **Locale:** declare `args: { locale: 'en' }` on the story or meta. The component then gets the toolbar locale. Messages come from `parameters.messages`, keyed by locale.
- **Audience:** set `parameters: { audience: true }`. An `audience` arg, set in the story or edited in Controls, wins over the toolbar.
- Write args as an object in the story itself, not a shared constant or a spread. Storybook cannot save Controls edits to anything else.
- **Known gap:** a `locale` arg edited in Controls does not win over the toolbar. The decorator always passes the toolbar locale once `locale` is declared.

## Every story, both schemes

The accessibility check runs on every story ([checks](checks.md)). So does a spoken-name check: visible-only text needs an accessible name, and a hidden name cannot be empty.
