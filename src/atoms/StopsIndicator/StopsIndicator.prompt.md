# StopsIndicator: AI prompt

Add the `StopsIndicator` component to this project and use it wherever a flight's stops are shown ("Nonstop", "1 stop", "2 stops").

## Install

```bash
npx @travel-ui/cli add StopsIndicator
```

This copies `StopsIndicator.tsx`, `StopsIndicator.css` and its dependency `LocationCode` (`LocationCode.tsx`, `LocationCode.css`) into your project. You own the source. Optionally add `StopsIndicator.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours and the `.tui-visually-hidden` utility.

## Purpose

Show how many stops a Leg has, through which airports, and flag a connection that spans midnight. Apps never count stops or build "1 stop" strings themselves.

## Data

`leg` is a `Leg` from the Normalized data model: at least one `Segment`, each with an arrival and a next departure as Place-local times.

```ts
{ id: 'leg-1', segments: [cdgToDxb, dxbToNrt], duration: 'PT23H45M' }
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `leg` | `Leg` | Required. Stops are `segments.length - 1`. Via airports are the arrivals of all but the last Segment. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. Drives plurals and the via list joiner. |
| `messages` | `Partial<StopsIndicatorMessages>` | Override `stops` (plural message, `'=0'` is the nonstop label) or `overnight`. |
| `className` | `string` | Added to the root `<span>`. Other `<span>` attributes are forwarded. |

## States to handle

- Nonstop: the `'=0'` label in the positive colour, no via list.
- One or more stops: the count, then the via airports as `LocationCode` (code with a spoken airport name), joined by the locale's list joiner.
- Overnight connection: a warning chip when a connection arrives on one day and departs on a later day, in Place-local time.
- Right-to-left: same DOM; layout uses logical properties.
- A technical stop is not in the data model: a one-Segment Leg shows "Nonstop".

## Messages

Keys: `stops` (plural, `{count}`; `'=0'` is the nonstop label) and `overnight`. English defaults: `Nonstop` / `{count} stop` / `{count} stops`, `Overnight connection`.

## Tokens

`--tui-color-positive`, `--tui-color-warning`, `--tui-font-weight-semibold`, `--tui-font-size-xs`, `--tui-radius-full`, `--tui-space-1`, `--tui-space-2`.

## Rules

- Pass the whole `Leg`. Never count segments or build the label yourself.
- Never add an `aria-label` for the via airports: `LocationCode` supplies their spoken names.
- Layover duration and airport change are not shown here; compose them in your own layout.
