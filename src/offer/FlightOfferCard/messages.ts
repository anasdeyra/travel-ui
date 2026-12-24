import type { FlightOfferCardMessages } from './FlightOfferCard';

/** Reference message sets (FR-L3) for the Foundations page. `en` is DEFAULT_MESSAGES. */
export const referenceMessages: Record<'fr' | 'de' | 'ar' | 'ja', FlightOfferCardMessages> = {
  fr: {
    cardName: '{route}, {price}', nonstop: 'Direct', stops: { one: '{count} escale', other: '{count} escales' },
    selfTransfer: 'Correspondance autonome', shortConnection: 'Correspondance courte', airportChange: 'Changement d’aéroport', overnight: 'Correspondance de nuit',
    operatedBy: 'Opéré par {carrier}', carryOn: { one: '{count} bagage cabine', other: '{count} bagages cabine' }, bagsTitle: 'Bagages par voyageur', noCarryOn: 'Sans bagage cabine',
    checked: { one: '{count} bagage en soute', other: '{count} bagages en soute' }, noChecked: 'Sans bagage en soute',
    changeIncluded: 'Modification gratuite', changeWithFee: 'Modification payante', changeNotAllowed: 'Non modifiable',
    refundIncluded: 'Remboursement gratuit', refundWithFee: 'Remboursement avec frais', refundNotAllowed: 'Non remboursable',
    notIncluded: 'Plus {amount} non inclus',
    seatsLeft: { one: '{count} place restante', other: '{count} places restantes' }, onRequest: 'Sur demande', soldOut: 'Complet', expired: 'Offre expirée',
    priceUp: 'Le prix a augmenté', priceDown: 'Le prix a baissé', priceChanged: 'Le prix a changé', select: 'Choisir', details: 'Détails du vol',
  },
  de: {
    cardName: '{route}, {price}', nonstop: 'Nonstop', stops: { one: '{count} Zwischenstopp', other: '{count} Zwischenstopps' },
    selfTransfer: 'Selbsttransfer', shortConnection: 'Kurze Umsteigeverbindung', airportChange: 'Flughafenwechsel', overnight: 'Umstieg über Nacht',
    operatedBy: 'Durchgeführt von {carrier}', carryOn: { one: '{count} Handgepäckstück', other: '{count} Handgepäckstücke' }, bagsTitle: 'Gepäck pro Person', noCarryOn: 'Kein Handgepäck',
    checked: { one: '{count} Aufgabegepäckstück', other: '{count} Aufgabegepäckstücke' }, noChecked: 'Kein Aufgabegepäck',
    changeIncluded: 'Kostenlose Umbuchung', changeWithFee: 'Umbuchung gegen Gebühr', changeNotAllowed: 'Keine Umbuchung',
    refundIncluded: 'Kostenlose Erstattung', refundWithFee: 'Erstattung gegen Gebühr', refundNotAllowed: 'Keine Erstattung',
    notIncluded: 'Zzgl. {amount}, nicht enthalten',
    seatsLeft: { one: 'Noch {count} Platz', other: 'Noch {count} Plätze' }, onRequest: 'Auf Anfrage', soldOut: 'Ausgebucht', expired: 'Angebot abgelaufen',
    priceUp: 'Preis gestiegen', priceDown: 'Preis gesunken', priceChanged: 'Preis geändert', select: 'Auswählen', details: 'Flugdetails',
  },
  ar: {
    cardName: '{route}، {price}', nonstop: 'بدون توقف', stops: { one: 'توقف واحد', two: 'توقفان', few: '{count} توقفات', other: '{count} توقف' },
    selfTransfer: 'تحويل ذاتي', shortConnection: 'وقت توقف قصير', airportChange: 'تغيير المطار', overnight: 'توقف ليلي',
    operatedBy: 'تشغّلها {carrier}', carryOn: { one: 'حقيبة مقصورة واحدة', other: 'حقائب المقصورة: {count}' }, bagsTitle: 'الحقائب لكل مسافر', noCarryOn: 'بدون حقيبة مقصورة',
    checked: { one: 'حقيبة مسجلة واحدة', other: 'الحقائب المسجلة: {count}' }, noChecked: 'بدون حقيبة مسجلة',
    changeIncluded: 'تغيير مجاني', changeWithFee: 'تغيير برسوم', changeNotAllowed: 'لا يمكن التغيير',
    refundIncluded: 'استرداد مجاني', refundWithFee: 'استرداد برسوم', refundNotAllowed: 'غير قابل للاسترداد',
    notIncluded: 'يضاف {amount} غير مشمول',
    seatsLeft: { one: 'بقي مقعد واحد', other: 'المقاعد المتبقية: {count}' }, onRequest: 'عند الطلب', soldOut: 'نفدت المقاعد', expired: 'انتهى العرض',
    priceUp: 'ارتفع السعر', priceDown: 'انخفض السعر', priceChanged: 'تغير السعر', select: 'اختيار', details: 'تفاصيل الرحلة',
  },
  ja: {
    cardName: '{route}、{price}', nonstop: '直行便', stops: { other: '乗り継ぎ{count}回' },
    selfTransfer: '自己乗り継ぎ', shortConnection: '乗り継ぎ時間が短い', airportChange: '空港の移動', overnight: '夜をまたぐ乗り継ぎ',
    operatedBy: '運航：{carrier}', carryOn: { other: '機内持込手荷物{count}個' }, bagsTitle: 'お一人様の手荷物', noCarryOn: '機内持込手荷物なし',
    checked: { other: '受託手荷物{count}個' }, noChecked: '受託手荷物なし',
    changeIncluded: '変更無料', changeWithFee: '変更は有料', changeNotAllowed: '変更不可',
    refundIncluded: '払い戻し無料', refundWithFee: '払い戻しは有料', refundNotAllowed: '払い戻し不可',
    notIncluded: '別途{amount}',
    seatsLeft: { other: '残り{count}席' }, onRequest: 'リクエスト', soldOut: '満席', expired: 'オファーの期限切れ',
    priceUp: '値上がりしました', priceDown: '値下がりしました', priceChanged: '価格が変わりました', select: '選択', details: 'フライト詳細',
  },
};
