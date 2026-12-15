# 11. Penalty rule in the Normalized data model

- **Status:** Proposed (2026-12-15)

## Context

FareRulesDrawer and ManageTrip must tell a traveler what changing, refunding or not showing up costs. The Normalized data model has Baggage allowance and a refundable flag, but no charge amounts. Without them, every consumer would write its own refund text, which is the problem the library exists to remove. The same rule as ADR 0002 applies: a component shows what the provider sent and never computes money.

## Decision

- A Fare brand carries a list of **Penalty rules**. Each rule has an `action` (`change`, `refund` or `noShow`) and a `charge`: `free`, `notAllowed`, a fixed `amount` (Money) or a `percent` (a decimal string) of the fare.
- A rule may carry an optional `hoursBeforeDeparture` range (`min`, `max`) when the provider states that the charge depends on timing. Several rules may exist for one action, one per range.
- Components show each rule as sent. They never add a penalty to a price, subtract it from a refund, convert it between currencies or round it. A percent is shown as a percent, not as an amount.
- When the provider sends no Penalty rule for an action, the component says the rule is not stated. It never assumes free or not allowed.

## Alternatives

- **Provider-sent rule text only:** the smallest model, but it cannot be translated, sorted or compared in FareBrandCompare, and ManageTrip cannot show a preview.
- **Compute the penalty and refund in the library:** gives a refund preview for any fare, but breaks ADR 0002 and hides provider-specific rules (taxes refundable, partial use) behind a calculation that is often wrong.
- **One flat refund flag per Fare brand:** already in the model, but it hides the cost and the timing, which is the question travelers ask.

## Consequences

- The Normalized data model grows by one type. Consumers map their provider's fare rules to it. Providers that send only text map to "not stated".
- FareRulesDrawer, FareBrandCompare and ManageTrip render from this one shape.
- ManageTrip shows the provider's quoted penalty for a change or cancel, not one the library works out. A consumer that wants a computed refund must do that outside the library.
- Changing this shape later breaks every consumer's data mapping, so this is hard to reverse.
