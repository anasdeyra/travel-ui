// Reference messages for AvailabilityBadge. Drafted by an agent: native review pending (see AvailabilityBadge.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { AvailabilityBadgeMessages } from './AvailabilityBadge';

export const availabilityBadgeLocales = {
  fr: {
    available: 'Disponible',
    limited: { one: 'Plus que {count} disponible', other: 'Plus que {count} disponibles' },
    limitedUnknown: 'Disponibilité limitée',
    onRequest: 'Sur demande',
    soldOut: 'Complet',
  },
  de: {
    available: 'Verfügbar',
    limited: { one: 'Nur noch {count} verfügbar', other: 'Nur noch {count} verfügbar' },
    limitedUnknown: 'Begrenzte Verfügbarkeit',
    onRequest: 'Auf Anfrage',
    soldOut: 'Ausgebucht',
  },
  ar: {
    available: 'متاح',
    limited: {
      zero: 'لم يتبق شيء',
      one: 'تبقى واحد فقط',
      two: 'تبقى اثنان فقط',
      few: 'تبقى {count} فقط',
      many: 'تبقى {count} فقط',
      other: 'تبقى {count} فقط',
    },
    limitedUnknown: 'التوفر محدود',
    onRequest: 'عند الطلب',
    soldOut: 'نفدت الكمية',
  },
  ja: {
    available: '空きあり',
    limited: { other: '残り{count}つ' },
    limitedUnknown: '残りわずか',
    onRequest: 'リクエスト制',
    soldOut: '満席・完売',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', AvailabilityBadgeMessages>;
