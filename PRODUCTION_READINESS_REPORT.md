# Production Readiness Audit

**Status: NOT READY for production deployment.** The local code/build checks pass, but Storage requests currently return HTTP 400, database migration state and Storage configuration cannot be verified, and authenticated admin/live synchronization tests were not performed.

## Safety

- No production migration was applied.
- No portfolio/database rows were written or deleted.
- No Storage objects were uploaded or deleted during this audit.
- No credentials or environment-file values were printed.
- A new forward-only Storage migration was added locally and must be reviewed/tested in disposable or staging Supabase before anyone applies it.

## Findings and local changes

| Area | Result | Evidence / remaining work |
|---|---|---|
| Private document 400s | **Unresolved; likely access-policy or missing-object cause** | The browser reported HTTP 400 while the public repository tried to create signed URLs. The earlier migration set had no Storage policies. Added [`20261207185300_storage_signed_url_access.sql`](./supabase/migrations/20261207185300_storage_signed_url_access.sql): public signed reads are limited to documents referenced by published records in enabled/public sections; writes/deletes require `is_portfolio_admin()`. Existing bucket flags are not overwritten, and the migration aborts on unsafe visibility. It is not applied; it cannot fix stale/missing object paths. |
| Signed URLs and expiration | **Code-reviewed; live expiry unverified** | Public document URLs are minted for 3,600 seconds in [`supabasePortfolioRepository.ts`](./src/lib/supabasePortfolioRepository.ts); admin PDF uploads use the same one-hour lifetime in [`supabaseAdminRepository.ts`](./src/admin/supabaseAdminRepository.ts). The actual returned token/expiry and behavior after expiry were not tested. Signed URLs are bearer links valid until expiry. |
| Realtime across two sessions | **Not verified** | The public client subscribes to published tables and coalesces refreshes; the admin client subscribes to portfolio and message tables. A two-session content update would require a controlled database write. No production write was made, and local Supabase could not start. |
| Admin authentication/session/logout | **Login gate smoke-tested; session/logout unverified** | Opening `/admin` without an authenticated session showed the sign-in form and no dashboard content. [`AdminApp.tsx`](./src/admin/AdminApp.tsx) restores the session, verifies the user, checks `is_portfolio_admin()`, and signs out unauthorized users. Supabase client defaults are relied on for session persistence/refresh. No real admin login, expiry, logout, or cross-tab session test was performed. |
| CRUD, uploads, gallery, certificates, resume, inbox | **Not runtime-verified** | Admin repository and UI paths were inspected. Live CRUD, uploads/deletes, certificate preview, resume download, contact submission, and activity-log writes need an authorized staging account and real test records. |
| Database migrations | **Applied state unknown** | Ten executable migration files are present, including the new Storage migration. `supabase migration list` could not connect to local Postgres at `127.0.0.1:54322`; Docker Desktop’s daemon is unavailable. No remote migration-history query or migration application was made. |
| RLS and Firestore rules | **Static review only** | Existing Supabase policies and [`firestore.rules`](./firestore.rules) restrict writes to administrators and public reads to published content. Deployment state and live role behavior remain unverified. Existing remote Storage policies may be broader than the new policy and must be inspected before deployment. |
| Responsive layout | **Smoke-tested in browser** | At 390px, 768px, and 1440px, the page had no horizontal overflow. Mobile glass blur is reduced to lower backdrop-filter cost. These are viewport checks, not physical-device performance benchmarks. |
| Hero/fire/reduced motion | **Smoke-tested in browser** | Hero scene reported ready, crack-flow SVG paths were present, and reduced-motion mode disabled the flame animation. Particle WebGL is skipped for reduced-motion and very-low-power devices, with a static CSS starfield fallback; the reduced-motion check confirmed one fewer canvas. GPU timing and low-end physical hardware were not measured. |
| Scroll and browser history | **Smoke-tested in browser** | A 1,200px position was restored after reload. Hash navigation to Projects, browser Back, and Forward restored the expected hash/position. |
| Three.js loading | **Improved and build-verified** | Three.js is dynamically imported by the hero/particle effects through [`threeHeroRuntime.ts`](./src/lib/threeHeroRuntime.ts) and [`threeParticleRuntime.ts`](./src/lib/threeParticleRuntime.ts). Very-low-power and reduced-motion devices bypass the particle renderer; low-power devices use a smaller particle budget and 30 FPS cap. The production HTML no longer preloads the Three.js chunk. The chunk remains 510.50 kB (130.27 kB gzip), so it is delayed, not eliminated. |
| Event/resource cleanup | **Static review only** | Hero and particle RAFs, observers, event handlers, renderers, and materials have cleanup paths; portfolio/admin channels are removed during teardown. No heap profile or long-duration leak test was run. |
| Contact form | **Code-reviewed only** | [`Contact.tsx`](./src/components/Contact.tsx) saves to Supabase and optionally sends EmailJS and archives to Firebase. Live delivery depends on external configuration and was not tested. |

## Migration inventory

The local executable sequence contains 10 files, sorted by filename:

1. `20261120133001_initial_portfolio_schema_reviewed.sql`
2. `20261120133002_add_fire_effect_settings.sql`
3. `20261121010900_contact_management.sql`
4. `20261121112900_experience_conversion_sync.sql`
5. `20261121153000_dynamic_portfolio_sections.sql`
6. `20261122085500_add_contact_display_mode.sql`
7. `20261123105000_extend_profile_hero_content.sql`
8. `20261207000000_gallery_and_activity.sql`
9. `20261207153000_migration_consistency_repair.sql`
10. `20261207185300_storage_signed_url_access.sql` (**new; unapplied**)

The local Supabase config had seed execution enabled despite `supabase/seed.sql` being absent. It is now disabled in [`config.jsonc`](./supabase/config.jsonc). This is a local config correction only; it does not establish that any migration is applied remotely.

## Tests and verification

| Check | Result |
|---|---|
| `npm run build` (TypeScript plus Vite production build) | **Passed** |
| `git diff --check` | **Passed** |
| Reduced-motion particle fallback | **Passed; static CSS starfield rendered, particle canvas skipped, flame animation disabled** |
| Mobile 390px overflow after glass blur change | **Passed; no horizontal overflow** |
| Three.js absent from initial HTML preload graph | **Passed** |
| Browser layout at 390 / 768 / 1440 CSS pixels | **Passed; no horizontal overflow** |
| Reduced-motion flame behavior | **Passed; animation is disabled** |
| Scroll reload and Back/Forward checks | **Passed** |
| Admin route without credentials | **Passed; sign-in gate rendered, dashboard remained hidden** |
| Public Storage signed URL request | **Failed; HTTP 400 observed** |
| Local migration history / disposable database | **Blocked; Docker/Postgres unavailable** |
| Automated test suite | **Not available; `package.json` defines no test script and no test/spec files were found** |
| Admin CRUD, two-session Realtime, Storage upload/delete, contact delivery | **Not run; requires authorized staging configuration and test data** |

## Exact unresolved risks

1. **Storage 400s may persist.** The local migration addresses missing read-policy configuration, but the live bucket settings, existing policies, document object paths, and object existence were not inspected. The repository currently treats “object not found” as an empty URL and logs a diagnostic; missing-object and policy-denial cases are not distinguishable from the available evidence.
2. **Do not apply the Storage migration blindly.** Review existing bucket visibility and policies first. The migration deliberately stops if `portfolio-documents` is public or `portfolio-images` is private. Existing bucket MIME/size settings and broader policies are left unchanged.
3. **Migration history is unknown.** Reconcile `supabase_migrations.schema_migrations` in the Supabase dashboard/authorized CLI, then test the complete sequence in a disposable database and staging. Do not run `db push` against production as part of this audit.
4. **No live admin or write-path proof.** Admin authorization, every CRUD operation, message inbox, gallery uploads/deletion, activity logs, contact submission, and synchronization across two independent sessions remain pending.
5. **Production performance is unmeasured.** Browser viewport checks passed, but no real low-end device, Lighthouse/Core Web Vitals, FPS, GPU, memory, or prolonged-session measurement was available. Three.js remains a large delayed chunk.
6. **Storage deletion is immediate.** Admin removal handlers delete the object before the corresponding record save is confirmed. A later database-save failure can leave a published record pointing to a deleted object; test and consider deferring object deletion until the record update succeeds.
7. **External service configuration is unverified.** EmailJS, Firebase rule deployment, Supabase Realtime publication membership, admin allow-list contents, bucket settings, SMTP/recovery redirect settings, and production MFA/session policy require dashboard review.

## Deployment checklist

- [ ] Back up production data and record the current applied migration versions.
- [ ] Inspect existing Storage buckets, object paths, and all current Storage policies in staging; confirm private documents are not in a public bucket.
- [ ] Run all migrations, including the new Storage migration, against a disposable local Supabase/Postgres instance; execute RLS and signed-URL tests.
- [ ] Apply reviewed migrations to staging only, then verify published documents can be signed, unpublished documents cannot, admin uploads/deletes are authorized, and signed URLs expire as configured.
- [ ] Test admin login, unauthorized account rejection, session refresh/expiry, logout, and all CRUD paths with staging-only test data.
- [ ] Test public content refresh from two independent sessions after a staging-only publish; verify no private rows/messages are exposed.
- [ ] Test gallery, certificate previews, resume download, contact submission, EmailJS notification, and Firebase archive end to end.
- [ ] Profile mobile/tablet/desktop on representative physical devices and record Core Web Vitals, FPS, and memory over a prolonged session.
- [ ] Review and approve any production migration separately; none was applied during this audit.
