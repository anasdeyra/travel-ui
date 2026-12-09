// Reference messages for BaggageAllowance. Drafted by an agent: native review pending (see BaggageAllowance.mdx, Limits).
// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.
import type { BaggageAllowanceMessages } from './BaggageAllowance';

export const baggageAllowanceLocales = {
  fr: {
    carryOn: { '=0': 'Aucun bagage cabine', one: '{count} bagage cabine', other: '{count} bagages cabine' },
    carryOnWithWeight: { one: '{count} bagage cabine, jusqu’à {weight}', other: '{count} bagages cabine, jusqu’à {weight} chacun' },
    checked: { '=0': 'Aucun bagage en soute', one: '{count} bagage en soute', other: '{count} bagages en soute' },
    checkedWithWeight: { one: '{count} bagage en soute, jusqu’à {weight}', other: '{count} bagages en soute, jusqu’à {weight} chacun' },
    carryOnUnknown: 'Bagage cabine non précisé',
    checkedUnknown: 'Bagages en soute non précisés',
  },
  de: {
    carryOn: { '=0': 'Kein Handgepäck', one: '{count} Handgepäckstück', other: '{count} Handgepäckstücke' },
    carryOnWithWeight: { one: '{count} Handgepäckstück, bis {weight}', other: '{count} Handgepäckstücke, bis {weight} pro Stück' },
    checked: { '=0': 'Kein aufgegebenes Gepäck', one: '{count} aufgegebenes Gepäckstück', other: '{count} aufgegebene Gepäckstücke' },
    checkedWithWeight: {
      one: '{count} aufgegebenes Gepäckstück, bis {weight}',
      other: '{count} aufgegebene Gepäckstücke, bis {weight} pro Stück',
    },
    carryOnUnknown: 'Handgepäck nicht angegeben',
    checkedUnknown: 'Aufgegebenes Gepäck nicht angegeben',
  },
  ar: {
    carryOn: {
      '=0': 'لا توجد حقيبة يد',
      zero: 'لا توجد حقيبة يد',
      one: 'حقيبة يد واحدة',
      two: 'حقيبتا يد',
      few: '{count} حقائب يد',
      many: '{count} حقيبة يد',
      other: '{count} حقيبة يد',
    },
    carryOnWithWeight: {
      zero: 'لا توجد حقيبة يد',
      one: 'حقيبة يد واحدة، بوزن يصل إلى {weight}',
      two: 'حقيبتا يد، بوزن يصل إلى {weight} لكل حقيبة',
      few: '{count} حقائب يد، بوزن يصل إلى {weight} لكل حقيبة',
      many: '{count} حقيبة يد، بوزن يصل إلى {weight} لكل حقيبة',
      other: '{count} حقيبة يد، بوزن يصل إلى {weight} لكل حقيبة',
    },
    checked: {
      '=0': 'لا توجد حقيبة مسجّلة',
      zero: 'لا توجد حقيبة مسجّلة',
      one: 'حقيبة مسجّلة واحدة',
      two: 'حقيبتان مسجّلتان',
      few: '{count} حقائب مسجّلة',
      many: '{count} حقيبة مسجّلة',
      other: '{count} حقيبة مسجّلة',
    },
    checkedWithWeight: {
      zero: 'لا توجد حقيبة مسجّلة',
      one: 'حقيبة مسجّلة واحدة، بوزن يصل إلى {weight}',
      two: 'حقيبتان مسجّلتان، بوزن يصل إلى {weight} لكل حقيبة',
      few: '{count} حقائب مسجّلة، بوزن يصل إلى {weight} لكل حقيبة',
      many: '{count} حقيبة مسجّلة، بوزن يصل إلى {weight} لكل حقيبة',
      other: '{count} حقيبة مسجّلة، بوزن يصل إلى {weight} لكل حقيبة',
    },
    carryOnUnknown: 'حقيبة اليد غير محددة',
    checkedUnknown: 'الحقائب المسجّلة غير محددة',
  },
  ja: {
    carryOn: { '=0': '機内持ち込み手荷物なし', other: '機内持ち込み手荷物{count}個' },
    carryOnWithWeight: { other: '機内持ち込み手荷物{count}個、1個あたり{weight}まで' },
    checked: { '=0': '受託手荷物なし', other: '受託手荷物{count}個' },
    checkedWithWeight: { other: '受託手荷物{count}個、1個あたり{weight}まで' },
    carryOnUnknown: '機内持ち込み手荷物は未記載',
    checkedUnknown: '受託手荷物は未記載',
  },
} satisfies Record<'fr' | 'de' | 'ar' | 'ja', BaggageAllowanceMessages>;
