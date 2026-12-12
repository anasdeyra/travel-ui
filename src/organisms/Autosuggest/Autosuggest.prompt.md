# Autosuggest: AI prompt

Add the `Autosuggest` component to this project and use it wherever the traveler picks a place (origin, destination, hotel).

## Install

```bash
npx @travel-ui/cli add Autosuggest
```

This copies `Autosuggest.tsx` and `Autosuggest.css` into your project. You own the source. It composes no other component. Optionally add `Autosuggest.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility. The component starts with `'use client';`.

## Purpose

A place search combobox with the APG keyboard model. The app owns the search: it passes `suggestions` and reacts to `onInputChange`. The component adds an announced result count and designed loading, empty and error states.

## Data

```ts
{ suggestions: [{ id: 'pl-cdg', kind: 'airport', name: 'Paris Charles de Gaulle', iataCode: 'CDG', cityName: 'Paris', countryCode: 'FR' }] }
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `suggestions` | `readonly PlaceSuggestion[]` | Required. The current results. |
| `onInputChange` | `(text: string) => void` | Called on every edit. Fetch and pass new `suggestions`. |
| `value` | `PlaceSuggestion \| null` | Selected place (controlled). |
| `defaultValue` | `PlaceSuggestion \| null` | Selected place (uncontrolled). |
| `onChange` | `(place: PlaceSuggestion \| null) => void` | On select; `null` when the text is cleared. |
| `loading` | `boolean` | Shows placeholder rows while suggestions load. |
| `failed` | `boolean` | Shows the failure text. |
| `invalid` | `boolean` | Shows `required` and sets `aria-invalid`. |
| `errorMessage` | `string` | Replaces the `required` text; implies invalid. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<AutosuggestMessages>` | Override any text: `label`, `required`, `airport`, `city`, `property`, `withCode`, `failed`, `results`, `loading`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Closed, open with options, loading, empty ("No results"), failed, selected, invalid.
- A property has no code: the input shows the name alone.
- Long names wrap. Right-to-left: same DOM; the IATA code stays left to right.

## Messages

Keys: `label`, `required`, `airport`, `city`, `property`, `withCode`, `failed`, `results`, `loading`. English defaults are in `Autosuggest.tsx`.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-negative`, `--tui-color-state-hover`, `--tui-color-state-pressed`, `--tui-color-surface`, `--tui-color-surface-raised`, `--tui-color-text`, `--tui-elevation-2`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-md`, `--tui-font-size-sm`, `--tui-font-weight-medium`, `--tui-font-weight-semibold`, `--tui-line-height-normal`, `--tui-motion-effects-fast`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-target-min`.

## Rules

- Never put network code in the component: debounce in your app.
- Never submit the form on Enter yourself while the list is open: the component prevents it.
- Never add another `role="status"` or `aria-live` region around it: the component has one.
- Never build the `name (CODE)` text yourself: pass the `PlaceSuggestion` and let `withCode` format it.
