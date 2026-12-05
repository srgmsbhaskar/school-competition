export const PRE_PRIMARY_CLASS_CODES = {
  PREKG: -3,
  LKG: -2,
  UKG: -1,
} as const;

export const CLASS_LEVEL_OPTIONS = [
  { value: PRE_PRIMARY_CLASS_CODES.PREKG, label: 'PREKG' },
  { value: PRE_PRIMARY_CLASS_CODES.LKG, label: 'LKG' },
  { value: PRE_PRIMARY_CLASS_CODES.UKG, label: 'UKG' },
  ...Array.from({ length: 12 }, (_, index) => ({ value: index + 1, label: String(index + 1) })),
];

const PRE_PRIMARY_LABELS = new Map<number, string>(
  Object.entries(PRE_PRIMARY_CLASS_CODES).map(([label, value]) => [value, label]),
);

const PRE_PRIMARY_CODES_BY_LABEL = new Map<string, number>(
  [
    ...Object.entries(PRE_PRIMARY_CLASS_CODES),
    ['PKG', PRE_PRIMARY_CLASS_CODES.PREKG],
  ],
);

export function isSupportedClassCode(value: number): boolean {
  return Number.isInteger(value) && ((value >= 1 && value <= 12) || PRE_PRIMARY_LABELS.has(value));
}

export function formatClassLabel(value: number): string {
  return PRE_PRIMARY_LABELS.get(value) ?? String(value);
}

export function parseClassCode(value: unknown): number | null {
  if (typeof value === 'number') {
    return isSupportedClassCode(value) ? value : null;
  }

  const normalized = String(value ?? '').trim().toUpperCase().replace(/[\s-]/g, '');
  const prePrimaryCode = PRE_PRIMARY_CODES_BY_LABEL.get(normalized);
  if (prePrimaryCode !== undefined) return prePrimaryCode;

  const numericClass = Number(normalized);
  return isSupportedClassCode(numericClass) ? numericClass : null;
}