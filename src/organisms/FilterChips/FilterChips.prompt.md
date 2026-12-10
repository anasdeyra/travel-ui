# Prompt: add the FilterChips component

Add `FilterChips` to this React project and use it wherever search results are filtered by stops, airlines, price buckets or amenities.

## Install

```bash
npx @travel-ui/cli add FilterChips
```

This copies `FilterChips.tsx` and `FilterChips.css` into your project. You own the source. It composes no other component. Optionally add `FilterChips.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`formatMessage`, `formatMoney`, `formatPlural`, `mergeMessages`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility. The file starts with `'use client';` (it holds state).

## Purpose

Render result filters as toggle chips with counts, a pressed state and an announced result count. It never filters: the selected option ids go out through `onChange`, and you send back the filtered results, the new facet counts and `resultCount`. Never build the labels, the counts or the announcement yourself.

## Data

`groups` is a list of `FilterGroup` from `@travel-ui/core`. Counts come from your facets:

```ts
[
  { id: 'stops', kind: 'stops', options: [{ id: 'stops-0', value: { kind: 'stops', stops: 0 }, count: 42 }] },
  { id: 'price', kind: 'price', options: [{ id: 'price-low', value: { kind: 'price', max: { amount: '200.00', currency: 'EUR' } }, count: 27 }] },
]
```

Option kinds: `stops` (`orMore` for "2+ stops"), `carrier` (the Carrier's name, or its IATA code), `price` (`min`, `max`, or both) and `amenity` (a provider label, shown as sent). Option ids must be unique across groups.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `groups` | `readonly FilterGroup[]` | Required. One `<fieldset>` per group, with a legend from the group kind. |
| `value` | `readonly string[]` | Selected option ids (controlled). |
| `defaultValue` | `readonly string[]` | Selected option ids at the start (uncontrolled). |
| `onChange` | `(ids: readonly string[]) => void` | Called with the new selection after each toggle and after clear. |
| `resultCount` | `number` | Set: a status region shows "128 results" and announces each change. Unset: no region (a list that owns the announcement, such as ResultsList, does it). |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<FilterChipsMessages>` | Override any text: `stopsGroup`, `carrierGroup`, `priceGroup`, `amenityGroup`, `stops`, `stopsOrMore`, `priceFrom`, `priceUpTo`, `priceBetween`, `clear`, `results`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Pressed: `aria-pressed="true"`, an accent border and a check icon (not colour alone).
- Count 0 and not pressed: the chip is `aria-disabled="true"` and ignores clicks, but stays focusable. A pressed chip with count 0 can still be unpressed.
- Any chip pressed: a "Clear filters" button appears. After it is used, focus moves to the first chip.
- Prices in different currencies: each bucket shows its own currency; nothing is converted.
- Right-to-left: same DOM; the chips start at the inline start.

## Messages

Keys: `stopsGroup`, `carrierGroup`, `priceGroup`, `amenityGroup`, `stops` (plural), `stopsOrMore` (plural), `priceFrom` (`{min}`), `priceUpTo` (`{max}`), `priceBetween` (`{min}`, `{max}`), `clear` and `results` (plural). English defaults: `Stops`, `Airlines`, `Price`, `Amenities`, `Nonstop / {count} stop(s)`, `{count}+ stop(s)`, `From {min}`, `Up to {max}`, `{min} – {max}`, `Clear filters`, `No results / {count} result(s)`. Use the `filterChipsLocales` export of `FilterChips.messages.ts` for `fr`, `de`, `ar` and `ja`.

## Tokens

`--tui-color-accent`, `--tui-color-border`, `--tui-color-muted`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-numeric`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-motion-effects-default`, `--tui-motion-effects-fast`, `--tui-motion-spatial-fast`, `--tui-radius-full`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-4`, `--tui-target-min`.

## Rules

- Never filter inside the component: apply the selection to your results and pass back `groups` and `resultCount`.
- Never add another `aria-live` or `role="status"` for the count while `resultCount` is set.
- Never replace `aria-disabled` with `disabled` on a chip: focus would be lost.
- Never put a different filter type in one group: the legend comes from the group kind.
