// Reference messages for ConnectionInfo. Drafted by an agent: native review pending (see ConnectionInfo.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
// `overnight` repeats StopsIndicator's text on purpose: one meaning per shared key.
// `selfTransferDetail` is a traveler-facing claim: have a native speaker check it first.
import type { ConnectionInfoMessages } from './ConnectionInfo';

export const connectionInfoLocales = {
  fr: {
    connection: 'Correspondance',
    airportChange: 'Changement d’aéroport',
    airportChangeRoute: 'de {from} à {to}',
    terminalChange: 'Changement de terminal : du {from} au {to}',
    overnight: 'Correspondance de nuit',
    selfTransfer: 'Correspondance autonome',
    selfTransferDetail: 'Billets séparés. Vous devrez peut-être récupérer vos bagages, vous enregistrer de nouveau et passer la sécurité.',
    shortConnection: 'Plus court que le temps de correspondance minimum',
  },
  de: {
    connection: 'Umstieg',
    airportChange: 'Flughafenwechsel',
    airportChangeRoute: 'von {from} nach {to}',
    terminalChange: 'Terminalwechsel: von {from} zu {to}',
    overnight: 'Übernachtung beim Umstieg',
    selfTransfer: 'Selbsttransfer',
    selfTransferDetail: 'Getrennte Tickets. Möglicherweise müssen Sie Ihr Gepäck abholen, erneut einchecken und die Sicherheitskontrolle durchlaufen.',
    shortConnection: 'Kürzer als die Mindestumsteigezeit',
  },
  ar: {
    connection: 'ربط الرحلات',
    airportChange: 'تغيير المطار',
    airportChangeRoute: 'من {from} إلى {to}',
    terminalChange: 'تغيير المبنى: من {from} إلى {to}',
    overnight: 'توقف ليلي بين الرحلتين',
    selfTransfer: 'انتقال ذاتي',
    selfTransferDetail: 'تذاكر منفصلة. قد تحتاج إلى استلام أمتعتك وإعادة تسجيل الوصول والمرور عبر الفحص الأمني.',
    shortConnection: 'أقصر من الحد الأدنى لوقت الربط',
  },
  ja: {
    connection: '乗継',
    airportChange: '空港変更',
    airportChangeRoute: '{from}から{to}へ',
    terminalChange: 'ターミナル変更：{from}から{to}へ',
    overnight: '乗継で夜を越えます',
    selfTransfer: '自己乗継',
    selfTransferDetail: '航空券は別々です。手荷物の受け取り、再チェックイン、保安検査が必要になる場合があります。',
    shortConnection: '最低乗継時間より短い乗継です',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', ConnectionInfoMessages>;
