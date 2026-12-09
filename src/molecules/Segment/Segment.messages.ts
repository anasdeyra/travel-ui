// Reference messages for Segment. Drafted by an agent: native review pending (see Segment.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the keys of the atoms Segment composes (DateTime, CarrierLogo) plus its own.
import { carrierLogoLocales } from '../../atoms/CarrierLogo/CarrierLogo.messages';
import { dateTimeLocales } from '../../atoms/DateTime/DateTime.messages';
import type { SegmentMessages } from './Segment';

export const segmentLocales = {
  fr: {
    ...dateTimeLocales.fr,
    ...carrierLogoLocales.fr,
    departs: 'Départ',
    arrives: 'Arrivée',
    flightNumber: 'Vol {code} {number}',
    terminal: 'Terminal {terminal}',
  },
  de: {
    ...dateTimeLocales.de,
    ...carrierLogoLocales.de,
    departs: 'Abflug',
    arrives: 'Ankunft',
    flightNumber: 'Flug {code} {number}',
    terminal: 'Terminal {terminal}',
  },
  ar: {
    ...dateTimeLocales.ar,
    ...carrierLogoLocales.ar,
    departs: 'المغادرة',
    arrives: 'الوصول',
    flightNumber: 'الرحلة {code} {number}',
    terminal: 'المبنى {terminal}',
  },
  ja: {
    ...dateTimeLocales.ja,
    ...carrierLogoLocales.ja,
    departs: '出発',
    arrives: '到着',
    flightNumber: '{code} {number}便',
    terminal: 'ターミナル{terminal}',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', SegmentMessages>;
