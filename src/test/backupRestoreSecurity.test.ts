import { describe, expect, it } from "vitest";
import { sanitizeRestoreRows } from "../../supabase/functions/backup-data/restoreRows";

describe("backup restore field validation", () => {
  it("rejects fields that are not approved for a table", () => {
    const result = sanitizeRestoreRows("categories", [
      { id: "category-1", name: "Music", role: "admin" },
    ]);

    expect(result).toBeNull();
  });

  it("preserves fields present in a valid backup row", () => {
    const result = sanitizeRestoreRows("categories", [
      { id: "category-1", name: "Music", created_at: "2026-12-01T00:00:00Z" },
    ]);

    expect(result).toEqual([
      { id: "category-1", name: "Music", created_at: "2026-12-01T00:00:00Z" },
    ]);
  });
});