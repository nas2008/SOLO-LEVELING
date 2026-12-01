// ==========================================
// LEVELUP DAILY BRIEFING CORE
// ==========================================
// Reads existing quest/player/consistency state to generate one briefing per day.

import { getSystemState, setDailyBriefingDate } from "./systemCore";
import { getDailyQuests } from "../data/questEngine";
import { getConsistencyState } from "./consistencyCore";

/**
 * Returns true if the daily briefing has already been seen today.
 */
export function hasSeenBriefingToday() {
  try {
    const state = getSystemState();
    const storedDate = state.dailyBriefingDate;
    if (!storedDate) return false;
    const today = new Date().toISOString().split("T")[0];
    return storedDate === today;
  } catch {
    return false;
  }
}

/**
 * Marks today's briefing as seen.
 */
export function markBriefingSeen() {
  const today = new Date().toISOString().split("T")[0];
  setDailyBriefingDate(today);
}

/**
 * Generates a data object describing today's mission status.
 * Only reads real, existing state — no fabricated data.
 */
export function generateBriefingData() {
  try {
    const questData = getDailyQuests();
    const allQuests = questData?.quests || [];
    const available = allQuests.filter((q) => !q.completed);
    const completed = allQuests.filter((q) => q.completed);

    // Look for any urgent signals
    const urgentQuests = available.filter((q) =>
      (q.category || "").toUpperCase() === "URGENT" ||
      (q.title || "").toUpperCase().includes("URGENT")
    );

    // High-priority = exercise + coding (most demanding)
    const highPriority = available.filter((q) =>
      (q.title || "").toUpperCase() === "EXERCISE" ||
      (q.title || "").toUpperCase() === "CODING"
    );

    // Recommended quest — deterministic priority: urgent > exercise > coding > study > discipline
    const priorityOrder = ["URGENT", "EXERCISE", "CODING", "STUDY", "DISCIPLINE"];
    let recommended = null;
    for (const pKey of priorityOrder) {
      recommended = available.find((q) => (q.title || "").toUpperCase() === pKey);
      if (recommended) break;
    }
    if (!recommended) recommended = available[0] || null;

    // Consistency state
    const consistency = getConsistencyState();

    // Secret quest availability — check localStorage key
    let secretAvailable = false;
    try {
      const secretRaw = localStorage.getItem("LEVELUP_SECRET_QUEST_STATE");
      if (secretRaw) {
        const secretState = JSON.parse(secretRaw);
        secretAvailable = !secretState.completed && !!secretState.activeDate;
      }
    } catch {
      secretAvailable = false;
    }

    return {
      totalAvailable: available.length,
      totalCompleted: completed.length,
      totalQuests: allQuests.length,
      urgentCount: urgentQuests.length,
      highPriorityCount: highPriority.length,
      secretAvailable,
      currentStreak: consistency.currentStreak || 0,
      bestStreak: consistency.bestStreak || 0,
      recommendedTitle: recommended ? recommended.title : null,
      allClear: available.length === 0,
    };
  } catch (err) {
    console.error("BRIEFING DATA ERROR:", err);
    return {
      totalAvailable: 0,
      totalCompleted: 0,
      totalQuests: 0,
      urgentCount: 0,
      highPriorityCount: 0,
      secretAvailable: false,
      currentStreak: 0,
      bestStreak: 0,
      recommendedTitle: null,
      allClear: true,
    };
  }
}
