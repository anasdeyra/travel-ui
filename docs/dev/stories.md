# Stories

Storybook is the lab. A story proves one case.

- **One story, one data case.** Name it after the case: `Default`, `Expired`, `MixedCurrency`, `SoldOut`, `LongLocationName`, `RTL`, `Loading`, `Error`, `Empty`.
- **Real container.** The lab is full screen, so a small component must not stretch. Set `parameters: { frame: { width: '26rem', card: true } }` on the meta: `width` is the container width in a real page (capped at the canvas width; the frame is centered both ways), `card` draws the card it sits on. A story overrides it, for example a narrow `width` for long text. No frame means full width, for page-level components. Do not write width decorators.
- **Vary through args and controls.** No hard-coded values in render functions.
- **Toolbar:** locale, audience, direction, colour scheme, reduced motion. Edge-case stories pin them with `globals`.
- **Locale and audience opt-in.** A story (or its meta) must set `args: { locale: 'en' }` or `args: { audience: 'traveler' }` to get the toolbar value. The decorator only injects `locale` and `messages` when `locale` is in the args, and `audience` when `audience` is in the args.
- **Text and formatted values** take `LocaleProps<M>` from `@travel-ui/core` (`locale`, default `'en'`, and `messages`) and use `formatPlural` for counts. No locale provider or context.
- **Two audiences.** Add `Agent` and `Traveler` stories for the same data, pinned with `globals: { audience }`. Assert that price, bags, rules, timing and risk fields appear in both (FR-U4). Audience is the one prop with a provider (`AudienceProvider`, ADR 0012).
- **No density stories.** Density is not a story axis. Do not add `Compact*` stories or density decorators; the agent view is proven by the `Agent` story.
- **Motion and colour** come only from `--tui-*` tokens. Never query `prefers-reduced-motion` or `prefers-color-scheme`. `[data-tui-motion="reduce"]` on any ancestor also reduces motion.
- **Mock the network** (MSW). Stories never call real services.
- **Interactive stories** have a `play` function for the main interaction.

## MDX braces

MDX reads `{` as code. A bare brace in prose, a heading or a table breaks the build. Use backticks, a code block, or `\{`.
