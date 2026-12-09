// Reference messages for Price (FR-L2). Opt-in module: not exported from the package entry (NFR-1).
// Machine-drafted: a native speaker must review fr, de, ar and ja before these are called final.
import type { PriceMessages } from './Price';

export const priceLocales = {
  fr: { unavailable: 'Prix indisponible', previous: 'Prix précédent', expired: 'Expiré' },
  de: { unavailable: 'Preis nicht verfügbar', previous: 'Vorheriger Preis', expired: 'Abgelaufen' },
  ar: { unavailable: 'السعر غير متوفر', previous: 'السعر السابق', expired: 'منتهي الصلاحية' },
  ja: { unavailable: '価格未定', previous: '以前の価格', expired: '期限切れ' },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', PriceMessages>;
