// Reference messages for Rating. Drafted by an agent: native review pending (see Rating.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { RatingMessages } from './Rating';

export const ratingLocales = {
  fr: {
    value: 'Note : {value} sur {max}',
    reviews: { '=0': 'Aucun avis pour le moment', one: '{count} avis', other: '{count} avis' },
  },
  de: {
    value: 'Bewertung: {value} von {max}',
    reviews: { '=0': 'Noch keine Bewertungen', one: '{count} Bewertung', other: '{count} Bewertungen' },
  },
  ar: {
    value: 'التقييم: {value} من {max}',
    reviews: {
      '=0': 'لا توجد مراجعات بعد',
      zero: 'لا توجد مراجعات',
      one: 'مراجعة واحدة',
      two: 'مراجعتان',
      few: '{count} مراجعات',
      many: '{count} مراجعة',
      other: '{count} مراجعة',
    },
  },
  ja: {
    value: '{max}点中{value}点',
    reviews: { '=0': 'レビューはまだありません', other: '{count}件のレビュー' },
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', RatingMessages>;
