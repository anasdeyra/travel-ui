# Prompt: add the RatingSummary component

Add `RatingSummary` to this React project and use it wherever a review summary is shown: a hotel or a property page, a result card detail.

## Install

```bash
npx @travel-ui/cli add RatingSummary
```

This copies `RatingSummary.tsx`, `RatingSummary.css` and its dependency `Rating` (`.tsx` and `.css`) into your project. You own the source. Optionally add `RatingSummary.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`formatMessage`, `mergeMessages`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours and the `.tui-visually-hidden` utility.

## Purpose

Show a review summary: the score and the review count (through `Rating`), per-category bars and a link to the third-party review source. Each number is spoken once; the bars are drawn and never read twice. A same-layout loading state is built in. Never draw bars or build the spoken sentences by hand.

## Data

`summary` is a `ReviewSummary` from `@travel-ui/core`:

```ts
{
  score: { value: 8.6, max: 10, count: 1234 },
  bars: [{ label: 'Cleanliness', value: 9.1, max: 10 }], // label is provider text, shown as sent
  source: { name: 'Example Reviews', url: 'https://example.com/reviews/hotel-1' },
}
```

Bars are per-category scores, not a star distribution.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `summary` | `ReviewSummary` | Required unless `loading`. |
| `loading` | `boolean` | `true` renders a same-layout placeholder (`aria-busy="true"`, `data-state="loading"`, hidden "Loading…", no live region) and `summary` may be left out. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<RatingSummaryMessages>` | The `Rating` keys plus `reviewsOn` and `loading`. |
| `className` | `string` | Added to the root `<section>`. Other `<section>` attributes are forwarded. |

## States to handle

- Stars only (a score on a scale of 5 or less, no bars): the stars are drawn by `Rating`.
- No reviews (`count` of 0): "No reviews yet", no spoken value.
- Source without `url`: plain text instead of a link.
- Loading: the placeholder matches a summary with four bars and a source line; other shapes shift by their difference.
- Right-to-left: same DOM; the bars fill from the inline start (the right).

## Messages

Keys: `value` (`{value}`, `{max}`) and `reviews` (plural) from `Rating`, plus `reviewsOn` (`{source}`) and `loading`. English defaults of its own keys: `Read reviews on {source}`, `Loading…`. Use the `ratingSummaryLocales` export of `RatingSummary.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-accent`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-state-pressed`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-numeric`, `--tui-font-size-sm`, `--tui-radius-full`, `--tui-radius-sm`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-6`.

## Rules

- Pass the whole `ReviewSummary`. Never compute averages, round scores or format numbers yourself.
- Never add a live region inside it, and never put text in the bars: the track is decorative.
- Never wrap the summary in a link: the source link is the only interactive part.
