import { supabase } from "../lib/supabaseClient";

const MAX_SNAPSHOT_BYTES = 4.5 * 1024 * 1024; // 4.5 MB safety cap

export function collectLocalLevelUpStorage() {
  const storage = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("LEVELUP_")) {
      storage[key] = localStorage.getItem(key);
    }
  }
  return storage;
}

export function buildCloudSnapshot() {
  const storage = collectLocalLevelUpStorage();
  const snapshot = {
    schemaVersion: 1,
    revision: Date.now(),
    exportedAt: new Date().toISOString(),
    storage,
  };
  const byteSize = new Blob([JSON.stringify(snapshot)]).size;
  if (byteSize > MAX_SNAPSHOT_BYTES) {
    return {
      ok: false,
      error: `SNAPSHOT TOO LARGE (${(byteSize / (1024 * 1024)).toFixed(2)} MB). REMOVE LARGE EVIDENCE IMAGES FIRST.`,
    };
  }
  return { ok: true, snapshot, byteSize };
}

export function restoreCloudSnapshotToLocalStorage(progress) {
  if (!progress || typeof progress !== "object" || progress.schemaVersion !== 1) {
    return { success: false, message: "UNSUPPORTED OR INVALID CLOUD SNAPSHOT VERSION." };
  }
  if (!progress.storage || typeof progress.storage !== "object" || Array.isArray(progress.storage)) {
    return { success: false, message: "INVALID CLOUD SNAPSHOT STORAGE OBJECT." };
  }

  const validEntries = Object.entries(progress.storage).filter(
    ([key, value]) => key.startsWith("LEVELUP_") && typeof value === "string"
  );

  if (validEntries.length === 0) {
    return { success: false, message: "CLOUD SNAPSHOT CONTAINS NO VALID LEVELUP_ KEYS." };
  }

  // Capture current LEVELUP_ keys for atomic rollback
  const backup = collectLocalLevelUpStorage();
  const writtenKeys = [];

  try {
    for (const [key, value] of validEntries) {
      localStorage.setItem(key, value);
      writtenKeys.push(key);
    }
    return { success: true, count: validEntries.length };
  } catch {
    // Roll back only LEVELUP_ keys
    for (const key of writtenKeys) {
      if (Object.prototype.hasOwnProperty.call(backup, key)) {
        localStorage.setItem(key, backup[key]);
      } else {
        localStorage.removeItem(key);
      }
    }
    return {
      success: false,
      message: "FAILED TO WRITE CLOUD SNAPSHOT TO LOCAL STORAGE (QUOTA OR STORAGE ERROR). ORIGINAL DATA PRESERVED.",
    };
  }
}

export async function fetchCloudProgress(userId) {
  if (!userId) return { data: null, error: new Error("Missing user ID") };
  const { data, error } = await supabase
    .from("levelup_progress")
    .select("user_id, progress, updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  return { data, error };
}

export async function uploadInitialCloudProgress(userId) {
  if (!userId) {
    return { success: false, message: "YOU MUST BE SIGNED IN TO UPLOAD PROGRESS." };
  }

  const { data: existing, error: fetchErr } = await fetchCloudProgress(userId);
  if (fetchErr) {
    return { success: false, message: fetchErr.message.toUpperCase() };
  }
  if (existing) {
    return {
      success: false,
      message: "CLOUD PROGRESS ALREADY EXISTS. INITIAL UPLOAD BLOCKED TO PREVENT OVERWRITING.",
    };
  }

  const built = buildCloudSnapshot();
  if (!built.ok) {
    return { success: false, message: built.error };
  }

  if (Object.keys(built.snapshot.storage).length === 0) {
    return { success: false, message: "NO LOCAL LEVELUP PROGRESS FOUND TO UPLOAD." };
  }

  const now = new Date().toISOString();
  const { error: insertErr } = await supabase.from("levelup_progress").insert({
    user_id: userId,
    progress: built.snapshot,
    updated_at: now,
  });

  if (insertErr) {
    if (insertErr.code === "23505" || insertErr.message?.toLowerCase().includes("duplicate")) {
      return {
        success: false,
        message: "CLOUD PROGRESS ALREADY EXISTS (CONCURRENT UPLOAD DETECTED). EXISTING CLOUD DATA PRESERVED.",
      };
    }
    return { success: false, message: insertErr.message.toUpperCase() };
  }

  return { success: true, updatedAt: now };
}

export async function restoreFromCloud(userId) {
  if (!userId) {
    return { success: false, message: "YOU MUST BE SIGNED IN TO RESTORE PROGRESS." };
  }
  const { data, error } = await fetchCloudProgress(userId);
  if (error) {
    return { success: false, message: error.message.toUpperCase() };
  }
  if (!data?.progress) {
    return { success: false, message: "NO CLOUD PROGRESS FOUND FOR THIS ACCOUNT." };
  }
  const res = restoreCloudSnapshotToLocalStorage(data.progress);
  if (!res.success) return res;
  return { success: true, updatedAt: data.updated_at, count: res.count };
}
