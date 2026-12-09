# AvailabilityBadge: AI prompt

Add the `AvailabilityBadge` component to this project and use it wherever the availability of an offer or a room rate is shown ("Available", "Only 3 left", "On request", "Sold out").

## Install

```bash
npx @travel-ui/cli add AvailabilityBadge
```

This copies `AvailabilityBadge.tsx` and `AvailabilityBadge.css` into your project. You own the source. Optionally add `AvailabilityBadge.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours and the motion timing.

## Purpose

Show the availability of an offer as a text label that never relies on colour alone. Apps never write "Only 3 left" or pick the plural form themselves.

## Data

`availability` is an `Availability` from the Normalized data model, exactly as it comes on the Offer or room rate.

```ts
{ status: 'limited', remaining: 3 }
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `availability` | `Availability` | Required. One of `available`, `limited` with `remaining`, `onRequest`, `soldOut`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. Drives the plural form of the remaining count. |
| `messages` | `Partial<AvailabilityBadgeMessages>` | Override any label. See Messages. |
| `className` | `string` | Added to the root `<span>`. Other `<span>` attributes are forwarded. |

## States to handle

- `available`: a visible "Available" badge in the positive colour. Place the badge only where you want it shown.
- `limited` with a positive integer `remaining`: "Only 3 left", in the warning colour, with the plural form of the locale.
- `limited` with a missing, zero, negative or fractional `remaining`: the `limitedUnknown` label, with no number. It is not turned into sold out.
- `onRequest`: "On request", in the muted colour.
- `soldOut`: "Sold out", in the negative colour.
- Unknown status, or a null or undefined `availability`, at runtime: renders nothing.
- Right-to-left: same DOM; layout uses logical properties.
- A status change animates colour (100 ms crossfade under reduced motion).

## Messages

Keys: `available`, `limited` (plural, `{count}` is the number left), `limitedUnknown`, `onRequest`, `soldOut`. English defaults: `Available`, `Only {count} left`, `Limited availability`, `On request`, `Sold out`. The wording says "left", not "seats" or "rooms": override `limited` for a specific noun.

## Tokens

`--tui-color-positive`, `--tui-color-warning`, `--tui-color-negative`, `--tui-color-muted`, `--tui-font-size-xs`, `--tui-font-weight-semibold`, `--tui-radius-full`, `--tui-space-1`, `--tui-space-2`, `--tui-motion-effects-default`.

## Rules

- Pass the whole `Availability`. Never write "Only N left" or build the label yourself.
- Never add an `aria-label` or a hidden duplicate: the visible text is the accessible name.
- The badge is not a live region. If availability changes while the user is on the page, announce it in your own live region.
- Never turn `remaining: 0` into a sold out label here. Fix it in your data mapping.
