# 8. Commerce molecules: Offer state, price breakdown, room offers and one live region per card

- **Status:** Accepted (2026-12-10)

## Context

Sprint 6 builds `PriceBreakdown`, `OfferCard`, `TravelerRow` and `RoomOption` ([SRD](../SRD.md) §3.2). Its exit criterion: expired, repriced and sold-out Offers each have a designed, animated state, and repricing is announced through a polite live region (FR-A3).

- **The model already carries the three states**, and nothing derives one from them: `Offer.availability` (sold out), `Offer.previousPrice` (repriced) and `Offer.expiresAt` (an instant). Expiry needs a clock. A component that reads `Date.now()` in render breaks server rendering and hydration (PRD §6.7, §6.8).
- **No price breakdown in the model.** ADR 0002 says we display Money and never sum it, so base fare, taxes, fees and per-Traveler-type totals must arrive computed by the provider. Mixed currencies are a named PRD bug: the real case is a local tax paid at the hotel, in another currency, that must never be added to the total.
- **No room model.** `Offer` was documented as the base for room offers, but room name, beds, occupancy, board basis, cancellation and nights were missing.
- **OfferCard cannot meet the 5 kB molecule budget.** Measured on the Sprint 5 `dist` (min + gzip, core bundled), the components it composes weigh 5954 B before it adds a line; `LegSummary` alone is 4869 B.
- **Live regions announce changes, not initial content**, so a region must exist before the change. Two copies of one text (a visible price and a hidden announcement) are read twice in browse mode.
- **ADR 0007** forbids wrapping `LegSummary` in one clickable element, and deferred an open-jaw helper until a consumer existed. OfferCard is that consumer.

## Decision

1. **Budget (D-a).** A molecule that composes another molecule is under 7.5 kB; every other molecule stays under 5 kB (SRD NFR-1). The consistency test derives the rule from the import graph it already builds for the Install check, so no component is named in it. `LegSummary` (composes `Segment` and `ConnectionInfo`) moves to 7.5 kB under the rule; `OfferCard` gets it through `LegSummary`.
2. **Select action (D-b).** `OfferCard` and `RoomOption` render a native `<button type="button">` "Select" only when `onSelectOffer` is passed. When the Offer is not bookable (sold out or expired) it carries `aria-disabled="true"` and ignores clicks; it never uses `disabled`, which would drop focus to `<body>` if the state flips while the button has focus. `selected` maps to `aria-pressed` when it is defined.
3. **Expiry against a `now` prop (D-c).** Components take `now?: string`, an ISO 8601 instant with offset or `Z`, and the consumer updates it. No timer, no countdown and no clock read in render. Without `now`, an Offer never shows as expired.
4. **Offer state in core (D-d).** `offerState(offer, now?)` returns `'soldOut' | 'expired' | 'repriced' | 'bookable'`, with precedence sold out > expired > repriced > bookable. Expired needs `now` and `expiresAt` both to be instants with an offset; `expiresAt` itself counts as expired. An instant without an offset is ignored rather than read in the runtime's zone, so the server and the browser agree.
5. **Reprice direction in core (D-e).** `compareMoney(a, b)` orders two Money values of one currency from their decimal strings (sign, integer length, digits, fraction padded), never through a float, so values beyond 2^53 stay exact and `"0.10"` equals `"0.1"`. Another currency or an invalid amount gives `undefined`. `repriceDirection(offer)` gives `'up'`, `'down'`, or `'changed'` when the two prices cannot be ordered (another currency, equal or invalid), and `undefined` when the Offer was not repriced. Up is coloured warning, down positive, changed muted, and each has its own text (`priceUp`, `priceDown`, `priceChanged`).
6. **`previousPrice` means repricing only (D-f).** A promotional "was" price on an Offer is not expressible; this is a recorded limit. The `Price` atom still accepts a `previous` value for consumers who build one.
7. **Provider-computed price breakdown (D-g).** `Offer.priceBreakdown?: PriceBreakdown` holds `travelerTypes` (per Traveler type: `count`, `total`, optional `perTraveler` and per-Traveler `lines`) and Offer-level `lines`. A `PriceLine` has a `kind` (`baseFare`, `taxes`, `fees`, `discount`), a signed `amount` (a discount is negative), an optional provider `label` shown as sent, and `excludedFromTotal` for a charge outside `Offer.price` in any currency. Components show it and never add, multiply, round or check it. A per-Traveler line of a type with `count > 1` is labelled "per traveler" (`perTravelerLine`), also when an excluded one is listed apart, so a charge for each Traveler is not read as one for the whole party. Fixtures are checked to add up in `src/fixtures.test.ts`, in BigInt minor units.
8. **Room offers (D-h).** `RoomOffer extends Offer` with `room` (`id`, `name`, `beds?`, `maxOccupancy?`), `board?` (`roomOnly`, `breakfast`, `halfBoard`, `fullBoard`, `allInclusive`), `cancellation?` (`refundable`, optional `freeUntil` in the hotel's Place-local time; "Free cancellation until" shows only with `freeUntil`, a refundable rate without it shows "Refundable", because providers send `refundable` for rates that refund minus a fee), `nights?`, `pricePerNight?` (sent by the provider, never derived from price and nights) and `rating?`. One `RoomOffer` is one room with one rate plan; grouping rates under a room is the consumer's or an organism's job. Penalty schedules are a limit.
9. **PriceBreakdown is a native disclosure (D-i).** `<details>`/`<summary>`, closed by default, with a `defaultOpen` prop, the same pattern and motion as the `LegSummary` disclosure (ADR 0007 §6).
10. **One live region per card (D-j).** In `OfferCard` and `RoomOption`, the pricing block itself is the region: `<div role="status">` (polite and atomic) holding, in DOM order, the reprice notice, `Price` and `AvailabilityBadge`. It is always rendered, so it exists before any change, and the Select button points at it with `aria-describedby` (an id from `useId`, stable on the server), so a list of buttons has distinct descriptions and a disabled one exposes its reason. The parts are separated by text spaces so the announcement keeps its word breaks. It does not hold the Select button or static labels, which would be re-read on every change. There is no hidden copy of its text and no other `aria-live` or `role="status"` inside the card. A re-render with the same Offer and `now` changes no DOM node, so nothing is announced; initial content is not announced. Switching `locale` re-announces the region (recorded limit).
11. **The landing page uses the real OfferCard (D-k)** and drops its own `role="status"`, so a reprice is announced once.
12. **`isOpenJaw(legs)` in core (D-l).** Exactly two Legs, and exactly one end of the return differs: it does not start where the outbound ends, or does not end where the outbound started, not both (two Legs sharing no end are multi-city). A double open-jaw with both ends in one metro area is not detected: the model has no city codes. Codes compare trimmed and upper-cased, the same rule as `describeConnection`. OfferCard uses it, and Itinerary reuses it.
13. **Motion is transitions only, keyed on attributes.** The card root carries `data-state` (`bookable`, `repriced`, `expired`, `soldOut`), `data-reprice` (`up`, `down`, `changed`) and `data-selected`. CSS transitions on those attributes fire on a change and never on first render, so a list that loads with repriced Offers does not flash. No `@starting-style` and no keyframes for states. The single spec, shared by `OfferCard` and `RoomOption` (each copies it, neither imports the other):
    - **State stripe:** `::before`, `position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: var(--tui-space-1)`, start-side radii only. `scale: 1 0` when bookable, `scale: 1 1` otherwise; `transition: scale var(--tui-motion-spatial-default), background-color var(--tui-motion-effects-default)`. Colour: warning (repriced up), positive (repriced down), muted (repriced changed, expired), negative (sold out). Decorative: the notice, badge or "Expired" text carries the meaning.
    - **Notice:** hidden with `opacity: 0; translate: 0 calc(-1 * var(--tui-space-1))`; shown under `[data-state=repriced]` through `opacity` (effects-default) and `translate` (spatial-fast); text colour by `data-reprice`.
    - **Price value:** warning when repriced up, positive when down, muted when sold out, with `transition: color var(--tui-motion-effects-default)`.
    - **Button:** hover and press are an inset `box-shadow` state layer (`--tui-color-state-hover`, `--tui-color-state-pressed`, effects-fast); `aria-disabled` crossfades the background to the `border` token and the text to the muted token (effects-default); press is `scale: var(--tui-scale-pressed)` (spatial-fast). Radius `md`.
    - **Selected:** `[data-selected]` changes the border colour to `--tui-color-accent` (effects-default).
    - **Expired:** the Availability badge is hidden, so the card never says an expired Offer can be booked.
    - **Forced colors:** the selected border becomes `Highlight` (2px) and an `aria-disabled` Select gets `GrayText` text and border, because the UA forces the colours that carry those states otherwise.
    - No dimming by `opacity` or a veil: it fails text contrast. Reduced motion needs nothing in the components: the tokens set spatial motion to `0s` (FR-M4).
14. **ResultsList note.** ResultsList (Sprint 8) owns the result-count region (FR-A3). It must not echo per-card reprices in it: each card already announces its own.

## Alternatives

- **A named budget exception for OfferCard,** or holding 5 kB and slimming `LegSummary` first: an exception per component, or a delayed sprint.
- **An `action` slot for the consumer's own button:** the card could neither disable nor style it for its states. **No action:** FR-M2 unmet.
- **An `expired` boolean prop:** the consumer computes the state and `expiresAt` goes unused. **An internal timer:** `"use client"` and a hydration mismatch.
- **Expired before sold out:** expiry is sometimes the more recent fact, but a sold-out Offer cannot be revived by searching again, and sold out is the stronger message.
- **Always a neutral "Price changed":** hides the fact the traveler cares about most.
- **`previousPriceReason?: 'repriced' | 'promotion'`:** a second meaning for one field before any consumer needs it.
- **Base, taxes and total only (the Duffel shape):** loses per-Traveler-type prices, which airline checkouts show.
- **One room with a radio group of rate plans:** a keyboard model and a much bigger component.
- **PriceBreakdown always expanded:** right for some checkout pages, but long on results; `defaultOpen` covers it.
- **A hidden announcement next to the visible price:** read twice in browse mode.
- **`@starting-style` or keyframes for states:** fire on first render too, so 200 Offers loading already repriced would all animate.

## Consequences

- Consumers who never pass `now` never see an expired Offer. The `Expired` stories show the wiring, and each page lists it under Limits.
- Every Money value shown in a breakdown is provider data. A provider that sends no breakdown gets a total row only.
- `OfferCard` and `RoomOption` copy the same state CSS; the integration step compares the two blocks against this ADR.
- Flat message sets grow (OfferCard has more than 30 keys). A shared key keeps one meaning and one text per locale across the sets that define it (`priceUp`, `priceDown`, `priceChanged`, `select`, in `OfferCard` and `RoomOption`); the consistency test compares every locale, not only English.
- Speech is not proven by tests: the live-region tests prove the DOM. VoiceOver and NVDA runs are human steps.
