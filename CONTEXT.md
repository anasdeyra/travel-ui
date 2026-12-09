# Glossary

Terms used across travel-ui. One meaning per term.

| Term | Meaning |
|------|---------|
| **Money** | An amount and its currency, as the provider sent it. The amount is exact; it is never rounded before display. |
| **Place-local time** | A date and time as read on a clock at the place where it happens (the departure or arrival airport, the hotel). Never converted to the viewer's time zone. |
| **Day offset** | The number of calendar days between departure and arrival in place-local time, shown as "+1", "+2" or "-1". |
| **Offer** | One priced, bookable proposal from a provider. It can expire or be repriced. |
| **Segment** | One flight with one flight number, from takeoff to landing. |
| **Leg** | A one-way journey from origin to destination, made of one or more segments. A round trip has two legs. |
| **Connection** | A change of segment within a leg. |
| **Connection time** | The elapsed time between a Segment's arrival and the next Segment's departure (layover). Derived from the two Place-local times through each place's UTC offset, never stored and never shown as a converted clock (ADR 0007). |
| **Minimum connection time** | The shortest Connection time a provider accepts at an airport for a carrier pair (MCT). Provider data, per Connection; never a constant. |
| **Short connection** | A Connection whose Connection time is below the Minimum connection time the provider sent. Without a Minimum connection time, no Connection is short: there is no built-in threshold. |
| **Self-transfer** | A Connection between separately ticketed Segments: the traveler may need to collect bags, check in again and pass security. Provider data, never derived. |
| **Airport change** | A Connection whose next Segment departs from another airport than the one the previous Segment lands at. |
| **Terminal change** | A Connection at the same airport whose arrival and departure terminals are both known and differ. |
| **Open-jaw** | A trip whose return leg starts or ends at a different place than the outbound leg. Derived from an Offer's Legs; the Normalized data model has no open-jaw field (ADR 0007). |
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
