# Prompt: add the Itinerary component

Add `Itinerary` to this React project and use it on a checkout or confirmation page to show one flight Offer in full.

## Install

```bash
npx @travel-ui/cli add Itinerary
```

This copies `Itinerary.tsx`, `Itinerary.css` and its dependencies `LegSummary`, `Segment`, `ConnectionInfo`, `StopsIndicator`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `TravelerRow`, `BaggageAllowance`, `PriceBreakdown` and `Price` (each `.tsx` and `.css`) into your project, and the logo files into `public/carriers/`. You own the source. Optionally add `Itinerary.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`tripKind`, `formatMessage`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility.

Airline logos are trademarks of their owners. They are not covered by the travel-ui MIT licence or by any licence from Soaring Symbols. See `public/carriers/DISCLAIMER.md` before using them. Source: Soaring Symbols 0.6.4.

## Purpose

Show a Normalized `FlightOffer` in full: the fare brand, one headed `LegSummary` per Leg (open by default, with its Connections), the Travelers (each with their own baggage), the other baggage allowances (whole offer, or per Segment with its route) and the `PriceBreakdown`. While `loading` it shows a same-layout placeholder. Apps never build the Leg list, the baggage scoping or the price rows themselves.

## Data

`offer` is a `FlightOffer` from the Normalized data model:

```ts
{
  id: 'off-1',
  price: { amount: '1234.50', currency: 'EUR' },
  availability: { status: 'available' },
  legs: [outboundLeg, returnLeg],
  travelers: [{ id: 't1', type: 'adult' }, { id: 't2', type: 'infant', age: 1 }],
  fareBrand: { name: 'Standard' },
  baggage: [
    { carryOn: { quantity: 1 } },                              // whole offer
    { travelerIds: ['t2'], checked: { quantity: 1 } },         // under that Traveler
    { segmentIds: ['seg-1'], checked: { quantity: 2 } },       // listed with its route
  ],
  priceBreakdown: { travelerTypes: [], lines: [] },
}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offer` | `FlightOffer` | Required unless `loading`. |
| `loading` | `boolean` | `true`: the placeholder, `aria-busy="true"`, no `offer` needed. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | Level of the Leg, Travelers and Baggage headings. Default `3`. |
| `logoBaseUrl` | `string` | Where the logo files are served. Default `'/carriers/'`. Must end with `/`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<ItineraryMessages>` | One flat set: the keys of every composed component plus `outbound`, `inbound`, `legHeading`, `travelersHeading`, `baggageHeading`, `route`, `loading`. |
| `className` | `string` | Added to the root `<section>`. Other `<section>` attributes are forwarded. |

## States to handle

- Round trip and open-jaw: headings "Outbound" and "Return". Multi-city: "Flight 1", "Flight 2", and so on.
- Baggage: scoped to Travelers, to Segments, or the whole offer. Missing data shows "not specified", never "none".
- No `priceBreakdown`: the price section is left out.
- Self-transfer and airport-change chips come from the Legs (`LegSummary`).
- Loading: a placeholder with no live region.
- Right-to-left: same DOM, logical properties.

## Messages

Pass the whole set, in the same locale as `locale`: the Itinerary hands it to every composed component. Keys: `adult`, `adultCount`, `ageUnderOne`, `airportChange`, `airportChangeRoute`, `arrives`, `baggageHeading`, `baseFare`, `carryOn`, `carryOnUnknown`, `carryOnWithWeight`, `checked`, `checkedUnknown`, `checkedWithWeight`, `child`, `childCount`, `connection`, `daysEarlier`, `daysLater`, `departs`, `details`, `discount`, `expired`, `fees`, `flightNumber`, `inbound`, `infant`, `infantCount`, `legHeading`, `loading`, `name`, `notIncluded`, `operatedBy`, `outbound`, `overnight`, `perTraveler`, `perTravelerLine`, `previous`, `priceDetails`, `route`, `selfTransfer`, `selfTransferDetail`, `shortConnection`, `stops`, `taxes`, `terminal`, `terminalChange`, `total`, `travelersHeading`, `unavailable`, `unnamed`. English defaults of its own keys: `Outbound`, `Return`, `Flight {index}`, `Travelers`, `Baggage`, `{from} – {to}`, `Loading…`. Use the `itineraryLocales` export of `Itinerary.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-state-pressed`, `--tui-color-text`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-line-height-normal`, `--tui-radius-sm`, `--tui-space-1`, `--tui-space-2`, `--tui-space-4`.

## Rules

- Pass the whole `FlightOffer`. Never sum, compare or format prices, bags or durations yourself.
- Never wrap a Leg in a link or a button: the row is already a button.
- Never add a live region for the price: an Itinerary is static.
- Choose `headingLevel` to fit the page outline.
