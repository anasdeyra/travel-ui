# Typography and fonts

Components inherit the app's font (`--tui-font-family: inherit`). A different font changes character width and glyph size. It must not change the line box or the spacing.

## Rules

- **Inherit the font.** A component never names a typeface. It uses `font-family: var(--tui-font-family)`. **Convention.**
- **Line height is a unitless token** (`--tui-line-height-tight` or `-normal`). Never `normal`, never a length. The line box is then font size times the number, in any font. **Convention.**
- **Space, size and radius are `rem` tokens.** Use `em` only for tracking, so it follows the text's own size. Do not size a box in `ch`, `ex` or `cap`. The one exception is a column of digits, which uses `tabular-nums` (`--tui-font-numeric`). **Convention.**
- **No fixed width on text.** Text boxes can shrink (`min-inline-size: 0`) and long words wrap. **Checked by:** the overflow checks in the `Mobile` stories, in Inter only.
- **Numbers use `--tui-font-numeric`,** so digits keep one width. **Convention.**

## The lab font

The lab draws every story in Inter (`@fontsource-variable/inter`, loaded in `.storybook/preview.tsx`). `system-ui` is a different font on every machine, so it made Chromatic differ from a local run. Do not put `system-ui` first in a lab stack: use `var(--lab-font)`. See [ADR 0010](../adr/0010-editorial-visual-language.md) item 7.

Inter is the only font tested. Look at a component in your own app's font before you ship it.
