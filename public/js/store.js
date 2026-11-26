"use strict";
const DATA_KEY = "hisaab.data";
const PENDING_KEY = "hisaab.pending";
const BROKEN_KEY = "hisaab.broken";
let data = emptyData();
let pendingChanges = 0;
let storageOk = true;
function loadData() {
    try {
        const raw = localStorage.getItem(DATA_KEY);
        if (raw !== null) {
            const parsed = parseData(raw);
            if (parsed)
                data = parsed;
            else
                localStorage.setItem(BROKEN_KEY, raw);
        }
        pendingChanges = Number(localStorage.getItem(PENDING_KEY)) || 0;
    }
    catch {
        storageOk = false;
    }
}
function persist() {
    try {
        localStorage.setItem(DATA_KEY, JSON.stringify(data));
        localStorage.setItem(PENDING_KEY, String(pendingChanges));
        storageOk = true;
    }
    catch {
        storageOk = false;
    }
}
function commit() {
    pendingChanges += 1;
    persist();
}
function downloadBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
        `_${pad(now.getHours())}-${pad(now.getMinutes())}`;
    link.href = url;
    link.download = `hisaab-backup-${stamp}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    pendingChanges = 0;
    persist();
}
