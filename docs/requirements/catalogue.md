# Catalogue

Flights only for v1. 14 components, built in [roadmap](../product/roadmap.md) order. Pages and flows are made from these, not added to the list. Terms are defined in the [glossary](../../CONTEXT.md).

| ID | Component | Flow | Must |
|----|-----------|------|------|
| FR-C1 | PriceBreakdown | Results | Show the Price breakdown per Traveler type and Price line, with "Not included in the total" apart. Never add, multiply or round. Reusable on card, details and checkout. |
| FR-C2 | OfferStateBanner | Selection | Show Offer state in order: sold out, expired, repriced, bookable. Reprice as up, down or changed. Countdown uses the app's `now`. Offer a re-quote action. |
| FR-C3 | FlightOfferCard | Results | Show one Offer, one row per Leg: Place-local times, Day offset, Stops, Carrier logo, Codeshare, Availability, one total price with fees. The full Offer opens in a fold on the same card, with FR-C4 inside. |
| FR-C4 | ItineraryTimeline | Selection | Show Segments and Connections. Flag Short connection, Self-transfer, Airport change, Terminal change, Overnight connection. Work out Connection time, never store it. Usable in checkout and trip management. |
| FR-C5 | FareBrandCompare | Selection | Compare Fare brands side by side: bags (Piece concept), change and refund rules, seat choice. Stack as cards on narrow screens. |
| FR-C6 | BookingConfirmation | Post-booking | Show confirmed, pending and failed, the booking reference, ticket and calendar actions, a recovery message on failure. |
| FR-C7 | FareRulesDrawer | Selection | Show every Penalty rule in plain words, as sent ([ADR 0011](../adr/0011-penalty-rule.md)), without leaving the booking flow. |
| FR-C8 | FilterSortPanel | Results | Sidebar on wide screens, bottom sheet on narrow. Filter by stops, layover, airline, times, refundable, bags, with live counts and "clear all". Sort by cheapest, fastest, best. Under 100 ms per interaction at 200 offers. |
| FR-C9 | PriceCalendar | Search | Pick a date range with a price per day, mark the cheapest, show days with no price. Flexible-date matrix. Targets at least 44 px. |
| FR-C10 | TravelerForm | Checkout | Traveler details per Traveler type, by hand or from Saved travelers, and the Booking contact. Check birth date against age rules, names against the Travel document, document expiry. Pair each Lap infant with an adult, from either form. Ask the app for an Own seat. |
| FR-C11 | FlightSearchBar | Search | Place combobox (recents, grouped by city, airport, region). Trip types incl. open-jaw and multi-city. Traveler counts by type with child ages. Collapse to an editable summary; remember the last search. |
| FR-C12 | CheckoutShell | Checkout | Stepper with a sticky summary. Guest checkout, live validation, add-on steps. Surface FR-C2 states. |
| FR-C13 | ManageTrip | Post-booking | Change and cancel flows with a penalty and refund preview from the Penalty rule. Show disruption status. |
| FR-C14 | SeatMap | Checkout | Seat states, price tiers, exit-row and bassinet markers. Assign seats to several travelers with a live total. Fully keyboard operable. |
