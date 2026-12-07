# Migration Dependency Report

## Chronological Dependency Chain

1. `20261120133001_initial_portfolio_schema_reviewed.sql`
   - Creates `admin_users`, core portfolio tables, message table, functions, triggers, indexes, and RLS.

2. `20261120133002_add_fire_effect_settings.sql`
   - Requires `public.site_settings` and `public.is_valid_fire_effect_colors`.

3. `20261121010900_contact_management.sql`
   - Requires `public.site_settings`.
   - Requires `public.messages`.
   - Replaces message status constraints and policies.

4. `20261121112900_experience_conversion_sync.sql`
   - Requires all source tables created by migration 1.
   - Adds derived Experience columns and source synchronization triggers.

5. `20261121153000_dynamic_portfolio_sections.sql`
   - Requires all core tables and Experience migration.
   - Creates section tables and updates public RLS for portfolio records.

6. `20261122085500_add_contact_display_mode.sql`
   - Requires `public.site_settings.contact`.
   - Requires contact validation functions.
   - Replaces contact constraint.

7. `20261123105000_extend_profile_hero_content.sql`
   - Requires `public.profile.hero`.
   - Extends the profile hero validation constraint.

8. `20261207000000_gallery_and_activity.sql`
   - Requires portfolio admin function from migration 1.
   - Creates gallery and activity tables.
   - Requires `public.workshops` from migration 1.

9. `20261207153000_migration_consistency_repair.sql`
   - Requires contact validation functions and `site_settings.contact`.
   - Requires `portfolio_sections`.
   - Requires `workshops`, `gallery`, and `admin_activity_logs`.

10. `20261207185300_storage_signed_url_access.sql`
   - Requires Supabase Storage's `storage.buckets` and `storage.objects`.
   - Requires the portfolio tables and `portfolio_sections` created by the earlier migrations.
   - Requires `public.is_portfolio_admin()` from the initial schema migration.
   - Creates `portfolio_private` only for the published-document authorization helper.

## Object Dependencies

### Functions

- `is_portfolio_admin` -> `admin_users`
- `is_valid_portfolio_stats` -> `jsonb`
- `is_valid_fire_effect_colors` -> `fire_effects`
- `is_valid_contact_method` -> contact method JSON
- `is_valid_portfolio_contact` -> `is_valid_contact_method`
- Experience conversion functions -> source portfolio tables
- Section protection/touch functions -> section tables

### Triggers

- Every core portfolio table -> `touch_portfolio_record`
- Source tables -> `sync_experience_from_source_trigger`
- Experience -> `enforce_experience_source_visibility`
- Section tables -> touch/protection functions
- Gallery -> new touch function from corrective migration
- Messages -> timestamp function

## Migration History Risk

- Supabase local config is `config.jsonc`; its seed step is disabled because `supabase/seed.sql` is absent.
- `.temp/linked-project.json` indicates a linked project existed locally, but no remote connection was used.
- The archived initial proposal must not be added to the executable migration folder.
- Live read-only REST confirmed a published `site_settings` row and a valid contact JSON shape.
- Anonymous REST did not expose several core migration relations, requiring Supabase Dashboard migration-history verification before remote application.
- Local Supabase CLI 3.5.0 and `supabase/config.jsonc` are available, but the local migration-history check could not connect because Docker Desktop/daemon is unavailable.
