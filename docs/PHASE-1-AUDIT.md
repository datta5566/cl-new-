# DK File Store Pro — Phase 1 Audit Baseline

Date: 2026-12-25
Repository: https://github.com/datta5566/cl-new-
Baseline branch: main
Working branch: phase-1/audit-baseline

## 1. Current application scope

The current static web application includes:
- KN1 to KN30 dashboard
- Separate 1st Shift and 2nd Shift records
- Manual barcode entry and camera barcode scanning
- Optional file upload
- Local browser storage
- Excel export
- Customer complaint capture and barcode traceability

## 2. Confirmed architecture from repository inspection

- Frontend: HTML, CSS and browser JavaScript
- Main page: index.html
- Main record logic: js/app.js
- Complaint workflow: js/complaints.js
- Styling: css/style.css and css/complaints.css
- Scanner library: html5-qrcode loaded from a CDN
- Excel library: SheetJS loaded from a CDN
- Persistence: browser localStorage (production and complaint records use separate keys)
- Current hosting: GitHub Pages (static frontend)

## 3. Risks and gaps to validate

### Critical before multi-device production
1. Records are browser-local; no central database or cross-device synchronization.
2. Browser storage is not a reliable backup or secure document repository.
3. No authenticated named-user access and no role-based permissions are visible in the current application.
4. No complete immutable audit trail for create, update and delete actions.
5. No tested central backup and restore process.

### Data integrity and workflow
6. Production records and complaints are stored separately; relationship integrity needs a central data model.
7. Complaint tracing currently returns the first matching barcode record; duplicate or historical matches need a clear selection/history workflow.
8. Duplicate barcode detection currently needs a business-rule decision: global uniqueness or uniqueness within a KN + shift + batch scope.
9. Manual and scanner save paths need consistent validation and error handling.
10. File uploads need explicit allowed type, maximum size, integrity checks and safe download behavior.
11. localStorage quota failures and corrupted/legacy data migration need explicit handling.
12. A scanned barcode is not yet represented as a durable server-side link to a stored document/batch.

### Reliability, testing and operations
13. Camera scanning depends on browser permission and a secure context (HTTPS or localhost), and the CDN library must load successfully.
14. Automated tests need to cover KN selection, both shifts, duplicate behavior, upload, scanner failure, export, complaints, deletion and mobile layouts.
15. GitHub Pages deploys static assets only; secrets and privileged database keys must never be placed in browser code.
16. Existing CI/security checks need review and expansion into meaningful unit, integration and browser tests.

## 4. Production target architecture (proposed)

- Frontend: retain and progressively modernize the existing responsive web app.
- Backend: Supabase PostgreSQL, Auth and Storage.
- Authorization: role-based access (operator, quality officer, admin) enforced by database Row Level Security, not only hidden UI controls.
- Data model: units, shifts, batches, production records, stored files, complaints, trace links, profiles/roles and audit events.
- Storage: private buckets with authenticated access and signed download URLs.
- Operations: migration plan, backup/restore drill, monitoring, error handling and documented release procedure.
- Hosting: static frontend hosting is acceptable when Supabase is the secured backend.

## 5. First implementation sequence

1. Preserve main and complete baseline audit.
2. Confirm current Supabase project and inspect existing schema before any database changes.
3. Define data model and access matrix.
4. Build and test migrations on a development environment.
5. Add authentication and role-based authorization.
6. Add central records and private file storage.
7. Migrate existing local data with preview, validation, duplicate report and rollback/export.
8. Add audit history, backups and restore test.
9. Run automated browser and mobile tests.
10. Release only after acceptance checks pass.

## 6. Safety rules for contributors and AI coding tools

- Do not modify main directly; use a feature branch and pull request.
- Do not delete or overwrite existing user data during development.
- Do not run destructive database migrations without an explicit reviewed plan and backup.
- Never commit .env files, service-role keys, access tokens or customer documents.
- Never expose Supabase service-role credentials in frontend code.
- Preserve current features unless a replacement has passed tests.
- Report changed files, tests run, test results and known limitations with every task.

## 7. Open decisions

- Which existing Supabase project should be reused?
- Confirm the exact roles and permissions for operator, quality officer and admin.
- Decide barcode uniqueness scope and duplicate-resolution behavior.
- Define allowed file types and maximum file size.
- Confirm whether users need to access records across all KN units or only assigned units.

This document is an initial repository-based audit baseline, not a complete penetration test or production certification.
