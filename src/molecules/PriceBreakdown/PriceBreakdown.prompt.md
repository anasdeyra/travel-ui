# Prompt: add the PriceBreakdown component

Add `PriceBreakdown` to this React project and use it wherever the price of an Offer is explained: per Traveler type, per line, then the total.

## Install

```bash
npx @travel-ui/cli add PriceBreakdown
```

This copies `PriceBreakdown.tsx`, `PriceBreakdown.css` and its dependency `Price` (`Price.tsx` and `Price.css`) into your project. You own the source. Optionally add `PriceBreakdown.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility.

## Purpose

Show the `priceBreakdown` of an `Offer` exactly as the provider computed it: one row per Traveler type ("2 adults", with the unit price when the provider sent one) with its lines (base fare, taxes) under it, the Offer's own lines (service fee, discount), the total, and under a "Not included in the total" heading the charges that are not part of the total, in their own currency. The row is a native `<details>` disclosure, closed by default. Apps never add, multiply or round an amount themselves.

## Data

`offer` is any `Offer` (a `FlightOffer` and a `RoomOffer` both fit). The component reads `price` and `priceBreakdown` only:

```ts
{
  price: { amount: '330.00', currency: 'EUR' },
  priceBreakdown: {
    lines: [
      { kind: 'baseFare', amount: { amount: '300.00', currency: 'EUR' } },
      { kind: 'taxes', amount: { amount: '30.00', currency: 'EUR' }, label: 'VAT' },
      { kind: 'taxes', amount: { amount: '600', currency: 'JPY' }, label: 'Accommodation tax', excludedFromTotal: true },
    ],
  },
}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `offer` | `Offer` | Required. Only `price` and `priceBreakdown` are read. |
| `defaultOpen` | `boolean` | Open the details on first render. The traveler toggles it afterwards; there is no controlled `open`. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<PriceBreakdownMessages>` | One flat set: the `Price` keys plus the keys below. |
| `className` | `string` | Added to the root. Other `<div>` attributes are forwarded. |

## States to handle

- No `priceBreakdown`: a static total row, no disclosure.
- Several Travelers of one type: "2 adults", with "{price} each" when the provider sent `perTraveler`. The total of the type is the provider's. Its lines are for one Traveler and read "{label} per traveler" (`perTravelerLine`), also when listed apart as not included.
- Discount: a signed negative amount, with the label "Discount" unless the provider sent one.
- A charge outside the total (`excludedFromTotal`), possibly in another currency: listed apart and never added to anything.
- An invalid amount: the `Price` "unavailable" text on that line. It never throws.
- Right-to-left: same DOM; layout uses logical properties. Arabic gets its dual and few plurals.
- Reduced motion: the tokens drop the chevron turn, the press scale and the panel slide; the fade stays short.

## Messages

Pass the whole set, in the same locale as `locale`. Keys: `unavailable`, `previous`, `expired` (Price), `total`, `priceDetails`, `perTraveler`, `perTravelerLine`, `baseFare`, `taxes`, `fees`, `discount`, `notIncluded`, and the plurals `adultCount`, `childCount`, `infantCount`. English defaults: `Total`, `Price details`, `{price} each`, `{label} per traveler`, `Base fare`, `Taxes`, `Fees`, `Discount`, `Not included in the total`, `{count} adult(s)`, `{count} child` or `children`, `{count} infant(s)`. Provider line labels are shown as sent and never translated. Use the `priceBreakdownLocales` export of `PriceBreakdown.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-positive`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-motion-effects-default`, `--tui-motion-effects-fast`, `--tui-motion-spatial-default`, `--tui-motion-spatial-fast`, `--tui-radius-md`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-target-min`.

## Rules

- Pass the provider's breakdown as sent. Never sum, multiply, round or "fix" an amount, and never add an excluded charge to the total, least of all across currencies.
- Never put `PriceBreakdown` inside a link or a button, and never add an `aria-label` to the row: its content is its name.
- Do not animate the panel height.
