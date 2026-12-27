# DK File Store Pro — Architecture Decision

Date: 2026-12-27
Status: Approved direction; implementation in progress.

## Confirmed decisions
- Frontend: pure HTML5, CSS3 and vanilla JavaScript. No React, Angular, Vue or frontend framework.
- Offline-first local persistence: IndexedDB.
- Cloud backend target: Supabase PostgreSQL, Auth and private Storage.
- Synchronization: explicit queued local changes with retry and conflict handling.
- Hosting: GitHub Pages for static frontend assets.
- Source control: GitHub feature branch and reviewed changes.

## Runtime model
1. The UI reads and writes local data through a storage service.
2. IndexedDB is the durable local working store for records, file blobs, complaints, settings and pending sync jobs.
3. A sync service will send queued changes to Supabase when the browser is online and the user is authenticated.
4. Cloud data access must be protected by Supabase Row Level Security (RLS); hiding UI controls is not authorization.
5. Private files must use authenticated access or short-lived signed URLs. Never make customer/project files public by default.

## Required sync behavior
- Each entity has a stable UUID, created_at, updated_at, deleted_at (soft delete), local revision and sync status.
- Queue writes transactionally with the local entity update.
- Use idempotency keys so retries do not create duplicate cloud records.
- Show pending, synced and failed states to users.
- Never silently overwrite a newer cloud revision. Surface conflicts for resolution.
- Do not clear the local queue until the server confirms the operation.
- Provide export/restore and migration validation before retiring legacy localStorage data.

## Security rules
- Never put Supabase service-role keys, private API secrets or admin credentials in browser code.
- The browser may use the Supabase project URL and publishable/anon key only with correctly configured RLS.
- Validate file type and size in the UI and enforce policy again at the backend/storage layer.
- Restrict access by authenticated user, role and permitted unit.
- Keep audit events for create, update, delete, upload, download and administrative actions.

## Phased implementation
1. Complete technical audit and preserve existing KN1–KN30, shift, scanner, Excel and complaint workflows.
2. Add IndexedDB storage adapter and safe legacy-data migration.
3. Confirm the exact Supabase development project; inspect existing schema read-only.
4. Design and review SQL schema, roles, RLS and private storage policies.
5. Implement authenticated cloud CRUD and sync queue.
6. Add conflict resolution, audit history, export/restore and operational monitoring.
7. Run browser, mobile, offline, sync, security-policy and restore tests.

## Release gate
No production claim until offline operation, multi-device sync, RLS isolation, file access, duplicate handling, backup/restore and migration rollback have passed documented tests.
