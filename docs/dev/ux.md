# UX rules

Every component follows these. Where they clash with "use the platform feature first", these win ([ADR 0013](../adr/0013-react-aria-for-interactive-controls.md)). Each rule says **Checked by** or **Convention**.

## Controls

- Buttons, chips, fields, menus, steppers and dates come from `src/shared/`, seen in Storybook under Foundations, Controls. A component lays them out and does not restyle them. **Convention.**
- Selects, comboboxes, popovers, steppers and date pickers are React Aria. No native `<select>`, date or time input. **Checked by:** `src/styles/uxRules.test.ts`.
- 2 to 5 exclusive choices are all visible (segmented control; the picked one has no border, only a lighter raised fill). 6 or more go in a select or combobox. **Convention.**
- A segmented control is one row only while every label fits on one line. Otherwise it is one full-width column: no wrapped or orphaned label. **Convention.**
- Small counts use a `− 1 +` stepper. A date range is one range calendar. **Convention.**
- Never offer a choice that will fail validation (no origin in the destination list). **Convention.**

## Hierarchy and layout

- One primary action per component: last in reading and tab order, the only accent fill beside it, raised by an elevation token. A selected state is not accent-filled, except the chosen calendar days; a count may sit on a pale accent tint. **Convention.**
- The way on inside a component ("Next: Adult 2") is the `subtle` button: accent text on a pale accent tint. Other actions are `outline`, `link` or `icon`. **Convention.**
- Pickers and options open over the page. Opening never moves content. Outside click and Escape close. Reading folds follow [disclosure](patterns/disclosure.md). **Convention.**
- About 7 controls per visible group at most. Past that, split, fold or use presets. **Convention.**
- The gap between fields is at least twice the label-to-field gap. **Convention.**
- Field borders are the lightest grey that still passes 3:1. **Convention.**

## Depth and states

- One corner shape: controls use `--tui-radius-control`, popovers `lg`, small tags and list rows `sm`. No pills; only true circles are round ([ADR 0014](../adr/0014-one-control-shape.md)). **Checked by:** `uxRules.test.ts` (no pills); the token choice is **Convention.**
- Shadows come from `--tui-elevation-*`: 1 resting surface, 2 popover or list, 3 dialog. **Checked by:** `uxRules.test.ts`.
- Every interactive element has hover, pressed and `:focus-visible` states, using the focus ring tokens. **Convention.**
- "Open" and "holds values" look different. **Convention.**
- A text button looks like a link: accent words, no background. Hover underlines it, press darkens it. **Convention.**
- An error shows beside its field. A summary is extra, never the only place. **Convention.**
- A focused field in error shows one accent border: no red border, no ring. The message stays red. **Convention.**
- Traveler view controls are 44 px high, agent view 36 px. Nothing is under 24 px. **Convention.**

## Before done

Run `npm run shots`, then check every state: closed, each popover open, error, filled with long text, 390 px wide, dark, both audiences. Open each image and check it against every rule above. Report what fails. **Convention.**
