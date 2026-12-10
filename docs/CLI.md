# Registry CLI spec

> Specification for the travel-ui registry CLI. Spec only: the CLI is implemented in Sprint 12 in `packages/cli`.

- **Status:** Draft (2026-12-09)
- **Related:** [PRD §6.1](./PRD.md), [SRD](./SRD.md), [ADR 0004](./adr/0004-package-and-registry-layout.md), [SPRINTS](./SPRINTS.md)

## 1. Purpose and non-goals

The CLI installs component source files into a consumer's repository, resolves the components they compose, and lets the consumer inspect and adopt upstream changes explicitly.

The package is `@travel-ui/cli` (working name, TBD before Sprint 12; see ADR 0004). The examples below use `npx @travel-ui/cli`.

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

Component names are case-insensitive: `add price` and `add Price` are the same.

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
  atoms/Price/Price.tsx
  atoms/Price/Price.css
  styles/tokens.css
```

A consumer imports a component as `import { Price } from "@/components/travel-ui/atoms/Price/Price";`.

## 5. Config file

`travel-ui.json` sits at the project root:

```json
{
  "$schema": "<schema URL, decided in Sprint 12>",
  "dir": "src/components/travel-ui",
  "components": {
    "Price": {
      "version": "0.1.0",
      "files": {
        "atoms/Price/Price.tsx": "<sha256 at install>"
      }
    }
  }
}
```

The hashes record each file as installed, so the CLI can tell later whether the consumer modified it.

## 6. Dependency resolution

The registry metadata is generated from each component's import graph (ADR 0004):

- Composed components are installed first (`add OfferCard` installs only what `OfferCard` imports).
- `@travel-ui/core` is added to the consumer's `dependencies` if it is missing. The CLI detects the package manager from the lockfile.

## 7. Update safety

- A file whose hash matches the recorded install hash is unchanged and `update` replaces it.
- A modified file is never overwritten. The CLI prints the diff and exits non-zero, unless `--overwrite` is given.
- `diff` prints unified diffs of upstream against local, and changes nothing.

## 8. Assets

Some components need static files that imports cannot show. They are declared in the component's hand-written `registry.json` (ADR 0004). `CarrierLogo` is the first (ADR 0005); its `registry.json` lives beside `CarrierLogo.tsx`.

- `add CarrierLogo` copies `CarrierLogo.tsx`, `CarrierLogo.css`, `carrierCodes.ts` and every file of `assets/carriers/` into `public/carriers/` (the default `baseUrl`): 343 SVGs plus `README.md`, `DISCLAIMER.md`, `LICENSE` and `manifest.json`. It prints the registry `notice`: airline logos are trademarks of their owners, not covered by the travel-ui MIT licence or by any licence from Soaring Symbols.
- `--carriers AF,EK,NH`: comma-separated IATA codes, case-insensitive, deduplicated. For each code the CLI copies `<CODE>.svg` and, when the manifest says `"dark": "file"`, `<CODE>-dark.svg`. It writes a `manifest.json` filtered to those codes and regenerates `carrierCodes.ts` from it, so the three sets list exactly the copied codes with their dark class. The notices are always copied.
- A requested code with no bundled mark (for example `UL`) is reported as "no logo, text fallback" and skipped. It is not an error (exit 0).
- Re-running with a different `--carriers` list replaces the code lists. The CLI never deletes files in `public/carriers/`: files no longer listed are reported as unused.
- Without the flag, everything is copied and `carrierCodes.ts` is the bundled one.
- How assets take part in `diff` and `update` hashing is decided in Sprint 12.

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

From the Sprint 12 exit criteria:

- In a clean Vite project and a clean Next.js project, `npx @travel-ui/cli add Price` renders the component in under 5 minutes with no config change.
- `add OfferCard` pulls in only the components it composes.
