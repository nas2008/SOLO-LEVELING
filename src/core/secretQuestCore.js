// ========================================
// LEVELUP SECRET QUEST CORE
// Version 2.0.0 — Synchronized with Shadow Manager
// ========================================

import { getLocalToday } from "./dateUtils";
import { completeQuest } from "./systemCore";
import { recordQuestCompletion } from "./questLogCore";
import { pushNotification } from "./notificationCore";
import { checkAndNotifyAchievements } from "./achievementsCore";
import { incrementDifficultQuestCount, getShadowById } from "./shadowCore";

const STORAGE_KEY = "LEVELUP_SECRET_QUEST_STATE";
const SECRET_PASSWORD = "SYSTEM";

// Volatile in-memory session unlock state (NEVER persisted to localStorage/sessionStorage)
let inMemorySecretUnlocked = false;

const defaultSecretState = {
  version: "2.0.0",
  unlocked: false,
  activeDate: null,
  completed: false,
  currentQuest: null,
  targetShadowId: null, // References Central Shadow Database (e.g., 'bellion' or 'igris')
};

/**
 * Secret Quests tied directly to Central Shadow Database targets.
 * Completing these satisfies critical requirements for rare Shadows (e.g. Bellion).
 */
const SECRET_QUESTS = [
  {
    id: "secret_001",
    title: "SILENT DISCIPLINE",
    description: "Complete one critical deep work block without using your phone for distraction.",
    type: "DISCIPLINE",
    xpReward: 100,
    targetShadowId: "iron",
  },
  {
    id: "secret_002",
    title: "WILL OF THE HUNTER",
    description: "When you feel like quitting a difficult task, push through for 15 additional focused minutes.",
    type: "SELF-CONTROL",
    xpReward: 120,
    targetShadowId: "kaisel",
  },
  {
    id: "secret_003",
    title: "MONARCH SILENCE",
    description: "Execute 45 minutes of continuous high-intensity concentration with zero digital distractions.",
    type: "FOCUS",
    xpReward: 150,
    targetShadowId: "igris",
  },
  {
    id: "secret_004",
    title: "ABSOLUTE RESOLVE",
    description: "Conquer a long-postponed critical task before engaging in any entertainment today.",
    type: "DISCIPLINE",
    xpReward: 180,
    targetShadowId: "beru",
  },
  {
    id: "secret_005",
    title: "GRAND MARSHAL OVERRIDE",
    description: "Master today's hardest obstacle with absolute focus. Required to unlock Grand Marshal Bellion.",
    type: "WILLPOWER",
    xpReward: 250,
    targetShadowId: "bellion",
  },
];

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultSecretState);
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(defaultSecretState),
      ...parsed,
      unlocked: inMemorySecretUnlocked,
    };
  } catch (error) {
    console.error("SECRET QUEST LOAD ERROR:", error);
    return structuredClone(defaultSecretState);
  }
}

function saveState(state) {
  try {
    const persistentState = {
      ...state,
      unlocked: false,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentState));
  } catch (error) {
    console.error("SECRET QUEST SAVE ERROR:", error);
  }
}

let state = loadState();

export function reloadSecretQuest() {
  state = loadState();
  return getSecretQuestState();
}

export function getSecretQuestState() {
  const today = getLocalToday();

  if (state.activeDate !== today) {
    state.activeDate = today;
    state.completed = false;

    // Deterministically pick today's secret quest based on date hash
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
      hash = (hash << 5) - hash + today.charCodeAt(i);
      hash |= 0;
    }
    const index = Math.abs(hash) % SECRET_QUESTS.length;
    state.currentQuest = SECRET_QUESTS[index];
    state.targetShadowId = state.currentQuest.targetShadowId;

    saveState(state);
  }

  // Retrieve current target shadow info from Central Shadow Database
  const targetShadow = state.targetShadowId ? getShadowById(state.targetShadowId) : null;

  return {
    ...structuredClone(state),
    unlocked: inMemorySecretUnlocked,
    targetShadow,
  };
}

export function unlockSecretQuest(enteredPassword) {
  if (!enteredPassword || enteredPassword.trim() === "") {
    return {
      success: false,
      message: "PASSWORD CANNOT BE EMPTY.",
      state: getSecretQuestState(),
    };
  }

  if (enteredPassword.trim().toUpperCase() !== SECRET_PASSWORD) {
    return {
      success: false,
      message: "ACCESS DENIED. INVALID PASSWORD.",
      state: getSecretQuestState(),
    };
  }

  inMemorySecretUnlocked = true;

  return {
    success: true,
    message: "AUTHORIZATION GRANTED. SYSTEM ONLINE.",
    state: getSecretQuestState(),
  };
}

export function completeSecretQuest() {
  if (!inMemorySecretUnlocked) {
    return {
      success: false,
      message: "SECRET QUEST IS LOCKED.",
    };
  }

  if (state.completed) {
    return {
      success: false,
      message: "SECRET QUEST ALREADY COMPLETED.",
      state: getSecretQuestState(),
    };
  }

  const quest = state.currentQuest;
  if (!quest) {
    return {
      success: false,
      message: "SECRET QUEST DATA NOT FOUND.",
    };
  }

  state.completed = true;
  saveState(state);

  // Increment completed secret quests count
  const secretCount = Number(localStorage.getItem("LEVELUP_SECRET_COMPLETED_COUNT") || 0) + 1;
  localStorage.setItem("LEVELUP_SECRET_COMPLETED_COUNT", String(secretCount));

  // Count as a difficult quest
  incrementDifficultQuestCount();

  const xpResult = completeQuest(quest.xpReward, 50);

  const targetShadow = getShadowById(quest.targetShadowId);

  recordQuestCompletion({
    id: `secret-${quest.id}`,
    type: "SECRET",
    title: quest.title,
    description: quest.description,
    xp: quest.xpReward,
    coins: 50,
    rewardLabel: targetShadow ? `Progress: ${targetShadow.name}` : `+${quest.xpReward} XP`,
  });

  pushNotification(
    "QUEST",
    "SECRET QUEST CLEARED",
    `Objective complete! Secret requirement satisfied for: ${targetShadow?.name || "Shadow Army"}`
  );

  checkAndNotifyAchievements();

  return {
    success: true,
    message: "SECRET QUEST COMPLETE. SHADOW PROGRESSION RECORDED.",
    xpReward: quest.xpReward,
    targetShadow,
    levelUp: xpResult.levelUp,
    state: getSecretQuestState(),
  };
}

export function resetSecretQuest() {
  inMemorySecretUnlocked = false;
  state = structuredClone(defaultSecretState);
  saveState(state);
  return getSecretQuestState();
}

export function lockSecretQuest() {
  inMemorySecretUnlocked = false;
}

export function getSecretQuestPassword() {
  return SECRET_PASSWORD;
}

export function getSecretQuestDatabase() {
  return structuredClone(SECRET_QUESTS);
}
