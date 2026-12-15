# 11. Penalty rule in the data model

**Status:** Proposed (2026-12-15)

## Context

FareRulesDrawer and ManageTrip must say what a change, refund or no-show costs. The data model has bags and a refundable flag, but no charges, so every app would write its own refund text. As in ADR 0002, components show what the provider sent and never compute money.

## Decision

- A Fare brand has a list of **Penalty rules**. Each has an `action` (`change`, `refund`, `noShow`) and a `charge`: `free`, `notAllowed`, an `amount` (Money) or a `percent` (decimal string) of the fare.
- Optional `hoursBeforeDeparture` range (`min`, `max`) when the charge depends on timing. Several rules per action are allowed, one per range.
- Shown as sent. Never added to a price, subtracted from a refund, converted or rounded. A percent stays a percent.
- No rule sent for an action: say "not stated". Never assume free or not allowed.

## Rejected

- **Provider text only:** cannot be translated, compared in FareBrandCompare or previewed in ManageTrip.
- **Compute penalty and refund in the library:** breaks ADR 0002 and is often wrong (refundable taxes, partial use).
- **Just the refundable flag:** hides cost and timing, the questions travelers ask.

## Consequences

- One new type in the model. Apps map fare rules to it; text-only providers map to "not stated".
- FareRulesDrawer, FareBrandCompare and ManageTrip all render from it.
- ManageTrip shows the provider's quoted penalty, not a computed one.
- Hard to reverse: changing the shape breaks every app's mapping.
