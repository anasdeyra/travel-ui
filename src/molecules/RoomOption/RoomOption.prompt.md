# RoomOption: AI prompt

Add the `RoomOption` component to this project and use it wherever one hotel room with one rate plan is offered (room name, board, cancellation rules, price and a Select button).

## Install

```bash
npx @travel-ui/cli add RoomOption
```

This copies `RoomOption.tsx`, `RoomOption.css` and its dependencies `Price` (`Price.tsx`, `Price.css`), `AvailabilityBadge` (`AvailabilityBadge.tsx`, `AvailabilityBadge.css`) and `Rating` (`Rating.tsx`, `Rating.css`) into your project. You own the source. Optionally add `RoomOption.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`offerState`, `repriceDirection`, `formatMoney`, `formatPlaceLocalTime`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app.

## Purpose

Show one room with one rate plan: its name, beds and occupancy, board, cancellation rules, the price (total, per night, charges outside the total) and its state (repriced, sold out, expired), with a Select button. Apps never build these strings or derive the state themselves.

## Data

`offer` is a `RoomOffer` from `@travel-ui/core`: an `Offer` plus `room`, and optionally `board`, `cancellation`, `nights`, `pricePerNight` and `rating`.

```ts
{
  id: 'rate-1',
  price: { amount: '54000', currency: 'JPY' },
  pricePerNight: { amount: '18000', currency: 'JPY' },
  nights: 3,
  availability: { status: 'limited', remaining: 1 },
  room: { id: 'room-1', name: 'Deluxe Double Room', beds: '1 double bed', maxOccupancy: 2 },
  board: 'breakfast',
  cancellation: { refundable: true, freeUntil: { dateTime: '2026-12-22T18:00:00', timeZone: 'Asia/Tokyo' } },
}
```

Pass the provider's own numbers: never compute `pricePerNight` from `price` and `nights`. `freeUntil` is the hotel's local time. A charge paid at the hotel goes in `priceBreakdown.lines` with `excludedFromTotal: true`, in its own currency.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offer` | `RoomOffer` | Required unless `loading`. |
| `loading` | `boolean` | `true` renders a same-layout placeholder (`aria-busy="true"`, `data-state="loading"`, hidden "Loading…", no live region) and `offer` may be left out. |
| `now` | `string` | ISO 8601 instant with offset or `Z`. Compared with `offer.expiresAt`. Without it an offer never shows as expired. Update it from your own clock. |
| `onSelectOffer` | `(offer: RoomOffer) => void` | Renders the Select button. Ignored, and the button `aria-disabled`, when the offer is sold out or expired. |
| `selected` | `boolean` | Sets `aria-pressed` and the selected border. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<RoomOptionMessages>` | Override any text, including the `Price`, `AvailabilityBadge` and `Rating` keys. |
| `className` | `string` | Added to the root `<article>`. Other `<article>` attributes are forwarded. |

## States to handle

- Refundable with a deadline ("Free cancellation until"), refundable with no deadline ("Refundable" only), non-refundable.
- Every board: room only, breakfast, half board, full board, all inclusive.
- Every availability: available, limited, on request, sold out.
- Repriced up, down, or in another currency (neutral notice). Expired (needs `now`).
- A charge outside the total, in another currency. No per-night price. No rating. No Select button.
- A very long room name. Right-to-left.

## Messages

Keys of `Price` (`unavailable`, `previous`, `expired`), `AvailabilityBadge` (`available`, `limited` (plural), `limitedUnknown`, `onRequest`, `soldOut`) and `Rating` (`value`, `reviews` (plural)), plus: `roomOnly`, `breakfast`, `halfBoard`, `fullBoard`, `allInclusive`, `refundable`, `freeCancellationUntil` (`{date}`), `nonRefundable`, `sleeps` (plural), `nights` (plural), `perNight` (`{price}`), `extraCharge` (`{price}`, `{label}`), `priceUp`, `priceDown`, `priceChanged`, `select`, `loading`. English defaults are in `RoomOption.tsx`.

## Tokens

`--tui-color-accent`, `--tui-color-accent-contrast`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-negative`, `--tui-color-positive`, `--tui-color-surface`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-color-warning`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-size-sm`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-motion-effects-default`, `--tui-motion-spatial-default`, `--tui-motion-spatial-fast`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-4`, `--tui-space-5`, `--tui-target-min`.

## Rules

- Never add a charge paid at the hotel to the total, and never convert it.
- Never add your own `role="status"` or `aria-live` around the card: its pricing block is the one live region.
- Never use `disabled` on the Select button: the component uses `aria-disabled` so focus stays.
- Never read the clock inside the component or its wrapper render: pass `now`.
- Never translate or reformat provider text (room name, beds, charge labels).
