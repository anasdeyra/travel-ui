# Prompt: add the LegSummary component

Add `LegSummary` to this React project and use it wherever a whole Leg (one direction of a trip) is shown as one row that opens into its flights and connections.

## Install

```bash
npx @travel-ui/cli add LegSummary
```

This copies `LegSummary.tsx`, `LegSummary.css` and its dependencies `Segment`, `ConnectionInfo`, `StopsIndicator`, `DateTime`, `Duration`, `LocationCode` and `CarrierLogo` (each `.tsx` and `.css`) into your project, and the logo files into `public/carriers/`. You own the source. Optionally add `LegSummary.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

Show a Normalized `Leg`: first departure, last arrival with its Day offset, total duration, stops, carriers, the operating carrier of any Codeshare and the self-transfer and airport-change warnings, in one row. The row is a native `<details>` disclosure that opens into each `Segment` and the `ConnectionInfo` between them. Apps never lay out the row, derive the connections or build the disclosure themselves.

## Data

`leg` is a `Leg` from the Normalized data model. `connections[i]` holds the provider's facts about the connection between `segments[i]` and `segments[i + 1]`:

```ts
{
  id: 'leg-1',
  segments: [segmentCdgDxb, segmentDxbNrt],
  duration: 'PT16H45M',
  connections: [{ selfTransfer: true, minimumConnectionTime: 'PT1H' }],
}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `leg` | `Leg` | Required. At least one Segment. |
| `defaultOpen` | `boolean` | Open the flight details on first render. The traveler toggles it afterwards; there is no controlled `open`. |
| `logoBaseUrl` | `string` | Where the logo files are served, passed to every `CarrierLogo`. Default `'/carriers/'`. Must end with `/`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<LegSummaryMessages>` | One flat set: the Segment, ConnectionInfo and StopsIndicator keys plus `details`. |
| `className` | `string` | Added to the root `<details>`. Other `<details>` attributes are forwarded. |

## States to handle

- Nonstop, one stop, several stops: the panel lists every Segment with a ConnectionInfo between each pair.
- Codeshare: "Operated by" with every operating carrier on the collapsed row (US 14 CFR 257.5), joined with `Intl.ListFormat`.
- Self-transfer and airport change: a text chip on the row; every warning is in the panel.
- Overnight: StopsIndicator says it on the row; ConnectionInfo in the panel.
- Missing duration: derived from the clocks of the first departure and last arrival, else left out.
- Right-to-left: same DOM; layout uses logical properties.
- Reduced motion: the tokens drop the chevron turn, the press scale and the panel slide; the fade stays short.

## Messages

Pass the whole set, in the same locale as `locale`: `LegSummary` hands it to every composed component. Keys: `daysLater`, `daysEarlier`, `operatedBy`, `departs`, `arrives`, `flightNumber`, `terminal` (Segment, with DateTime and CarrierLogo), `connection`, `airportChange`, `airportChangeRoute`, `terminalChange`, `overnight`, `selfTransfer`, `selfTransferDetail`, `shortConnection` (ConnectionInfo), `stops` (StopsIndicator) and `details`. English defaults of its own keys: `Departs`, `Arrives`, `Operated by {carrier}`, `Self-transfer`, `Change airports`, `Flight details`. Use the `legSummaryLocales` export of `LegSummary.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-color-warning`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-size-xl`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-line-height-tight`, `--tui-motion-effects-default`, `--tui-motion-effects-fast`, `--tui-motion-spatial-default`, `--tui-motion-spatial-fast`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-6`, `--tui-target-min`.

## Rules

- Pass the whole `Leg`. Never convert the times to the viewer's zone and never compute layovers yourself.
- Never put `LegSummary` inside a link or a button, and never add buttons or links to its row: the row is already a button.
- Never add an `aria-label` to the row: its content is its name.
- Do not animate the panel height.
