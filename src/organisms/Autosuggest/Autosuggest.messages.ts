// Reference messages for Autosuggest. Drafted by an agent: native review pending (see Autosuggest.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { AutosuggestMessages } from './Autosuggest';

export const autosuggestLocales = {
  fr: {
    label: 'Destination',
    required: 'Choisissez un lieu',
    airport: 'Aéroport',
    city: 'Ville',
    property: 'Hôtel',
    withCode: '{name} ({code})',
    failed: 'Impossible de charger les suggestions',
    results: { '=0': 'Aucun résultat', one: '{count} résultat', other: '{count} résultats' },
    loading: 'Chargement…',
  },
  de: {
    label: 'Reiseziel',
    required: 'Wählen Sie einen Ort',
    airport: 'Flughafen',
    city: 'Stadt',
    property: 'Hotel',
    withCode: '{name} ({code})',
    failed: 'Die Vorschläge konnten nicht geladen werden',
    results: { '=0': 'Keine Ergebnisse', one: '{count} Ergebnis', other: '{count} Ergebnisse' },
    loading: 'Wird geladen…',
  },
  ar: {
    label: 'الوجهة',
    required: 'اختر مكانًا',
    airport: 'مطار',
    city: 'مدينة',
    property: 'فندق',
    withCode: '{name} ({code})',
    failed: 'تعذّر تحميل الاقتراحات',
    results: {
      '=0': 'لا توجد نتائج',
      zero: 'لا توجد نتائج',
      one: 'نتيجة واحدة',
      two: 'نتيجتان',
      few: '{count} نتائج',
      many: '{count} نتيجة',
      other: '{count} نتيجة',
    },
    loading: 'جارٍ التحميل…',
  },
  ja: {
    label: '目的地',
    required: '場所を選んでください',
    airport: '空港',
    city: '都市',
    property: 'ホテル',
    withCode: '{name}（{code}）',
    failed: '候補を読み込めませんでした',
    results: { '=0': '結果なし', other: '{count}件の結果' },
    loading: '読み込み中…',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', AutosuggestMessages>;
