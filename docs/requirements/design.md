# Design and motion

Default look: clean and editorial ([ADR 0010](../adr/0010-editorial-visual-language.md)). Light and dark through tokens.

## Tokens

- **NFR-V1** Every design value comes from a `--tui-*` token in `src/styles/tokens.css`. No hard-coded colours, radii, spacing or easings.
- **NFR-V2** Tokens resolve light and dark through `light-dark()` and `color-scheme`. Apps switch by setting `color-scheme` on any ancestor.
- **NFR-V3** Token groups: colour (surface, text, muted, border, accent, positive, negative, warning), spacing, radius, elevation, type, focus ring, motion.
- **NFR-V4** Still usable when an app overrides only the accent colour.
- **NFR-V5** Airy spacing by default. `[data-tui-density="compact"]` on any ancestor switches to compact spacing. Tokens only: no component or story is built or tested per density (one library-wide pass, Sprint 3).

## Motion

Two kinds of spring, as in Material 3: **spatial** (position, size; may overshoot a little) and **effects** (colour, opacity; no overshoot). Motion gives feedback; it never slows a task.

- **FR-M1** Tokens include at least `--tui-motion-spatial-fast`, `-default`, `-slow`, and `--tui-motion-effects-fast`, `-default`. Each pairs a duration with a `linear()` spring easing.
- **FR-M2** Interactive surfaces have hover, pressed and focus states with spring feedback.
- **FR-M3** Animate state changes: selection, expand and collapse, price change, availability change, list reorder.
- **FR-M4** Under `prefers-reduced-motion: reduce`, or `[data-tui-motion="reduce"]` on any ancestor, spatial motion is removed. Effects may stay as short fades.
- **NFR-M1** Animate only `transform`, `opacity` and colour, so layout never runs. One exception: the native `details` disclosure may animate its height (ADR 0010).
- **NFR-M2** No JavaScript motion library.
