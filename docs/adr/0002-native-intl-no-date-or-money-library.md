# 2. Native Intl only; money as decimal strings; place-local times

**Status:** Accepted (2026-12-09) Date library rule changed by [ADR 0013](./0013-react-aria-for-interactive-controls.md).

## Context

Money and time are where travel UIs break most. Providers send prices as decimal strings (`"1234.50"`) and flight times as airport-local times with no offset. The library must stay dependency-free.

## Decision

- Only `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, and for durations unit `NumberFormat` joined by `Intl.ListFormat`. No `Intl.DurationFormat` (missing in Node 22). No date or money library.
- Money is `{ amount: string; currency: string }`. The amount stays a string all the way into `Intl.NumberFormat`, so it is never rounded through a float.
- A time is a local ISO 8601 date-time (`"2026-12-24T23:45:00"`) plus the place's IANA zone (`"Asia/Dubai"`). Shown in that place's time, never the viewer's. (`elapsedMinutes` resolves two such times through `Intl` offsets to get a duration; it never shows a converted time.)
- Durations come as ISO 8601 (`"PT13H25M"`) or minutes.

## Rejected

- **Temporal polyfill:** right zone math, about 50 kB gzipped. Revisit when browsers ship Temporal.
- **date-fns-tz, dinero.js:** dependencies that add nothing we need for display.
- **Integer minor units for money:** needs a per-currency table and a conversion in every app; providers do not send that shape.

## Consequences

- Nothing to audit or update; locale data comes from the browser.
- The library shows money but never converts it, and adds it in one place only: `sumMoney`, used for the traveler view's Taxes row (see [ADR 0012](./0012-audience-agent-and-traveler-views.md) item 5). The sum is exact, one currency only. Totals still come from the provider.
- Hard to reverse: changing the contract breaks every app's data mapping.
