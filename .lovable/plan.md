# Admin-managed student classes and sections

## Goal
Let administrators define class/section combinations for an academic year, then use those saved combinations when adding or uploading students.

## Changes
- Add an administrator-only, year-specific class/section registry and seed it from existing student records.
- Add controls under Student Database to create and review class/section combinations.
- Use configured combinations in individual student entry and Excel uploads; flag spreadsheet rows whose class/section is not configured for the selected year.
- Add focused tests for the allowed class/section matching behavior.

## Technical details
Use a unique academic-year/class/section key, explicit grants, and row-level access limited to administrators. Keep student rows and imports unchanged apart from validating their class/section against the registry.
