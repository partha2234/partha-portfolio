# Complete Portfolio End-to-End Health Check

**Audit date:** 2026-12-07
**Overall status: NOT PRODUCTION-READY.**

The public app builds and reads published Supabase content. This audit also found private-document signing failures, an empty production migration-history comparison for all 10 local migrations, and public sections that are not enabled/published. Admin writes, uploads, expiration, and two-session Realtime were not tested because the connected Supabase target is labeled **production** and no isolated staging environment was provided.

**Audit coverage:** 37 test areas/checks — 19 PASS, 3 FAIL, 15 BLOCKED.

## Safety and scope

- The initial audit was read-only. After approval, one local GalleryManager change was made (see Post-approval local remediation). No production database rows, Storage objects, policies, or migrations were changed.
- The configured Supabase URL/key values were not included in this report. The URL is HTTPS, the key is a publishable-key format, and the URL host matches the locally linked Supabase project metadata.
- `supabase migration list --linked` identified the target environment as production. All 10 local migration versions had an empty remote version in the CLI output. This shows no versions recorded in the remote migration history; it does **not** prove that the live schema is absent, since the app successfully queries live tables.
- No authenticated administrator credentials were available. No login, contact submission, CRUD, upload, deletion, or other write was attempted.
- Browser testing used the local Vite app at `127.0.0.1:5173`, which reads from the configured hosted Supabase project.

## Executive findings

1. **Production migration history is not reconciled.** All 10 local migrations are unrecorded in the linked production migration history. Do not run `db push` or apply these migrations to production until the live schema and migration ledger have been reconciled and the full sequence has passed on disposable and staging databases.
2. **Private document signing fails.** The browser recorded Storage HTTP 400 responses; the application’s Supabase error object reports `statusCode: 404` and takes its “object not found” branch. The current evidence cannot distinguish missing/stale object paths from a Storage policy/bucket issue.
3. **Several requested public sections are not active.** The anonymous-visible section configuration contains only `home`, `about`, `projects`, `skills`, `education`, `certifications`, `internships`, `workshops`, `resume`, `fireEffects`, `contact`, and `socials`. Experience, achievements, coding profiles, publications, and gallery are not publicly configured. The two published workshop records have empty categories, so hackathon/seminar coverage is not demonstrated.
4. **Conditional Firebase Storage exposure risk.** The checked-in Firebase Storage rules allow unauthenticated `get` access throughout resume/certificate-related folders. Firebase environment variables are empty locally and deployed rules were not inspected, so an active leak is not confirmed.
5. **Operational checks remain blocked.** No admin account, staging database, local Docker/Postgres, physical device, or second independent browser session was available.

## Detailed test matrix

| # | Test name | Expected result | Actual result | Status | Evidence / root cause |
|---:|---|---|---|---|---|
| 1 | Supabase environment presence and key type | HTTPS URL and browser-safe publishable key configured | Both are configured; key format is publishable. Values withheld. | PASS | `.env.local` variable names/status checked without printing values; [`supabase.ts`](./src/lib/supabase.ts) rejects server-side secret-key prefixes. |
| 2 | Hosted Supabase connectivity | Public portfolio reads succeed | Public page loaded published content; sampled browser session showed 126 REST responses with HTTP 200. | PASS | Anonymous read-only queries also returned public rows. Target is production per Supabase CLI metadata. |
| 3 | Requested public section coverage | All requested public sections render with data or an intentional empty state | Only the 12 active/public section keys listed above were returned. No public `experience`, `achievements`, `codingProfiles`, `publications`, or `gallery` section was returned. Workshop category counts were `{empty: 2}`; no hackathon/seminar categories were present. | FAIL | Live section configuration and anonymous published-row counts show these sections are not publicly available. Whether this is intentional requires the portfolio owner’s decision. |
| 4 | Internal navigation targets | Every in-page link points to an existing element | All sampled in-page anchors had targets; no missing internal targets were found. | PASS | Browser DOM audit. External destinations were not opened or independently checked. |
| 5 | Mobile navigation | Menu opens, exposes links, and navigates to the selected section | At 390px it opened with 11 links; selecting Projects changed the hash and closed the menu. | PASS | Browser interaction. |
| 6 | Project details modal | A project opens and can be closed | Project detail modal opened with project content and closed using its Close button. | PASS | Browser interaction. |
| 7 | Certification filter and empty state | Filters update the list and empty categories explain the result | Selecting AI updated `aria-pressed` and rendered “No certifications in this category.” Returning to All restored the list. | PASS | Browser interaction; no database write. |
| 8 | Public image loading | Rendered images load without broken-image placeholders | After scrolling through lazy-loaded content, 21/21 rendered images had non-zero natural dimensions. | PASS | Local browser at 390px; does not test PDFs or every external link. |
| 9 | Live published content | Published database content appears in the portfolio | Anonymous published counts included profile 1, projects 8, skills 14, education 1, certifications 8, workshops 2, resume 1. | PASS | Read-only Supabase queries returned counts only; no portfolio values were printed. |
| 10 | Published contact JSON shape | Contact settings match the application’s expected shape | Public `site_settings/main.contact` is an object with the expected top-level keys, including `iconOnly`; all six contact method values are objects. | PASS | Read-only shape inspection. This does not introspect or prove the database CHECK constraint. |
| 11 | Contact form validation | Required fields reject an empty submission | Name, email, subject, and message are required; the empty form is invalid. No submission was sent. | PASS | Browser form validation. |
| 12 | Contact persistence and notifications | A test message is saved and configured notifications run | Not submitted because this target is production. EmailJS and Firebase variables are empty in the local environment; code reports that notification/archive services are not configured. | BLOCKED | No isolated test environment; see [`Contact.tsx`](./src/components/Contact.tsx). |
| 13 | Unauthenticated `/admin` route | Guest sees login, not dashboard data | Sign-in screen rendered; dashboard markers were absent. | PASS | Browser route smoke test. |
| 14 | Password recovery UI | Guest can open recovery form without sending an email | Recovery form and required email input rendered; no reset request was submitted. | PASS | Browser interaction only; not an email-delivery test. |
| 15 | Admin login, authorization, session, logout | Authorized admin can sign in; unauthorized users are rejected; session and logout work | Not executed; no authorized test account was supplied. | BLOCKED | Source verifies `is_portfolio_admin()` after auth and signs out unauthorized users, but this is code review, not runtime proof. |
| 16 | Dashboard statistics and CRUD modules | Create/read/update/delete works for every admin module | Not runtime-tested. | BLOCKED | Requires an authorized staging account and isolated test records. |
| 17 | Admin activity logs | Admin actions are persisted and visible only to admins | Not runtime-tested. RLS/grants are statically restricted; anonymous reads returned SQL permission code `42501`. | BLOCKED | Live admin behavior requires an authenticated staging account. |
| 18 | Gallery CRUD and upload/delete | Gallery uploads publish and synchronize; deletion leaves consistent references | Not runtime-tested. No public gallery section or published gallery content was found. Local removal order was corrected after approval. | BLOCKED | Requires staging credentials and test files. The local change saves the reference update before object deletion; build passed, but Storage behavior was not exercised. |
| 19 | Private documents, previews, resume signing | Existing published private files return valid signed URLs | Failed: Storage requests returned HTTP 400; the client logged `statusCode: 404` and an object-not-found diagnostic. Some document URLs become empty. | FAIL | [`supabasePortfolioRepository.ts`](./src/lib/supabasePortfolioRepository.ts) recognizes the object-not-found response. Exact cause remains unresolved: missing/stale object path versus bucket/policy denial. |
| 20 | Storage upload/delete authorization | Admin writes succeed and anonymous writes fail | Not attempted against production. The unapplied local migration defines admin-only writes, but live bucket policies were not inspected. | BLOCKED | Requires staging or explicit approved test environment. |
| 21 | Signed URL expiration | URLs work before and fail after the configured expiry | Not tested; current configured lifetime is 3,600 seconds, but URL issuance itself is failing for some referenced objects. | BLOCKED | No staging object/session for a safe expiry test. |
| 22 | Anonymous access to private admin tables | `admin_users`, `messages`, and `admin_activity_logs` are unreadable | All three anonymous queries were denied with PostgreSQL permission code `42501`. | PASS | Read-only production RLS checks selected only an identifier and printed no row contents. |
| 23 | Anonymous access to unpublished portfolio rows | Unpublished rows are filtered from public reads | Unpublished profile, projects, settings, gallery, and custom-section-content queries returned zero rows; a published-project query returned rows. | PASS | Live anonymous read-only queries. `fireEffects` section metadata is intentionally exposed by the section policy. |
| 24 | Anonymous portfolio writes | Anonymous users cannot modify content | No write was attempted. Migration grants/policies reviewed statically show portfolio writes are authenticated-admin-only; public contact-message insertion is separately constrained. | BLOCKED | A production write attempt—even one expected to fail—was avoided. |
| 25 | Remote migration history | Local migrations are recorded as applied on the linked database | All 10 local migration versions had blank remote versions; CLI labels the target production. | FAIL | Read-only `supabase migration list --linked`; this does not prove objects are absent or establish how the current schema was created. |
| 26 | Fresh local migration sequence | All migrations apply to disposable Postgres | Blocked: Supabase local status could not inspect the Docker container because the Docker Desktop engine was unavailable. | BLOCKED | No local Postgres integration run. `supabase/config.jsonc` enables seed execution and points to `./seed.sql`, but that file is absent. `config.toml` is also absent; local config compatibility needs confirmation. |
| 27 | Database constraints, keys, indexes, functions, triggers, and JSONB rows | Live schema matches migrations/types and existing rows satisfy constraints | Migration SQL and generated types were statically reviewed; no live catalog/constraint query or SQL test ran. Contact JSON shape is valid at the public row level, but `site_settings_contact_settings_check` and all existing rows were not directly inspected. | BLOCKED | SQL tests exist but need a disposable database. Do not apply a repair migration to production without approval. |
| 28 | Firestore and Firebase Storage rule deployment | Deployed rules enforce intended publication/admin boundaries | Deployment state not checked. `firebase.json` points to the checked-in rules; local Firebase environment variables are empty. | BLOCKED | Static concern is listed in the security findings below. |
| 29 | Frontend secret scan | No service-role key or server-side secret appears in frontend source/assets | No service-role/secret-key value markers detected in `src` or `public`; Supabase client requires a publishable key format. | PASS | Local source scan and static review; environment values were not printed. |
| 30 | Two-session Realtime, reconnection, duplicate subscriptions | Changes synchronize between independent browser sessions without duplicate listeners | Not tested; only one browser session was shared and no safe staging write was available. | BLOCKED | Source subscribes to public/admin tables and removes channels on cleanup, but this is not cross-session verification. |
| 31 | Mobile/tablet/desktop layout | No horizontal overflow at 390px, 768px, and 1440px | All three viewport checks had no horizontal overflow. | PASS | Local browser viewport checks; not physical-device testing. |
| 32 | LCP, INP, CLS, scroll/FPS, physical-device performance | Production web vitals and representative-device performance meet targets | Local navigation timing was 16ms response start, 170ms DOMContentLoaded, and 172ms load. The browser exposed no LCP entry; CLS was 0 in the sampled session. No meaningful INP percentile, production LCP, FPS, GPU, or low-end-device benchmark was obtained. | BLOCKED | These local-dev figures are not production Core Web Vitals. A one-time heap sample was ~32.5 MB and is not a leak test. |
| 33 | Production bundle and Three.js loading | Heavy graphics code is split and sizes are known | Build emits a separate Three.js chunk of 510.50 kB (130.27 kB gzip); AdminApp is also split. | PASS | `npm run build` output. Three.js is deferred, not removed; physical impact remains unmeasured. |
| 34 | Scroll restoration | Reload restores the previous position | At 390px, scrollY 1200 was restored to 1200 after reload. | PASS | Local browser check; Back/Forward was not re-tested in this audit. |
| 35 | Memory leaks, event cleanup, and excessive renders | Repeated use has no leaks or duplicate listeners | Cleanup paths were reviewed statically; no heap timeline, repeated-navigation test, or long-duration run was performed. | BLOCKED | Requires browser profiling over time. |
| 36 | TypeScript and production build | TypeScript and Vite production build succeed | `npm run build` passed; `git diff --check` passed. | PASS | Vite transformed 2,051 modules. |
| 37 | ESLint, unit, integration, and automated browser tests | Available automated suites run and pass | No `test` or `lint` script is defined in `package.json`; SQL test files are present but were not executable without local Postgres. | BLOCKED | No automated suite is configured for this repository. |

## Migration inventory and database compatibility

The 10 executable migrations, in filename order, are:

1. `20261120133001_initial_portfolio_schema_reviewed.sql`
2. `20261120133002_add_fire_effect_settings.sql`
3. `20261121010900_contact_management.sql`
4. `20261121112900_experience_conversion_sync.sql`
5. `20261121153000_dynamic_portfolio_sections.sql`
6. `20261122085500_add_contact_display_mode.sql`
7. `20261123105000_extend_profile_hero_content.sql`
8. `20261207000000_gallery_and_activity.sql`
9. `20261207153000_migration_consistency_repair.sql`
10. `20261207185300_storage_signed_url_access.sql`

One older initial schema file is archived outside the executable migration directory. Static review found the expected dependency sequence from initial schema through contact, Experience synchronization, dynamic sections, gallery/activity, data repair, and Storage access. The forward contact repair preserves valid contact strings and flags while normalizing invalid or unknown fields; however, the SQL repair and representative old/new row tests were not run against Postgres. The three SQL test files under `supabase/tests/` are not an automated package script.

The production migration ledger is the key unresolved compatibility issue: **all 10 local versions appear unrecorded remotely**. The public application can still read live tables, so the existing schema may have been created manually or by another process. Reconcile this history and catalog before any migration command is run against production.

The local Supabase configuration also has a seed mismatch: `supabase/config.jsonc` says seed execution is enabled and references `./seed.sql`, but no seed file exists. Docker unavailability prevented verification of local reset behavior.

## Security findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | `storage.rules` | 40-96 | If these Firebase rules are deployed, unauthenticated users can `get` any object under resume, certification, achievement, internship, workshop, publication, and certificate paths, including unpublished files if their paths are known. No active Firebase deployment or private object was confirmed. | 8/10 |

No Supabase anonymous read of the tested admin tables succeeded. Anonymous reads of unpublished portfolio rows returned no rows. No service-role key was detected in frontend source. Storage policy behavior and Firebase deployed rules remain unverified.

## Console and network errors

- Repeated Storage failures: HTTP 400 in browser network/console; Supabase client error reports status 404 and the application logs “object not found” while signing a published private document.
- In the measured resource sample: 126 Supabase REST responses were HTTP 200; Storage included 7 HTTP 400 responses, 1 HTTP 200 response, and 16 requests without a completed response status at capture time. Requests may be repeated by portfolio refreshes; this is not proof of duplicate subscriptions.
- No HTTP 401, 403, or 500 was observed in the sampled public session. Anonymous private-table requests were denied as expected (`42501`).
- No other React warning/error was present in the surfaced browser log. This was not a comprehensive production log capture.

## Prioritized repair plan — status

1. **Production migration safety:** reconcile the remote migration ledger with the live schema using read-only inspection; run the full migration sequence and SQL tests in disposable local Postgres, then staging. Do not apply or mark migrations on production until reviewed and separately approved.
2. **Storage 400/404:** in staging, compare each database file reference with bucket/object inventory and effective Storage policies. Determine missing path versus policy denial before changing either records or policies. Test signed URLs and expiry only with staging objects.
3. **Firebase Storage rules:** verify whether the configured Firebase project is active and which rules are deployed. If deployed, restrict private/unpublished file reads before storing confidential files there.
4. **Public section scope:** decide whether Experience, Achievements, Coding Profiles, Publications, Gallery, Hackathons, and Seminars should be public. Enable/publish intended sections and provide categorized records in staging; leave intentionally hidden sections disabled.
5. **Admin and Realtime:** use a dedicated staging admin account and disposable test records to verify CRUD, activity logs, uploads/deletes, unauthorized access, logout/session expiry, two independent sessions, and reconnection.
6. **Data-safe asset deletion:** gallery removal order was corrected locally after approval: save the updated gallery reference before attempting Storage deletion. Build passes; runtime admin/storage verification remains blocked.
7. **Observability and service configuration:** surface public portfolio sync failures instead of silently relying on built-in fallback data; configure EmailJS/Firebase archive only if those integrations are required.
8. **Performance:** record production Web Vitals and profile representative low-end mobile/tablet/desktop devices, including sustained scroll, memory, and animation behavior.

## Post-approval local remediation

- Updated GalleryManager removal to persist the gallery without the selected image before deleting its Storage object. If object deletion fails, the image stays removed from the gallery and an explicit cleanup error is shown; this avoids leaving a published reference to a file already deleted.
- Validation: `npm run build` passed (`tsc --noEmit` and Vite production build); `git diff --check` passed.
- No admin session or Storage deletion was exercised, and no database migration, production policy, or production data was changed.
- The audit matrix above records the initial read-only audit. The gallery CRUD row remains `BLOCKED` for runtime testing; its static code issue has been repaired locally.
- All other reported issues remain pending or blocked: migration-history reconciliation, Storage 400/404 root cause, deployed Firebase rules, absent-section scope/content, authenticated CRUD, Storage expiry, two-session Realtime, and isolated migration testing.

## Deployment checklist

- [ ] Reconcile the 10 unrecorded migration versions against production schema before running any migration.
- [ ] Test all migrations and the contact repair SQL in disposable Postgres; resolve missing seed/config compatibility.
- [ ] Test Storage policies, paths, signed URL expiry, uploads, and deletes in staging.
- [ ] Review deployed Firebase Storage rules and decide whether private files can exist in that bucket.
- [ ] Verify admin login, recovery email delivery, session/logout, all CRUD, and activity logs with staging-only data.
- [ ] Test public section publishing and two-session Realtime synchronization in staging.
- [ ] Configure and test contact persistence, email notifications, and any Firebase archive.
- [ ] Capture production Core Web Vitals and low-end device performance.
- [ ] Obtain explicit approval before any production migration, policy change, or data write. None was performed during this audit.
