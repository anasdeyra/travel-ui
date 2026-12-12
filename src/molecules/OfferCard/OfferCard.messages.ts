// Reference messages for OfferCard. Drafted by an agent: native review pending (see OfferCard.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the LegSummary, Price, AvailabilityBadge and BaggageAllowance sets plus the card's own keys.
// No key is shared between the composed sets, so the spread order does not change any text.
import { availabilityBadgeLocales } from '../../atoms/AvailabilityBadge/AvailabilityBadge.messages';
import { baggageAllowanceLocales } from '../../atoms/BaggageAllowance/BaggageAllowance.messages';
import { priceLocales } from '../../atoms/Price/Price.messages';
import { legSummaryLocales } from '../LegSummary/LegSummary.messages';
import type { OfferCardMessages } from './OfferCard';

const composed = (l: 'fr' | 'de' | 'ar' | 'ja') => ({
  ...legSummaryLocales[l],
  ...priceLocales[l],
  ...availabilityBadgeLocales[l],
  ...baggageAllowanceLocales[l],
});

export const offerCardLocales = {
  fr: {
    ...composed('fr'),
    priceUp: 'Le prix a augmenté',
    priceDown: 'Le prix a baissé',
    priceChanged: 'Le prix a changé',
    totalFor: { one: 'Total pour {count} voyageur', other: 'Total pour {count} voyageurs' },
    select: 'Sélectionner',
    openJaw: 'Open-jaw',
    loading: 'Chargement…',
  },
  de: {
    ...composed('de'),
    priceUp: 'Der Preis ist gestiegen',
    priceDown: 'Der Preis ist gesunken',
    priceChanged: 'Der Preis hat sich geändert',
    totalFor: { one: 'Gesamtpreis für {count} Reisenden', other: 'Gesamtpreis für {count} Reisende' },
    select: 'Auswählen',
    openJaw: 'Gabelflug',
    loading: 'Wird geladen…',
  },
  ar: {
    ...composed('ar'),
    priceUp: 'ارتفع السعر',
    priceDown: 'انخفض السعر',
    priceChanged: 'تغيّر السعر',
    totalFor: {
      zero: 'الإجمالي لـ {count} مسافر',
      one: 'الإجمالي لمسافر واحد',
      two: 'الإجمالي لمسافرَين',
      few: 'الإجمالي لـ {count} مسافرين',
      many: 'الإجمالي لـ {count} مسافرًا',
      other: 'الإجمالي لـ {count} مسافر',
    },
    select: 'اختيار',
    openJaw: 'رحلة مفتوحة الطرفين',
    loading: 'جارٍ التحميل…',
  },
  ja: {
    ...composed('ja'),
    priceUp: '価格が上がりました',
    priceDown: '価格が下がりました',
    priceChanged: '価格が変更されました',
    totalFor: { other: '旅行者{count}名の合計' },
    select: '選択',
    openJaw: 'オープンジョー',
    loading: '読み込み中…',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', OfferCardMessages>;
