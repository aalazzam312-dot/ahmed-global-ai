# AHMED GLOBAL AI — pre-launch backup
Captured: 2026-12-07 (UTC)

## Git source snapshot
- Branch: `backup/pre-launch-2026-12-07`
- Base commit: `c7fd6afb45cbe2c1cdef0ba827d515ee20f96d4e`
- This branch preserves the repository state before the current pre-launch edits.

## Supabase schema inventory
The six JSON files in this folder record all 233 column definitions across the 30 tables in the `public` schema, split into six parts:
- `supabase-columns-part-1-2026-12-07.json`
- `supabase-columns-part-2-2026-12-07.json`
- `supabase-columns-part-3-2026-12-07.json`
- `supabase-columns-part-4-2026-12-07.json`
- `supabase-columns-part-5-2026-12-07.json`
- `supabase-columns-part-6-2026-12-07.json`

## Scope and limitations
- This is a structural inventory of columns, data types, nullability, and defaults; it is not a complete `pg_dump`.
- It does not include customer rows, secrets, Auth users, function source, triggers, constraints, or every index/policy definition.
- No production rows were deleted or modified for this backup.
