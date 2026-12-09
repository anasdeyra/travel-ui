// Reference messages for Price. Drafted by an agent: native review pending (see Price.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { PriceMessages } from './Price';

export const priceLocales = {
  fr: { unavailable: 'Prix indisponible', previous: 'Prix précédent', expired: 'Expiré' },
  de: { unavailable: 'Preis nicht verfügbar', previous: 'Vorheriger Preis', expired: 'Abgelaufen' },
  ar: { unavailable: 'السعر غير متوفر', previous: 'السعر السابق', expired: 'منتهي الصلاحية' },
  ja: { unavailable: '価格未定', previous: '以前の価格', expired: '期限切れ' },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', PriceMessages>;
