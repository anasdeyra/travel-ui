# Prompt: add the ResultsList component

Add `ResultsList` to this React project and use it wherever a page lists flight Offers with sorting and filters.

## Install

```bash
npx @travel-ui/cli add ResultsList
```

This copies `ResultsList.tsx`, `ResultsList.css` and its dependencies `OfferCard`, `LegSummary`, `Segment`, `ConnectionInfo`, `StopsIndicator`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Price`, `AvailabilityBadge`, `BaggageAllowance` and `FilterChips` (each `.tsx` and `.css`) into your project, and the logo files into `public/carriers/`. You own the source. Optionally add `ResultsList.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`compareMoney`, `parseIsoDuration`, `elapsedMinutes`, `formatPlural`) come from `@travel-ui/core`. The file starts with `'use client';`. Load the library tokens (`tokens.css`) once in your app.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

Show a list of Normalized `FlightOffer`s as a feed of `OfferCard`s, with a sort (Recommended, Cheapest, Fastest), optional `FilterChips`, an announced result count, a roving keyboard model that survives a sort, and a transform-only reorder animation. It sorts; it never filters. The selection from the chips goes out through `onFilterChange`, and you send back the filtered `offers`.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offers` | `readonly FlightOffer[]` | Required. Already filtered by you. Ids must be unique. |
| `now` | `string` | Passed to every card. The list never reads the clock. |
| `loading` | `boolean` | No offers: three placeholder cards. With offers: they stay, and the feed is `aria-busy`. |
| `sort`, `defaultSort` | `'recommended' \| 'price' \| 'duration'` | Controlled or uncontrolled. Recommended is the order received. |
| `onSortChange` | `(sort: ResultsSort) => void` | |
| `filters` | `readonly FilterGroup[]` | Renders `FilterChips`, without its own region. |
| `filterValue`, `defaultFilterValue` | `readonly string[]` | Selected option ids. |
| `onFilterChange` | `(ids: readonly string[]) => void` | Filter your data and pass the result back as `offers`. |
| `onSelectOffer` | `(offer: FlightOffer) => void` | Renders the Select button on every card. |
| `selectedOfferId` | `string` | That card is `selected`, the others are not. |
| `logoBaseUrl` | `string` | Default `'/carriers/'`. Must end with `/`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<ResultsListMessages>` | One flat set: the OfferCard and FilterChips keys plus the sort and empty keys. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Cheapest compares prices in the currency of the first Offer; Offers in other currencies come after, in received order. Nothing is converted.
- Fastest sums each Leg's `duration`, or computes it from the first departure and the last arrival. An Offer with no known duration goes last.
- Loading with no Offers: three placeholders and "Loading…". With Offers: the Offers stay and the feed is `aria-busy`.
- Empty: "No results" and a hint, no feed role.
- Keyboard: ArrowDown or PageDown, ArrowUp or PageUp, Home, End move between cards. Tab enters the focused card's controls. The active card is tracked by Offer id, so it keeps focus order after a sort.
- Reduced motion: the spatial token is `0s`, so the reorder does not animate.
- Right-to-left: same DOM.

## Messages

Pass the whole set in the same locale as `locale`. Keys: `daysLater`, `daysEarlier`, `operatedBy`, `departs`, `arrives`, `flightNumber`, `terminal`, `connection`, `airportChange`, `airportChangeRoute`, `terminalChange`, `overnight`, `selfTransfer`, `selfTransferDetail`, `shortConnection`, `stops`, `details`, `unavailable`, `previous`, `expired`, `available`, `limited`, `limitedUnknown`, `onRequest`, `soldOut`, `carryOn`, `carryOnWithWeight`, `checked`, `checkedWithWeight`, `carryOnUnknown`, `checkedUnknown`, `priceUp`, `priceDown`, `priceChanged`, `totalFor`, `select`, `openJaw`, `loading`, `stopsGroup`, `carrierGroup`, `priceGroup`, `amenityGroup`, `stopsOrMore`, `priceFrom`, `priceUpTo`, `priceBetween`, `clear`, `results`, `sortBy`, `sortRecommended`, `sortCheapest`, `sortFastest`, `noResultsHint`. Its own: `sortBy`, `sortRecommended`, `sortCheapest`, `sortFastest`, `noResultsHint`; the rest belong to `OfferCard` (with what it composes) and `FilterChips`. English defaults of its own keys: `Sort by`, `Recommended`, `Cheapest`, `Fastest`, `Try removing a filter`. Use the `resultsListLocales` export of `ResultsList.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-accent`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-state-hover`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-motion-effects-default`, `--tui-motion-spatial-default`, `--tui-radius-full`, `--tui-space-2`, `--tui-space-3`, `--tui-target-min`, plus the tokens of `OfferCard` and `FilterChips`.

## Rules

- Filter on your side and pass the filtered `offers`. Never pass unfiltered Offers and expect the chips to hide any.
- Keep Offer ids unique and stable: the keyboard position and the reorder animation follow them.
- Never add your own `aria-live` for the result count: the list's status region announces it.
- Never wrap a card in a link or a button, and never set `tabIndex` on a card: the list manages it.
- Never convert or sum prices to sort them yourself.
