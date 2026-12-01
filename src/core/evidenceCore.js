const EVIDENCE_STORAGE_KEY = "LEVELUP_MISSION_EVIDENCE";

function readStore() {
  try {
    const raw = localStorage.getItem(EVIDENCE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStore(store) {
  try {
    localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(store));
    return { success: true };
  } catch {
    return { success: false, message: "STORAGE LIMIT REACHED. TRY A SMALLER IMAGE OR TEXT-ONLY EVIDENCE." };
  }
}

export function makeEvidenceKey(questId, category = "DAILY") {
  return `${String(category).toUpperCase()}:${String(questId)}`;
}

export function getAllEvidence() {
  const store = readStore();
  return Object.values(store).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
}

export function getEvidenceByQuest(questId, category = "DAILY") {
  const store = readStore();
  return store[makeEvidenceKey(questId, category)] || null;
}

export function saveEvidence({ questId, questTitle, category = "DAILY", description = "", imageDataUrl = null }) {
  const store = readStore();
  const key = makeEvidenceKey(questId, category);
  const entry = {
    key,
    questId: String(questId),
    questTitle: questTitle || "UNKNOWN QUEST",
    category: String(category).toUpperCase(),
    description: description.trim(),
    imageDataUrl: imageDataUrl || null,
    status: "SUBMITTED",
    submittedAt: new Date().toISOString(),
  };
  store[key] = entry;
  const res = writeStore(store);
  return res.success ? { success: true, entry } : res;
}

export function deleteEvidence(questId, category = "DAILY") {
  const store = readStore();
  const key = makeEvidenceKey(questId, category);
  delete store[key];
  writeStore(store);
}

export function compressImageFile(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
