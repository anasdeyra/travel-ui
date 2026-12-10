# Prompt: add the OfferComparison component

Add `OfferComparison` to this React project and use it where a traveler compares up to three flight Offers, for example the fare brands of one flight.

## Install

```bash
npx @travel-ui/cli add OfferComparison
```

This copies `OfferComparison.tsx`, `OfferComparison.css` and its dependencies `Price`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator`, `DateTime`, `Duration` and `LocationCode` (each `.tsx` and `.css`) into your project. You own the source. Optionally add `OfferComparison.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`offerState`, `repriceDirection`, `tripKind`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility. The component is a client component (`'use client'`).

## Purpose

Show up to three Normalized `FlightOffer`s as columns of one table: price, one row per Leg, carry-on and checked bags, fare change and refund rules, availability and a Select button. A "Show differences only" checkbox hides the rows that are the same in every column. Each column keeps the `OfferCard` state rules: repriced (notice in that column), sold out and expired (Select is `aria-disabled`). Apps never diff the Offers or build the table themselves.

## Data

`offers` is a list of `FlightOffer` from the Normalized data model. Only the first three are shown:

```ts
[
  { id: 'a', price: { amount: '1099.00', currency: 'EUR' }, availability: { status: 'available' }, legs, travelers,
    fareBrand: { name: 'Light', change: 'notAllowed', refund: 'notAllowed' }, baggage: [{ carryOn: { quantity: 1 } }] },
  { id: 'b', price: { amount: '1599.00', currency: 'EUR' }, availability: { status: 'available' }, legs, travelers,
    fareBrand: { name: 'Flex', change: 'included', refund: 'included' }, baggage: [{ carryOn: { quantity: 1 }, checked: { quantity: 2 } }] },
]
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offers` | `readonly FlightOffer[]` | Required. The first 3 are shown. |
| `now` | `string` | The current instant, ISO 8601 with an offset or `Z`. You update it. Without it, an Offer never shows as expired. |
| `onSelectOffer` | `(offer: FlightOffer) => void` | Renders a Select button per column. Not called while that Offer is sold out or expired. |
| `selectedOfferId` | `string` | The id of the picked Offer: `aria-pressed` on its button. Leave undefined for no pressed state. |
| `loading` | `boolean` | Three placeholder columns, `aria-busy="true"`, no live region. |
| `logoBaseUrl` | `string` | Accepted so every organism takes the same prop. The columns show no logos. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<OfferComparisonMessages>` | One flat set: the keys of every composed component plus the comparison's own. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Fewer than two offers: no row counts as "the same", so the toggle hides nothing.
- A missing fare rule or baggage allowance reads "Not specified", never "Not allowed" or "none".
- Repriced: the notice sits in that column's price block, which is its only live region. Sold out and expired: Select is `aria-disabled`, keeps focus and ignores clicks.
- Phone: the table scrolls inside a focusable, named region; the page does not scroll sideways.
- Loading: three bones, no live region. Right-to-left: same DOM, the row headers stay on the inline start.

## Messages

Pass the whole set, in the same locale as `locale`: the comparison hands it to every composed component. Keys: `available`, `caption`, `carryOn`, `carryOnUnknown`, `carryOnWithWeight`, `checked`, `checkedUnknown`, `checkedWithWeight`, `daysEarlier`, `daysLater`, `differencesOnly`, `differs`, `expired`, `inbound`, `included`, `legHeading`, `limited`, `limitedUnknown`, `loading`, `notAllowed`, `notSpecified`, `offerN`, `onRequest`, `outbound`, `overnight`, `previous`, `priceChanged`, `priceDown`, `priceUp`, `rowAvailability`, `rowCarryOn`, `rowChange`, `rowChecked`, `rowPrice`, `rowRefund`, `select`, `soldOut`, `stops`, `unavailable`, `withFee`. English defaults of its own keys: `Compare offers`, `Offer {index}`, `Show differences only`, `Differs`, `Price`, `Carry-on`, `Checked bags`, `Changes`, `Refunds`, `Availability`, `Included`, `For a fee`, `Not allowed`, `Not specified`, `Outbound`, `Return`, `Flight {index}`, `Price went up`, `Price went down`, `Price changed`, `Select`, `Loading…`. Use the `offerComparisonLocales` export of `OfferComparison.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-accent`, `--tui-color-accent-contrast`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-positive`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-color-warning`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-size-xl`, `--tui-font-weight-semibold`, `--tui-motion-effects-default`, `--tui-motion-effects-fast`, `--tui-motion-spatial-fast`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-4`, `--tui-space-5`, `--tui-target-min`.

## Rules

- Pass whole `FlightOffer`s. Never diff, sort, sum or format them yourself.
- Never replace `aria-disabled` with `disabled` on Select.
- Never add another `aria-live` or `role="status"` in the table: each price block already announces its own reprice.
- Never hide the scroll region on a phone: it is how a keyboard user scrolls the table.
