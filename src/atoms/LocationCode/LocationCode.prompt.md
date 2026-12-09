# LocationCode: AI prompt

Add the `LocationCode` component to this project and use it wherever an airport or city IATA code is shown.

## Install

```bash
npx @travel-ui/cli add LocationCode
```

This copies `LocationCode.tsx` and `LocationCode.css` into your project. You own the source. Make sure `tokens.css` is loaded: it provides `--tui-font-weight-semibold` and the `.tui-visually-hidden` utility.

## Purpose

Show an IATA code ("CDG") with a spoken name for screen readers (airport name, else city, else the code spelled letter by letter). Apps never write their own `aria-label` for airport codes.

## Data contract

`location` is a `Location` from the Normalized data model, for example `Segment.departure.location`:

```ts
{ iataCode: 'CDG', name: 'Paris Charles de Gaulle', cityName: 'Paris', countryCode: 'FR' }
```

Only `iataCode` is required. City codes (`PAR`, `LON`) and station codes are valid.

## Props

- `location` (required): a Normalized `Location`.
- `className`: added to the root `<span>`. Any other `<span>` attribute is passed through.
- There is no `locale` or `messages` prop: nothing is formatted and there is no built-in text. Names come from your data, in the provider's language.

## States to handle

- Airport name present: spoken as is.
- Only `cityName`: the city is spoken.
- Neither: the code is spoken letter by letter ("C D G").
- Lowercase or padded input (`' cdg '`): shown as `CDG`.
- Empty or blank `iataCode`: renders nothing, never throws. Decide in your own code what to show instead.
- Right-to-left: same DOM; the Latin code stays left-to-right. The text never wraps.

## Tokens

`--tui-font-weight-semibold`. The hidden name uses the `.tui-visually-hidden` class from `tokens.css`.

## Rules

- Own the source: edit `LocationCode.tsx` and `LocationCode.css` freely.
- Never write `aria-label` or `title` for an airport code by hand; pass the whole `Location`.
- Never validate the code shape yourself; city and station codes are valid.
- It shows the code only. Show a city name next to it in your own layout if you need one.
