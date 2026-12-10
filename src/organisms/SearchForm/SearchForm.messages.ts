// Reference messages for SearchForm. Drafted by an agent: native review pending (see SearchForm.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import { autosuggestLocales } from '../Autosuggest/Autosuggest.messages';
import { dateRangePickerLocales } from '../DateRangePicker/DateRangePicker.messages';
import { passengerStepperLocales } from '../PassengerStepper/PassengerStepper.messages';
import type { SearchFormMessages } from './SearchForm';

type Own = Omit<SearchFormMessages, keyof (typeof autosuggestLocales)['fr'] | keyof (typeof dateRangePickerLocales)['fr'] | keyof (typeof passengerStepperLocales)['fr']>;

const own = {
  fr: {
    tripType: 'Type de voyage',
    roundTrip: 'Aller-retour',
    oneWay: 'Aller simple',
    multiCity: 'Multi-destinations',
    origin: 'De',
    destination: 'Vers',
    swap: 'Inverser l’origine et la destination',
    dates: 'Dates',
    travelerCount: { one: '{count} voyageur', other: '{count} voyageurs' },
    flightN: 'Vol {index}',
    addFlight: 'Ajouter un vol',
    removeFlight: 'Supprimer le vol {index}',
    search: 'Rechercher',
    originRequired: 'Choisissez votre lieu de départ',
    destinationRequired: 'Choisissez votre destination',
    sameOriginDestination: 'Choisissez une destination différente de l’origine',
    returnRequired: 'Choisissez une date de retour',
  },
  de: {
    tripType: 'Reiseart',
    roundTrip: 'Hin- und Rückflug',
    oneWay: 'Nur Hinflug',
    multiCity: 'Mehrere Ziele',
    origin: 'Von',
    destination: 'Nach',
    swap: 'Abflugort und Ziel tauschen',
    dates: 'Reisedaten',
    travelerCount: { one: '{count} Reisender', other: '{count} Reisende' },
    flightN: 'Flug {index}',
    addFlight: 'Flug hinzufügen',
    removeFlight: 'Flug {index} entfernen',
    search: 'Suchen',
    originRequired: 'Wählen Sie den Abflugort',
    destinationRequired: 'Wählen Sie das Reiseziel',
    sameOriginDestination: 'Wählen Sie ein anderes Ziel als den Abflugort',
    returnRequired: 'Wählen Sie ein Rückflugdatum',
  },
  ar: {
    tripType: 'نوع الرحلة',
    roundTrip: 'ذهاب وعودة',
    oneWay: 'ذهاب فقط',
    multiCity: 'وجهات متعددة',
    origin: 'من',
    destination: 'إلى',
    swap: 'تبديل المغادرة والوجهة',
    dates: 'التواريخ',
    travelerCount: { one: 'مسافر واحد', two: 'مسافران', few: '{count} مسافرين', many: '{count} مسافرًا', other: '{count} مسافر' },
    flightN: 'الرحلة {index}',
    addFlight: 'إضافة رحلة',
    removeFlight: 'إزالة الرحلة {index}',
    search: 'بحث',
    originRequired: 'اختر مكان المغادرة',
    destinationRequired: 'اختر الوجهة',
    sameOriginDestination: 'اختر وجهة مختلفة عن مكان المغادرة',
    returnRequired: 'اختر تاريخ العودة',
  },
  ja: {
    tripType: '旅行の種類',
    roundTrip: '往復',
    oneWay: '片道',
    multiCity: '複数都市',
    origin: '出発地',
    destination: '目的地',
    swap: '出発地と目的地を入れ替える',
    dates: '日程',
    travelerCount: { other: '{count}名' },
    flightN: '{index}便目',
    addFlight: '便を追加',
    removeFlight: '{index}便目を削除',
    search: '検索',
    originRequired: '出発地を選択してください',
    destinationRequired: '目的地を選択してください',
    sameOriginDestination: '出発地とは別の目的地を選択してください',
    returnRequired: '復路の日付を選択してください',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', Own>;

const compose = (l: 'fr' | 'de' | 'ar' | 'ja'): SearchFormMessages => {
  const { label: _label, ...autosuggest } = autosuggestLocales[l];
  return { ...autosuggest, ...dateRangePickerLocales[l], ...passengerStepperLocales[l], ...own[l] };
};

export const searchFormLocales = {
  fr: compose('fr'),
  de: compose('de'),
  ar: compose('ar'),
  ja: compose('ja'),
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', SearchFormMessages>;
