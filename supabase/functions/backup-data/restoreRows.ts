export const RESTORE_ORDER = [
  "categories",
  "students",
  "competitions",
  "events",
  "event_classes",
  "teacher_assignments",
  "student_participations",
  "competition_prizes",
] as const;

export type RestorableTable = (typeof RESTORE_ORDER)[number];

const RESTORE_COLUMNS = {
  categories: ["id", "name", "created_at"],
  students: [
    "id",
    "s_no",
    "admission_no",
    "name",
    "dob",
    "class",
    "section",
    "academic_year",
    "created_at",
    "updated_at",
  ],
  competitions: [
    "id",
    "name",
    "competition_date",
    "venue",
    "is_completed",
    "certificate_template_url",
    "created_by",
    "created_at",
    "updated_at",
    "department",
    "is_frozen",
    "overall_status",
  ],
  events: ["id", "competition_id", "name", "category_id", "created_at", "event_type"],
  event_classes: ["id", "event_id", "class", "created_at"],
  teacher_assignments: ["id", "teacher_id", "competition_id", "class", "created_at"],
  student_participations: [
    "id",
    "student_id",
    "event_id",
    "competition_id",
    "selected_by",
    "prize",
    "created_at",
    "updated_at",
    "group_number",
    "certificate_url",
    "house",
  ],
  competition_prizes: [
    "id",
    "competition_id",
    "student_id",
    "prize",
    "awarded_by",
    "created_at",
    "updated_at",
  ],
} satisfies Record<RestorableTable, readonly string[]>;

export function sanitizeRestoreRows(
  table: RestorableTable,
  rows: unknown,
): Record<string, unknown>[] | null {
  if (!Array.isArray(rows)) return null;

  const allowedFields = RESTORE_COLUMNS[table];
  const allowedFieldSet = new Set<string>(allowedFields);
  const normalizedRows: Record<string, unknown>[] = [];

  for (const row of rows) {
    if (typeof row !== "object" || row === null || Array.isArray(row)) return null;

    const source = row as Record<string, unknown>;
    if (Object.keys(source).some((field) => !allowedFieldSet.has(field))) return null;

    const normalizedRow: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(source, field)) {
        normalizedRow[field] = source[field];
      }
    }
    normalizedRows.push(normalizedRow);
  }

  return normalizedRows;
}