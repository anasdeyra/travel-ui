# Duration: AI prompt

Add the `Duration` component to this project and use it wherever a flight, segment or leg duration is shown.

## Install

```bash
npx @travel-ui/cli add Duration
```

This copies `Duration.tsx` and `Duration.css` into your project. You own the source. `Duration` imports `formatDuration` and `parseIsoDuration` from `@travel-ui/core`. Make sure `tokens.css` is loaded: it provides `--tui-font-numeric` and the `.tui-visually-hidden` utility.

## Purpose

Show an ISO 8601 duration as compact text ("6h 15m") with a full spoken name ("6 hours, 15 minutes") for screen readers, localised through `Intl`.

## Data contract

`value` is an `IsoDuration` (ISO 8601 string) from the Normalized data model, for example `Segment.duration` or `Leg.duration`: `PT6H15M`, `PT125M`, `P1DT2H30M`. Days fold into hours, seconds round to the nearest minute. Years, months, weeks, negatives and empty values are invalid.

## Props

- `value` (required): the ISO 8601 duration exactly as the provider sent it.
- `locale`: BCP 47 tag, default `en`. There is no `messages` prop: every string comes from `Intl`.
- `className`: added to the root `<span>`. Any other `<span>` attribute is passed through.

## States to handle

- Under an hour (`PT45M` shows `45m`) and whole hours (`PT13H` shows `13h`).
- Unnormalized minutes (`PT125M` shows `2h 5m`).
- Durations of a day or more: shown in hours only (`P1DT2H30M` shows `26h 30m`).
- Invalid or empty input: renders nothing, never throws. Decide in your own code what to show instead.
- Right-to-left and long translations: the text never wraps (`white-space: nowrap`); give it room in the layout.

## Tokens

`--tui-font-numeric`. The hidden full text uses the `.tui-visually-hidden` class from `tokens.css`.

## Rules

- Own the source: edit `Duration.tsx` and `Duration.css` freely.
- Never build "Xh Ym" strings by hand, never convert minutes yourself, never parse the ISO string yourself.
- Pass the provider string unchanged.
- Do not add a Day offset ("+1") here; that belongs to `DateTime`.
