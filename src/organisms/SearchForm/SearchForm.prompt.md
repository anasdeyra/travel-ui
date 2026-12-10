# SearchForm: AI prompt

Add the `SearchForm` component to this project and use it as the flight search home (round trip, one way, multi-city).

## Install

```bash
npx @travel-ui/cli add SearchForm
```

This copies `SearchForm.tsx` and `SearchForm.css` into your project, together with the components it composes: `Autosuggest`, `DateRangePicker` and `PassengerStepper` (`Autosuggest.tsx`, `DateRangePicker.tsx`, `PassengerStepper.tsx` and their `.css`). You own the source. Optionally add `SearchForm.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app. The component starts with `'use client';`.

## Purpose

A flight search form. The app owns the place search and the clock: it passes `suggestions` and `min` and reacts to `onQueryChange` and `onSearch`. The form builds a `FlightSearch` (round trip: two legs, the second reversed), validates it, and focuses the first problem.

## Data

```ts
onSearch({
  tripType: 'roundTrip',
  legs: [
    { origin: cdg, destination: jfk, date: '2027-01-14' },
    { origin: jfk, destination: cdg, date: '2027-01-21' },
  ],
  travelers: { adults: 1, childAges: [], infants: 0 },
})
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `onSearch` | `(search: FlightSearch) => void` | Called with a complete, valid search. |
| `min` | `IsoDate` | Required. "Today" from your clock. Leg n's minimum is leg n-1's date. |
| `defaultTripType` | `TripType` | Default `'roundTrip'`. |
| `defaultTravelers` | `TravelerCounts` | Default one adult. |
| `suggestions` | `readonly PlaceSuggestion[]` | For the field being typed in only. |
| `suggestionsLoading` | `boolean` | Same field only. |
| `suggestionsFailed` | `boolean` | Same field only. |
| `onQueryChange` | `(field: { leg: number; end: 'origin' \| 'destination' }, text: string) => void` | Fetch and pass new `suggestions`. |
| `maxLegs` | `number` | Multi-city limit, default 6. |
| `maxTravelers` | `number` | Passed to `PassengerStepper`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<SearchFormMessages>` | Override any text (keys below). |
| `className` | `string` | Added to the root `<form>`. Other `<form>` attributes are forwarded. |

## States to handle

- Round trip, one way, multi-city (an open-jaw is two flights), maximum flights, loading suggestions.
- Validation errors on the fields; the section holding an error opens and the first invalid control takes focus.
- Long translated strings wrap. Right-to-left: same DOM; the swap arrows mirror.

## Messages

Keys: `required`, `airport`, `city`, `property`, `withCode`, `failed`, `results`, `loading`, `departureDate`, `returnDate`, `checkIn`, `checkOut`, `previousMonth`, `nextMonth`, `chooseDeparture`, `chooseReturn`, `chooseCheckIn`, `chooseCheckOut`, `nightCount`, `dateWithRole`, `dateRequired`, `adultsLabel`, `childrenLabel`, `infantsLabel`, `roomsLabel`, `adults`, `children`, `infants`, `rooms`, `decrease`, `increase`, `childAge`, `chooseAge`, `ageUnderOne`, `maxTravelersNote`, `infantsNote`, `childAgeRequired`, `tripType`, `roundTrip`, `oneWay`, `multiCity`, `origin`, `destination`, `swap`, `dates`, `travelerCount`, `flightN`, `addFlight`, `removeFlight`, `search`, `originRequired`, `destinationRequired`, `sameOriginDestination`, `returnRequired`. English defaults are in `SearchForm.tsx`; the composed organisms' keys are part of the same `messages` object.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-weight-medium`, `--tui-font-weight-semibold`, `--tui-motion-effects-fast`, `--tui-radius-md`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-4`, `--tui-target-min`.

## Rules

- Never put network code in the form: debounce in your app and pass `suggestions`.
- Never read the clock inside it: pass `min`.
- Never add another `role="status"` or `aria-live` region around it: each field organism has one.
- Never build the `FlightSearch` yourself from the fields: use the one `onSearch` gives you.
