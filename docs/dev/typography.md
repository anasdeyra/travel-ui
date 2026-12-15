# Typography and fonts

Components inherit the app's font (`--tui-font-family: inherit`). Their layout must not depend on which font that is. A different font changes character width and glyph size. It must not change the line box, the spacing or the layout.

## Rules

- **Inherit the font.** A component never names a typeface. It uses `font-family: var(--tui-font-family)`. **Convention.**
- **Line height is a unitless token** (`--tui-line-height-tight` or `-normal`). Never `normal`, never a length. The line box is then font size times the number, in any font. **Convention.**
- **Space, size and radius are `rem` tokens.** Use `em` only for tracking, so it follows the text's own size. Do not size a box in `ch`, `ex` or `cap`. The one exception is a column of digits, which uses `tabular-nums` (`--tui-font-numeric`). **Convention.**
- **No fixed width on text.** Text boxes can shrink (`min-inline-size: 0`) and long words wrap. **Checked by:** the font stories and their overflow check (below).
- **Numbers use `--tui-font-numeric`,** so digits keep one width. **Convention.**

## The lab font

The lab draws every story in bundled fonts: Inter, with Noto Sans Arabic and Noto Sans JP for Arabic and Japanese (`@fontsource-variable/*`, loaded in `.storybook/preview.tsx`). `system-ui` is a different font on every machine, so it made Chromatic differ from a local run. Do not put `system-ui` first in a lab stack: use `var(--lab-font)`. See [ADR 0010](../adr/0010-editorial-visual-language.md) item 7.

## Fonts, languages and directions

One Storybook page, `Foundations/Fonts, languages and directions` (`src/foundations/FontsLanguagesDirections.stories.tsx`), holds these cases. Components do not carry their own. Each component adds its `MaxContent` fixture to that page, in an agent view in a narrow frame.

- **Fonts.** The toolbar **Font** switch inherits one very different app typeface: Roboto, Apple system, Microsoft system, Open Sans, Montserrat (wide), Oswald (narrow) or Merriweather (serif). One story per font pins `globals: { font }` and asserts no horizontal overflow and a line height of exactly the token times the font size. The two OS fonts cannot be bundled: they show only on their own OS (the lab font elsewhere) and Chromatic does not snapshot them.
- **Languages.** `English`, `French`, `German` (long words), `Japanese` (no spaces to wrap on) and `RTL Arabic` (the page is mirrored and written in Arabic). Each uses the reference message set (`messages.ts` beside the component, FR-L3) and asserts every amount reads as `formatMoney` writes it for that locale, and that the translated text shows. `RTL Arabic` also asserts `direction: rtl`.

**Checked by:** `npm test`.

The font stories prove the layout, not the look: the app's own font can still differ.
