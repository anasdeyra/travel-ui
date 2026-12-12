# Prompt: add the OfferCard component

Add `OfferCard` to this React project and use it wherever a flight Offer is shown as one card in a results list or a comparison.

## Install

```bash
npx @travel-ui/cli add OfferCard
```

This copies `OfferCard.tsx`, `OfferCard.css` and its dependencies `LegSummary`, `Segment`, `ConnectionInfo`, `StopsIndicator`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Price`, `AvailabilityBadge` and `BaggageAllowance` (each `.tsx` and `.css`) into your project, and the logo files into `public/carriers/`. You own the source. Optionally add `OfferCard.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`offerState`, `repriceDirection`, `isOpenJaw`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

Show a Normalized `FlightOffer`: fare brand, an open-jaw chip, one `LegSummary` per Leg, the whole-Offer baggage allowance, "Total for N travelers", the price with its Availability, and a Select button. Each Offer state has its own design and transition: bookable, repriced (up, down, or changed when the currencies differ), expired and sold out. The pricing block is the card's only live region (`role="status"`), so a state change is announced once. Apps never compute the state, compare prices or build the announcement themselves.

## Data

`offer` is a `FlightOffer` from the Normalized data model:

```ts
{
  id: 'off-1',
  price: { amount: '1299.00', currency: 'EUR' },
  previousPrice: { amount: '1234.50', currency: 'EUR' }, // only when the provider repriced it
  availability: { status: 'limited', remaining: 2 },
  expiresAt: '2026-12-09T12:00:00Z', // an instant with an offset
  legs: [outboundLeg, returnLeg],
  travelers: [{ id: 't1', type: 'adult' }, { id: 't2', type: 'child' }],
  fareBrand: { name: 'Standard' },
  baggage: [{ carryOn: { quantity: 1 }, checked: { quantity: 1, maxWeight: { value: 23, unit: 'kg' } } }],
}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offer` | `FlightOffer` | Required unless `loading`. |
| `loading` | `boolean` | `true` renders a same-layout placeholder (`aria-busy="true"`, `data-state="loading"`, hidden "Loading…", no live region) and `offer` may be left out. When the data arrives, pass `offer` and drop `loading`. |
| `now` | `string` | The current instant, ISO 8601 with an offset or `Z`. You update it (for example once a minute). Without it, the Offer never shows as expired. The card never reads the clock. |
| `onSelectOffer` | `(offer: FlightOffer) => void` | Renders the Select button. Not called while the Offer is sold out or expired. |
| `selected` | `boolean` | Sets `aria-pressed` on the button and an accent border on the card. Leave undefined for no pressed state. |
| `logoBaseUrl` | `string` | Where the logo files are served, passed to every `LegSummary`. Default `'/carriers/'`. Must end with `/`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<OfferCardMessages>` | One flat set: the LegSummary, Price, AvailabilityBadge and BaggageAllowance keys plus `priceUp`, `priceDown`, `priceChanged`, `totalFor`, `select`, `openJaw`. |
| `className` | `string` | Added to the root `<article>`. Other `<article>` attributes are forwarded. |

## States to handle

- Precedence: sold out, then expired, then repriced, then bookable (`offerState` in `@travel-ui/core`).
- Repriced: the notice says "Price went up", "Price went down" or "Price changed" (another currency), with the previous price struck through.
- Expired (needs `now`): the price reads "Expired", the badge is left out, the button is `aria-disabled`.
- Sold out: the badge says "Sold out", the price is muted, the button is `aria-disabled`.
- A list that loads with repriced Offers stays quiet: only a change after first render is announced and animated.
- Open-jaw: a chip for a round trip where exactly one end of the return differs from the outbound (two Legs sharing no end are multi-city, no chip).
- Loading: the placeholder matches a one-leg Offer with a fare brand and a baggage line; other shapes shift by their difference. It announces "Loading…" once and nothing else.
- Right-to-left: same DOM; the state stripe sits on the inline start.
- Reduced motion: the tokens drop the stripe and notice motion; colour crossfades stay short.

## Messages

Pass the whole set, in the same locale as `locale`: `OfferCard` hands it to every composed component. Keys: `daysLater`, `daysEarlier`, `operatedBy`, `departs`, `arrives`, `flightNumber`, `terminal`, `connection`, `airportChange`, `airportChangeRoute`, `terminalChange`, `overnight`, `selfTransfer`, `selfTransferDetail`, `shortConnection`, `stops` and `details` (LegSummary, with what it composes), `unavailable`, `previous`, `expired` (Price), `available`, `limited`, `limitedUnknown`, `onRequest`, `soldOut` (AvailabilityBadge), `carryOn`, `carryOnWithWeight`, `checked`, `checkedWithWeight`, `carryOnUnknown`, `checkedUnknown` (BaggageAllowance), and its own `priceUp`, `priceDown`, `priceChanged`, `totalFor`, `select`, `openJaw` and `loading`. English defaults of its own keys: `Price went up`, `Price went down`, `Price changed`, `Total for {count} traveler(s)` (plural), `Select`, `Open-jaw`, `Loading…`. Use the `offerCardLocales` export of `OfferCard.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-accent`, `--tui-color-accent-contrast`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-negative`, `--tui-color-positive`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-color-warning`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-size-xl`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-line-height-tight`, `--tui-motion-effects-default`, `--tui-motion-effects-fast`, `--tui-motion-spatial-default`, `--tui-motion-spatial-fast`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-4`, `--tui-target-min`.

## Rules

- Pass the whole `FlightOffer`. Never compute the state, compare or sum prices, or format money yourself.
- Never wrap the card in a link or a button: each Leg row is already a button (ADR 0007).
- Never add another `aria-live` or `role="status"` inside the card, and never echo the reprice in a list-level region: the pricing block already announces it.
- Never replace `aria-disabled` with `disabled` on the Select button.
- Never dim the card with `opacity`: it fails text contrast.
