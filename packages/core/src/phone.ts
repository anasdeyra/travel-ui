import { asciiDigits } from './dateInput';
import type { CountryCode } from './model';

// ITU calling codes. Where countries share one, the first listed is the default ("+1" is US). The North American plan uses
// "1" for all: its area codes are part of the number.
const CALLING_CODES =
  'US1 CA1 AG1 AI1 AS1 BB1 BM1 BS1 DM1 DO1 GD1 GU1 JM1 KN1 KY1 LC1 MP1 MS1 PR1 SX1 TC1 TT1 VC1 VG1 VI1 ' +
  'AD376 AE971 AF93 AL355 AM374 AO244 AR54 AT43 AU61 AW297 AZ994 BA387 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BN673 BO591 ' +
  'BQ599 BR55 BT975 BW267 BY375 BZ501 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CY357 CZ420 ' +
  'DE49 DJ253 DK45 DZ213 EC593 EE372 EG20 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GE995 GF594 GH233 GI350 ' +
  'GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IN91 IO246 IQ964 IR98 IS354 ' +
  'IT39 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KP850 KR82 KW965 RU7 KZ7 LA856 LB961 LI423 LK94 LR231 LS266 LT370 LU352 LV371 ' +
  'LY218 MA212 MC377 MD373 ME382 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MQ596 MR222 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 ' +
  'NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PS970 ' +
  'PT351 PW680 PY595 QA974 RE262 RO40 RS381 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SK421 SL232 SM378 SN221 SO252 ' +
  'SR597 SS211 ST239 SV503 SY963 SZ268 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TV688 TW886 TZ255 UA380 UG256 ' +
  'UY598 UZ998 VE58 VN84 VU678 WF681 WS685 XK383 YE967 ZA27 ZM260 ZW263 AX358 BL590 MF590 CC61 CX61 EH212 GG44 IM44 JE44 SJ47 ' +
  'VA39 YT262';

// Digits per group of a mobile number, only where the whole national plan has that one length. Elsewhere numbers stay as typed.
const MOBILE_GROUPS: Readonly<Record<CountryCode, readonly number[]>> = {
  AE: [2, 3, 4], BE: [3, 2, 2, 2], CH: [2, 3, 2, 2], DZ: [3, 2, 2, 2], EG: [3, 3, 4], ES: [3, 3, 3], FR: [1, 2, 2, 2, 2], GB: [4, 6],
  IN: [5, 5], JP: [2, 4, 4], LY: [2, 3, 4], MA: [3, 2, 2, 2], PL: [3, 3, 3], PT: [3, 3, 3], QA: [4, 4], SA: [2, 3, 4], TN: [2, 3, 3],
  TR: [3, 3, 2, 2],
};

/** The digits dialled only inside the country. Absent: a leading 0. */
const TRUNK: Readonly<Record<CountryCode, RegExp>> = {
  HU: /^06/, RU: /^8(?=\d{10}$)/, KZ: /^8(?=\d{10}$)/,
  // Here the 0 is part of the number.
  IT: /^$/, SM: /^$/, VA: /^$/, CI: /^$/, CG: /^$/, BJ: /^$/,
};

// Built on first use, so an app that never asks for a phone does not pay for it.
let table: Map<CountryCode, string> | undefined;
const callingCodes = () => (table ??= new Map(CALLING_CODES.split(' ').map((entry) => [entry.slice(0, 2), entry.slice(2)])));

export const countryCodes = (): CountryCode[] => [...callingCodes().keys()];
/** "216" for "TN". */
export const callingCode = (country: CountryCode): string => callingCodes().get(country) ?? '';

const groupsOf = (country: CountryCode) => MOBILE_GROUPS[country] ?? (callingCode(country) === '1' ? [3, 3, 4] : undefined);
/** Digits in a mobile number of this country, without the calling code. Undefined: not verified, so never checked. */
export const mobileLength = (country: CountryCode): number | undefined => groupsOf(country)?.reduce((sum, n) => sum + n, 0);

/** National digits, without the trunk prefix. */
export function phoneDigits(text: string, country: CountryCode): string {
  const digits = asciiDigits(text).replace(/\D/g, '');
  return digits.replace(TRUNK[country] ?? (callingCode(country) === '1' ? /^1/ : /^0+/), '');
}

// A dot, so a gap between groups never reads as a typing mistake. Hair spaces keep it narrow, and count as spaces.
const GROUP = '\u200A·\u200A';

export interface PhoneInput {
  readonly country: CountryCode;
  readonly number: string;
}

/**
 * Reads what a person typed or pasted. "+33…" or "0033…" switches the country. The number is grouped only for a country
 * whose format is verified, and no digit is ever dropped but the trunk prefix.
 */
export function readPhone(text: string, country: CountryCode): PhoneInput {
  const international = asciiDigits(text).trim().replace(/^00/, '+');
  if (international.startsWith('+')) {
    const digits = international.replace(/\D/g, '');
    const fits = (code: CountryCode) => digits.startsWith(callingCode(code)) && digits.length > callingCode(code).length + 1;
    const found = country && fits(country) ? country : countryCodes().find(fits);
    return found ? readPhone(digits.slice(callingCode(found).length), found) : { country, number: `+${digits}` };
  }
  const groups = groupsOf(country);
  if (!groups) return { country, number: international.replace(/[^\d\s().-]/g, '') };
  let rest = phoneDigits(text, country);
  const parts: string[] = [];
  for (const size of groups) {
    parts.push(rest.slice(0, size));
    rest = rest.slice(size);
  }
  return { country, number: [...parts, rest].filter(Boolean).join(GROUP) };
}

/** E.164: "+33639980012". */
export const toE164 = ({ country, number }: PhoneInput): string => `+${callingCode(country)}${phoneDigits(number, country)}`;
