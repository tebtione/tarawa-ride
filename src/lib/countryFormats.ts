export interface CountryFormatSpec {
  code: string;
  name: string;
  dialCode: string; // digits only without '+'
  localDigitCounts: number[];
  phoneExample: string;
  phonePatternHint: string;
  formatLocalDigits: (localDigits: string) => string;
  licenseExample: string;
  licenseHint: string;
  licenseRegex: RegExp;
  plateExample: string;
  plateHint: string;
  plateRegex: RegExp;
}

function groupDigits(digits: string, groups: number[]): string {
  const parts: string[] = [];
  let idx = 0;
  for (const g of groups) {
    if (idx >= digits.length) break;
    parts.push(digits.slice(idx, idx + g));
    idx += g;
  }
  if (idx < digits.length) {
    parts.push(digits.slice(idx));
  }
  return parts.join(' ');
}

export const COUNTRY_FORMATS: Record<string, CountryFormatSpec> = {
  FJ: {
    code: 'FJ',
    name: 'Fiji',
    dialCode: '679',
    localDigitCounts: [7],
    phoneExample: '+679 984 3120',
    phonePatternHint: '7 local digits (e.g., +679 984 3120)',
    formatLocalDigits: (d) => groupDigits(d, [3, 4]),
    licenseExample: 'LTA-FJ-90341',
    licenseHint: 'Fiji LTA Driver License ID (6–14 chars, e.g. LTA-FJ-90341)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'FJ-PSV-4821',
    plateHint: 'Fiji PSV / LTA Plate (e.g. FJ-PSV-4821 or LT4821)',
    plateRegex: /^[A-Z]{1,4}[- ]?[A-Z0-9]{1,4}[- ]?[0-9]{2,5}$/,
  },
  WS: {
    code: 'WS',
    name: 'Samoa',
    dialCode: '685',
    localDigitCounts: [5, 6, 7],
    phoneExample: '+685 772 4108',
    phonePatternHint: '5–7 local digits (e.g., +685 772 4108)',
    formatLocalDigits: (d) => (d.length <= 5 ? groupDigits(d, [2, 3]) : groupDigits(d, [3, 4])),
    licenseExample: 'LTA-WS-44210',
    licenseHint: 'Samoa LTA License ID (e.g. LTA-WS-44210)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'WS-T-1204',
    plateHint: 'Samoa Commercial Plate (e.g. WS-T-1204 or 1204)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,11}[A-Z0-9]$/,
  },
  TO: {
    code: 'TO',
    name: 'Tonga',
    dialCode: '676',
    localDigitCounts: [5, 7],
    phoneExample: '+676 771 2290',
    phonePatternHint: '5 or 7 local digits (e.g., +676 771 2290)',
    formatLocalDigits: (d) => (d.length <= 5 ? groupDigits(d, [2, 3]) : groupDigits(d, [3, 4])),
    licenseExample: 'MOI-TO-55120',
    licenseHint: 'Tonga MOI License ID (e.g. MOI-TO-55120)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'TO-TAXI-319',
    plateHint: 'Tonga Plate (e.g. TO-TAXI-319 or T3190)',
    plateRegex: /^[A-Z]{1,4}[- ]?[A-Z0-9]{1,5}[- ]?[0-9]{2,5}$/,
  },
  VU: {
    code: 'VU',
    name: 'Vanuatu',
    dialCode: '678',
    localDigitCounts: [5, 7],
    phoneExample: '+678 554 2190',
    phonePatternHint: '5 or 7 local digits (e.g., +678 554 2190)',
    formatLocalDigits: (d) => (d.length <= 5 ? groupDigits(d, [2, 3]) : groupDigits(d, [3, 4])),
    licenseExample: 'VU-DL-30812',
    licenseHint: 'Vanuatu Driver License ID (e.g. VU-DL-30812)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'VU-4821',
    plateHint: 'Vanuatu Plate (e.g. VU-4821 or T-4821)',
    plateRegex: /^[A-Z]{1,3}[- ]?[0-9A-Z]{3,6}$/,
  },
  SB: {
    code: 'SB',
    name: 'Solomon Islands',
    dialCode: '677',
    localDigitCounts: [5, 7],
    phoneExample: '+677 742 1903',
    phonePatternHint: '5 or 7 local digits (e.g., +677 742 1903)',
    formatLocalDigits: (d) => (d.length <= 5 ? groupDigits(d, [2, 3]) : groupDigits(d, [3, 4])),
    licenseExample: 'SB-DL-21904',
    licenseHint: 'Solomon Islands License ID (e.g. SB-DL-21904)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'SB-H-2194',
    plateHint: 'Solomon Islands Plate (e.g. SB-H-2194)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,11}[A-Z0-9]$/,
  },
  KI: {
    code: 'KI',
    name: 'Kiribati',
    dialCode: '686',
    localDigitCounts: [5, 8],
    phoneExample: '+686 7300 4120',
    phonePatternHint: '5 or 8 local digits (e.g., +686 7300 4120)',
    formatLocalDigits: (d) => (d.length <= 5 ? groupDigits(d, [2, 3]) : groupDigits(d, [4, 4])),
    licenseExample: 'KI-BT-41209',
    licenseHint: '4–16 letters/digits (e.g. KI-BT-41209 or 41209)',
    licenseRegex: /^[A-Z0-9][A-Z0-9 -]{2,14}[A-Z0-9]$/,
    plateExample: 'KI-ST-412',
    plateHint: '3–13 chars (e.g. KI-ST-412, T412, or A12)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{1,11}[A-Z0-9]$/,
  },
  TV: {
    code: 'TV',
    name: 'Tuvalu',
    dialCode: '688',
    localDigitCounts: [5, 6],
    phoneExample: '+688 90 1245',
    phonePatternHint: '5 or 6 local digits (e.g., +688 90 1245)',
    formatLocalDigits: (d) => groupDigits(d, [2, 4]),
    licenseExample: 'TV-FUN-1042',
    licenseHint: 'Tuvalu Driver License ID (e.g. TV-FUN-1042)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'TV-1042',
    plateHint: 'Tuvalu Plate (e.g. TV-1042)',
    plateRegex: /^[A-Z]{1,3}[- ]?[0-9A-Z]{2,6}$/,
  },
  PW: {
    code: 'PW',
    name: 'Palau',
    dialCode: '680',
    localDigitCounts: [7],
    phoneExample: '+680 775 2410',
    phonePatternHint: '7 local digits (e.g., +680 775 2410)',
    formatLocalDigits: (d) => groupDigits(d, [3, 4]),
    licenseExample: 'PW-DL-88412',
    licenseHint: 'Palau Driver License ID (e.g. PW-DL-88412)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'PW-4812',
    plateHint: 'Palau Plate (e.g. PW-4812)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,10}[A-Z0-9]$/,
  },
  MH: {
    code: 'MH',
    name: 'Marshall Islands',
    dialCode: '692',
    localDigitCounts: [7],
    phoneExample: '+692 455 1820',
    phonePatternHint: '7 local digits (e.g., +692 455 1820)',
    formatLocalDigits: (d) => groupDigits(d, [3, 4]),
    licenseExample: 'MH-MAJ-77210',
    licenseHint: 'Marshall Islands License ID (e.g. MH-MAJ-77210)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'MH-2190',
    plateHint: 'Marshall Islands Plate (e.g. MH-2190)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,10}[A-Z0-9]$/,
  },
  FM: {
    code: 'FM',
    name: 'Micronesia',
    dialCode: '691',
    localDigitCounts: [7],
    phoneExample: '+691 320 4412',
    phonePatternHint: '7 local digits (e.g., +691 320 4412)',
    formatLocalDigits: (d) => groupDigits(d, [3, 4]),
    licenseExample: 'FM-PNI-66401',
    licenseHint: 'FSM Driver License ID (e.g. FM-PNI-66401)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'FM-PNI-401',
    plateHint: 'FSM Plate (e.g. FM-PNI-401)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,11}[A-Z0-9]$/,
  },
  PG: {
    code: 'PG',
    name: 'Papua New Guinea',
    dialCode: '675',
    localDigitCounts: [7, 8],
    phoneExample: '+675 7123 4567',
    phonePatternHint: '7–8 local digits (e.g., +675 7123 4567)',
    formatLocalDigits: (d) => groupDigits(d, [4, 4]),
    licenseExample: 'RTA-PG-88120',
    licenseHint: 'PNG RTA License ID (e.g. RTA-PG-88120)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,14}[A-Z0-9]$/,
    plateExample: 'PG-NCD-4821',
    plateHint: 'PNG Plate (e.g. PG-NCD-4821 or BAA-482)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,11}[A-Z0-9]$/,
  },
  US: {
    code: 'US',
    name: 'United States',
    dialCode: '1',
    localDigitCounts: [10],
    phoneExample: '+1 (415) 555-0148',
    phonePatternHint: '10 digits (e.g., +1 (415) 555-0148)',
    formatLocalDigits: (d) => {
      if (d.length <= 3) return d;
      if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
      return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
    },
    licenseExample: 'CA-D4489102',
    licenseHint: 'US State Driver License (6–14 chars, e.g. CA-D4489102)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,15}[A-Z0-9]$/,
    plateExample: 'CA-8MRD902',
    plateHint: 'US License Plate (5–10 chars, e.g. CA-8MRD902 or 8MRD902)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,10}[A-Z0-9]$/,
  },
  'US-UT': {
    code: 'US-UT',
    name: 'Utah (United States)',
    dialCode: '1',
    localDigitCounts: [10],
    phoneExample: '+1 (801) 555-0148',
    phonePatternHint: '10 digits (Utah 801/385/435, e.g., +1 (801) 555-0148)',
    formatLocalDigits: (d) => {
      if (d.length <= 3) return d;
      if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
      return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
    },
    licenseExample: 'UT-194820341',
    licenseHint: 'Utah DLD Driver License (6–15 chars, e.g. UT-194820341)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,15}[A-Z0-9]$/,
    plateExample: 'UT-482MRD',
    plateHint: 'Utah License Plate (5–10 chars, e.g. UT-482MRD or U12 3AB)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,10}[A-Z0-9]$/,
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    dialCode: '1',
    localDigitCounts: [10],
    phoneExample: '+1 (416) 555-0192',
    phonePatternHint: '10 digits (e.g., +1 (416) 555-0192)',
    formatLocalDigits: (d) => {
      if (d.length <= 3) return d;
      if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
      return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
    },
    licenseExample: 'ON-G4821-90123',
    licenseHint: 'Canadian Provincial License (e.g. ON-G4821-90123)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,16}[A-Z0-9]$/,
    plateExample: 'ON-ABCD-123',
    plateHint: 'Canadian Plate (e.g. ON-ABCD-123 or ABCD 123)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,11}[A-Z0-9]$/,
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    dialCode: '44',
    localDigitCounts: [10],
    phoneExample: '+44 7700 900077',
    phonePatternHint: '10 digits after +44 (e.g., +44 7700 900077)',
    formatLocalDigits: (d) => groupDigits(d, [4, 6]),
    licenseExample: 'DVLA-904812AB',
    licenseHint: 'UK DVLA / TfL PHV License (8–16 chars)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{6,16}[A-Z0-9]$/,
    plateExample: 'LD24 MRD',
    plateHint: 'UK Plate (e.g. LD24 MRD or AB12 CDE)',
    plateRegex: /^[A-Z0-9]{2,4}[ -]?[A-Z0-9]{2,4}$/,
  },
  FR: {
    code: 'FR',
    name: 'France',
    dialCode: '33',
    localDigitCounts: [9],
    phoneExample: '+33 6 12 34 56 78',
    phonePatternHint: '9 digits after +33 (e.g., +33 6 12 34 56 78)',
    formatLocalDigits: (d) => groupDigits(d, [1, 2, 2, 2, 2]),
    licenseExample: 'VTC-75-482910',
    licenseHint: 'French VTC / Permis ID (e.g. VTC-75-482910)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,15}[A-Z0-9]$/,
    plateExample: 'FR-123-AB',
    plateHint: 'French SIV Plate (e.g. AA-123-AA)',
    plateRegex: /^[A-Z]{2}[- ]?[0-9]{3}[- ]?[A-Z]{2}$/,
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    dialCode: '61',
    localDigitCounts: [9],
    phoneExample: '+61 412 345 678',
    phonePatternHint: '9 digits after +61 (e.g., +61 412 345 678)',
    formatLocalDigits: (d) => groupDigits(d, [3, 3, 3]),
    licenseExample: 'NSW-9048120',
    licenseHint: 'Australian State License (e.g. NSW-9048120)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,14}[A-Z0-9]$/,
    plateExample: 'NSW-MRD24A',
    plateHint: 'Australian Plate (e.g. NSW-MRD24A or ABC12D)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,10}[A-Z0-9]$/,
  },
  NZ: {
    code: 'NZ',
    name: 'New Zealand',
    dialCode: '64',
    localDigitCounts: [8, 9, 10],
    phoneExample: '+64 21 482 9104',
    phonePatternHint: '8–10 digits after +64 (e.g., +64 21 482 9104)',
    formatLocalDigits: (d) => groupDigits(d, [2, 3, 4]),
    licenseExample: 'NZTA-P-482910',
    licenseHint: 'NZTA P-Endorsement ID (e.g. NZTA-P-482910)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,14}[A-Z0-9]$/,
    plateExample: 'NZ-MRD420',
    plateHint: 'NZ Plate (e.g. NZ-MRD420 or KLM420)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,9}[A-Z0-9]$/,
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    dialCode: '65',
    localDigitCounts: [8],
    phoneExample: '+65 9123 4567',
    phonePatternHint: '8 local digits (e.g., +65 9123 4567)',
    formatLocalDigits: (d) => groupDigits(d, [4, 4]),
    licenseExample: 'PDVL-8841209',
    licenseHint: 'Singapore PDVL / NRIC License (e.g. PDVL-8841209)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,14}[A-Z0-9]$/,
    plateExample: 'SGB 4821 K',
    plateHint: 'Singapore Plate (e.g. SGB 4821 K)',
    plateRegex: /^[A-Z]{2,3}[ -]?[0-9]{1,4}[ -]?[A-Z]$/,
  },
  JP: {
    code: 'JP',
    name: 'Japan',
    dialCode: '81',
    localDigitCounts: [10],
    phoneExample: '+81 90 1234 5678',
    phonePatternHint: '10 digits after +81 (e.g., +81 90 1234 5678)',
    formatLocalDigits: (d) => groupDigits(d, [2, 4, 4]),
    licenseExample: 'MLIT-2-884120',
    licenseHint: 'Japan Class-2 License ID (e.g. MLIT-2-884120)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,15}[A-Z0-9]$/,
    plateExample: 'TYO-500-4821',
    plateHint: 'Japan Plate (e.g. TYO-500-4821)',
    plateRegex: /^[A-Z0-9][A-Z0-9 -]{3,12}[A-Z0-9]$/,
  },
  KE: {
    code: 'KE',
    name: 'Kenya',
    dialCode: '254',
    localDigitCounts: [9],
    phoneExample: '+254 712 345 678',
    phonePatternHint: '9 digits after +254 (e.g., +254 712 345 678)',
    formatLocalDigits: (d) => groupDigits(d, [3, 3, 3]),
    licenseExample: 'NTSA-KE-482910',
    licenseHint: 'Kenya NTSA PSV License (e.g. NTSA-KE-482910)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,14}[A-Z0-9]$/,
    plateExample: 'KDL 482A',
    plateHint: 'Kenya Plate (e.g. KDL 482A)',
    plateRegex: /^K[A-Z]{2}[ -]?[0-9]{3}[A-Z]$/,
  },
  JM: {
    code: 'JM',
    name: 'Jamaica',
    dialCode: '1876',
    localDigitCounts: [7],
    phoneExample: '+1 876 555 0194',
    phonePatternHint: '7 local digits after +1 876 (e.g., +1 876 555 0194)',
    formatLocalDigits: (d) => groupDigits(d, [3, 4]),
    licenseExample: 'TAJ-PPV-4821',
    licenseHint: 'Jamaica PPV License ID (e.g. TAJ-PPV-4821)',
    licenseRegex: /^[A-Z0-9][A-Z0-9-]{5,14}[A-Z0-9]$/,
    plateExample: 'PA 4821',
    plateHint: 'Jamaica PPV Plate (e.g. PA 4821)',
    plateRegex: /^[A-Z]{1,3}[ -]?[0-9]{3,5}[A-Z]?$/,
  },
};

const DEFAULT_FORMAT: CountryFormatSpec = {
  code: 'GLOBAL',
  name: 'International',
  dialCode: '',
  localDigitCounts: [7, 8, 9, 10, 11, 12],
  phoneExample: '+1 415 555 0148',
  phonePatternHint: '7–12 international digits with country code',
  formatLocalDigits: (d) => groupDigits(d, [3, 3, 4]),
  licenseExample: 'DL-904812',
  licenseHint: 'Valid government driver license ID (6–16 characters)',
  licenseRegex: /^[A-Z0-9][A-Z0-9-]{4,15}[A-Z0-9]$/,
  plateExample: 'MRD-4821',
  plateHint: 'Valid vehicle registration plate (4–12 characters)',
  plateRegex: /^[A-Z0-9][A-Z0-9 -]{2,11}[A-Z0-9]$/,
};

export function getCountryFormatSpec(countryCode: string): CountryFormatSpec {
  return COUNTRY_FORMATS[countryCode.toUpperCase()] || DEFAULT_FORMAT;
}

function extractLocalDigits(raw: string, spec: CountryFormatSpec): string {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  // Strip leading 00 international exit prefix if pasted
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (spec.dialCode && digits.startsWith(spec.dialCode)) {
    // Only strip dialCode if remaining digits look like a local number or user typed full code
    const remainder = digits.slice(spec.dialCode.length);
    if (remainder.length > 0 || raw.trim().startsWith('+')) {
      digits = remainder;
    }
  }
  // Strip leading trunk '0' in countries like GB, FR, AU, NZ, JP, KE
  if (['GB', 'FR', 'AU', 'NZ', 'JP', 'KE'].includes(spec.code) && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function formatPhoneForCountry(raw: string, countryCode: string): string {
  const spec = getCountryFormatSpec(countryCode);
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return trimmed === '+' ? '+' : '';
  const local = extractLocalDigits(trimmed, spec);
  const maxLen = Math.max(...spec.localDigitCounts);
  const clipped = local.slice(0, maxLen);

  if (spec.code === 'JM') {
    if (!clipped) {
      return digits.length < 4 ? trimmed : '+1 876 ';
    }
    return `+1 876 ${spec.formatLocalDigits(clipped)}`;
  }
  if (!spec.dialCode) {
    return trimmed.startsWith('+') ? `+${digits}` : `+${clipped}`;
  }
  if (!clipped) {
    // Allow users to backspace cleanly through +686 without cursor trap
    if (digits.length < spec.dialCode.length || trimmed.length <= spec.dialCode.length) {
      return '';
    }
    return `+${spec.dialCode} `;
  }
  return `+${spec.dialCode} ${spec.formatLocalDigits(clipped)}`;
}

export function validatePhoneForCountry(
  raw: string,
  countryCode: string
): { valid: boolean; formatted: string; error?: string; example: string } {
  const spec = getCountryFormatSpec(countryCode);
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      formatted: '',
      example: spec.phoneExample,
      error: `Phone number is required for ${spec.name}. Expected format: ${spec.phoneExample} (${spec.phonePatternHint}).`,
    };
  }
  // Disallow letters
  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      valid: false,
      formatted: trimmed,
      example: spec.phoneExample,
      error: `Invalid characters in phone number for ${spec.name}. Use digits only in format ${spec.phoneExample}.`,
    };
  }
  const local = extractLocalDigits(trimmed, spec);
  if (!spec.localDigitCounts.includes(local.length)) {
    return {
      valid: false,
      formatted: formatPhoneForCountry(trimmed, countryCode),
      example: spec.phoneExample,
      error: `Invalid ${spec.name} phone number (${local.length} local digits entered). Expected ${spec.phonePatternHint}, e.g. ${spec.phoneExample}.`,
    };
  }
  // Reject obvious fake repeated numbers like 0000000 or 1111111
  if (/^(\d)\1+$/.test(local)) {
    return {
      valid: false,
      formatted: formatPhoneForCountry(trimmed, countryCode),
      example: spec.phoneExample,
      error: `Please enter a real ${spec.name} mobile/telephone number (e.g. ${spec.phoneExample}).`,
    };
  }
  return {
    valid: true,
    formatted: formatPhoneForCountry(trimmed, countryCode),
    example: spec.phoneExample,
  };
}

export function formatLicenseForCountry(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/-{2,}/g, '-')
    .slice(0, 18);
}

export function validateLicenseForCountry(
  raw: string,
  countryCode: string
): { valid: boolean; formatted: string; error?: string; example: string } {
  const spec = getCountryFormatSpec(countryCode);
  const formatted = formatLicenseForCountry(raw).trim();
  if (!formatted || !spec.licenseRegex.test(formatted)) {
    return {
      valid: false,
      formatted,
      example: spec.licenseExample,
      error: `Invalid Driver's License ID for ${spec.name}. Expected: ${spec.licenseHint}.`,
    };
  }
  return { valid: true, formatted, example: spec.licenseExample };
}

export function formatPlateForCountry(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 14);
}

export function validatePlateForCountry(
  raw: string,
  countryCode: string
): { valid: boolean; formatted: string; error?: string; example: string } {
  const spec = getCountryFormatSpec(countryCode);
  const formatted = formatPlateForCountry(raw).trim();
  if (!formatted || !spec.plateRegex.test(formatted)) {
    return {
      valid: false,
      formatted,
      example: spec.plateExample,
      error: `Invalid License Plate for ${spec.name}. Expected: ${spec.plateHint}.`,
    };
  }
  return { valid: true, formatted, example: spec.plateExample };
}
