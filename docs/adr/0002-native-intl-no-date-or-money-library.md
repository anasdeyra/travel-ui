# 2. Native Intl only; money as decimal strings; place-local times

- **Status:** Accepted (2026-12-09); elapsed time between Place-local times amended by [ADR 0007](./0007-itinerary-molecules-connection-data.md)

## Context

Money and time formatting are the most common sources of travel UI bugs. The library must stay lightweight (zero runtime dependencies). Real provider APIs send prices as decimal strings (`"1234.50"`) and flight times as local date-times of the airport, without an offset.

## Decision

- Use only `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat` and, for durations, unit `Intl.NumberFormat` joined with `Intl.ListFormat` (amended in Sprint 1: replaces `Intl.DurationFormat`, which is not needed and missing in Node 22). No date or money library.
- Money is `{ amount: string; currency: string }`. The amount stays a decimal string and is passed to `Intl.NumberFormat` as a string, so it is never rounded through a JS float.
- A travel time is a local ISO 8601 date-time plus the IANA time zone of its place. Components display it in that place's time and never convert it to the viewer's zone. (Amended in Sprint 5 by ADR 0007: `elapsedMinutes` in core resolves two Place-local times to instants through `Intl` zone offsets to compute a duration. It never displays a converted time.)

## Alternatives

- **Temporal polyfill:** correct zone math, but about 50 kB gzipped. Revisit when Temporal ships in all target browsers.
- **date-fns-tz, dinero.js:** runtime dependencies that add nothing we need for display.
- **Integer minor units for money:** needs a per-currency exponent table and a conversion in every consumer, because providers do not send that shape.

## Consequences

- No dependency to audit or update; locale data comes from the browser.
- The library displays money but does not add or convert it. Totals arrive computed from the provider.
- Changing the money or time contract later breaks every consumer's data mapping, so this is hard to reverse.
