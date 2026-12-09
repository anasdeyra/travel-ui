# BaggageAllowance: AI prompt

Add the `BaggageAllowance` component to this project and use it wherever a fare's carry-on and checked bags are shown ("1 carry-on bag", "1 checked bag, up to 23 kg", "No checked bag").

## Install

```bash
npx @travel-ui/cli add BaggageAllowance
```

This copies `BaggageAllowance.tsx` and `BaggageAllowance.css` into your project. You own the source. Optionally add `BaggageAllowance.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours.

## Purpose

Show the carry-on and checked bags of one baggage allowance, and say "not specified" when the provider sent no data. Apps never show raw provider baggage text, convert kg and lb, or turn missing data into "no bag".

## Data

`allowance` is one `BaggageAllowance` from the Normalized data model. `FlightOffer.baggage` is an array of them: map over it.

```ts
{ carryOn: { quantity: 1 }, checked: { quantity: 1, maxWeight: { value: 23, unit: 'kg' } } }
```

```tsx
{offer.baggage?.map((a, i) => <BaggageAllowance key={i} allowance={a} />)}
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `allowance` | `BaggageAllowance` | Required. One entry. `carryOn` and `checked` are `{ quantity, maxWeight? }`. `maxWeight` is per piece. `travelerIds` and `segmentIds` are not shown. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. Drives plurals, numbers and the weight unit. |
| `messages` | `Partial<BaggageAllowanceMessages>` | Override any of the six message keys below. |
| `className` | `string` | Added to the root `<ul>`. Other `<ul>` attributes are forwarded. |

## States to handle

- Bags included: `1 carry-on bag`, `1 checked bag, up to 23 kg`; two or more pieces say "each".
- None included (`quantity: 0`): `No carry-on bag`, `No checked bag`, muted. Any weight is ignored.
- Not specified (the bag is missing, or `quantity` is not a non-negative integer): `Carry-on bag not specified`, `Checked bags not specified`, muted. This is never shown as "no bag".
- `{}`: both rows say "not specified".
- Weight in `lb`: shown in pounds, never converted. A weight that is not above 0 is left out.
- Right-to-left: same DOM; layout uses logical properties.
- The weight concept (a total weight, no piece count) and a personal item are not in the data model.

## Messages

Keys: `carryOn`, `carryOnWithWeight`, `checked`, `checkedWithWeight` (plural, `{count}`; the `WithWeight` ones also take `{weight}`, already formatted with its unit; `'=0'` is the "none included" sentence) and `carryOnUnknown`, `checkedUnknown` (strings). English defaults: `No carry-on bag` / `{count} carry-on bag` / `{count} carry-on bags`; `{count} carry-on bag, up to {weight}` / `{count} carry-on bags, up to {weight} each`; `No checked bag` / `{count} checked bag` / `{count} checked bags`; `{count} checked bag, up to {weight}` / `{count} checked bags, up to {weight} each`; `Carry-on bag not specified`; `Checked bags not specified`. Write a whole sentence per locale: word order differs.

## Tokens

`--tui-color-muted`, `--tui-space-1`, `--tui-space-3`.

## Rules

- Pass one `BaggageAllowance`, never the array, and never raw provider text.
- Never convert kg to lb or round the weight.
- Never show missing data as "no bag": the atom does that for you.
- Name the traveler or segment an entry covers in your own layout.
