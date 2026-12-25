# Audience

Every component has an agent view and a traveler view ([ADR 0012](../adr/0012-audience-agent-and-traveler-views.md)).

- **FR-U1** Every component takes an `audience` prop (`agent` or `traveler`) from `AudienceProps` in `@travel-ui/core`. Without it: the `AudienceProvider` value, then `traveler`.
- **FR-U2** Agent view: codes first (IATA airport and airline, ISO 4217 currency), industry terms as the provider sends them, every technical field.
- **FR-U3** Traveler view: names before codes, no unexplained abbreviations or jargon, one main action per surface.
- **FR-U4** The traveler view may drop technical-only fields. It must still show everything about price, bags, rules, timing or risk. Neither view changes, rounds or converts a value. The one exception is the traveler view's Taxes row, added from the sent tax lines ([ADR 0012](../adr/0012-audience-agent-and-traveler-views.md) item 5). One thing is left out in both views: a Search suggestion shows its route only, without dates or starting price. It fills a Search and sells nothing, and the price shows on the Offers that come back.
- **FR-U5** Both views use the same component, data and fixtures. All wording for both is in `messages` (FR-L2).
- **FR-U6** Audience is separate from Density (NFR-V5). Every pairing works. The agent view's extra information is content, not spacing: it is not a Density setting and needs no density-specific work.
- **FR-U7** Stories for both views, plus a test that the FR-U4 fields appear in both.
