# DK File Store Pro — Phase 1 Implementation Plan

Date: 2026-12-27
Repository: datta5566/cl-new-
Working branch: phase-1/audit-baseline
Status: Active development plan

## 1. Objective

Evolve the existing KN1–KN30 File Store into a reliable offline-first unit file and barcode traceability system without losing or silently changing existing browser data.

The current application remains the reference implementation until each replacement workflow passes regression tests.

## 2. Verified current application behavior

The current frontend includes:
- KN1–KN30 unit selection.
- Separate 1st Shift and 2nd Shift records.
- Manual barcode entry and continuous camera scanning.
- Optional file upload.
- Browser localStorage persistence for production records.
- Excel exports for all records, current unit and shift.
- Customer complaint capture and barcode traceability.
- Dark responsive HTML/CSS/JavaScript interface.

Current production storage key: `FILE_STORE_PRO_RECORDS_V2`.
Legacy production keys: `FILE_STORE_PRO_RECORDS_V1`, `DK_FILE_STORE_PRO_RECORDS_V1`.
Complaint storage key: `FILE_STORE_PRO_COMPLAINTS_V1`.

Important: production records and complaint records are currently stored separately in localStorage.

## 3. Work already added to this branch

- `docs/PHASE-1-AUDIT.md`: baseline risks and scope.
- `docs/ARCHITECTURE.md`: offline-first architecture and security direction.
- `js/storage.js`: additive IndexedDB foundation.
- `tests/storage-smoke.html` and `tests/storage-smoke.js`: manual browser smoke test.
- `tests/README.md`: instructions for running the smoke test.

The IndexedDB layer is not yet wired into the production UI. Existing localStorage data has not been migrated or deleted.

## 4. Implementation sequence

### Phase 1A — Protect and understand existing data
1. Keep the current production app and main branch unchanged.
2. Capture representative legacy record shapes from both production and complaint data.
3. Define export/backup format before any migration.
4. Confirm whether duplicate barcodes are allowed across units, shifts or batches.
5. Define file type and maximum upload size policy.

Exit criteria: legacy data shape documented; backup and restore approach reviewed; no existing record changed.

### Phase 1B — Complete local database layer
1. Test IndexedDB open, CRUD, queue operations and browser reload persistence.
2. Add indexes needed for unit, shift, barcode, batch and creation date searches.
3. Add atomic helpers for saving a record and its pending sync job together.
4. Add safe migration with dry-run preview, counts and validation.
5. Make migration idempotent so re-running it cannot duplicate records.
6. Keep original localStorage keys untouched until explicit verification and user-approved retirement.

Exit criteria: migration test passes against copied sample data; record counts and key fields reconcile; rollback path documented.

### Phase 1C — Integrate the existing UI
1. Add a storage adapter boundary to the current app.
2. Move read/write operations behind the adapter without changing the screen workflow.
3. Preserve KN1–KN30, both shifts, barcode scanning, manual entry, file viewing/download, complaints and Excel exports.
4. Show clear storage errors and save status.
5. Add search/filter and duplicate match handling only after business rules are confirmed.

Exit criteria: all existing workflows pass regression checks using IndexedDB and legacy data remains recoverable.

### Phase 1D — Cloud readiness
1. Confirm the exact Supabase development project.
2. Inspect its existing schema read-only.
3. Propose tables, constraints, indexes, roles, RLS and private storage policies.
4. Review and approve SQL migration before applying it.
5. Keep service-role credentials out of browser code.

Exit criteria: approved schema and security policies tested in a non-production project.

### Phase 1E — Sync and release
1. Implement authenticated sync with idempotency and retry.
2. Add pending/synced/failed indicators and conflict handling.
3. Test two-device synchronization and offline recovery.
4. Test access isolation, file permissions, backup and restore.
5. Release only after documented acceptance tests pass.

## 5. Proposed local data shape

Production record (normalized target):
- id: stable UUID
- unit: KN1 through KN30
- shift: 1st Shift or 2nd Shift
- barcode: normalized string or null
- batchName: string
- fileId: optional reference to a file record
- createdAt, updatedAt: ISO timestamps
- deletedAt: nullable soft-delete timestamp
- localRevision: integer
- syncStatus: pending, synced or failed

File record:
- id: stable UUID
- recordId: optional linked production record
- fileName, mimeType, size
- blob: local file bytes in IndexedDB
- checksum: optional integrity hash
- createdAt

Complaint record:
- id: stable UUID
- complaintNo, customerName, barcode, partName, defect
- foundAt, suspectedUnit, remark
- trace references: zero or more matching production record IDs
- createdAt, updatedAt, deletedAt, syncStatus

These are target shapes, not a migration script. Exact mapping must be validated against actual legacy data before implementation.

## 6. Safety and data protection rules

- Never clear or overwrite the old localStorage keys during development.
- Never run migration against live user data without backup and preview.
- Do not silently discard records with missing or unexpected fields.
- Do not treat a successful local write as proof of cloud synchronization.
- Do not expose private files or privileged keys.
- Do not deploy an untested migration as the production site.
- Any destructive action must require explicit confirmation and a recoverable backup.

## 7. Immediate next engineering task

Complete Phase 1A/1B groundwork:
- document the exact legacy record schema from code paths;
- improve IndexedDB tests to cover persistence, files, complaints and queue state;
- design a dry-run migration report;
- run tests in a browser before connecting the new storage to the live UI.

## 8. Open decisions requiring business confirmation

1. Is a barcode globally unique, or can the same barcode exist in different units/shifts/batches?
2. Can one barcode be linked to more than one file or batch?
3. Which file types are permitted, and what is the maximum file size?
4. Which user roles are required (Admin, Quality, Unit Operator, Viewer)?
5. Should complaint tracing show all matches and let the user select the correct production record?

## 9. Current release status

Development only. IndexedDB foundation and smoke-test page have been committed, but browser execution, UI integration, cloud connection, migration and production acceptance are not yet complete.
