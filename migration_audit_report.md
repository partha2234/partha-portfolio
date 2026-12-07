# Migration Audit Report

## Scope

- Project: `D:\portfolio partha`
- Inspected migrations: 10
- Applied-migration history files inspected: 8
- New corrective migration: 1
- Method: read-only static SQL audit, repository/type validation, migration dependency review
- No production or local database was written.

## Live Read-Only Target Observation

- Linked project reference: `dizmcwjwdojgnvsnwghi`
- Supabase URL resolved from local ignored environment configuration.
- Read-only anonymous REST access successfully read one published `site_settings` row.
- The live published contact JSON contains all required top-level keys and method keys.
- Heading, description, iconOnly, and all method booleans have valid JSON types.
- Phone, WhatsApp, email, LinkedIn, GitHub, and location validation checks passed for the published row.
- Core relation probes for profile/projects/skills and other tables returned 404 or were not exposed, so migration exposure could not be fully confirmed anonymously.
- This does not prove those tables are absent and may reflect migration/schema-cache state or RLS configuration.

## Migration Inventory

| Timestamp | File | Purpose |
|---|---|---|
| 20261120133001 | `initial_portfolio_schema_reviewed.sql` | Core tables, CHECK constraints, indexes, RLS, message table |
| 20261120133002 | `add_fire_effect_settings.sql` | Fire effects JSON column and validation |
| 20261121010900 | `contact_management.sql` | Contact JSON, message status/phone/subject, RLS, Realtime |
| 20261121112900 | `experience_conversion_sync.sql` | Source-derived Experience synchronization |
| 20261121153000 | `dynamic_portfolio_sections.sql` | Section/content tables, public/admin section RLS, seed sections |
| 20261122085500 | `add_contact_display_mode.sql` | Optional `iconOnly` contact setting |
| 20261123105000 | `extend_profile_hero_content.sql` | Optional hero links/features fields |
| 20261207000000 | `gallery_and_activity.sql` | Gallery/activity tables, basic RLS, workshop category |
| 20261207153000 | `migration_consistency_repair.sql` | Forward-only contact normalization and consistency repair |
| 20261207185300 | `storage_signed_url_access.sql` | Private published-document signing policy, admin asset policy, guarded bucket creation |

The archived `20261120133000_initial_portfolio_schema_unreviewed.sql` was not included in the executable migration sequence and must remain unapplied.

## Findings

### Fixed in the corrective migration

1. **Coding Profiles public RLS mismatch**
   - `dynamic_portfolio_sections.sql` maps `coding_profiles` to `coding_profiles`, while the application and section seed use `codingProfiles`.
   - Corrective migration recreates the public policy with `codingProfiles`.

2. **Contact JSON constraint violation risk**
   - `add_contact_display_mode.sql` replaces the contact constraint with exact-key validation.
   - Any existing `contact` object with missing fields, extra fields, wrong types, or invalid method values can violate the constraint and block the migration or future updates.
   - The corrective migration drops the constraint, normalizes existing contact objects, preserves valid values and flags, and restores the constraint.

3. **Gallery consistency**
   - The gallery migration created a usable table but did not enforce stable IDs, timestamps, metadata limits, or update triggers.
   - The corrective migration backfills missing IDs, adds constraints, timestamps, and a touch trigger.

4. **Activity log consistency**
   - The activity migration did not enforce action/module lengths.
   - The corrective migration adds length constraints.

5. **Workshop category**
   - The prior migration added `category` but the corrective migration adds a length constraint.

### Existing migration observations

- Core migrations use transactions around multi-object changes.
- `20261123105000` and `20261207000000` are not wrapped in explicit transactions, unlike the core migrations.
- Earlier migrations omitted Storage bucket and object-policy setup. The new forward migration adds narrowly scoped policies, but it has not been applied or database-tested.
- The new migration creates the expected buckets only when absent; existing bucket MIME, size, and visibility settings remain unmodified.
- The new Storage migration refuses to continue if an existing document bucket is public or an existing image bucket is private; those bucket configurations need manual review.
- The public repository has fallback behavior for missing Supabase records.
- No migration silently deletes core portfolio data.

## Issues Requiring External Verification

- Actual existing `site_settings.contact` values could not be queried because no production database connection or credentials are being used.
- Supabase Storage bucket/policy configuration cannot be verified locally.
- Existing bucket flags, existing Storage policies, referenced object paths, and live signed URL expiry could not be verified; the new Storage migration remains unapplied.
- Supabase migration history cannot be verified as applied or unapplied without project access.
- Realtime publication status cannot be verified locally.
- Firebase rules exist locally but deployment status is external.

## Local Tests

| Test | Result |
|---|---|
| Static migration inventory | Passed |
| Contact writer/constraint type comparison | Passed |
| Coding Profiles key trace | Passed |
| TypeScript build | Passed |
| npm build | Passed |
| Supabase CLI installed | Passed (`supabase 3.5.0`) |
| Local Supabase configuration initialized | Passed (`supabase/config.jsonc`) |
| Fresh disposable PostgreSQL migration | Blocked; Docker Desktop/daemon unavailable in this environment |
| Existing production database upgrade | Not run; production write prohibited |
| RLS authorization execution | Blocked locally; external database/authorization context required |
| Storage policy execution | Not run; external configuration required |

## Production Safety

No migration has been applied remotely.
No existing database records have been changed.
The corrective migration is forward-only and does not rewrite migration history.
