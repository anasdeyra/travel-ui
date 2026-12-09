// Reference messages for DateTime. Drafted by an agent: native review pending (see DateTime.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { DateTimeMessages } from './DateTime';

export const dateTimeLocales = {
  fr: {
    daysLater: { one: 'le lendemain', other: '{count} jours plus tard' },
    daysEarlier: { one: 'la veille', other: '{count} jours plus tôt' },
  },
  de: {
    daysLater: { one: 'am nächsten Tag', other: '{count} Tage später' },
    daysEarlier: { one: 'am Vortag', other: '{count} Tage früher' },
  },
  ar: {
    daysLater: {
      one: 'في اليوم التالي',
      two: 'بعد يومين',
      few: 'بعد {count} أيام',
      many: 'بعد {count} يومًا',
      other: 'بعد {count} يوم',
    },
    daysEarlier: {
      one: 'في اليوم السابق',
      two: 'قبل يومين',
      few: 'قبل {count} أيام',
      many: 'قبل {count} يومًا',
      other: 'قبل {count} يوم',
    },
  },
  ja: {
    daysLater: { other: '{count}日後' },
    daysEarlier: { other: '{count}日前' },
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', DateTimeMessages>;
