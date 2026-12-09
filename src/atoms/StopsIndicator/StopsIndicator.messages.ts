// Reference messages for StopsIndicator. Drafted by an agent: native review pending (see StopsIndicator.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { StopsIndicatorMessages } from './StopsIndicator';

export const stopsIndicatorLocales = {
  fr: {
    stops: { '=0': 'Direct', one: '{count} escale', other: '{count} escales' },
    overnight: 'Correspondance de nuit',
  },
  de: {
    stops: { '=0': 'Direktflug', one: '{count} Stopp', other: '{count} Stopps' },
    overnight: 'Übernachtung beim Umstieg',
  },
  ar: {
    stops: {
      '=0': 'رحلة مباشرة',
      zero: 'رحلة مباشرة',
      one: 'توقف واحد',
      two: 'توقفان',
      few: '{count} توقفات',
      many: '{count} توقفًا',
      other: '{count} توقف',
    },
    overnight: 'توقف ليلي بين الرحلتين',
  },
  ja: {
    stops: { '=0': '直行便', other: '経由{count}回' },
    overnight: '乗継で夜を越えます',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', StopsIndicatorMessages>;
