// Reference messages for ResultsList. Drafted by an agent: native review pending (see ResultsList.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// One flat set per locale: the OfferCard and FilterChips sets (`results` and `loading` among them) plus the list's own keys.
import { offerCardLocales } from '../../molecules/OfferCard/OfferCard.messages';
import { filterChipsLocales } from '../FilterChips/FilterChips.messages';
import type { ResultsListMessages } from './ResultsList';

export const resultsListLocales = {
  fr: {
    ...offerCardLocales.fr,
    ...filterChipsLocales.fr,
    sortBy: 'Trier par',
    sortRecommended: 'Recommandés',
    sortCheapest: 'Moins chers',
    sortFastest: 'Plus rapides',
    noResultsHint: 'Essayez de retirer un filtre',
  },
  de: {
    ...offerCardLocales.de,
    ...filterChipsLocales.de,
    sortBy: 'Sortieren nach',
    sortRecommended: 'Empfohlen',
    sortCheapest: 'Günstigste',
    sortFastest: 'Schnellste',
    noResultsHint: 'Versuchen Sie, einen Filter zu entfernen',
  },
  ar: {
    ...offerCardLocales.ar,
    ...filterChipsLocales.ar,
    sortBy: 'ترتيب حسب',
    sortRecommended: 'موصى بها',
    sortCheapest: 'الأرخص',
    sortFastest: 'الأسرع',
    noResultsHint: 'جرّب إزالة أحد عوامل التصفية',
  },
  ja: {
    ...offerCardLocales.ja,
    ...filterChipsLocales.ja,
    sortBy: '並べ替え',
    sortRecommended: 'おすすめ',
    sortCheapest: '最安',
    sortFastest: '最速',
    noResultsHint: 'フィルターを1つ外してみてください',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', ResultsListMessages>;
