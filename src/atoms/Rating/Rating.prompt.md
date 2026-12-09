# Prompt: add the Rating component

Add `Rating` to this React project and use it wherever a hotel star category or a review score is shown.

## Install

```bash
npx @travel-ui/cli add Rating
```

This copies `Rating.tsx` and `Rating.css` into your project. You own the source. Optionally add `Rating.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app.

## Purpose

`Rating` shows a star category or a review score (any scale, half stars, with or without a review count) with one spoken value, in the viewer's locale and direction. Never draw stars or pluralise review counts by hand.

## Data

`value` is a `RatingValue` from `@travel-ui/core`:

```ts
{ value: 8.6, max: 10, count: 1234 } // review score
{ value: 4, max: 5 }                 // official star category, no count
```

`value` is on a 0..`max` scale. `count` is the whole number of reviews behind a score; a negative or non-integer `count` is ignored.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `value` | `RatingValue` | Required. `{ value, max, count? }`. |
| `display` | `'stars' \| 'score'` | Default `'stars'` when `max` is 5 or less, else `'score'`. Stars are drawn only when `max` is 10 or less; a larger scale always shows the score tile. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<RatingMessages>` | Override the texts: `value` and `reviews`. |
| `className` | `string` | Added to the root `<span>`. Other `<span>` attributes are forwarded. |

## States to handle

- Whole stars (`4/5`) and half stars (`3.5/5`). The drawing is rounded to the nearest half star; the spoken value is exact (`4.3`).
- Review score in a tile (`8.6/10`) with a review count.
- One review (`1 review`) and plural.
- `count: 0`: only the "No reviews yet" text, no stars and no score.
- Invalid value (not finite, `max` <= 0, negative, above `max`): renders nothing and never throws. Check your data mapping.
- Right to left: a half star fills from the inline start, so it mirrors.

## Messages

- `value`: spoken value, with `{value}` and `{max}`. English default: `Rated {value} out of {max}`.
- `reviews`: plural message with `{count}`; `'=0'` is the no-reviews text. English default: `No reviews yet` / `{count} review` / `{count} reviews`.

## Tokens

`--tui-color-warning` (filled star), `--tui-color-muted` (empty star outline, review count), `--tui-color-accent` and `--tui-color-accent-contrast` (score tile), `--tui-font-numeric`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-radius-sm`, `--tui-space-1`, `--tui-space-2`.

## Rules

- Never write star glyphs (`★`) or an `aria-label` on stars yourself.
- Never concatenate a review count and a noun (`count + ' reviews'`).
- Never add a qualitative word ("Excellent", "Very good"): the thresholds belong to each provider.
- Pass the provider's number unchanged; do not round it.
