# DK File Store Pro — Phase 1 Storage Test

1. Open the repository folder in VS Code.
2. Start Live Server from the repository root.
3. Open `tests/storage-smoke.html`.
4. Select **Run Storage Tests**.
5. Confirm each result shows PASS.

The smoke test creates a temporary test record and sync-queue item in the dedicated `dk-file-store-pro` IndexedDB database, then removes them. It does not touch the legacy localStorage records and does not contact Supabase.

For camera features, use localhost or HTTPS. This test does not require camera permission.
