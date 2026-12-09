// Reference messages for LegSummary. Drafted by an agent: native review pending (see LegSummary.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the Segment, ConnectionInfo and StopsIndicator sets plus `details`. `overnight` is the
// same text in ConnectionInfo and StopsIndicator, so the spread order does not change it.
import { stopsIndicatorLocales } from '../../atoms/StopsIndicator/StopsIndicator.messages';
import { connectionInfoLocales } from '../ConnectionInfo/ConnectionInfo.messages';
import { segmentLocales } from '../Segment/Segment.messages';
import type { LegSummaryMessages } from './LegSummary';

export const legSummaryLocales = {
  fr: { ...segmentLocales.fr, ...connectionInfoLocales.fr, ...stopsIndicatorLocales.fr, details: 'Détails du vol' },
  de: { ...segmentLocales.de, ...connectionInfoLocales.de, ...stopsIndicatorLocales.de, details: 'Flugdetails' },
  ar: { ...segmentLocales.ar, ...connectionInfoLocales.ar, ...stopsIndicatorLocales.ar, details: 'تفاصيل الرحلة' },
  ja: { ...segmentLocales.ja, ...connectionInfoLocales.ja, ...stopsIndicatorLocales.ja, details: 'フライトの詳細' },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', LegSummaryMessages>;
