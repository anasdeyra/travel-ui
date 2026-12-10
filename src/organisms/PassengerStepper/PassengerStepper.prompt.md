# PassengerStepper: AI prompt

Add the `PassengerStepper` component to this project and use it wherever the traveler sets who is travelling.

## Install

```bash
npx @travel-ui/cli add PassengerStepper
```

This copies `PassengerStepper.tsx` and `PassengerStepper.css` into your project. You own the source. It composes no other component. Optionally add `PassengerStepper.messages.ts` for `fr`, `de`, `ar` and `ja`. Shared helpers come from `@travel-ui/core`. Load the library tokens (`tokens.css`) once in your app: it provides the colours, the motion and state tokens and the `.tui-visually-hidden` utility. The component starts with `'use client';`.

## Purpose

Sets adults, children with ages, infants and rooms within the limits. Each row is one spinbutton; the limit that blocks an increase is announced in one status region.

## Data

```ts
{ defaultValue: { adults: 2, childAges: [8, null], infants: 1 }, maxTravelers: 9 }
```

## Props

| Prop | Type | Notes |
|------|------|-------|
| `value` | `TravelerCounts` | Counts (controlled). |
| `defaultValue` | `TravelerCounts` | Counts (uncontrolled). `rooms` present renders the rooms row. |
| `onChange` | `(counts: TravelerCounts) => void` | Called on every change. |
| `maxTravelers` | `number` | Adults plus children. Default 9. |
| `childAgeRange` | `{ min: number; max: number }` | Selectable child ages. Default 2 to 17. |
| `invalid` | `boolean` | Marks unset child ages and shows `childAgeRequired`. |
| `errorMessage` | `string` | Replaces the `childAgeRequired` text; implies invalid. |
| `locale` | `string` | BCP 47 tag. Default `'en'`. |
| `messages` | `Partial<PassengerStepperMessages>` | Override any text: `adultsLabel`, `childrenLabel`, `infantsLabel`, `roomsLabel`, `adults`, `children`, `infants`, `rooms`, `decrease`, `increase`, `childAge`, `chooseAge`, `ageUnderOne`, `maxTravelersNote`, `infantsNote`, `childAgeRequired`. |
| `className` | `string` | Added to the root `<div>`. Other `<div>` attributes are forwarded. |

## States to handle

- Adults at least 1; infants at most adults; adults plus children at most `maxTravelers`; rooms between 1 and adults.
- At a limit the plus button is `aria-disabled`, the click is ignored and the status region says why.
- A child with no chosen age is `null` and its select is invalid when `invalid` is set.

## Messages

Keys: `adultsLabel`, `childrenLabel`, `infantsLabel`, `roomsLabel`, `adults`, `children`, `infants`, `rooms`, `decrease`, `increase`, `childAge`, `chooseAge`, `ageUnderOne`, `maxTravelersNote`, `infantsNote`, `childAgeRequired`. English defaults are in `PassengerStepper.tsx`.

## Tokens

`--tui-color-border`, `--tui-color-muted`, `--tui-color-negative`, `--tui-color-state-hover`, `--tui-color-surface`, `--tui-color-text`, `--tui-focus-ring-color`, `--tui-focus-ring-offset`, `--tui-focus-ring-width`, `--tui-font-family`, `--tui-font-size-sm`, `--tui-font-weight-medium`, `--tui-font-weight-semibold`, `--tui-motion-effects-fast`, `--tui-motion-spatial-fast`, `--tui-radius-full`, `--tui-radius-md`, `--tui-radius-sm`, `--tui-scale-pressed`, `--tui-space-1`, `--tui-space-2`, `--tui-space-3`, `--tui-space-7`, `--tui-target-min`.

## Rules

- Never validate the counts yourself in the form: the component keeps them inside the rules.
- Never hide the minus and plus buttons from pointer users: they are pointer targets, the spinbutton is the keyboard target.
- Never add another `role="status"` region around it.
