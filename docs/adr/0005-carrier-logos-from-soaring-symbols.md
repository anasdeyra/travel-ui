# 5. Carrier logos from Soaring Symbols, static files, CSS-only dark switch

**Status:** Accepted (2026-12-09). The user accepted the trademark risk below. Component-specific parts predate the 2026-12-12 catalogue reset.

## Context

- Logos should work with no setup. Source: [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) `0.6.4`: 187 active passenger airlines after filtering, each with a mark.
- **Licence is split.** Code and `airlines.json` are MIT. The SVG marks are unlicensed trademarks of their owners; some were traced without a copyright check. Users must follow owner guidelines and not alter marks.
- **Codeshare** needs the operating airline's mark, so all active airlines are covered, not a top-N.
- **Dark scheme:** many marks are dark and vanish on dark backgrounds. 179 have a `-dark` file upstream (23 identical to light); 8 have none.
- Schemes switch through `color-scheme` on any ancestor (NFR-V2). `prefers-color-scheme` only follows the OS, so it is not allowed.

## Decision

1. **Bundle one mark per airline** (icon, else logo), plus a distinct dark file when upstream has one. `npm run logos` (run by hand, not in CI) pins the version, fetches via jsDelivr, rejects unsafe SVGs (`<script`, `on*=`, `<foreignObject`, external refs, over 64 kB), and writes `assets/carriers/<IATA>.svg`, `<IATA>-dark.svg`, `manifest.json`, plus upstream `LICENSE` and `DISCLAIMER.md`. Ambiguous codes are mapped in the script (`AS`, `AV`); any new ambiguity throws.
2. **Shown as `<img src={baseUrl}{IATA}.svg>`.** No SVG script can run, the browser caches it, SSR emits plain HTML, and nothing enters the JS bundle.
3. **Three dark classes.** *Swap* (156): show the dark file. *Dark-safe* (23): light file as is. *Tile* (8: `AD BI CI G3 NH QH TR VY`): light mark on a light tile (`--tui-color-logo-surface`) in dark only.
4. **CSS-only switch.** A registered `<color>` property set to `light-dark(#000, #fff)` resolves per element; `@container style(--tui-carrier-logo-scheme: #fff)` swaps images and drops the tile. Without style-query support, the tile version shows, still legible.
5. **Unknown codes** show the code as text in a neutral tile. Code lists are generated from the manifest and tested against the files. The disclaimer is repeated in the docs page, `assets/carriers/` and the registry notice.

## Rejected

- **App-provided URL resolver:** no legal exposure, but nothing works out of the box.
- **Text only:** safest, loses the main visual cue.
- **Hotlink jsDelivr at runtime:** a slug map in JS and a third-party request per page.
- **Inline SVG in JS:** about 870 kB of JS and unsafe `innerHTML`.
- **Bundler URL imports:** Vite-specific; every SVG lands in the app build.
- **Top-100 subset:** codeshare operators lose their logo.
- **Dark via `<picture media>`, `light-dark(url())`, a `data-tui-scheme` attribute, JS detection or `filter: invert()`:** follow only the OS, lack Safari support, add a second switch, break SSR, or alter the mark.

## Consequences

- **Trademark risk, accepted.** Use is limited to identifying an airline next to a flight; apps own their use. On an owner's removal request: delete the files, add the code to `EXCLUDE` in the script. Copies already installed cannot be withdrawn.
- **Weight:** 343 SVGs, about 872 kB on disk; about 490 B gzip of JS for the code lists.
- Old Firefox (before 151) and Safari (before 18) show the tile instead of the dark file. Swap `<img>`s are `loading="lazy"`, so the hidden one is normally not fetched.
- A missing file shows the browser's broken image.
- Storybook serves the files through `staticDirs`. How the CLI installs them is not decided ([CLI install](../cli/install.md)).
