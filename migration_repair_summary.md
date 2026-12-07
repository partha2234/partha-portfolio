# Migration Repair Summary

## Safe Local Repairs

Created:

- `supabase/migrations/20261207153000_migration_consistency_repair.sql`

The migration is forward-only and performs no deletes or table drops.

### Contact repair behavior

For each non-null `site_settings.contact` value:

- Preserves valid heading and description text, truncating only beyond existing limits.
- Adds `iconOnly: false` when absent.
- Preserves valid boolean values for enabled/published/iconOnly.
- Preserves valid method values.
- Replaces invalid phone, email, GitHub, LinkedIn, or WhatsApp values with empty strings.
- Truncates locations to 180 characters.
- Removes unknown top-level and method fields.
- Recreates the contact CHECK constraint only after normalization.

This migration does not overwrite a row with `contact = null`.

### Public section repair

- Recreates the Coding Profiles public policy using the exact `codingProfiles` section key.

### Schema consistency repair

- Adds the workshop category constraint.
- Backfills missing gallery IDs.
- Adds gallery constraints and timestamps.
- Adds gallery update trigger and published index.
- Adds activity log action/module constraints.

## Not Applied

No production or remote database migration was applied.
No existing data was deleted or truncated.
No production storage objects were modified.

## Live Target Verification

- The linked project reference is `dizmcwjwdojgnvsnwghi`.
- A read-only anonymous request confirmed one published `site_settings` row.
- The published contact row passed the expected legacy/new JSON structure checks.
- Unpublished or hidden rows could not be inspected anonymously, so the corrective migration remains necessary until admin/staging verification confirms normalization behavior.

## Verification Needed Before Remote Application

1. Run migrations in a disposable local Supabase/PostgreSQL instance.
2. Run contact legacy/new JSON fixtures.
3. Run the existing Experience conversion test.
4. Run RLS tests as anonymous, authenticated non-admin, and authenticated admin.
5. Create Storage buckets and policies in Supabase if absent.
6. Back up production database and migration history.
7. Apply the corrective migration in staging first.
8. Docker Desktop/Supabase local containers are currently unavailable, so the disposable migration run remains blocked.
