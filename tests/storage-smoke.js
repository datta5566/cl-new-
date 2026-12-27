(function () {
  "use strict";

  const button = document.getElementById("runTests");
  const results = document.getElementById("results");
  let failures = 0;

  function report(name, ok, detail) {
    const li = document.createElement("li");
    li.className = ok ? "ok" : "bad";
    li.textContent = (ok ? "PASS — " : "FAIL — ") + name + (detail ? " (" + detail + ")" : "");
    results.appendChild(li);
  }

  async function check(name, operation) {
    try {
      const detail = await operation();
      report(name, true, detail || "");
      return true;
    } catch (error) {
      failures += 1;
      report(name, false, error && error.message ? error.message : String(error));
      return false;
    }
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    results.replaceChildren();
    failures = 0;

    const suffix = Date.now() + "-" + Math.random().toString(16).slice(2);
    const recordId = "smoke-record-" + suffix;
    const fileId = "smoke-file-" + suffix;
    const complaintId = "smoke-complaint-" + suffix;
    let queueId = "";

    try {
      await check("Database opens", async () => {
        await window.DKStore.open();
        return "IndexedDB ready";
      });

      await check("Production record write/read", async () => {
        const record = {
          id: recordId,
          unit: "KN1",
          shift: "1st Shift",
          barcode: "TEST-" + suffix,
          batchName: "Smoke Test Batch",
          createdAt: new Date().toISOString()
        };
        await window.DKStore.put("records", record);
        const saved = await window.DKStore.get("records", recordId);
        if (!saved || saved.barcode !== record.barcode) throw new Error("Saved record did not match.");
      });

      await check("File Blob write/read", async () => {
        const blob = new Blob(["DK File Store Pro test"], { type: "text/plain" });
        await window.DKStore.put("files", {
          id: fileId,
          fileName: "storage-smoke.txt",
          mimeType: "text/plain",
          size: blob.size,
          blob
        });
        const saved = await window.DKStore.get("files", fileId);
        if (!saved || !saved.blob || saved.blob.size !== blob.size) {
          throw new Error("Stored file Blob did not match.");
        }
      });

      await check("Complaint write/read", async () => {
        await window.DKStore.put("complaints", {
          id: complaintId,
          complaintNo: "SMOKE-" + suffix,
          barcode: "TEST-" + suffix,
          createdAt: new Date().toISOString()
        });
        const saved = await window.DKStore.get("complaints", complaintId);
        if (!saved || saved.barcode !== "TEST-" + suffix) {
          throw new Error("Saved complaint did not match.");
        }
      });

      await check("Sync queue enqueue and pending lookup", async () => {
        const queued = await window.DKStore.enqueueSync({
          entity: "record",
          entityId: recordId,
          operation: "upsert",
          payload: { id: recordId }
        });
        queueId = queued.id;
        const pending = await window.DKStore.getPendingSyncJobs();
        if (!pending.some(job => job.id === queueId)) {
          throw new Error("Queued job was not returned as pending.");
        }
      });

      await check("Record count API", async () => {
        const count = await window.DKStore.count("records");
        if (count < 1) throw new Error("Expected at least one test record.");
        return "count=" + count;
      });
    } finally {
      const cleanup = [
        ["records", recordId],
        ["files", fileId],
        ["complaints", complaintId]
      ];
      if (queueId) cleanup.push(["syncQueue", queueId]);

      for (const [store, id] of cleanup) {
        await check("Cleanup " + store, async () => {
          await window.DKStore.remove(store, id);
          const remaining = await window.DKStore.get(store, id);
          if (remaining) throw new Error("Test data remains in " + store + ".");
        });
      }

      button.disabled = false;
      report("Test run finished", failures === 0, failures === 0 ? "All checks passed; no cloud sync was attempted" : failures + " check(s) failed; no cloud sync was attempted");
    }
  });
})();
