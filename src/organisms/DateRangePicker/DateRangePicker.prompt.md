# DateRangePicker: AI prompt

Add the `DateRangePicker` component to this project and use it wherever the traveler picks travel or stay dates.

## Install

```bash
npx @travel-ui/cli add DateRangePicker
```

This copies `DateRangePicker.tsx` and `DateRangePicker.css` into your project. You own the source. It composes no other component. Optionally add `DateRangePicker.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility. The component starts with `'use client';`.

## Purpose

A month grid date picker built from `Intl`: a range (departure and return, or check-in and check-out) or one date, with the APG date-grid keys, the locale week start and mirroring. It never reads the clock: `min` is "today" from your app.

## Data

```ts
{ min: '2027-01-12', defaultValue: { start: '2027-01-12', end: '2027-01-19' } }
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `min` | `IsoDate` | Required. First selectable day and first visible month. |
| `max` | `IsoDate` | Last selectable day. |
| `value` | `DateRange \| null` | Selected range (controlled). |
| `defaultValue` | `DateRange \| null` | Selected range (uncontrolled). |
| `onChange` | `(range: DateRange) => void` | Called on every selection. |
| `mode` | `'range' \| 'single'` | Default `'range'`. |
| `kind` | `'flight' \| 'stay'` | Default `'flight'`. Picks departure and return or check-in and check-out wording. |
| `invalid` | `boolean` | Shows `dateRequired` and links it with `aria-describedby`. |
| `errorMessage` | `string` | Replaces the `dateRequired` text; implies invalid. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<DateRangePickerMessages>` | Override any text: `departureDate`, `returnDate`, `checkIn`, `checkOut`, `previousMonth`, `nextMonth`, `chooseDeparture`, `chooseReturn`, `chooseCheckIn`, `chooseCheckOut`, `nightCount`, `dateWithRole`, `dateRequired`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- No value ("Choose a departure date"), start only ("Choose a return date"), complete range (the range and the nights), single date.
- Days before `min` or after `max` are `aria-disabled` and ignored on click; the month buttons are `aria-disabled` at the limits.
- Right-to-left: arrows are mirrored; the week starts on the locale's first day (Saturday in `ar`, Monday in `de`).

## Messages

Keys: `departureDate`, `returnDate`, `checkIn`, `checkOut`, `previousMonth`, `nextMonth`, `chooseDeparture`, `chooseReturn`, `chooseCheckIn`, `chooseCheckOut`, `nightCount`, `dateWithRole`, `dateRequired`. English defaults are in `DateRangePicker.tsx`.

## Tokens

`--tui-color-accent`, `--tui-color-accent-contrast`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-negative`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-sm`, `--tui-font-size-xs`, `--tui-font-weight-medium`, `--tui-font-weight-semibold`, `--tui-motion-effects-fast`, `--tui-radius-full`, `--tui-radius-sm`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-5`, `--tui-target-min`.

## Rules

- Never read the clock inside the component or a wrapper that remounts it: pass `min`.
- Never format the range text yourself: the status region does it with `Intl`.
- Gregorian grid only: do not pass dates in another calendar.
