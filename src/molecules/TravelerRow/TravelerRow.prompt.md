# TravelerRow: AI prompt

Add the `TravelerRow` component to this project and use it wherever one Traveler is listed (booking summary, passenger list, order page).

## Install

```bash
npx @travel-ui/cli add TravelerRow
```

This copies `TravelerRow.tsx` and `TravelerRow.css` into your project. You own the source. It composes no other component. Optionally add `TravelerRow.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers (`formatMessage`, `mergeMessages`) come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app.

## Purpose

Show one Traveler: full name, type (adult, child, infant) and age. The name is never truncated, because it must match the passport.

## Data

```ts
{ traveler: { id: 'trv-1', type: 'child', givenName: 'Test', familyName: 'Child', age: 8 }, index: 2 }
```

Map your provider's passenger to a `Traveler`. Leave out the name or the age when the provider has not sent them.

## Props

| Prop | Type | Notes |
|------|------|-------|
| `traveler` | `Traveler` | Required. `type` is `adult`, `child` or `infant`. |
| `index` | `number` | 1-based position. Used only when the Traveler has no name ("Traveler 2"). |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<TravelerRowMessages>` | Override any text: `adult`, `child`, `infant`, `name`, `unnamed`, `ageUnderOne`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Adult, child and infant, each with its type label.
- Age shown for any Traveler that has one; age 0 shows "Under 1 year"; a missing or invalid age is left out.
- Long names wrap; they are never cut.
- No name: "Traveler 2" with `index`, the type label alone without.
- Family-name-first locales (`ja`) through the `name` template. Right-to-left: same DOM, logical properties.

## Messages

Keys: `adult`, `child`, `infant`, `name` (`{given}`, `{family}`), `unnamed` (`{index}`), `ageUnderOne`. English defaults are in `TravelerRow.tsx`.

## Tokens

`--tui-color-text`, `--tui-color-muted`, `--tui-font-size-sm`, `--tui-font-weight-semibold`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`.

## Rules

- Never truncate the name (no ellipsis, no `max-width` with `overflow: hidden`).
- Never build the name string yourself: pass `givenName` and `familyName` and let the `name` template order them.
- Do not add an `aria-label`: the row is plain text in reading order.
