import { describe, expect, it } from 'vitest';
import { hasConfiguredClassSection, parseAndValidateRows } from '@/lib/csvValidation';
import { formatClassLabel, parseClassCode } from '@/lib/classLevels';

const configuredClassSections = [
  { class: 5, section: 'A' },
  { class: 6, section: 'B' },
];

describe('configured class and section validation', () => {
  it.each([
    ['PREKG', -3],
    ['LKG', -2],
    ['UKG', -1],
  ])('supports the %s class label', (label, classCode) => {
    expect(parseClassCode(label)).toBe(classCode);
    expect(formatClassLabel(classCode)).toBe(label);
  });

  it('accepts PKG as an alias for the PREKG class', () => {
    expect(parseClassCode('PKG')).toBe(-3);
    expect(formatClassLabel(-3)).toBe('PREKG');
  });

  it('imports all three pre-primary class labels in an all-class Excel upload', () => {
    const configured = [
      { class: -3, section: 'A' },
      { class: -2, section: 'A' },
      { class: -1, section: 'A' },
    ];
    const result = parseAndValidateRows(
      [
        ['S No', 'Admission No', 'Name', 'DOB', 'Class', 'Section'],
        [1, 'ADM-PRE', 'Pre Student', '2022-05-12', 'PKG', 'A'],
        [2, 'ADM-LKG', 'L Student', '2021-05-12', 'LKG', 'A'],
        [3, 'ADM-UKG', 'U Student', '2020-05-12', 'UKG', 'A'],
      ],
      null,
      configured,
    );

    expect(result.validRows.map((row) => row.class)).toEqual([-3, -2, -1]);
    expect(result.errors).toHaveLength(0);
  });

  it('matches a saved PREKG section when checking student eligibility', () => {
    expect(hasConfiguredClassSection(-3, 'a', [{ class: -3, section: 'A' }])).toBe(true);
  });

  it('matches a saved class and section without case sensitivity', () => {
    expect(hasConfiguredClassSection(5, ' a ', configuredClassSections)).toBe(true);
  });

  it('rejects a spreadsheet row whose class and section are not configured', () => {
    const result = parseAndValidateRows(
      [
        ['S No', 'Admission No', 'Name', 'DOB', 'Section'],
        [1, 'ADM-001', 'A Student', '2010-05-12', 'C'],
      ],
      5,
      configuredClassSections,
    );

    expect(result.validRows).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.field).toBe('class/section');
  });

  it('keeps only configured combinations when uploading multiple classes', () => {
    const result = parseAndValidateRows(
      [
        ['S No', 'Admission No', 'Name', 'DOB', 'Class', 'Section'],
        [1, 'ADM-001', 'A Student', '2010-05-12', 5, 'a'],
        [2, 'ADM-002', 'B Student', '2010-06-13', 6, 'C'],
      ],
      null,
      configuredClassSections,
    );

    expect(result.validRows).toHaveLength(1);
    expect(result.validRows[0]?.section).toBe('A');
    expect(result.errors).toHaveLength(1);
  });
});