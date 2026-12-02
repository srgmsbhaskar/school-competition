import { describe, expect, it } from 'vitest';
import { hasConfiguredClassSection, parseAndValidateRows } from '@/lib/csvValidation';

const configuredClassSections = [
  { class: 5, section: 'A' },
  { class: 6, section: 'B' },
];

describe('configured class and section validation', () => {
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