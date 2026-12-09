# ConnectionInfo: AI prompt

Add the `ConnectionInfo` component to this project and use it wherever the connection between two flights is shown (layover time, connection airport and connection warnings).

## Install

```bash
npx @travel-ui/cli add ConnectionInfo
```

This copies `ConnectionInfo.tsx`, `ConnectionInfo.css` and its dependencies `Duration` (`Duration.tsx`, `Duration.css`) and `LocationCode` (`LocationCode.tsx`, `LocationCode.css`) into your project. You own the source. Optionally add `ConnectionInfo.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`describeConnection`, `formatMessage`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours and the `.tui-visually-hidden` utility.

## Purpose

Show how long a connection is, where it happens, and what the traveler should know: separate tickets (self-transfer), a change of airport or terminal, an overnight wait, a connection shorter than the provider's minimum. Apps never compute layover time or build these warnings themselves.

## Data

`arriving` is the `Segment` that lands, `departing` is the next `Segment`, and `connection` is the optional provider facts for that connection.

```ts
{ arriving: leg.segments[0], departing: leg.segments[1], connection: leg.connections?.[0] }
```

Map the provider's separate-ticket flag to `connection.selfTransfer` and its minimum connection time to `connection.minimumConnectionTime` (an ISO 8601 duration). Leave them out when the provider does not send them: nothing is assumed.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `arriving` | `Segment` | Required. The Segment that lands. |
| `departing` | `Segment` | Required. The next Segment. |
| `connection` | `Connection` | Provider facts: `selfTransfer?`, `minimumConnectionTime?`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<ConnectionInfoMessages>` | Override any text: `connection`, `airportChange`, `airportChangeRoute`, `terminalChange`, `overnight`, `selfTransfer`, `selfTransferDetail`, `shortConnection`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Plain connection: label, connection time and airport, no warning.
- Self-transfer: label and a detail line (separate tickets, bags and check-in may need redoing).
- Airport change: label, the two codes with an arrow, and a spoken route with the airport names.
- Terminal change: same airport, both terminals known and different.
- Overnight connection: the next departure is on a later calendar day.
- Short connection: only when the provider sent a minimum and the connection time is below it.
- Unknown connection time (invalid time or zone): the duration is left out.
- Several warnings can show together. Right-to-left: same DOM, logical properties.

## Messages

Keys: `connection`, `airportChange`, `airportChangeRoute` (`{from}`, `{to}`), `terminalChange` (`{from}`, `{to}`), `overnight`, `selfTransfer`, `selfTransferDetail`, `shortConnection`. English defaults are in `ConnectionInfo.tsx`.

## Tokens

`--tui-color-text`, `--tui-color-muted`, `--tui-color-warning`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-space-1`, `--tui-space-2`.

## Rules

- Never compute the connection time or decide what "short" means yourself: pass the provider's `minimumConnectionTime`.
- Never rely on colour alone for a warning; keep the text.
- Never add an `aria-label` to the route: the component already supplies its spoken form.
- Do not wrap the component in anything interactive: it has no interactive parts.
