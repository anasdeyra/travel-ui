# Stories

Storybook is the lab. A story proves one case. How the lab frames and drives a story: [storybook-lab.md](storybook-lab.md).

- **One story, one data case.** Name it after the case: `Default`, `Expired`, `MixedCurrency`, `SoldOut`, `LongLocationName`, `Loading`, `Error`, `Empty`. **Convention.**
- **`MaxContent` always, `MinContent` only when needed.** Every component has `MaxContent` (every field filled, longest text). Add `MinContent` (only the required fields) only when no case story is already the small end. `OneWayNonstop` is it for FlightOfferCard and `Nonstop` for ItineraryTimeline, so neither has `MinContent`. PriceBreakdown keeps it: a total with no breakdown is its own case. **Convention.**
- **One phone size, always.** Every component has `Mobile`: the `MaxContent` data in a `20rem` frame. `MaxContent` keeps the component's normal frame. So `MaxContent` and `Mobile` are required. **Convention.**
- **Phone stories show the traveler view.** `Mobile`, and any variant such as `MobileOpen`, pins `globals: { audience: 'traveler' }`. **Convention.**
- **Vary through args and controls.** No hard-coded values in render functions. **Convention.**
- **Interactive stories have a `play` function** for the main interaction. **Convention.** Every story with a `play` function runs in `npm test`.
- **A story you can see never clicks or hovers.** `play` runs on load, so folds would flash open. Put interactions in a second story tagged `['!dev', '!autodocs']`, for example `TravelerInteraction`: hidden in Storybook, still tested. **Convention.**
- **No font, language or direction stories.** Stories are in English and in the [lab font](typography.md). **Convention.**
- **Shared controls are shown once,** in Storybook under Foundations, Controls. Add a control's new state there, not in a component. **Convention.**
- **Edge-case stories pin the toolbar** (audience, scheme, motion) with `globals`.
- **Text and formatted values** take `LocaleProps<M>` from `@travel-ui/core` (`locale`, default `'en'`, and `messages`) and use `formatPlural` for counts. No locale provider or context. **Convention.**
- **Two audiences.** Add `Agent` and `Traveler` stories for the same data, pinned with `args: { audience }`. Each asserts that price, bags, rules, timing and risk fields appear in both views (FR-U4, FR-U7). **Checked by:** that component's `play` tests. There is no shared helper yet, so each component writes its own check.
- **No density stories.** Density is not a story axis. No `Compact*` stories, no density decorators. The agent view is proven by the `Agent` story. **Convention.**
- **Motion and colour come only from `--tui-*` tokens.** Components never query `prefers-reduced-motion` or `prefers-color-scheme`. Only `src/styles/tokens.css` does. `[data-tui-motion="reduce"]` on any ancestor also reduces motion. **Convention.**
- **Stories never call real services.** No network mocking library is installed. Add one (MSW) with the first component that needs it. **Convention.**

## MDX braces

MDX reads `{` as code. A bare brace in prose, a heading or a table breaks the build. Use backticks, a code block, or `\{`. **Checked by:** `npm run build-storybook` (the CI `site` job), which fails on the broken page.
