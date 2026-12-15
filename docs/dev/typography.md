# Typography and fonts

Components inherit the app's font (`--tui-font-family: inherit`). Their layout must not depend on which font that is. A different font changes character width and glyph size. It must not change the line box, the spacing or the layout.

## Rules

- **Inherit the font.** A component never names a typeface. It uses `font-family: var(--tui-font-family)`. **Convention.**
- **Line height is a unitless token** (`--tui-line-height-tight` or `-normal`). Never `normal`, never a length. The line box is then font size times the number, in any font. **Convention.**
- **Space, size and radius are `rem` tokens.** Use `em` only for tracking, so it follows the text's own size. Do not size a box in `ch`, `ex` or `cap`. The one exception is a column of digits, which uses `tabular-nums` (`--tui-font-numeric`). **Convention.**
- **No fixed width on text.** Text boxes can shrink (`min-inline-size: 0`) and long words wrap. **Checked by:** a story per component with a stress font and an overflow check (below).
- **Numbers use `--tui-font-numeric`,** so digits keep one width. **Convention.**

## The lab font

The lab draws every story in bundled fonts: Inter, and Noto Sans Arabic for the RTL stories (`@fontsource-variable/*`, loaded in `.storybook/preview.tsx`). `system-ui` is a different font on every machine, so it made Chromatic differ from a local run. Do not put `system-ui` first in a lab stack: use `var(--lab-font)`. See [ADR 0010](../adr/0010-editorial-visual-language.md) item 7.

## Stress fonts

The toolbar **Font** switch inherits `Lab Wide` (Inter at 118%) or `Lab Narrow` (86%). They stand in for an app typeface that is wider or narrower. Every component adds a `WideFont` and a `NarrowFont` story that pin `globals: { font }`, with long text in a narrow frame. Each asserts no horizontal overflow and a line height of exactly the token times the font size. **Checked by:** `npm test` (`PriceBreakdown.stories.tsx` is the example).

The stress fonts scale one font. A real font also changes the shapes and the x-height. They prove the layout, not the look.
