// Reference messages for TravelerRow. Drafted by an agent: native review pending (see TravelerRow.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// The ja `name` puts the family name first. No key is plural: ages use Intl unit formats.
import type { TravelerRowMessages } from './TravelerRow';

export const travelerRowLocales = {
  fr: {
    adult: 'Adulte',
    child: 'Enfant',
    infant: 'Bébé',
    name: '{given} {family}',
    unnamed: 'Voyageur {index}',
    ageUnderOne: 'Moins d’un an',
  },
  de: {
    adult: 'Erwachsener',
    child: 'Kind',
    infant: 'Kleinkind',
    name: '{given} {family}',
    unnamed: 'Reisender {index}',
    ageUnderOne: 'Unter einem Jahr',
  },
  ar: {
    adult: 'بالغ',
    child: 'طفل',
    infant: 'رضيع',
    name: '{given} {family}',
    unnamed: 'المسافر {index}',
    ageUnderOne: 'أقل من سنة',
  },
  ja: {
    adult: '大人',
    child: '子供',
    infant: '幼児',
    name: '{family} {given}',
    unnamed: '旅行者{index}',
    ageUnderOne: '1歳未満',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', TravelerRowMessages>;
