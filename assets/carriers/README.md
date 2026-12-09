# Carrier logos

Airline logos for the `CarrierLogo` component, downloaded from [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) 0.6.4 by `npm run logos`. Do not edit the files by hand.

**These marks are trademarks of their owners.** They are not covered by the travel-ui MIT licence, nor by any licence from Soaring Symbols (only its code and catalog data are MIT, see `LICENSE`). Read `DISCLAIMER.md` before using them. See also `docs/adr/0005-carrier-logos-from-soaring-symbols.md`.

## Files

- `<IATA>.svg`: the light mark (the icon, or the logo when the airline has no icon). IATA code in upper case.
- `<IATA>-dark.svg`: the dark variant, only when the source ships one that differs from the light file.
- `manifest.json`: source version, and per code the source slug, mark type, dark class (`file`, `same` or `none`), sizes and sha256.
- `LICENSE`, `DISCLAIMER.md`: upstream copies.

## Update

`npm run logos` (needs the network). Change `VERSION` in `scripts/download-carrier-logos.mjs` to move to another release. The script also regenerates `src/atoms/CarrierLogo/carrierCodes.ts`.

## Removal request from an owner

Delete the code's SVG file(s), remove the code from `src/atoms/CarrierLogo/carrierCodes.ts` (and its entry in `manifest.json`), and publish. `CarrierLogo` then shows the text fallback for that carrier. The next `npm run logos` would bring the carrier back, so also add its IATA code to `EXCLUDE` in `scripts/download-carrier-logos.mjs` (skipped at selection).
