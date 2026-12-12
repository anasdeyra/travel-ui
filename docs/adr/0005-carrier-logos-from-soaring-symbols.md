# 5. Carrier logos from Soaring Symbols, shown as static files with a CSS-only dark scheme switch

- **Status:** Accepted (2026-12-09). The user accepted the trademark risk described under Consequences.

> Note (2026-12-12): the component catalogue was removed and is being re-planned. Component-specific parts of this ADR are historical.

## Context

The [SRD](../SRD.md) asks for carrier logos and a bundled set was chosen so that they work with no configuration. The source is [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) (the repository moved from `anhthang/soaring-symbols`, which redirects). Release `0.6.4` (2026-12-07) lists 213 airlines. After removing cargo, ceased, defunct and duplicate-IATA entries, 187 active passenger carriers remain, and each of them has a mark.

- **Licence is split.** The code and the catalog data (`airlines.json`) are MIT. The SVG marks are not licensed: they are "trademarks and, where applicable, copyrighted works of their respective owners, included for identification and reference only". Soaring Symbols grants no licence to use them, and some marks were traced from Wikimedia Commons without a copyright check. Upstream's `DISCLAIMER.md` says nominative use "may be allowed without permission in some jurisdictions", that users must read the owner's guidelines, get permission when needed and not alter a mark to look like another brand, and that the user is responsible for their use.
- **Codeshare.** A flight sold by one airline and flown by another needs the operating carrier identified, so the marks cover every active passenger carrier, not a top-N list.
- **Dark scheme.** Many marks are dark navy or black (for example on `#111318`) and vanish in the dark scheme. 179 of the 187 marks have a `-dark` file upstream, 23 of which are byte-identical to the light file. 8 carriers have no dark variant.
- **How this repository switches schemes.** There is no scheme attribute. Tokens use `light-dark()` under `color-scheme: light dark`, consumers switch schemes by setting `color-scheme` on any ancestor (SRD NFR-V2), and Storybook's toolbar does the same. CONTRIBUTING forbids components from querying `prefers-color-scheme`. `<picture><source media="(prefers-color-scheme: dark)">` and `@media (prefers-color-scheme)` only follow the operating system, so they break that contract.
- Upstream names files by slug (`dist/airlines/air-france/icon.svg`), not by IATA code, and `airlines.json` carries the map. Two codes remain ambiguous after filtering: `AS` (Alaska, Hawaiian) and `AV` (Avianca, Avianca El Salvador). `parent` is the corporate parent, not a shared mark.

## Decision

1. **Bundle one mark per active passenger carrier**: the `icon`, else the `logo` (160 icons, 27 logos), from `soaring-symbols@0.6.4`, plus the distinct dark variant when upstream ships one. `scripts/download-carrier-logos.mjs` (`npm run logos`, run by a human, not in CI) fetches the files through jsDelivr, pins the version, rejects any SVG with `<script`, `on*=` attributes, `<foreignObject`, an external reference (`href` or `url()` to `http(s):` or `//`, or `@import`) or more than 64 kB, and writes `assets/carriers/<IATA>.svg`, `<IATA>-dark.svg` and `manifest.json`, with copies of upstream's `LICENSE` and `DISCLAIMER.md`. The overrides `AS → alaska-airlines` and `AV → avianca` are in the script, which throws on any other ambiguity. The files are committed and served as static files through `<img src={baseUrl}{IATA}.svg>`, which means no script inside an SVG can run, the browser caches each logo, server rendering emits plain HTML, and the files never enter the JS size budget or `dist/`.
2. **Dark scheme, three classes of code.** *Swap* (156): a distinct dark file exists and is shown in the dark scheme. *Dark-safe* (23): upstream's dark file is identical to the light one, so only the light file is stored and shown as is, with no tile. *Tile* (8: `AD BI CI G3 NH QH TR VY`): no dark variant, so the light mark is shown on a light tile (`--tui-color-logo-surface`) in the dark scheme only.
3. **The switch is CSS-only and follows the element's used colour scheme.** A logo component's CSS registers a custom property with `@property` and `syntax: '<color>'`, sets it to `light-dark(#000, #fff)` on the root, and a container style query `@container style(--tui-carrier-logo-scheme: #fff)` swaps the images and removes the tile. This works because a registered `<color>` property computes `light-dark()` on the element that declares it. The values are sentinels that are never painted. The base CSS (outside the query) is the tile rendering, so browsers without style queries on custom properties (Chrome/Edge before 111, Safari before 18, Firefox before 151) stay legible with the light mark on the tile. This is the sanctioned pattern for switching a non-colour property per scheme without querying `prefers-color-scheme`.
4. **Unknown codes get a text fallback**: carriers without a bundled mark show their code in a neutral tile. The code lists (`carrierCodes`, `carrierDarkCodes`, `carrierTileCodes`) are generated from the manifest into a generated module and tested against the files on disk. There is no `onError` handler. The disclaimer is repeated in the docs page of whatever shows the logos, in `assets/carriers/` and in the registry `notice`:

   > Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See assets/carriers/DISCLAIMER.md before using them.

## Alternatives

- **Consumer-provided URL resolver (SRD alternative).** No redistribution and no trademark exposure, but nothing works out of the box and every consumer re-solves the same problem.
- **Text only.** Safest legally, loses the main visual cue of a flight row.
- **Runtime hotlink to jsDelivr by slug.** Needs an IATA to slug map of about 2 kB in JS and a third-party request on every page. Rejected by D3.
- **`@soaring-symbols/react`.** Beta and CDN-backed.
- **Inline SVG in a TS module.** About 870 kB of JS and `dangerouslySetInnerHTML` of third-party markup. Breaks any small size budget.
- **Bundler imports (`?url`, `new URL(..., import.meta.url)`).** Vite-specific or partly supported, and emits every SVG into the consumer build.
- **Top-100 subset.** Leaves Codeshare operators without a logo.
- **For the dark scheme:** `<picture media>` and `@media (prefers-color-scheme)` (follow only the OS, break NFR-V2 and CONTRIBUTING); `light-dark(url(), url())` image values (Chrome 150 and Firefox 150 only, no Safari as of December 2026, dropped in print, and need inline `style` with `url()`, blocked by a strict CSP `style-src`); a new `data-tui-scheme` attribute (a second switch that must be kept in sync with `color-scheme`, against NFR-V2); runtime JavaScript detection (client component, hydration mismatch, against NFR-2); `filter: invert()` (alters the mark, which the upstream disclaimer forbids); a white tile for every carrier (the user chose the dark variants).

## Consequences

- **Trademark risk, accepted by the user.** travel-ui redistributes marks it has no licence for. Use is limited to nominative identification next to a flight. Consumers are responsible for their own use, as the notice states. A removal request from an owner is handled by deleting the files and the code (the text fallback takes over) and adding the IATA code to `EXCLUDE` in `scripts/download-carrier-logos.mjs`; without that, the next `npm run logos` restores it. Copies already installed in consumer repositories, and earlier releases, cannot be withdrawn. Marks go stale, so the script is re-run per upstream release. If the risk becomes unacceptable, fall back to text only and keep the script as a consumer opt-in.
- **Weight.** 343 SVGs, 871 764 bytes on disk (187 light files, 156 distinct dark files, 374 kB for the dark ones). 0 B of JS beyond the three code sets (about 490 B gzip), and no SVG in `dist/`.
- **Dark scheme.** Twice the files for 156 carriers. Firefox before 151 and Safari before 18 show the tile instead of the dark variant. 23 marks rely on upstream's judgment that the light file already reads on dark. Both `<img>` of a swap code use `loading="lazy"`, so the hidden one is normally not fetched. With scripting disabled both are fetched.
- A file missing at `baseUrl` shows the browser's broken image.
- Storybook serves the files through `staticDirs`. The CLI copies them into `public/carriers/` (see [CLI spec](../CLI.md), Assets).

## Links

- [soaring-symbols/soaring-symbols](https://github.com/soaring-symbols/soaring-symbols), `DISCLAIMER.md` and `LICENSE` (copied into `assets/carriers/`).
- Roma Komarov, "Querying the Color Scheme", kizu.dev.
- [ADR 0004](./0004-package-and-registry-layout.md): the hand-written `registry.json` extra for the logo files.
