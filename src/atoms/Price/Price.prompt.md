# Price: AI prompt

Use this when you ask a coding agent to add or adapt `Price` in your project.

## Install

```bash
npx @travel-ui/cli add Price
```

(`@travel-ui/cli` is a working name.) This copies `Price.tsx` and `Price.css` into your project; optionally `Price.messages.ts`. You own the source. Shared code comes from `@travel-ui/core`; load `tokens.css` once in your app.

## Purpose

`Price` shows one Normalized `Money` as a formatted, localized price, with an optional previous price (promotion or repricing), an expired state and a "no price yet" state. It never rounds a digit the provider sent.

## Data contract

```ts
interface Money { amount: string; currency: string } // { amount: '1234.50', currency: 'EUR' }
```

`amount` is a decimal string, `currency` an ISO 4217 code. Pass the provider's value unchanged. The amount is padded to the currency's minor unit (JPY 0, EUR 2, KWD 3); extra significant decimals are kept.

## Props

- `value: Money | undefined` (required): the price. `undefined` means no price yet and renders the `unavailable` text.
- `previous?: Money`: price before a promotion or repricing (`Offer.previousPrice`). Rendered struck through with a hidden "Previous price" prefix.
- `expired?: boolean`: the offer expired. Shows the `expired` label and mutes the price.
- `locale?: string`: BCP 47 tag, default `en`. An invalid tag falls back to `en`.
- `messages?: Partial<PriceMessages>`: override any message key.
- `className?: string` and any other `<span>` attribute: applied to the root `<span>`.

## States to handle

- No price yet: pass `value={undefined}`.
- Invalid amount or currency: renders "Price unavailable", never throws.
- Repriced or promotional: pass `previous`.
- Expired offer: `expired`.
- Currencies with 0 or 3 decimals, negative amounts (refunds) and zero.
- Right-to-left locales: pass `locale="ar"`; layout uses logical properties.

## Messages

Keys and English defaults: `unavailable` ("Price unavailable"), `previous` ("Previous price"), `expired` ("Expired"). Reference sets for `fr`, `de`, `ar`, `ja` are in `Price.messages.ts` (drafted by an agent, pending native review).

## Tokens

`--tui-color-text`, `--tui-color-muted`, `--tui-font-weight-semibold`, `--tui-font-size-sm`, `--tui-space-2`, `--tui-font-numeric`. The hidden-text helper `.tui-visually-hidden` comes from `tokens.css`.

## Rules

- Own the source: edit `Price.tsx` and `Price.css` freely.
- Never format `Money` by hand: no `toFixed`, no string concatenation, no `Intl.NumberFormat` in the app.
- Never parse `amount` to a float, and never add, subtract or convert `Money` in the UI.
- Do not add animation or tax labels here; those belong to other components.
