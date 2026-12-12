# Registry CLI spec

> Specification for the travel-ui registry CLI. Spec only: the CLI is not implemented yet; the stub lives in `packages/cli`.

- **Status:** Draft (2026-12-09)
- **Related:** [PRD §6.1](./PRD.md), [SRD](./SRD.md), [ADR 0004](./adr/0004-package-and-registry-layout.md)

## 1. Purpose and non-goals

The CLI installs component source files into a consumer's repository, resolves the components they compose, and lets the consumer inspect and adopt upstream changes explicitly.

The package is `@travel-ui/cli` (working name, TBD; see ADR 0004). The examples below use `npx @travel-ui/cli`.

Non-goals:

- No silent overwrite of consumer edits (PRD §6.1).
- No automatic synchronization of upstream changes (PRD §3).
- No `init` command: the config file is written on the first `add`.

## 2. Commands

| Command | What it does |
|---------|--------------|
| `add <Name...> [--dir <path>] [--yes] [--overwrite]` | Install components and the components they compose. Writes `tokens.css` once. |
| `diff [Name...]` | Print unified diffs between the upstream files and the local files. With no names, diff every installed component. |
| `update <Name...> [--overwrite]` | Replace unchanged files with the upstream version. Refuse to touch modified files unless `--overwrite`. |

Component names are case-insensitive: `add foo` and `add Foo` are the same.

## 3. Install directory resolution

The CLI picks the install directory in this order:

1. The `--dir <path>` flag.
2. The `dir` value in `travel-ui.json`.
3. Detection: `src/components/travel-ui` if `src/` exists, otherwise `components/travel-ui`. The CLI asks the user to confirm the detected path. `--yes` accepts it.

The chosen directory is written to `travel-ui.json` on the first `add`.

## 4. Installed layout

The installed layout mirrors the repository, so relative imports between components work without rewriting:

```
<dir>/
  <Group>/<Name>/<Name>.tsx
  <Group>/<Name>/<Name>.css
  styles/tokens.css
```

A consumer imports a component as `import { Name } from "@/components/travel-ui/<Group>/<Name>/<Name>";`.

## 5. Config file

`travel-ui.json` sits at the project root:

```json
{
  "$schema": "<schema URL, TBD>",
  "dir": "src/components/travel-ui",
  "components": {
    "Name": {
      "version": "0.1.0",
      "files": {
        "<Group>/<Name>/<Name>.tsx": "<sha256 at install>"
      }
    }
  }
}
```

The hashes record each file as installed, so the CLI can tell later whether the consumer modified it.

## 6. Dependency resolution

The registry metadata is generated from each component's import graph (ADR 0004):

- Composed components are installed first (`add Foo` installs only what `Foo` imports).
- `@travel-ui/core` is added to the consumer's `dependencies` if it is missing. The CLI detects the package manager from the lockfile.

## 7. Update safety

- A file whose hash matches the recorded install hash is unchanged and `update` replaces it.
- A modified file is never overwritten. The CLI prints the diff and exits non-zero, unless `--overwrite` is given.
- `diff` prints unified diffs of upstream against local, and changes nothing.

## 8. Assets

Some components need static files that imports cannot show. They are declared in the component's hand-written `registry.json` (ADR 0004). The airline logos in `assets/carriers/` are the first case (ADR 0005); how they are installed is decided with the new catalogue. How assets take part in `diff` and `update` hashing is not decided yet.

## 9. Supported frameworks

- Vite.
- Next.js App Router.
- Next.js Pages Router works only after the consumer moves the CSS imports to `_app`. This is a documented limit.

## 10. Exit codes and non-interactive use

| Code | Meaning |
|------|---------|
| 0 | Success. |
| 1 | Failure: unknown component, network or file system error, or a modified file blocked an `update`. |
| 2 | Usage error: bad flags or arguments. |

Without a TTY the CLI never prompts. If the install directory is not set by `--dir` or `travel-ui.json` and `--yes` is absent, the CLI exits with an error instead of asking.

## 11. Acceptance

Acceptance criteria:

- In a clean Vite project and a clean Next.js project, `npx @travel-ui/cli add <Name>` renders the component in under 5 minutes with no config change.
- `add <Name>` pulls in only the components it composes.
