# Prompt: add the Segment component

Add `Segment` to this React project and use it wherever one flight is shown: carrier, flight number, departure and arrival with their times and airports, and the duration.

## Install

```bash
npx @travel-ui/cli add Segment
```

This copies `Segment.tsx`, `Segment.css` and its dependencies `DateTime`, `Duration`, `LocationCode` and `CarrierLogo` (each `.tsx` and `.css`) into your project, and the logo files into `public/carriers/`. You own the source. Optionally add `Segment.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours and the `.tui-visually-hidden` utility.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

Show one flight from a Normalized `Segment`. Apps never lay out the row, convert the times or build the Day offset or flight number strings themselves.

## Data

`segment` is a `Segment` from the Normalized data model:

```ts
{
  id: 'seg-1',
  departure: { location: { iataCode: 'CDG' }, time: { dateTime: '2026-12-24T21:30:00', timeZone: 'Europe/Paris' }, terminal: '2E' },
  arrival: { location: { iataCode: 'DXB' }, time: { dateTime: '2026-12-25T06:45:00', timeZone: 'Asia/Dubai' } },
  marketingCarrier: { iataCode: 'EK', name: 'Emirates' },
  marketingFlightNumber: '74',
  duration: 'PT6H15M',
}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `segment` | `Segment` | Required. |
| `showCarrierName` | `boolean` | Show the carrier name next to its mark. Default `true`. When `false` the name is still spoken. |
| `logoBaseUrl` | `string` | Where the logo files are served. Default `'/carriers/'`. Must end with `/`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<SegmentMessages>` | One flat set: `daysLater`, `daysEarlier`, `operatedBy`, `departs`, `arrives`, `flightNumber`, `terminal`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Day offset: the arrival shows `+1` or `-1` against the departure, spoken as "next day" or "previous day".
- Codeshare: an "Operated by" line with the operating carrier (and its flight number when the data has one).
- Missing terminal: nothing is shown for it. Missing duration: derived from the two clocks, else left out.
- Unknown carrier code: a text fallback instead of a logo.
- Right-to-left: same DOM; layout uses logical properties and the route line mirrors.

## Messages

Pass the whole set, in the same locale as `locale`: `Segment` hands it to `DateTime` and `CarrierLogo`. English defaults: `Departs`, `Arrives`, `Flight {code} {number}`, `Terminal {terminal}`, `next day`, `previous day`, `Operated by {carrier}`. Use the `segmentLocales` export of `Segment.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-text`, `--tui-font-family`, `--tui-font-numeric`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-size-xl`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-line-height-tight`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-6`.

## Rules

- Pass the whole `Segment`. Never convert the times to the viewer's zone.
- Never add an `aria-label` to the row: the atoms supply the spoken names.
- Do not draw your own arrow between the times: the route line mirrors in right-to-left text by itself.
- Layover time and airport changes between Segments are not shown here.
