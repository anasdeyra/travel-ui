# Travel UI Component Library: Research-Driven Workflow

Every component is built as a small experiment: state the problem, form a hypothesis, test it in Storybook, then conclude. Do not write a component before steps 1–3 exist for it.

See also: [PRD](docs/PRD.md), [glossary](CONTEXT.md), [component inventory](docs/COMPONENTS.md), [ADRs](docs/adr/).

## Layout

```
src/
  atoms/Price/
    Price.tsx          component
    Price.css          styles, inside @layer travel-ui, tui- prefixed classes
    Price.stories.tsx  one story per data condition
    Price.mdx          problem, hypothesis, conclusion, limits
    fixtures.ts        typed, anonymized fixtures
  index.ts             public exports
  styles/tokens.css    --tui-* custom properties
```

## Commands

| Command | What it does |
|---------|--------------|
| `npm run storybook` | Start the lab at http://localhost:6006 |
| `npm test` | Run every story as a test: `play` functions and accessibility |
| `npm run typecheck` | TypeScript strict check (fixtures included) |
| `npm run build` | Build `dist/` (ESM, `.d.ts`, `travel-ui.css`) |

## 1. Problem
- Before creating or changing a component, state in one or two lines which duplication, inconsistency or travel-specific state it removes.
- Travel states to consider for every component:
  - **Pricing:** expired or repriced offers, mixed currencies, taxes and fees shown or hidden, promotional prices, offers with no price yet
  - **Availability:** sold out, limited availability, on request
  - **Time:** time zones, overnight and +1-day arrivals, long durations, departure-date changes
  - **Itinerary:** multi-segment, multi-leg and open-jaw trips, codeshares, connections between different providers
  - **Travelers:** mixed passenger types (adult, child, infant), long names, missing optional data
  - **Locale:** right-to-left (RTL) languages, local date and number formats, long translated strings

## 2. State of the art
- Check the [component inventory](docs/COMPONENTS.md) first. Never create a component that duplicates an existing one; extend or compose instead.
- Respect the atomic hierarchy (examples):
  - **Atoms:** `Price`, `DateTime`, `Duration`, `LocationCode`, `ProviderLogo`, `Rating`
  - **Molecules:** `Segment`, `TravelerRow`, `OfferCard`, `RoomOption`
  - **Organisms:** `SearchForm`, `ResultsList`, `OfferComparison`, `SeatMap`, `Itinerary`, `Cart`
- Study how established design systems and leading travel products handle the same pattern before designing it.
- Derive props from the real data shape the component will receive, not from what a mockup suggests.

## 3. Hypothesis
- Every component has a testable hypothesis written at the top of its `*.mdx` doc. Examples:
  - "`<Price>` renders every price variant (currency, tax display, promo, expired). Apps never format money themselves."
  - "`<SeatMap>` renders any layout from the normalized seat data model, with no provider-specific branches."
  - "A user can compare 3 offers in under 10 seconds with `<OfferComparison>`."
- If a hypothesis needs a provider-specific or app-specific branch to pass, it is rejected. Record that limit in step 7 rather than hiding it.

## 4. Method (Storybook is the lab)
- **One story = one data condition.** Name stories after the condition: `Default`, `Expired`, `MixedCurrency`, `SoldOut`, `LongLocationName`, `RTL`, `Loading`, `Error`, `Empty`.
- Use args/controls for systematic variation. No hard-coded values inside story render functions.
- Mock network calls (e.g. MSW). Components never call real services in stories.
- Every organism story has a `play` function covering its main interaction (select an offer, pick a seat, add a traveler).

## 5. Data (fixtures)
- Build fixtures from realistic, anonymized data, or from data that follows the real shape exactly.
- Type fixtures with the same types the components consume. When the data model changes, fixtures and stories must fail to compile. Never cast to `any` to silence that.
- **No personal data in fixtures:** names, emails, phone numbers, document numbers, ticket or booking references, payment details. Use clearly fake values.
- When you add a story for an edge case, add the fixture that reproduces it. Do not invent data shapes the real source cannot produce.

## 6. Analysis (CI gate)
The Storybook test run is a required CI gate. A component is not done until all of these pass:
- Interaction tests (`play` functions) pass.
- Zero accessibility violations. No rule is disabled without a comment explaining why.
- Visual regression diffs are reviewed and approved (Chromatic).
- List organisms render a large fixture (e.g. 200 items) without noticeable lag.

When several failures share a cause (e.g. most diffs come from money formatting), fix the shared atom rather than each consumer.

## 7. Conclusion
- In the component's `*.mdx`, mark the hypothesis **Accepted** or **Rejected** and list known limits (e.g. "seat layouts with more than two decks are not supported").
- Significant design decisions get a short ADR in `docs/adr/`.

## 8. Communicate and iterate
- Autodocs are the documentation: usage, do/don't examples and the data contract each component expects.
- Feedback from users or consuming apps re-enters at step 1 as a new problem statement, not as an ad-hoc patch.

## Build order
1. Atoms that cause the most bugs: `Price`, `DateTime`/`Duration` (time zones), `LocationCode`.
2. Core molecules: `Segment`, `OfferCard`.
3. `ResultsList` and `SearchForm`.
4. Complex organisms last (`SeatMap`, `OfferComparison`), since their hypotheses are the hardest to prove.

## Definition of done
- [ ] Problem and hypothesis written in the `*.mdx`
- [ ] Stories cover every relevant travel state from step 1
- [ ] Fixtures typed and free of personal data
- [ ] `play` tests, accessibility and visual regression green in CI
- [ ] Hypothesis marked Accepted/Rejected with limits
- [ ] Component inventory updated
