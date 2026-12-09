# Prompt: add the DateTime component

Add `DateTime` to this React project and use it wherever a flight or hotel time is shown.

## Install

```bash
npx @travel-ui/cli add DateTime
```

This copies `DateTime.tsx` and `DateTime.css` into your project. You own the source. Optionally add `DateTime.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app.

## Purpose

`DateTime` shows a Place-local time exactly as on the clock at the place, in the viewer's locale, and marks a Day offset (+1, −1, +2) with an accessible name.

## Data

`value` and `relativeTo` are a `PlaceLocalTime`:

```ts
{ dateTime: '2026-12-25T06:45:00', timeZone: 'Asia/Dubai' }
```

`dateTime` is a local ISO 8601 date-time with no `Z` and no offset.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `value` | `PlaceLocalTime` | Required. The time to show. |
| `display` | `'time' \| 'date' \| 'dateTime'` | What to show. Default `'time'`. |
| `relativeTo` | `PlaceLocalTime` | Usually the Leg's departure. When the calendar date of `value` differs, a Day offset marker is shown. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<DateTimeMessages>` | Override the spoken labels. |
| `className` | `string` | Added to the root `<span>`. Other `<span>` attributes are forwarded. |

## States to handle

- Same day: no marker.
- Next day (+1) and previous day (−1, for example across the date line): marker with a spoken label.
- Two or more days: the plural label (`{count} days later`).
- Invalid `value`: renders nothing, never throws. Check your data mapping.

## Messages

Keys: `daysLater` and `daysEarlier`, both plural messages with `{count}`. English defaults: `next day` / `{count} days later`, `previous day` / `{count} days earlier`.

## Tokens

`--tui-font-numeric`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-color-warning`, `--tui-space-1`.

## Rules

- Never `new Date(localString)` and never `toLocaleTimeString()` on a flight or hotel time.
- Never convert a time to the viewer's time zone.
- For an arrival, pass the Leg's departure as `relativeTo`.
- Pass `PlaceLocalTime` values from your data unchanged. Do not strip or add an offset.
