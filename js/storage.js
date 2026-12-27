/**
 * DK File Store Pro — IndexedDB storage foundation.
 * Pure browser JavaScript; no framework and no cloud credentials.
 *
 * This module is intentionally additive in Phase 1. Existing app flows are
 * not switched over until the legacy-data migration and regression tests exist.
 */
(function (global) {
  "use strict";

  const DB_NAME = "dk-file-store-pro";
  const DB_VERSION = 1;
  const STORES = ["records", "files", "complaints", "syncQueue", "settings"];

  let databasePromise;

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IndexedDB request failed."));
    });
  }

  function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed."));
      transaction.onabort = () => reject(transaction.error || new Error("IndexedDB transaction aborted."));
    });
  }

  function openDatabase() {
    if (!("indexedDB" in global)) {
      return Promise.reject(new Error("This browser does not support IndexedDB."));
    }
    if (databasePromise) return databasePromise;

    databasePromise = new Promise((resolve, reject) => {
      const request = global.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) {
            const options = name === "settings" ? { keyPath: "key" } : { keyPath: "id" };
            const store = db.createObjectStore(name, options);
            if (name === "syncQueue") {
              store.createIndex("byStatus", "status", { unique: false });
              store.createIndex("byCreatedAt", "createdAt", { unique: false });
            }
          }
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          databasePromise = undefined;
        };
        resolve(db);
      };
      request.onerror = () => {
        databasePromise = undefined;
        reject(request.error || new Error("Unable to open local database."));
      };
      request.onblocked = () => {
        reject(new Error("Database upgrade is blocked. Close other DK File Store Pro tabs and retry."));
      };
    });

    return databasePromise;
  }

  async function withStore(storeName, mode, operation) {
    if (!STORES.includes(storeName)) throw new Error("Unknown local data store.");
    const db = await openDatabase();
    const tx = db.transaction(storeName, mode);
    const done = transactionDone(tx);
    let result;
    try {
      result = await operation(tx.objectStore(storeName));
      await done;
      return result;
    } catch (error) {
      try { tx.abort(); } catch (_) { /* transaction may already be closed */ }
      throw error;
    }
  }

  async function put(storeName, value) {
    if (!value || typeof value !== "object") throw new TypeError("A data object is required.");
    return withStore(storeName, "readwrite", store => requestResult(store.put(value)));
  }

  async function get(storeName, id) {
    return withStore(storeName, "readonly", store => requestResult(store.get(id)));
  }

  async function getAll(storeName) {
    return withStore(storeName, "readonly", store => requestResult(store.getAll()));
  }

  async function remove(storeName, id) {
    return withStore(storeName, "readwrite", store => requestResult(store.delete(id)));
  }

  async function count(storeName) {
    return withStore(storeName, "readonly", store => requestResult(store.count()));
  }

  async function enqueueSync(job) {
    const item = {
      ...job,
      id: job.id || (global.crypto && global.crypto.randomUUID
        ? global.crypto.randomUUID()
        : "sync-" + Date.now() + "-" + Math.random().toString(16).slice(2)),
      status: "pending",
      attempts: 0,
      createdAt: new Date().toISOString()
    };
    await put("syncQueue", item);
    return item;
  }

  async function getPendingSyncJobs() {
    const jobs = await getAll("syncQueue");
    return jobs
      .filter(job => job.status === "pending" || job.status === "failed")
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }

  global.DKStore = Object.freeze({
    open: openDatabase,
    put,
    get,
    getAll,
    remove,
    count,
    enqueueSync,
    getPendingSyncJobs,
    stores: STORES.slice()
  });
})(window);
