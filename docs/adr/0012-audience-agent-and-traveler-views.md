# 12. Every component has an agent view and a traveler view

**Status:** Accepted (2026-12-15). Allows one context provider, for Audience only. Requirements: [audience.md](../requirements/audience.md).

## Context

- A **travel agent** uses this data all day: codes, industry terms, dense screens, technical fields (fare basis, booking class).
- A **traveler** may be any age and does not know airport codes: plain words, calm layout, one next step.

One presentation fails one of them. Density cannot fix it: it only changes spacing.

## Decision

1. Each component has two designed presentations, chosen by Audience: `agent` or `traveler`. Required for every component.
2. **Separate from Density.** Audience changes wording and fields; Density changes spacing. Any pairing works.
3. **`AudienceProps`** in `@travel-ui/core` (optional `audience` prop), plus an optional `AudienceProvider` to set it once. Order: prop, provider, `traveler`. Works with neither. Locale stays a plain prop.
4. **Default: traveler.** An app that sets nothing shows plain language.
5. **Fidelity.** Neither view changes, rounds or computes a value. The traveler view may drop or reword technical-only fields (codes, fare basis, booking class, aircraft code, MCT). It must keep Price lines, Not included in the total, Penalty rules, bags, Self-transfer, Short connection and Offer state.
6. **Agent view:** codes first, provider terms, every technical field, holds up in compact density.
7. **Traveler view:** names first, codes secondary, no jargon, one main action, readable at any age.
8. **One component.** Both views share code, data and fixtures. All wording is in `messages`, so both are translated.
9. Each hypothesis says how it serves both audiences; stories cover both.

## Rejected

- **Audience replaces Density:** agents lose airy spacing.
- **Density gains wording:** wording needs React; Density is spacing only.
- **Two component sets:** double the catalogue, stories and budgets; views drift.
- **Prop only:** every component on a page must get the same value.
- **Provider only:** components cannot drop into a page alone.
- **Default agent, or required:** jargon shown to the public by mistake, or setup friction.
- **Traveler view hides fields behind "more details":** an extra interaction and test everywhere.
- **Same fields, only reworded:** the traveler view never gets simple.

## Consequences

- Stories double. A toolbar `audience` global and story arg are needed.
- Size budgets and accessibility checks cover both views.
- Each component needs a shared test that money, rule and risk fields show in both views.
- Message sets grow: traveler and agent wording per component.
- Open: traveler targets (text size, touch size, reading level) set per component until a shared bar is agreed.
