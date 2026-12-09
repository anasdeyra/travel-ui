# Prompt: add the CarrierLogo component

Add `CarrierLogo` to this React project and use it wherever an airline is shown next to a flight.

## Install

```bash
npx @travel-ui/cli add CarrierLogo
```

This copies `CarrierLogo.tsx`, `CarrierLogo.css` and `carrierCodes.ts` into your project, and the logo files into `public/carriers/` (`<IATA>.svg`, plus `<IATA>-dark.svg` when the airline has a dark variant). Add `--carriers AF,EK` to copy only some carriers. Optionally add `CarrierLogo.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

`CarrierLogo` shows the airline's mark with one accessible name. In the dark scheme it shows the airline's dark variant, or the light mark on a light tile when there is none. A carrier with no bundled mark shows its code in a neutral tile. On a Codeshare it adds an "Operated by …" line.

## Data

`carrier` and `operatingCarrier` are a `Carrier`:

```ts
{ iataCode: 'AF', name: 'Air France' }
```

Only `iataCode` is required.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `carrier` | `Carrier` | Required. The marketing carrier (`segment.marketingCarrier`). |
| `operatingCarrier` | `Carrier` | The operating carrier of a Codeshare (`segment.operatingCarrier`). Ignored when its code equals `carrier.iataCode`. |
| `showName` | `boolean` | Show the carrier name next to the mark. The name is then the only accessible name. |
| `baseUrl` | `string` | Where the logo files are served. Default `'/carriers/'`. Must end with `/`. A relative path only works in Storybook's single `iframe.html`; in an app with routes use an absolute path that includes the base, e.g. `` `${import.meta.env.BASE_URL}carriers/` `` or `'/travel-ui/carriers/'`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<CarrierLogoMessages>` | Override the Codeshare line. |
| `className` | `string` | Added to the root `<span>`. Other `<span>` attributes are forwarded. |

## States to handle

- Known carrier: the mark, light or dark per the colour scheme.
- Carrier with no dark variant: the light mark on the tile in the dark scheme.
- Unknown carrier: the code in a neutral tile; the name is spoken (or the code letter by letter when there is no name).
- Codeshare: the "Operated by {carrier}" line.
- Empty `iataCode`: renders nothing, never throws. Check your data mapping.

## Messages

One key: `operatedBy`, with `{carrier}`. English default: `Operated by {carrier}`.

## Tokens

`--tui-color-logo-surface` (the tile), `--tui-space-1`, `--tui-space-2`, `--tui-radius-sm`, `--tui-color-text`, `--tui-color-muted`, `--tui-color-border`, `--tui-color-surface-raised`, `--tui-font-size-xs`, `--tui-font-size-sm`, `--tui-font-weight-medium`, `--tui-font-weight-semibold`.

## Rules

- Never add `alt` or `aria-label` with the carrier name: the component already has one accessible name.
- Never recolour, invert or filter a mark.
- To force a colour scheme, set `color-scheme` on an ancestor. Do not use `prefers-color-scheme` media queries for logos.
- Serve `public/carriers/` with the app and set `baseUrl` if it is not at `/carriers/`, as an absolute path that includes the app's base (for example `` `${import.meta.env.BASE_URL}carriers/` ``), never a relative one.
