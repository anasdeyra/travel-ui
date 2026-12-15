# Component docs

Each component has two docs. They never contradict each other, and neither restates a requirement: both link to it.

| | Storybook page | README |
|---|---|---|
| For | People judging the component | The developer who installed it and owns the code |
| File | `<Component>.mdx` next to the stories | `README.md` in the component folder, installed with it |
| Owns | Behaviour and states | Props, data contract, how to customise |

Props and data contract are written once, in the README. The Storybook page embeds them with `TypeDef`.

## Storybook page

Use the blocks in `.storybook/blocks/`. Sections, in order:

1. Title, `StatusBadge` (Draft, Accepted, Rejected), one-line purpose.
2. Problem, in one or two lines.
3. Hypothesis, and its conclusion once recorded.
4. `Install` block.
5. Two audiences: a short paragraph each, `Agent` and `Traveler` stories side by side, and any field the traveler view drops.
6. States: one `State` block per relevant [travel case](travel-cases.md), each in both audiences.
7. Data contract: `TypeDef` and a typed `Fixture`.
8. Do and don't pairs, each backed by a story. Values shown as sent, never rounded, summed or converted.
9. Accessibility: keyboard model, accessible names, live regions, screen-reader check status (FR-A1 to FR-A4).
10. Limits, and what would reject the hypothesis.
11. `CopyPrompt` with an agent prompt that installs and wires it. No personal data.

## README

Copied into the app's repo, so it must work without Storybook or this repo. Sections, in order:

1. What it is, in two lines, plus the Storybook link.
2. Install: the CLI command, files added, components it pulls in.
3. Usage: smallest example, one per audience, one with `locale` and `messages`.
4. Props table: name, type, default, meaning. Include `audience`, `locale`, `messages`, `className`.
5. Data contract: input type, required fields, what happens when an optional field is missing.
6. Audience: what differs between views, where the wording lives, what must show in both.
7. Customise, easiest first: tokens, `messages`, `className`, then edit the code. Name the files for layout, styles and each view.
8. States and callbacks.
9. Keyboard model and roles.
10. Testing: run its stories and the shared audience test (FR-U7).
11. Updating: `diff` and `update`, and what happens to local edits.

## Rules

- Use [glossary](../../CONTEXT.md) terms only. No second name for a thing.
- Code samples compile against the real types. A broken sample is a failing doc.
- Short sentences. Spell out abbreviations on first use, except IATA and ISO codes.
- Label working names and unpublished packages as such.
