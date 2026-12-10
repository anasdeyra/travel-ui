// Reference messages for RoomOption. Drafted by an agent: native review pending (see RoomOption.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// `priceUp`, `priceDown`, `priceChanged` and `select` have the same text, per locale, as in OfferCard (checked in consistency.test.ts).
import { availabilityBadgeLocales } from '../../atoms/AvailabilityBadge/AvailabilityBadge.messages';
import { priceLocales } from '../../atoms/Price/Price.messages';
import { ratingLocales } from '../../atoms/Rating/Rating.messages';
import type { RoomOptionMessages } from './RoomOption';

type Own = Omit<RoomOptionMessages, keyof typeof priceLocales.fr | keyof typeof availabilityBadgeLocales.fr | keyof typeof ratingLocales.fr>;

const own = {
  fr: {
    roomOnly: 'Chambre seule',
    breakfast: 'Petit-déjeuner inclus',
    halfBoard: 'Demi-pension',
    fullBoard: 'Pension complète',
    allInclusive: 'Tout compris',
    refundable: 'Remboursable',
    freeCancellationUntil: 'Annulation gratuite jusqu’au {date}',
    nonRefundable: 'Non remboursable',
    sleeps: { one: '{count} personne', other: '{count} personnes' },
    nights: { one: 'Total pour {count} nuit', other: 'Total pour {count} nuits' },
    perNight: '{price} par nuit',
    extraCharge: '+ {price} {label} non inclus',
    priceUp: 'Le prix a augmenté',
    priceDown: 'Le prix a baissé',
    priceChanged: 'Le prix a changé',
    select: 'Sélectionner',
    loading: 'Chargement…',
  },
  de: {
    roomOnly: 'Nur Zimmer',
    breakfast: 'Frühstück inklusive',
    halfBoard: 'Halbpension',
    fullBoard: 'Vollpension',
    allInclusive: 'All inclusive',
    refundable: 'Erstattungsfähig',
    freeCancellationUntil: 'Kostenlose Stornierung bis {date}',
    nonRefundable: 'Nicht erstattungsfähig',
    sleeps: { one: 'Für {count} Person', other: 'Für {count} Personen' },
    nights: { one: 'Gesamt für {count} Nacht', other: 'Gesamt für {count} Nächte' },
    perNight: '{price} pro Nacht',
    extraCharge: '+ {price} {label} nicht enthalten',
    priceUp: 'Der Preis ist gestiegen',
    priceDown: 'Der Preis ist gesunken',
    priceChanged: 'Der Preis hat sich geändert',
    select: 'Auswählen',
    loading: 'Wird geladen…',
  },
  ar: {
    roomOnly: 'الغرفة فقط',
    breakfast: 'الإفطار مشمول',
    halfBoard: 'إقامة بنصف إعاشة',
    fullBoard: 'إقامة بإعاشة كاملة',
    allInclusive: 'شامل كل شيء',
    refundable: 'قابل للاسترداد',
    freeCancellationUntil: 'إلغاء مجاني حتى {date}',
    nonRefundable: 'غير قابل للاسترداد',
    sleeps: {
      zero: 'لا أحد',
      one: 'تتسع لشخص واحد',
      two: 'تتسع لشخصين',
      few: 'تتسع لـ {count} أشخاص',
      many: 'تتسع لـ {count} شخصًا',
      other: 'تتسع لـ {count} شخص',
    },
    nights: {
      zero: 'الإجمالي لا ليالٍ',
      one: 'الإجمالي لليلة واحدة',
      two: 'الإجمالي لليلتين',
      few: 'الإجمالي لـ {count} ليالٍ',
      many: 'الإجمالي لـ {count} ليلة',
      other: 'الإجمالي لـ {count} ليلة',
    },
    perNight: '{price} لليلة',
    extraCharge: '+ {price} {label} غير مشمول',
    priceUp: 'ارتفع السعر',
    priceDown: 'انخفض السعر',
    priceChanged: 'تغيّر السعر',
    select: 'اختيار',
    loading: 'جارٍ التحميل…',
  },
  ja: {
    roomOnly: '素泊まり',
    breakfast: '朝食付き',
    halfBoard: '2食付き',
    fullBoard: '3食付き',
    allInclusive: 'オールインクルーシブ',
    refundable: '返金可',
    freeCancellationUntil: '{date}まで無料キャンセル',
    nonRefundable: '返金不可',
    sleeps: { other: '定員{count}名' },
    nights: { other: '{count}泊の合計' },
    perNight: '1泊あたり{price}',
    extraCharge: '+ {price} {label}（含まれません）',
    priceUp: '価格が上がりました',
    priceDown: '価格が下がりました',
    priceChanged: '価格が変更されました',
    select: '選択',
    loading: '読み込み中…',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', Own>;

export const roomOptionLocales = {
  fr: { ...priceLocales.fr, ...availabilityBadgeLocales.fr, ...ratingLocales.fr, ...own.fr },
  de: { ...priceLocales.de, ...availabilityBadgeLocales.de, ...ratingLocales.de, ...own.de },
  ar: { ...priceLocales.ar, ...availabilityBadgeLocales.ar, ...ratingLocales.ar, ...own.ar },
  ja: { ...priceLocales.ja, ...availabilityBadgeLocales.ja, ...ratingLocales.ja, ...own.ja },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', RoomOptionMessages>;
