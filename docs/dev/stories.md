# Stories

Storybook is the lab. A story proves one case.

- **One story, one data case.** Name it after the case: `Default`, `Expired`, `MixedCurrency`, `SoldOut`, `LongLocationName`, `RTL`, `Loading`, `Error`, `Empty`.
- **Vary through args and controls.** No hard-coded values in render functions.
- **Toolbar:** locale, direction, colour scheme, reduced motion (an `audience` global is still to add, ADR 0012). Edge-case stories pin them with `globals`.
- **Locale opt-in.** A story (or its meta) must set `args: { locale: 'en' }` to get the toolbar locale. The decorator only injects `locale` and `messages` when `locale` is in the args.
- **Text and formatted values** take `LocaleProps<M>` from `@travel-ui/core` (`locale`, default `'en'`, and `messages`) and use `formatPlural` for counts. No locale provider or context.
- **Two audiences.** Add `Agent` and `Traveler` stories for the same data, pinned with the `audience` arg. Assert that price, bags, rules, timing and risk fields appear in both (FR-U4). Audience is the one prop with a provider (`AudienceProvider`, ADR 0012).
- **Motion and colour** come only from `--tui-*` tokens. Never query `prefers-reduced-motion` or `prefers-color-scheme`. `[data-tui-motion="reduce"]` on any ancestor also reduces motion.
- **Mock the network** (MSW). Stories never call real services.
- **Interactive stories** have a `play` function for the main interaction.

## MDX braces

MDX reads `{` as code. A bare brace in prose, a heading or a table breaks the build. Use backticks, a code block, or `\{`.
