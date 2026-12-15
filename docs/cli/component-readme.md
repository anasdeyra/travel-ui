# Component README (planned)

Not built. The CLI is a stub, so no component has a README today. The Storybook page is the only component doc ([component docs](../dev/component-docs.md)).

When the CLI can install a component, each one gets a `README.md` in its folder, copied into the app's repo. It must work without Storybook or this repo.

1. What it is, in two lines, plus the Storybook link.
2. Install: the CLI command, files added, components it pulls in.
3. Usage: smallest example per audience, and one with `locale` and `messages`.
4. Props table: name, type, default, meaning. Include `audience`, `locale`, `messages`, `className`.
5. Data contract: input type, required fields, what happens when an optional field is missing.
6. Audience: what differs between views, where the wording lives, what must show in both.
7. Customise, easiest first: tokens, `messages`, `className`, then edit the code. Name the files for layout, styles and each view.
8. States and callbacks.
9. Keyboard model and roles.
10. Testing: run its stories and the audience checks.
11. Updating: `diff` and `update`, and what happens to local edits ([install](install.md#updates)).

Props and the data contract are then written once, in the README. The Storybook page embeds them with `TypeDef`. Code samples compile against the real types.
