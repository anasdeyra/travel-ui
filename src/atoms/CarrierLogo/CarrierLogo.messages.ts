// Reference messages for CarrierLogo. Drafted by an agent: native review pending (see CarrierLogo.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { CarrierLogoMessages } from './CarrierLogo';

export const carrierLogoLocales = {
  fr: { operatedBy: 'Opéré par {carrier}' },
  de: { operatedBy: 'Durchgeführt von {carrier}' },
  ar: { operatedBy: 'تشغيل {carrier}' },
  ja: { operatedBy: '{carrier}による運航' },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', CarrierLogoMessages>;
