// Reference messages for PriceBreakdown. Drafted by an agent: native review pending (see PriceBreakdown.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the Price set plus this component's own keys.
import { priceLocales } from '../../atoms/Price/Price.messages';
import type { PriceBreakdownMessages } from './PriceBreakdown';

export const priceBreakdownLocales = {
  fr: {
    ...priceLocales.fr,
    total: 'Total',
    priceDetails: 'Détail du prix',
    perTraveler: '{price} chacun',
    baseFare: 'Tarif de base',
    taxes: 'Taxes',
    fees: 'Frais',
    discount: 'Réduction',
    notIncluded: 'Non inclus dans le total',
    adultCount: { one: '{count} adulte', many: '{count} adultes', other: '{count} adultes' },
    childCount: { one: '{count} enfant', many: '{count} enfants', other: '{count} enfants' },
    infantCount: { one: '{count} bébé', many: '{count} bébés', other: '{count} bébés' },
  },
  de: {
    ...priceLocales.de,
    total: 'Gesamtpreis',
    priceDetails: 'Preisdetails',
    perTraveler: '{price} pro Person',
    baseFare: 'Grundpreis',
    taxes: 'Steuern',
    fees: 'Gebühren',
    discount: 'Rabatt',
    notIncluded: 'Nicht im Gesamtpreis enthalten',
    adultCount: { one: '{count} Erwachsener', other: '{count} Erwachsene' },
    childCount: { one: '{count} Kind', other: '{count} Kinder' },
    infantCount: { one: '{count} Kleinkind', other: '{count} Kleinkinder' },
  },
  ar: {
    ...priceLocales.ar,
    total: 'الإجمالي',
    priceDetails: 'تفاصيل السعر',
    perTraveler: '{price} للفرد',
    baseFare: 'السعر الأساسي',
    taxes: 'الضرائب',
    fees: 'الرسوم',
    discount: 'خصم',
    notIncluded: 'غير مشمول في الإجمالي',
    adultCount: { zero: '{count} بالغ', one: 'بالغ واحد', two: 'بالغان', few: '{count} بالغين', many: '{count} بالغًا', other: '{count} بالغ' },
    childCount: { zero: '{count} طفل', one: 'طفل واحد', two: 'طفلان', few: '{count} أطفال', many: '{count} طفلًا', other: '{count} طفل' },
    infantCount: { zero: '{count} رضيع', one: 'رضيع واحد', two: 'رضيعان', few: '{count} رضّع', many: '{count} رضيعًا', other: '{count} رضيع' },
  },
  ja: {
    ...priceLocales.ja,
    total: '合計',
    priceDetails: '料金の詳細',
    perTraveler: '1人あたり{price}',
    baseFare: '運賃',
    taxes: '税金',
    fees: '手数料',
    discount: '割引',
    notIncluded: '合計に含まれません',
    adultCount: { other: '大人{count}名' },
    childCount: { other: '子ども{count}名' },
    infantCount: { other: '乳幼児{count}名' },
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', PriceBreakdownMessages>;
