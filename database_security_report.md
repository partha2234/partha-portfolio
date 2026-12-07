# Database Security Report

## Authentication and Authorization

- Admin authorization uses `public.is_portfolio_admin()`, backed by `public.admin_users`.
- The function is `SECURITY DEFINER` with `search_path = ''` and is executeable by anonymous/authenticated roles only to return a boolean.
- Public portfolio writes are protected by admin RLS policies.
- Contact submission is limited to controlled insert fields and validation policy checks.
- Private messages are readable, editable, and deletable only through admin policies.
- Activity logs are readable and insertable only by authorized admins.
- Gallery public reads are restricted to published rows.

## Public Content

Core portfolio tables expose only rows where `published = true`.
Dynamic section RLS restricts public custom content to enabled, public, non-system sections.
One repaired mismatch is the Coding Profiles section key: `codingProfiles`.

## Storage

The application uploads to:

- `portfolio-images`
- `portfolio-documents`

The first nine migrations had no Storage bucket or object-policy setup. A tenth forward migration, `20261207185300_storage_signed_url_access.sql`, is now present locally. It:

- Creates the image and private-document buckets only when absent.
- Grants authenticated administrators asset management through `is_portfolio_admin()`.
- Allows anonymous/authenticated signed reads only for private documents referenced by published, enabled, public portfolio sections.
- Fails safely rather than changing an existing document bucket to public or an existing image bucket to private.

The migration has not been applied or executed against a local database. Existing bucket visibility, MIME/size limits, and any pre-existing broad Storage policies remain unverified. Do not apply it until those settings and current objects are reviewed.

## Sensitive Values

No service-role key or Supabase secret key was found in frontend code.
The frontend Supabase publishable-key validation rejects secret/service-role key prefixes.

## External Verification Required

- Supabase project target and environment variables
- Applied migration history
- `admin_users` contents
- Storage bucket definitions
- Storage policies
- Realtime publication membership
- Firebase rule deployment status
- Disposable local migration execution status

## Live Read-Only Observation

- The linked project reference is `dizmcwjwdojgnvsnwghi`.
- One published `site_settings` row was readable anonymously.
- The live published contact JSON passed local structural validation.
- No core write, admin login, Storage write, or migration operation was performed.

## No Remote Actions Taken
