# Glossary

One meaning per term. Use these words in code, docs and stories.

## Data

| Term | Meaning |
|------|---------|
| **Provider** | Where travel data comes from: an airline, GDS, aggregator or bed bank. |
| **Normalized data model** | The one data shape the library reads, whatever the provider. |
| **Shared package** | `@travel-ui/core` (working name): types and helpers installed from npm, not copied. |

## Offers and money

| Term | Meaning |
|------|---------|
| **Money** | An amount and its currency, exactly as the provider sent it. Never rounded before display. |
| **Offer** | One priced, bookable proposal from a provider. It can expire or change price. |
| **Offer state** | What an Offer shows now: sold out, expired, repriced or bookable, in that order. Worked out, never stored. |
| **Repriced offer** | An Offer whose price changed since first shown. Shown as up or down in one currency, "changed" across currencies. A promo "was" price is not a reprice. |
| **Expired offer** | An Offer whose expiry is at or before the `now` the app passes. No `now`, no expiry. |
| **Availability** | Can it be booked now: available, limited (a known number left), on request, or sold out. |
| **Price breakdown** | How the provider built the price: per Traveler type and per Price line. Shown as sent, never recalculated. |
| **Price line** | One amount in a Price breakdown: base fare, taxes, fees or discount. A discount is negative. |
| **Tax code** | The provider's short code for one tax on a Price line ("YQ", "GB"). Shown in the Agent view, never in the Traveler view. |
| **Not included in the total** | A charge outside the price, such as a city tax paid at the hotel. Shown apart, never added. |

## Time

| Term | Meaning |
|------|---------|
| **Place-local time** | The time on the clock where it happens (airport, hotel). Never converted to the viewer's zone. |
| **Day offset** | Calendar days between departure and arrival, in Place-local time: "+1", "+2", "-1". |

## Itinerary

| Term | Meaning |
|------|---------|
| **Segment** | One flight with one flight number, takeoff to landing. |
| **Leg** | A one-way journey of one or more Segments. A round trip has two. |
| **Connection** | A change of Segment within a Leg. |
| **Stop** | A Connection, counted for display. n Segments make n − 1 stops. Technical stops are not modelled. |
| **Connection time** | Time between landing and the next takeoff (layover). Worked out, never stored. |
| **Minimum connection time** | The shortest Connection time the provider accepts there (MCT). Provider data, never a constant. |
| **Short connection** | Connection time below the provider's Minimum connection time. No MCT sent, never short. |
| **Overnight connection** | The next takeoff is on a later calendar day than the landing. |
| **Self-transfer** | A Connection between separate tickets: the traveler may re-collect bags and re-check in. Provider data. |
| **Airport change** | The next Segment leaves from a different airport. |
| **Terminal change** | Same airport, both terminals known, and they differ. |
| **Open-jaw** | A round trip where exactly one end differs between the two Legs. Both ends differ is multi-city. |
| **Codeshare** | A flight sold under one airline's number and flown by another. |
| **Amenity** | An in-cabin feature on a Segment: Wi-Fi, meal, power, seat pitch or seat type. Provider data about the cabin, not an Ancillary the traveler buys. Wi-Fi and meal may be **included** in the ticket or **paid** on board. Not sent means unknown, never "no". |
| **Traveler type** | Adult, child or infant, by the provider's age rules. |

## Travelers

| Term | Meaning |
|------|---------|
| **Traveler details** | What a booking needs to know about one Traveler: name, birth date, sex, Travel document and optional requests. Not "passenger information". |
| **Saved traveler** | Traveler details the app keeps for reuse: someone's family, or an agency's clients ("client" in the Agent view). Not "profile". |
| **Loyalty card** | One airline's frequent flyer account: the airline's code and a member number. A Saved traveler may hold several. All of a searching Traveler's cards are sent with the search. |
| **Travel document** | A passport, national ID card, residence permit or visa, with its number, expiry and issuing country. |
| **Sex** | F or M, as the Travel document prints it. Labelled "Gender" on screen. |
| **Lap infant** | An infant without a seat, held by one adult. One per adult. |
| **Own seat** | A seat bought for an infant. It changes the price, so only the app can grant it, with a new Offer. |
| **Name on ticket** | The name as an airline prints it: surname, given names, title, in capitals without accents ("MANSOUR/LEILA MS"). |
| **Booking contact** | The one email and mobile number that get the tickets and flight changes for everyone. |

## Fares and bags

| Term | Meaning |
|------|---------|
| **Fare brand** | A named fare package ("Light", "Flex") that bundles bags, change and refund rules. |
| **Fare type** | Which kind of fare a search asks for: public, private or corporate. One choice for the whole search. Not a Fare brand. |
| **Fare condition** | What a searched fare must allow: refund, change, or a checked bag. |
| **Corporate code** | What one airline issues so a search returns negotiated fares: a corporate code, tour code or tracking reference. |
| **Penalty rule** | What a Fare brand charges for a change, refund or no-show: an amount, a percent, not allowed, or free. May depend on timing. Shown as sent. |
| **Baggage allowance** | Bags included per traveler, per Segment or Leg. |
| **Piece concept** | Bags counted by number, each with an optional max weight. The only form modelled. |
| **Weight concept** | One total weight across any number of bags. Not modelled. |
| **Room offer** | One hotel room with one rate: Board basis, Cancellation policy, nights, optional per-night price. |
| **Board basis** | Meals included: room only, breakfast, half board, full board, all inclusive. |
| **Cancellation policy** | Is the rate refundable, and the last free-cancel moment if the provider says. Penalty schedules are not modelled. |
| **Free cancellation** | Refundable and cancelled before the stated deadline. No deadline sent means "Refundable" only. |
| **Rating** | Stars or a review score, with its scale and review count. |

## Search

| Term | Meaning |
|------|---------|
| **Search** | What is asked of providers before any Offer: trip, Travelers and criteria. Narrowing the Offers that came back is filtering, not searching. |
| **Search suggestion** | A trip the app offers to fill the search with, maybe with a starting price. A **Recent search** is one done before. |

## Presentation

| Term | Meaning |
|------|---------|
| **Audience** | Who sees the component: agent or traveler. Changes wording and technical fields, never values. Traveler by default. |
| **Agent view** | For travel staff: codes first, industry terms, every technical field. Holds more information than the Traveler view; the layout is built for that. Not tighter spacing: that is Density. |
| **Traveler view** | For anyone: names before codes, plain words, one next step. May drop technical-only fields, never price, bags, rules, timing or risk. |
| **Density** | Spacing only: airy by default, or compact. Never hides data. Separate from Audience: an Audience never implies a Density, and no component or story is built per Density. |
| **Carrier logo** | An airline's mark, owned by the airline. |
| **Dark variant** | A logo version drawn for dark backgrounds. |
