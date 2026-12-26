# 13. React Aria Components for interactive controls

**Status:** Accepted (2026-12-25). Changes [ADR 0002](./0002-native-intl-no-date-or-money-library.md) (date library) and [ADR 0003](./0003-css-spring-motion-tokens.md) (runtime dependencies). Built in FlightSearchBar and TravelerForm.

## Context

Native selects, date inputs and hand-built folds look different per browser, ignore the `locale` prop and make forms feel crude. No shared controls exist, so each component styles its own. Building an accessible select, popover and range calendar ourselves is large work.

## Decision

- Selects, comboboxes, popovers, number steppers and date pickers use `react-aria-components`, styled with our plain CSS and `--tui-*` tokens ([ADR 0001](./0001-plain-css-with-custom-properties.md) stays).
- It is a runtime dependency of the components that use it, so the CLI adds it to the app.
- Its `@internationalized/date` is allowed inside date controls. The data contract stays ISO 8601 strings: no date object crosses a component's props. Money rules do not change.

## Rejected

- **Own controls on `popover` and `appearance: base-select`:** no dependency, but Firefox keeps the native list and the range calendar is ours to build.
- **Base UI:** no calendar, so it needs a second library.
- **Base UI with native date inputs:** dates stay browser-styled and ignore `locale`.

## Consequences

- React is no longer the only runtime dependency ([goals](../product/goals.md) item 3).
- FlightSearchBar went from 10 kB to 129 kB (JS, gzip), accepted on 2026-12-25 against the "Light" goal. The cost is paid once per app. Base UI with react-day-picker measured only about 10 kB less.
- An app that ships only some languages can strip the rest with `@react-aria/optimize-locales-plugin` (about 20 kB less with English only, measured on the library parts alone).
- TravelerForm went from 19 kB to 85 kB when it moved over. An app that uses both pays for React Aria once.
- ADR 0001's "Headless" rejection was about shipping our components unstyled. It still holds.
