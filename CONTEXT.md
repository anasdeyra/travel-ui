# Glossary

Terms used across travel-ui. One meaning per term.

| Term | Meaning |
|------|---------|
| **Money** | An amount and its currency, as the provider sent it. The amount is exact; it is never rounded before display. |
| **Place-local time** | A date and time as read on a clock at the place where it happens (the departure or arrival airport, the hotel). Never converted to the viewer's time zone. |
| **Day offset** | The number of calendar days between departure and arrival in place-local time, shown as "+1", "+2" or "-1". |
| **Offer** | One priced, bookable proposal from a provider. It can expire or be repriced. |
| **Offer state** | What an Offer shows now: sold out, expired, repriced or bookable, in that order of precedence. Derived by `offerState` in `@travel-ui/core` from the Availability, the expiry instant against a `now` the consumer passes, and the previous price; never stored (ADR 0008). |
| **Repriced offer** | An Offer whose price changed since it was first shown. The provider sends the previous price; the change is said as up or down in one currency, and as "changed" across currencies. A promotional "was" price is not a reprice. |
| **Expired offer** | An Offer whose expiry instant is at or before `now`. Without a `now`, no Offer is expired: components never read the clock. |
| **Price breakdown** | How the provider built an Offer's price: per Traveler type (count, total, optional per-Traveler price) and per Price line. Shown as sent; never added, multiplied, rounded or checked by a component (ADR 0002, 0008). |
| **Price line** | One amount in a Price breakdown: base fare, taxes, fees or discount, with an optional provider label. Signed as it affects the total, so a discount is negative. |
| **Not included in the total** | A Price line outside the Offer's price, such as a city tax paid at the hotel. It may be in another currency, is shown apart from the total and is never added to anything. |
| **Room offer** | An Offer for one hotel room with one rate plan: the room, Board basis, Cancellation policy, nights and an optional per-night price sent by the provider. |
| **Board basis** | The meals a room rate includes: room only, breakfast, half board, full board or all inclusive. |
| **Cancellation policy** | Whether a room rate is refundable and, when the provider says, the last moment to cancel for free, in the hotel's Place-local time. Penalty schedules are not in the Normalized data model. |
| **Free cancellation** | A refundable rate, cancelled before the deadline the provider states, at no cost. A refundable rate with no stated deadline is shown as "Refundable" only: the data does not say it is free. |
| **Segment** | One flight with one flight number, from takeoff to landing. |
| **Leg** | A one-way journey from origin to destination, made of one or more segments. A round trip has two legs. |
| **Connection** | A change of segment within a leg. |
| **Connection time** | The elapsed time between a Segment's arrival and the next Segment's departure (layover). Derived from the two Place-local times through each place's UTC offset, never stored and never shown as a converted clock (ADR 0007). |
| **Minimum connection time** | The shortest Connection time a provider accepts at an airport for a carrier pair (MCT). Provider data, per Connection; never a constant. |
| **Short connection** | A Connection whose Connection time is below the Minimum connection time the provider sent. Without a Minimum connection time, no Connection is short: there is no built-in threshold. |
| **Self-transfer** | A Connection between separately ticketed Segments: the traveler may need to collect bags, check in again and pass security. Provider data, never derived. |
| **Airport change** | A Connection whose next Segment departs from another airport than the one the previous Segment lands at. |
| **Terminal change** | A Connection at the same airport whose arrival and departure terminals are both known and differ. |
| **Open-jaw** | A round trip whose return leg starts at a different place than the outbound leg ended, or ends at a different place than the outbound leg started (one end differs, not both: two legs sharing no end are a multi-city trip). Derived from an Offer's Legs; the Normalized data model has no open-jaw field (ADR 0007). |
| **Codeshare** | A segment sold under one carrier's flight number and operated by another carrier. |
| **Traveler type** | Adult, child or infant, as defined by the provider's age rules. |
| **Provider** | The source of travel data (an airline, GDS, aggregator or bed bank). |
| **Normalized data model** | The provider-agnostic data shape that components consume. |
| **Fare brand** | A named fare package sold by a carrier (for example "Light", "Classic", "Flex") that bundles baggage, change and refund rules. |
| **Baggage allowance** | The carry-on and checked bags included in an offer, per traveler and per segment or leg. |
| **Piece concept** | A baggage allowance counted in bags, each with an optional maximum weight (IATA Resolution 302). The only shape the Normalized data model expresses. |
| **Weight concept** | A baggage allowance counted as a total weight shared by any number of pieces. Not expressible in the Normalized data model; see BaggageAllowance, Limits. |
| **Registry** | The component source files plus their install metadata, installed into a consumer's project by the CLI. |
| **Shared package** | `@travel-ui/core` (working name): types and helpers that consumers get through npm and that are not copied into their project. |
| **Message set** | A component's typed `messages` keys with their English defaults. |
| **Reference locale** | One of the locales every component ships messages for: `en`, `fr`, `de`, `ar`, `ja`. |
| **Availability** | Whether an offer or room can be booked now: available, limited (a known number left), on request, or sold out. |
| **Stop** | A Connection counted for display. A Leg with n Segments has n − 1 stops. A technical stop (same aircraft, same flight number) is not in the Normalized data model. |
| **Overnight connection** | A Connection whose next departure is on a later calendar day than the arrival, in Place-local time. |
| **Rating** | A star category or review score with its scale and, for scores, the review count. |
| **Carrier logo** | The airline's mark, a trademark of the airline; see ADR 0005. |
| **Dark variant** | The version of a carrier logo drawn by the source for dark backgrounds (`<IATA>-dark.svg`). |
| **Logo tile** | The light surface (`--tui-color-logo-surface`) shown behind a carrier logo that has no dark variant, in the dark scheme only. |
| **Trip type** | `roundTrip`, `oneWay` or `multiCity`: the shape of a Flight search. An Open-jaw is a two-leg multi-city search. |
| **Flight search** | A complete flight search as SearchForm submits it: a trip type, one or more search legs (origin, destination, date) and Traveler counts. |
| **Place suggestion** | One place (airport, city or property) as the consumer's place search returned it. Names are provider text, shown as sent. |
| **Filter option** | One selectable value of a filter group (stops, carrier, price bucket, amenity), with the result count from the consumer's facets. |
| **Review summary** | A review score with optional per-category bars and the third-party review source. |
| **Loading state** | A same-layout placeholder with `aria-busy` that a component renders while its data is on the way. A state, not a component (FR-C7, ADR 0010). |
| **Density** | How much space components leave around content: airy by default, compact under `[data-tui-density="compact"]`. A spacing choice only; it never hides data. |
