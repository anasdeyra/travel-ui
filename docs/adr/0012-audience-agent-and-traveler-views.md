# 12. Every component has an agent view and a traveler view

**Status:** Accepted (2026-12-15), amended 2026-12-15 to let the traveler view fold detail, 2026-12-15 to let the agent view fold per item on request, 2026-12-15 to let the traveler view add one Taxes row, 2026-12-24 to close the FlightOfferCard fold in both views, 2026-12-24 to close the TravelerForm extras in both views, and 2026-12-24 to drop the rule that the agent view starts open: each component chooses. Allows one context provider, for Audience only. Requirements: [audience.md](../requirements/audience.md). Amended 2026-12-25: a Search suggestion shows its route only, without dates or starting price ([FR-U4](../requirements/audience.md)). Amended 2026-12-25: point 9 covers mockups, as components no longer state a hypothesis ([CONTRIBUTING](../../CONTRIBUTING.md)).

## Context

- A **travel agent** uses this data all day: codes, industry terms, technical fields (fare basis, booking class), and wants more information per screen.
- A **traveler** may be any age and does not know airport codes: plain words, calm layout, one next step.

One presentation fails one of them. Density cannot fix it: it only changes spacing.

## Decision

1. Each component has two designed presentations, chosen by Audience: `agent` or `traveler`. Required for every component.
2. **Separate from Density.** Audience changes wording and fields; Density changes spacing. Any pairing works.
3. **`AudienceProps`** in `@travel-ui/core` (optional `audience` prop), plus an optional `AudienceProvider` to set it once. Order: prop, provider, `traveler`. Works with neither. Locale stays a plain prop.
4. **Default: traveler.** An app that sets nothing shows plain language.
5. **Fidelity.** Neither view changes, rounds or converts a value. One exception: the traveler view may add the Price lines of one kind within one Traveler type, in one currency, into a single row (Taxes), with each line still one tap away. The sum is exact (`sumMoney`) and never replaces a provider total. Mixed currencies are not added: the lines show as sent. The agent view never adds. The traveler view may drop or reword technical-only fields (codes, fare basis, booking class, aircraft code, MCT). It must keep Price lines, Not included in the total, Penalty rules, bags, Self-transfer, Short connection and Offer state.
6. **Agent view:** codes first, provider terms, every technical field. It carries more information than the traveler view, so design the layout for that amount (more fields, more rows, tabular alignment). That is content, not spacing: the view needs no compact Density and no density-specific story. It may fold detail per item (for example each Traveler type) with a native disclosure, so an agent can clear the screen. Item 5 still applies: Price lines, Not included in the total and the total stay in the page.
7. **Traveler view:** names first, codes secondary, no jargon, one main action, readable at any age. It may fold secondary detail (for example Price lines under a per-Traveler-type total) behind a native disclosure. Folded is not dropped: item 5 still applies, and folded content stays in the page.
8. **One component.** Both views share code, data and fixtures. All wording is in `messages`, so both are translated.
9. Mockups and stories cover both audiences.

## Rejected

- **Audience replaces Density:** agents lose airy spacing.
- **Density gains wording:** wording needs React; Density is spacing only.
- **Two component sets:** double the catalogue, stories and budgets; views drift.
- **Prop only:** every component on a page must get the same value.
- **Provider only:** components cannot drop into a page alone.
- **Default agent, or required:** jargon shown to the public by mistake, or setup friction.
- **Same fields, only reworded:** the traveler view never gets simple.

## Consequences

- Stories double. A toolbar `audience` global and story arg are needed.
- Size budgets and accessibility checks cover both views.
- Each component needs a shared test that money, rule and risk fields show in both views, folded or not.
- Message sets grow: traveler and agent wording per component.
- Open: traveler targets (text size, touch size, reading level) set per component until a shared bar is agreed.
