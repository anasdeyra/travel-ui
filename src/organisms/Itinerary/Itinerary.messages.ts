// Reference messages for Itinerary. Drafted by an agent: native review pending (see Itinerary.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the LegSummary, TravelerRow, BaggageAllowance and PriceBreakdown sets plus the Itinerary's own keys.
// No key is shared between the composed sets, so the spread order does not change any text.
import { baggageAllowanceLocales } from '../../atoms/BaggageAllowance/BaggageAllowance.messages';
import { legSummaryLocales } from '../../molecules/LegSummary/LegSummary.messages';
import { priceBreakdownLocales } from '../../molecules/PriceBreakdown/PriceBreakdown.messages';
import { travelerRowLocales } from '../../molecules/TravelerRow/TravelerRow.messages';
import type { ItineraryMessages } from './Itinerary';

const composed = (l: 'fr' | 'de' | 'ar' | 'ja') => ({
  ...legSummaryLocales[l],
  ...travelerRowLocales[l],
  ...baggageAllowanceLocales[l],
  ...priceBreakdownLocales[l],
});

export const itineraryLocales = {
  fr: {
    ...composed('fr'),
    outbound: 'Aller',
    inbound: 'Retour',
    legHeading: 'Vol {index}',
    travelersHeading: 'Voyageurs',
    baggageHeading: 'Bagages',
    route: '{from} – {to}',
    loading: 'Chargement…',
  },
  de: {
    ...composed('de'),
    outbound: 'Hinflug',
    inbound: 'Rückflug',
    legHeading: 'Flug {index}',
    travelersHeading: 'Reisende',
    baggageHeading: 'Gepäck',
    route: '{from} – {to}',
    loading: 'Wird geladen…',
  },
  ar: {
    ...composed('ar'),
    outbound: 'الذهاب',
    inbound: 'العودة',
    legHeading: 'الرحلة {index}',
    travelersHeading: 'المسافرون',
    baggageHeading: 'الأمتعة',
    route: '{from} – {to}',
    loading: 'جارٍ التحميل…',
  },
  ja: {
    ...composed('ja'),
    outbound: '往路',
    inbound: '復路',
    legHeading: 'フライト{index}',
    travelersHeading: '旅行者',
    baggageHeading: '手荷物',
    route: '{from} – {to}',
    loading: '読み込み中…',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', ItineraryMessages>;
