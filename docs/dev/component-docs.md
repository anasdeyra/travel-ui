# Component docs

Each component has one doc: a Storybook page, `<Name>.mdx`, next to its stories. It never restates a requirement: it links to it.

Planned, not built: an installed `README.md` per component, once the CLI works ([spec](../cli/component-readme.md)).

## Sections, in order

Use the blocks in `.storybook/blocks/`. **Convention** for all of them.

1. Title, `StatusBadge` (Draft until the maintainer approves the built screens, then Accepted), one-line purpose.
2. **Problem**, in one or two lines.
3. `Install` block.
4. **Two audiences:** a short paragraph, `Agent` and `Traveler` stories side by side, and any field the traveler view drops.
5. **Design:** the references (product, URL, date captured), then one entry per decision: what we chose and what we rejected. A few lines each. A decision big enough for an ADR links to it.
6. **Limits:** what is missing or untested.
7. **Data contract:** `TypeDef` for the props and input type, and a typed `Fixture`. This is the one place props are written down.

There is no States section. The stories show each [travel case](travel-cases.md) and Storybook lists them.

Add when they help:

- **Do and don't** pairs, each backed by a story. Values shown as sent, never rounded, summed or converted.
- **Accessibility:** keyboard model, accessible names, live regions, and whether a screen reader was tried by hand (FR-A1 to FR-A4).
- `CopyPrompt` with an agent prompt that installs and wires the component. No personal data.

Pages written before 2026-12-25 keep their Hypothesis and research sections until the component next changes.

## Rules

- Use [glossary](../../CONTEXT.md) terms only. No second name for a thing. **Convention.**
- Short sentences. Spell out abbreviations on first use, except IATA and ISO codes. **Convention.**
- Label working names and unpublished packages as such. **Convention.**
- Every claim about behaviour is backed by a story or test. A limit nobody tested is listed under **Limits**, not stated as fact. **Convention.**
- Code samples compile against the real types. A broken sample is a failing doc. **Convention.**
