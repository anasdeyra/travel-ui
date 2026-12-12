// Reference messages for RatingSummary. Drafted by an agent: native review pending (see RatingSummary.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import { ratingLocales } from '../../atoms/Rating/Rating.messages';
import type { RatingSummaryMessages } from './RatingSummary';

export const ratingSummaryLocales = {
  fr: { ...ratingLocales.fr, reviewsOn: 'Lire les avis sur {source}', loading: 'Chargement…' },
  de: { ...ratingLocales.de, reviewsOn: 'Bewertungen auf {source} lesen', loading: 'Wird geladen…' },
  ar: { ...ratingLocales.ar, reviewsOn: 'اقرأ المراجعات على {source}', loading: 'جارٍ التحميل…' },
  ja: { ...ratingLocales.ja, reviewsOn: '{source}でレビューを読む', loading: '読み込み中…' },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', RatingSummaryMessages>;
