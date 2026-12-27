# DK File Store Pro — Phase 1 Storage Test

1. Open the repository folder in VS Code.
2. Start Live Server from the repository root.
3. Open `tests/storage-smoke.html`.
4. Select **Run Storage Tests**.
5. Confirm each result shows PASS.

The browser smoke test covers:
- IndexedDB database open.
- Production record write/read.
- File Blob write/read.
- Complaint write/read.
- Sync queue enqueue and pending-job lookup.
- Record count.
- Cleanup of temporary test records.

The test creates temporary entries in the dedicated `dk-file-store-pro` IndexedDB database and removes them afterward. It does not touch the legacy localStorage records and does not contact Supabase.

Run this test in a modern browser using localhost or HTTPS. Camera permission is not required. The test has been expanded in source, but it still needs to be executed in a browser and its PASS results confirmed before this layer is considered verified.
