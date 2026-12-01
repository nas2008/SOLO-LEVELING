import { getEvidenceByQuest } from "./evidenceCore";

const VALIDATION_STORAGE_KEY = "LEVELUP_MISSION_VALIDATION";

export const QUEST_STATES = {
  AVAILABLE: "AVAILABLE",
  ACTIVE: "ACTIVE",
  EVIDENCE_SUBMITTED: "EVIDENCE_SUBMITTED",
  VALIDATION_REQUIRED: "VALIDATION_REQUIRED",
  COMPLETED: "COMPLETED",
};

const DEFAULT_MIN_DURATION_MS = {
  DAILY: 10000,
  SECRET: 15000,
  URGENT: 15000,
  JOB: 15000,
  CUSTOM: 10000,
};

function readValidationStore() {
  try {
    const raw = localStorage.getItem(VALIDATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeValidationStore(store) {
  try {
    localStorage.setItem(VALIDATION_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function makeValidationKey(questId, category = "DAILY") {
  return `${String(category).toUpperCase()}:${String(questId)}`;
}

export function getQuestValidationRecord(questId, category = "DAILY") {
  const store = readValidationStore();
  return store[makeValidationKey(questId, category)] || null;
}

export function startQuestMission(questId, category = "DAILY") {
  const store = readValidationStore();
  const key = makeValidationKey(questId, category);
  const existing = store[key];
  if (existing && existing.status === QUEST_STATES.COMPLETED) {
    return existing;
  }
  if (!existing) {
    store[key] = {
      key,
      questId: String(questId),
      category: String(category).toUpperCase(),
      status: QUEST_STATES.ACTIVE,
      startedAt: Date.now(),
      completedAt: null,
      report: null,
    };
    writeValidationStore(store);
  }
  return store[key];
}

export function isQuestRewarded(questId, category = "DAILY") {
  const record = getQuestValidationRecord(questId, category);
  return record?.status === QUEST_STATES.COMPLETED;
}

export function getRemainingDurationMs(questId, category = "DAILY") {
  const record = getQuestValidationRecord(questId, category);
  const minMs = DEFAULT_MIN_DURATION_MS[String(category).toUpperCase()] ?? 10000;
  if (!record?.startedAt) return minMs;
  const elapsed = Date.now() - record.startedAt;
  return Math.max(0, minMs - elapsed);
}

export function validateAndApproveQuestCompletion({
  questId,
  category = "DAILY",
  questTitle = "",
  reportWork = "",
  reportOutcome = "",
}) {
  const cat = String(category).toUpperCase();
  const key = makeValidationKey(questId, cat);
  const store = readValidationStore();
  const record = store[key] || startQuestMission(questId, cat);

  if (record.status === QUEST_STATES.COMPLETED) {
    return {
      valid: false,
      status: QUEST_STATES.COMPLETED,
      reason: "DUPLICATE REWARD BLOCKED: THIS QUEST HAS ALREADY BEEN VALIDATED AND REWARDED.",
    };
  }

  const evidence = getEvidenceByQuest(questId, cat);
  if (!evidence || (!evidence.imageDataUrl && (!evidence.description || evidence.description.trim().length < 10))) {
    return {
      valid: false,
      status: QUEST_STATES.VALIDATION_REQUIRED,
      reason: "EVIDENCE REQUIRED: ATTACH A PHOTO/SCREENSHOT OR WRITE AT LEAST 10 CHARACTERS IN YOUR EVIDENCE DESCRIPTION.",
    };
  }

  if (!reportWork || reportWork.trim().length < 10) {
    return {
      valid: false,
      status: QUEST_STATES.VALIDATION_REQUIRED,
      reason: "MISSION REPORT INCOMPLETE: EXPLAIN WHAT SPECIFIC WORK YOU COMPLETED (AT LEAST 10 CHARACTERS).",
    };
  }

  if (!reportOutcome || reportOutcome.trim().length < 8) {
    return {
      valid: false,
      status: QUEST_STATES.VALIDATION_REQUIRED,
      reason: "MISSION REPORT INCOMPLETE: PROVIDE YOUR OUTCOME OR KEY TAKEAWAY (AT LEAST 8 CHARACTERS).",
    };
  }

  const remainingMs = getRemainingDurationMs(questId, cat);
  if (remainingMs > 0) {
    const secs = Math.ceil(remainingMs / 1000);
    return {
      valid: false,
      status: QUEST_STATES.ACTIVE,
      reason: `MINIMUM ACTIVE DURATION NOT MET: PLEASE WAIT ${secs}s BEFORE FINALIZING VALIDATION.`,
    };
  }

  store[key] = {
    ...record,
    questTitle: questTitle || record.questTitle || "QUEST",
    status: QUEST_STATES.COMPLETED,
    completedAt: Date.now(),
    report: {
      work: reportWork.trim(),
      outcome: reportOutcome.trim(),
    },
  };
  writeValidationStore(store);

  return {
    valid: true,
    status: QUEST_STATES.COMPLETED,
    record: store[key],
  };
}
