# Stack

Choices with no ADR, one line each: what, then why. Hard-to-reverse choices are in [adr/](../adr/).

## Distribution

- **Components ship as source; shared code ships on npm.** You own the component; money, time and type helpers (`@travel-ui/core`) and the installer CLI come from npm. A plain npm component library was rejected: you could not change its internals. Layout: [ADR 0004](../adr/0004-package-and-registry-layout.md).
- **Updates never overwrite your edits.** Core updates come through normal npm upgrades. Component updates are opt-in through the CLI.
- **ESM only.** Every current bundler and Node 20.19+ load ESM. Dual builds risk two copies of React context. `@travel-ui/core` has `"sideEffects": false`.

## Styling, time, money

- **Plain CSS with `--tui-*` tokens:** [ADR 0001](../adr/0001-plain-css-with-custom-properties.md).
- **Native `Intl` only; money as decimal strings; place-local times:** [ADR 0002](../adr/0002-native-intl-no-date-or-money-library.md).
- **Spring motion as CSS tokens:** [ADR 0003](../adr/0003-css-spring-motion-tokens.md).

## Build and test

- **Vite library mode + vite-plugin-dts.** Same config as Storybook. The build is never published; it only checks types and size. (tsup: weak CSS. `tsc` only: CSS needs a copy script.)
- **Storybook 11** (`@storybook/react-vite`, autodocs, MDX) is the lab and the docs.
- **Tests:** `play` functions through `@storybook/addon-vitest` (Vitest browser mode, Playwright Chromium). Stories are both docs and tests.
- **Accessibility:** `@storybook/addon-a11y` with `a11y.test: 'error'`.
- **Visual review:** Chromatic (free tier: 5,000 snapshots a month).
- **Network mocks:** MSW, added with the first story that fetches.
- **TypeScript strict.** Fixtures use the component types, so a model change breaks them at compile time.
- **Hosting:** GitHub Pages, deployed by CI from `main`.

## React

- Peer range `^18 || ^19`.
- Non-interactive components are hook-free where possible, so they work as Server Components. Interactive ones use `"use client"`.
- Every component passes `className` and native HTML attributes to its root.

## Locale

- `locale` prop (BCP 47), default `'en'`, so server and browser output match. No locale provider or context.
- No i18n library. Fixed strings come from an overridable `messages` prop, English by default.
- Plurals through `Intl.PluralRules` (`formatPlural`). RTL through logical CSS and inherited `dir`.
