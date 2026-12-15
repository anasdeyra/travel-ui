# CLI install details

## Install folder

Picked in this order, then saved to `travel-ui.json` on the first `add`:

1. `--dir <path>`.
2. `dir` in `travel-ui.json`.
3. Detected: `src/components/travel-ui` if `src/` exists, else `components/travel-ui`. The CLI asks to confirm; `--yes` accepts.

## Layout

Mirrors this repo, so relative imports between components work unchanged:

```
<dir>/<Group>/<Name>/<Name>.tsx
<dir>/<Group>/<Name>/<Name>.css
<dir>/styles/tokens.css
```

## Config: `travel-ui.json`

```json
{
  "$schema": "<schema URL, TBD>",
  "dir": "src/components/travel-ui",
  "components": {
    "Name": { "version": "0.1.0", "files": { "<Group>/<Name>/<Name>.tsx": "<sha256 at install>" } }
  }
}
```

Each hash records the file as installed, so the CLI can tell if you edited it.

## Dependencies

- Built from each component's imports (ADR 0004). `add Foo` installs only what `Foo` imports.
- Adds `@travel-ui/core` to your `dependencies` if missing, using the package manager from your lockfile.

## Updates

- Hash matches: unchanged, `update` replaces it.
- Hash differs: never overwritten. The CLI prints the diff and exits non-zero, unless `--overwrite`.

## Assets

Files imports cannot show (the airline logos, ADR 0005) are listed in a hand-written `registry.json`. How logos install, and how assets take part in `diff` and `update`, is not decided.

## Frameworks

Vite and Next.js App Router. Next.js Pages Router only after you move the CSS imports to `_app` (known limit).
