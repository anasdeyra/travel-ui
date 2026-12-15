# CLI commands

Spec only. Not built yet; the stub is in `packages/cli`. Package `@travel-ui/cli` is a working name ([ADR 0004](../adr/0004-package-and-registry-layout.md)).

The CLI copies component source into your repo, pulls in the components it uses, and lets you review upstream changes before taking them.

| Command | Does |
|---------|------|
| `add <Name...> [--dir <path>] [--yes] [--overwrite]` | Install components and the components they use. Writes `tokens.css` once. |
| `diff [Name...]` | Show diffs between upstream and your files. No names: every installed component. Changes nothing. |
| `update <Name...> [--overwrite]` | Replace files you have not changed. Refuse to touch edited files unless `--overwrite`. |

Names are case-insensitive. There is no `init`: the first `add` writes the config.

It never overwrites your edits silently, and never syncs upstream on its own.

## Exit codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | Failure: unknown component, network or disk error, or an edited file blocked `update` |
| 2 | Bad flags or arguments |

Without a terminal (CI) it never prompts. If the install folder is not set by `--dir` or the config and `--yes` is missing, it exits with an error.

## Done when

- In a clean Vite app and a clean Next.js app, `npx @travel-ui/cli add <Name>` renders the component in under 5 minutes with no config change.
- `add <Name>` pulls in only the components it uses.
