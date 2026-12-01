// ==========================================
// LEVELUP SHADOW ARMY CORE SYSTEM
// Version: 2.0.0 — Rare & Multi-Condition
// ==========================================

import { SHADOW_DEFINITIONS } from "../data/shadowConfig";
import { getSystemState, setConsistency } from "./systemCore";
import { getConsistencyState } from "./consistencyCore";
import { pushNotification } from "./notificationCore";
import { playSystemSound } from "./settingsCore";
import { getQuestHistory } from "./questLogCore";

const STORAGE_SHADOW_STATE_KEY = "LEVELUP_SHADOW_STATE";
const STORAGE_SHADOW_SHOWN_ACQUISITION_KEY = "LEVELUP_SHADOW_SHOWN_ACQUISITION";
const ACTIVE_BUFFS_KEY = "LEVELUP_SHADOW_ACTIVE_BUFFS";
const SPLIT_QUEST_KEY = "LEVELUP_SPLIT_QUEST_STATE";
const PROTECTED_STREAK_KEY = "LEVELUP_PROTECTED_STREAK_STATE";
const DIFFICULT_QUEST_COUNTER_KEY = "LEVELUP_DIFFICULT_QUESTS_COUNT";

/**
 * Track and get difficult/high-effort quest counts:
 * Difficult quests are:
 * - Urgent Quests (High or Critical)
 * - Secret Quests
 * - Job Quests
 * - Gym/Exercise workouts in Daily Quests
 */
export function getDifficultQuestsCount() {
  try {
    const direct = Number(localStorage.getItem(DIFFICULT_QUEST_COUNTER_KEY));
    if (!isNaN(direct) && direct > 0) return direct;

    // Fallback: derive from quest history
    const history = getQuestHistory();
    const count = history.filter((q) => {
      const type = (q.type || "").toUpperCase();
      const title = (q.title || "").toUpperCase();
      return (
        type === "URGENT" ||
        type === "JOB" ||
        type === "SECRET" ||
        title.includes("EXERCISE") ||
        title.includes("WORKOUT") ||
        title.includes("CODING")
      );
    }).length;
    return count;
  } catch {
    return 0;
  }
}

export function incrementDifficultQuestCount() {
  try {
    const current = getDifficultQuestsCount();
    const updated = current + 1;
    localStorage.setItem(DIFFICULT_QUEST_COUNTER_KEY, String(updated));
    return updated;
  } catch (e) {
    console.error("Failed to increment difficult quests:", e);
    return 1;
  }
}

/**
 * Default persistent shadow state structure:
 * {
 *   shadows: {
 *     [shadowId]: {
 *       unlocked: boolean,
 *       unlockedAt: ISO string | null,
 *       lastUsedAt: timestamp in ms | null,
 *       timesUsed: number
 *     }
 *   }
 * }
 */
function getDefaultState() {
  const initialShadows = {};
  SHADOW_DEFINITIONS.forEach((s) => {
    initialShadows[s.id] = {
      unlocked: false,
      unlockedAt: null,
      lastUsedAt: null,
      timesUsed: 0,
    };
  });
  return { shadows: initialShadows };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_SHADOW_STATE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const state = getDefaultState();
    if (parsed && parsed.shadows) {
      Object.keys(parsed.shadows).forEach((id) => {
        if (state.shadows[id]) {
          state.shadows[id] = {
            ...state.shadows[id],
            ...parsed.shadows[id],
          };
        }
      });
    }
    return state;
  } catch (err) {
    console.error("Failed to load Shadow state:", err);
    return getDefaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_SHADOW_STATE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save Shadow state:", err);
  }
}

/**
 * Active Buffs State (XP multiplier, Coin multiplier)
 */
function getActiveBuffs() {
  try {
    const raw = localStorage.getItem(ACTIVE_BUFFS_KEY);
    return raw ? JSON.parse(raw) : { xpMultiplier: 1, coinMultiplier: 1, activeSource: null };
  } catch {
    return { xpMultiplier: 1, coinMultiplier: 1, activeSource: null };
  }
}

function setActiveBuffs(buffs) {
  try {
    localStorage.setItem(ACTIVE_BUFFS_KEY, JSON.stringify(buffs));
  } catch (err) {
    console.error("Failed to save active buffs:", err);
  }
}

export function clearActiveBuffs() {
  localStorage.removeItem(ACTIVE_BUFFS_KEY);
}

/**
 * Checks all conditions for a Shadow definition against player statistics
 */
export function evaluateRequirements(def, stats, unlockedAchievements = []) {
  const req = def.unlockRequirements || {};
  const achSet = new Set(unlockedAchievements);

  const levelOk = (stats.level || 0) >= (req.requiredLevel || 0);
  const questsOk = (stats.totalQuestsCompleted || 0) >= (req.requiredCompletedQuests || 0);
  const diffQuestsOk = (stats.difficultQuestsCount || 0) >= (req.requiredDifficultQuests || 0);
  const streakOk = (stats.currentStreak || 0) >= (req.requiredConsistency || 0) || (stats.bestStreak || 0) >= (req.requiredConsistency || 0);

  const reqAchs = req.requiredAchievements || [];
  const achsOk = reqAchs.every((achId) => achSet.has(achId));

  let specialOk = true;
  if (req.requiredSpecialQuest === "SECRET_QUEST_CLEAR") {
    specialOk = (stats.secretQuestsCompleted || 0) >= 1;
  }

  const allSatisfied = levelOk && questsOk && diffQuestsOk && streakOk && achsOk && specialOk;

  return {
    allSatisfied,
    details: {
      level: { current: stats.level || 0, target: req.requiredLevel || 0, ok: levelOk },
      quests: { current: stats.totalQuestsCompleted || 0, target: req.requiredCompletedQuests || 0, ok: questsOk },
      difficultQuests: { current: stats.difficultQuestsCount || 0, target: req.requiredDifficultQuests || 0, ok: diffQuestsOk },
      consistency: { current: stats.currentStreak || 0, target: req.requiredConsistency || 0, ok: streakOk },
      achievements: { ok: achsOk, required: reqAchs },
      special: { ok: specialOk, required: req.requiredSpecialQuest || null },
    },
  };
}

/**
 * Returns merged definitions and dynamic state for all shadows with progress
 */
export function getAllShadows() {
  const state = loadState();
  const now = Date.now();
  const system = getSystemState();
  const consistency = getConsistencyState();
  const diffQuests = getDifficultQuestsCount();

  let unlockedAchievements = [];
  try {
    const raw = localStorage.getItem("LEVELUP_UNLOCKED_ACHIEVEMENTS");
    unlockedAchievements = raw ? JSON.parse(raw) : [];
  } catch {
    unlockedAchievements = [];
  }

  const stats = {
    level: system.player.level,
    totalQuestsCompleted: system.player.totalQuestsCompleted || 0,
    difficultQuestsCount: diffQuests,
    currentStreak: consistency.currentStreak || 0,
    bestStreak: consistency.bestStreak || 0,
    secretQuestsCompleted: Number(localStorage.getItem("LEVELUP_SECRET_COMPLETED_COUNT") || 0),
  };

  return SHADOW_DEFINITIONS.map((def) => {
    const dynamic = state.shadows[def.id] || {
      unlocked: false,
      unlockedAt: null,
      lastUsedAt: null,
      timesUsed: 0,
    };

    const lastUsed = dynamic.lastUsedAt ? Number(dynamic.lastUsedAt) : null;
    let onCooldown = false;
    let remainingCooldownMs = 0;

    if (lastUsed) {
      const elapsed = now - lastUsed;
      if (elapsed < def.cooldown) {
        onCooldown = true;
        remainingCooldownMs = def.cooldown - elapsed;
      }
    }

    const evaluation = evaluateRequirements(def, stats, unlockedAchievements);

    return {
      ...def,
      unlocked: dynamic.unlocked,
      unlockedAt: dynamic.unlockedAt,
      lastUsedAt: dynamic.lastUsedAt,
      timesUsed: dynamic.timesUsed || 0,
      onCooldown,
      remainingCooldownMs,
      isAvailable: dynamic.unlocked && !onCooldown,
      progress: evaluation.details,
      allRequirementsMet: evaluation.allSatisfied,
    };
  });
}

export function getShadowById(id) {
  const all = getAllShadows();
  return all.find((s) => s.id === id) || null;
}

/**
 * Format remaining ms into human-readable e.g. "6D 23H" or "02:45:10"
 */
export function formatRemainingCooldown(ms) {
  if (ms <= 0) return "READY";
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const remHours = hours % 24;
    return `${days}D ${remHours}H`;
  }
  if (hours > 0) {
    const remMins = minutes % 60;
    return `${hours}H ${remMins}M`;
  }
  const remSecs = seconds % 60;
  return `${minutes}M ${remSecs}S`;
}

/**
 * Check progression milestones and unlock eligible shadows.
 * Only unlocks when ALL multi-tier conditions are fully met!
 */
export function evaluateShadowUnlocks(customStats = null) {
  const system = getSystemState();
  const consistency = getConsistencyState();
  const state = loadState();
  const diffQuests = getDifficultQuestsCount();

  let unlockedAchievements = [];
  try {
    const raw = localStorage.getItem("LEVELUP_UNLOCKED_ACHIEVEMENTS");
    unlockedAchievements = raw ? JSON.parse(raw) : [];
  } catch {
    unlockedAchievements = [];
  }

  const stats = customStats || {
    level: system.player.level,
    rank: system.player.rank || system.player.hunterRank || "E",
    totalQuestsCompleted: system.player.totalQuestsCompleted || 0,
    difficultQuestsCount: diffQuests,
    totalCoinsEarned: system.player.totalCoinsEarned || system.player.coins || 0,
    coins: system.player.coins || 0,
    currentStreak: consistency.currentStreak || 0,
    bestStreak: consistency.bestStreak || 0,
    secretQuestsCompleted: Number(localStorage.getItem("LEVELUP_SECRET_COMPLETED_COUNT") || 0),
  };

  const newlyUnlocked = [];
  let stateModified = false;

  let shownAcquisitions = [];
  try {
    const raw = localStorage.getItem(STORAGE_SHADOW_SHOWN_ACQUISITION_KEY);
    shownAcquisitions = raw ? JSON.parse(raw) : [];
  } catch {
    shownAcquisitions = [];
  }

  SHADOW_DEFINITIONS.forEach((def) => {
    const current = state.shadows[def.id];
    if (!current.unlocked) {
      const evaluation = evaluateRequirements(def, stats, unlockedAchievements);
      if (evaluation.allSatisfied) {
        current.unlocked = true;
        current.unlockedAt = new Date().toISOString();
        stateModified = true;

        if (!shownAcquisitions.includes(def.id)) {
          newlyUnlocked.push(def);
        }
      }
    }
  });

  if (stateModified) {
    saveState(state);
    pushNotification(
      "SHADOW_ARMY",
      "MONARCH EXTRACTION SUCCESSFUL",
      `${newlyUnlocked.length} legendary shadow soldier(s) extracted into your army!`
    );
  }

  return newlyUnlocked;
}

/**
 * Mark a shadow's acquisition animation as shown so it never replays
 */
export function markAcquisitionShown(shadowId) {
  try {
    const raw = localStorage.getItem(STORAGE_SHADOW_SHOWN_ACQUISITION_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes(shadowId)) {
      list.push(shadowId);
      localStorage.setItem(STORAGE_SHADOW_SHOWN_ACQUISITION_KEY, JSON.stringify(list));
    }
  } catch (err) {
    console.error("Failed to mark acquisition shown:", err);
  }
}

/**
 * Trigger ability cooldown validation & recording
 */
function recordShadowUsage(shadowId) {
  const state = loadState();
  if (state.shadows[shadowId]) {
    state.shadows[shadowId].lastUsedAt = Date.now();
    state.shadows[shadowId].timesUsed = (state.shadows[shadowId].timesUsed || 0) + 1;
    saveState(state);
  }
}

/**
 * Validate Shadow ability eligibility & anti-exploit
 */
export function validateShadowSummon(shadowId, targetContext = {}) {
  const shadow = getShadowById(shadowId);
  if (!shadow) {
    return { success: false, message: `Unknown Shadow: ${shadowId}` };
  }
  if (!shadow.unlocked) {
    return { success: false, message: `${shadow.name} has not been extracted yet.` };
  }
  if (shadow.onCooldown) {
    return {
      success: false,
      message: `${shadow.name} is on cooldown. Available in ${formatRemainingCooldown(shadow.remainingCooldownMs)}.`,
    };
  }

  const questType = targetContext.questType;
  if (questType && !shadow.eligibleQuestTypes.includes(questType)) {
    return {
      success: false,
      message: `${shadow.name}'s ability is not applicable to ${questType} quests.`,
    };
  }

  return { success: true, shadow };
}

/**
 * Execute ability action
 */
export function executeShadowAbility(shadowId, targetContext = {}) {
  const validation = validateShadowSummon(shadowId, targetContext);
  if (!validation.success) {
    return validation;
  }

  const { shadow } = validation;
  let executionResult = { success: false, message: "No action performed." };

  switch (shadow.id) {
    case "igris": {
      if (targetContext.onRescue) {
        targetContext.onRescue();
      }
      executionResult = {
        success: true,
        message: "IGRIS executed Deadline Rescue! Quest successfully salvaged.",
        detail: "DEADLINE RESCUED",
      };
      break;
    }

    case "tank": {
      try {
        localStorage.setItem(PROTECTED_STREAK_KEY, JSON.stringify({ protectedAt: Date.now() }));
      } catch (e) {
        console.error(e);
      }
      executionResult = {
        success: true,
        message: "TANK activated Streak Shield! Your consistency streak is fortified.",
        detail: "STREAK PROTECTED",
      };
      break;
    }

    case "iron": {
      if (targetContext.onRestore) {
        targetContext.onRestore();
      }
      executionResult = {
        success: true,
        message: "IRON deployed Second Chance! Quest state restored for a new attempt.",
        detail: "QUEST RESTORED",
      };
      break;
    }

    case "kaisel": {
      const minutesToAdd = shadow.effect.minutes || 30;
      if (targetContext.onExtend) {
        targetContext.onExtend(minutesToAdd);
      }
      executionResult = {
        success: true,
        message: `KAISEL expanded timeline! +${minutesToAdd} minutes granted to active objective.`,
        detail: `+${minutesToAdd} MINUTES`,
      };
      break;
    }

    case "tusk": {
      const currentBuffs = getActiveBuffs();
      currentBuffs.xpMultiplier = 2;
      currentBuffs.activeSource = "TUSK";
      setActiveBuffs(currentBuffs);
      executionResult = {
        success: true,
        message: "TUSK inscribed ancient fire runes! Next completed quest awards 2× XP.",
        detail: "XP ×2 BUFF ACTIVE",
      };
      break;
    }

    case "greed": {
      const currentBuffs = getActiveBuffs();
      currentBuffs.coinMultiplier = 2;
      currentBuffs.activeSource = "GREED";
      setActiveBuffs(currentBuffs);
      executionResult = {
        success: true,
        message: "GREED cast avarice runes! Next completed quest awards 2× System Coins.",
        detail: "COINS ×2 BUFF ACTIVE",
      };
      break;
    }

    case "beru": {
      if (targetContext.onInstantComplete) {
        targetContext.onInstantComplete();
      }
      executionResult = {
        success: true,
        message: "BERU struck at supersonic speed! Eligible quest instantly completed.",
        detail: "RAPID COMPLETION",
      };
      break;
    }

    case "jima": {
      const splitState = {
        questId: targetContext.questId || "split-task",
        originalTitle: targetContext.title || "Major Quest",
        totalSteps: 4,
        completedSteps: 0,
        stepLabels: ["Phase I: Initiation", "Phase II: Deep Work", "Phase III: Refinement", "Phase IV: Final Review"],
      };
      localStorage.setItem(SPLIT_QUEST_KEY, JSON.stringify(splitState));
      if (targetContext.onSplit) {
        targetContext.onSplit(splitState);
      }
      executionResult = {
        success: true,
        message: "JIMA partitioned quest into 4 sub-checkpoints.",
        detail: "QUEST SPLIT (4 PARTS)",
      };
      break;
    }

    case "bellion": {
      if (targetContext.recoveryType === "RESTORE_STREAK") {
        const consistency = getConsistencyState();
        const restoredStreak = Math.max(consistency.bestStreak || 1, consistency.currentStreak + 1);
        consistency.currentStreak = restoredStreak;
        setConsistency(restoredStreak);
        executionResult = {
          success: true,
          message: `GRAND MARSHAL BELLION executed System Override! Streak restored to ${restoredStreak} days.`,
          detail: "SYSTEM OVERRIDE: STREAK RESTORED",
        };
      } else {
        if (targetContext.onRestore) {
          targetContext.onRestore();
        }
        executionResult = {
          success: true,
          message: "GRAND MARSHAL BELLION executed System Override! Critical objective restored.",
          detail: "SYSTEM OVERRIDE COMPLETE",
        };
      }
      break;
    }

    default:
      return { success: false, message: `No execution handler for ${shadow.name}` };
  }

  recordShadowUsage(shadow.id);
  playSystemSound("levelUp");
  pushNotification("SHADOW_ARMY", `${shadow.name} ACTIVATED`, executionResult.message);

  return {
    ...executionResult,
    shadow,
  };
}

/**
 * Hook for Quest Complete Rewards:
 * Checks active buffs, multiplies rewards if applicable, and consumes the buff
 */
export function processQuestRewardsWithShadows(baseXP, baseCoins, _questType = "DAILY") {
  const buffs = getActiveBuffs();
  let finalXP = baseXP;
  let finalCoins = baseCoins;
  let modified = false;
  let consumedBuffs = [];

  if (buffs.xpMultiplier && buffs.xpMultiplier > 1) {
    finalXP = Math.round(baseXP * buffs.xpMultiplier);
    consumedBuffs.push(`XP ×${buffs.xpMultiplier} (${buffs.activeSource || "TUSK"})`);
    buffs.xpMultiplier = 1;
    modified = true;
  }

  if (buffs.coinMultiplier && buffs.coinMultiplier > 1) {
    finalCoins = Math.round(baseCoins * buffs.coinMultiplier);
    consumedBuffs.push(`COINS ×${buffs.coinMultiplier} (${buffs.activeSource || "GREED"})`);
    buffs.coinMultiplier = 1;
    modified = true;
  }

  if (modified) {
    buffs.activeSource = null;
    setActiveBuffs(buffs);
    pushNotification(
      "SHADOW_BUFF",
      "SHADOW RUNES CONSUMED",
      `Applied: ${consumedBuffs.join(", ")}!`
    );
  }

  return {
    xp: finalXP,
    coins: finalCoins,
    buffApplied: modified,
    consumedBuffs,
  };
}

/**
 * Retrieve current active buffs summary for HUD
 */
export function getShadowBuffSummary() {
  const buffs = getActiveBuffs();
  return {
    hasActiveBuff: buffs.xpMultiplier > 1 || buffs.coinMultiplier > 1,
    xpMultiplier: buffs.xpMultiplier || 1,
    coinMultiplier: buffs.coinMultiplier || 1,
    source: buffs.activeSource,
  };
}
