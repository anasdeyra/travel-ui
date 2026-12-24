# Disclosures (folds)

Rules for any component that hides detail behind a toggle. Decisions: [ADR 0010](../../adr/0010-editorial-visual-language.md) (motion), [ADR 0012](../../adr/0012-audience-agent-and-traveler-views.md) (audiences). Every rule here is a **Convention** unless it says **Checked by**.

- **Native `<details>` and `<summary>`.** No JS state, keyboard and screen-reader support for free. Folded content stays in the page.
- **A toggle may sit outside the fold** (FlightOfferCard: beside Select). Keep `<details>`, give it a `hidden` summary and drive `open` from a button with `aria-expanded` and `aria-controls`. Sync from `onToggle`.
- **Never hide what the views must keep.** Money, rules and risk fields stay visible when folded (ADR 0012 item 5). Fold only the detail above them.
- **Start open in the agent view,** so agents lose nothing. The traveler view may start closed. Exception: the FlightOfferCard fold starts closed in both views (ADR 0012). Fold per item (for example each Traveler type), not the whole block: agents choose what to hide.
- **Animate the container, not the content.** The fold animates its height (`interpolate-size`, `::details-content`). Content inside never moves on its own.
- **Ease out, never a spring.** A spring overshoots, so the content grows past its size and shrinks back. Use `--tui-motion-effects-default`, not `--tui-motion-spatial-*`, for height. Reduced motion still applies through the tokens.
- **Chevron:** a small rounded mask icon (1rem, round caps) in the muted colour. It stays inside its box and turns 180° when open.
- **Hover background** needs room around the row: use inline padding, not negative margins (they cause horizontal overflow).
- **Test it:** a `play` test in a hidden story ([stories](../stories.md)) that folds and reopens, and an overflow check with long text (`scrollWidth <= clientWidth`). **Checked by:** `npm test`, once the component has those tests. `PriceBreakdown.stories.tsx` is the example.
