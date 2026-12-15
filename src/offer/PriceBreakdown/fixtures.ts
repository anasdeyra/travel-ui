import type { Money, PriceBreakdown } from '@travel-ui/core';

// Fake amounts that follow the provider shape: per-type totals and the Offer total are "sent", never computed here.
const eur = (amount: string): Money => ({ amount, currency: 'EUR' });

export interface PriceFixture {
  readonly breakdown?: PriceBreakdown;
  readonly total: Money;
}

/** 2 adults and 1 child, base fare and taxes per traveler. */
export const standard: PriceFixture = {
  total: eur('1022.00'),
  breakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 2,
        total: eur('824.00'),
        perTraveler: eur('412.00'),
        lines: [
          { kind: 'baseFare', amount: eur('340.00') },
          { kind: 'taxes', code: 'YQ', label: 'Carrier surcharge', amount: eur('45.00') },
          { kind: 'taxes', code: 'FR', countryCode: 'FR', label: 'Passenger service charge', amount: eur('12.40') },
          { kind: 'taxes', code: 'QX', countryCode: 'FR', label: 'Security fee', amount: eur('14.60') },
        ],
      },
      {
        travelerType: 'child',
        count: 1,
        total: eur('198.00'),
        perTraveler: eur('198.00'),
        lines: [
          { kind: 'baseFare', amount: eur('160.00') },
          { kind: 'taxes', code: 'YQ', label: 'Carrier surcharge', amount: eur('22.00') },
          { kind: 'taxes', code: 'FR', countryCode: 'FR', label: 'Passenger service charge', amount: eur('6.50') },
          { kind: 'taxes', code: 'QX', countryCode: 'FR', label: 'Security fee', amount: eur('9.50') },
        ],
      },
    ],
  },
};

/** An adult and an infant, so a group can have a count of 1 and a different traveler type. */
export const withInfant: PriceFixture = {
  total: eur('452.50'),
  breakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 1,
        total: eur('412.00'),
        lines: [
          { kind: 'baseFare', amount: eur('340.00') },
          { kind: 'taxes', amount: eur('72.00') },
        ],
      },
      { travelerType: 'infant', count: 1, total: eur('40.50'), lines: [{ kind: 'taxes', amount: eur('40.50') }] },
    ],
  },
};

/** Offer-level service fee and a negative discount line, after the traveler groups. */
export const withFeeAndDiscount: PriceFixture = {
  total: eur('984.00'),
  breakdown: {
    travelerTypes: standard.breakdown!.travelerTypes!,
    lines: [
      { kind: 'fees', label: 'Service fee', amount: eur('12.00') },
      { kind: 'discount', label: 'Promo code SPRING', amount: eur('-50.00') },
    ],
  },
};

/** A city tax paid at the hotel, outside the total and in another currency. */
export const withNotIncluded: PriceFixture = {
  total: eur('1022.00'),
  breakdown: {
    ...standard.breakdown!,
    lines: [{ kind: 'taxes', label: 'Resort fee', amount: { amount: '25.00', currency: 'USD' }, excludedFromTotal: true }],
  },
};

/** Zero-decimal currency. The component never adds decimals the currency does not have. */
export const yen: PriceFixture = {
  total: { amount: '59580', currency: 'JPY' },
  breakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 1,
        total: { amount: '59580', currency: 'JPY' },
        lines: [
          { kind: 'baseFare', amount: { amount: '48200', currency: 'JPY' } },
          { kind: 'taxes', amount: { amount: '11380', currency: 'JPY' } },
        ],
      },
    ],
  },
};

/** Long provider text is shown as sent and must wrap, not overflow. */
export const longLabels: PriceFixture = {
  total: eur('330.00'),
  breakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 1,
        total: eur('330.00'),
        lines: [
          { kind: 'baseFare', amount: eur('250.00') },
          {
            kind: 'taxes',
            label: 'International passenger service charge and airport security fee for departures from a regional terminal',
            amount: eur('80.00'),
          },
        ],
      },
    ],
  },
};

/** Taxes in two currencies: they cannot be added, so the traveler view lists them as sent. */
export const mixedCurrencyTaxes: PriceFixture = {
  total: eur('412.00'),
  breakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 1,
        total: eur('412.00'),
        lines: [
          { kind: 'baseFare', amount: eur('340.00') },
          { kind: 'taxes', label: 'Passenger service charge', amount: eur('50.00') },
          { kind: 'taxes', label: 'Departure tax', amount: { amount: '25.00', currency: 'USD' } },
        ],
      },
    ],
  },
};

/** The provider sent a total and nothing else. */
export const totalOnly: PriceFixture = { total: eur('412.00') };

/** The most content one breakdown holds: three traveler types, a fee, a discount, a long label and a charge outside the total. */
export const maxContent: PriceFixture = {
  total: eur('1024.50'),
  breakdown: {
    travelerTypes: [...standard.breakdown!.travelerTypes!, withInfant.breakdown!.travelerTypes![1]!],
    lines: [
      ...withFeeAndDiscount.breakdown!.lines!,
      { kind: 'taxes', label: longLabels.breakdown!.travelerTypes![0]!.lines![1]!.label!, amount: eur('80.00') },
      ...withNotIncluded.breakdown!.lines!,
    ],
  },
};
