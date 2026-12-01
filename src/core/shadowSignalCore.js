// ==========================================
// LEVELUP SHADOW SIGNAL CORE
// ==========================================
// Evaluates player progress toward each locked Shadow and returns the most
// advanced signal event that hasn't yet been shown at this stage.
// Uses SHADOW_DEFINITIONS (single source of truth) + evaluateRequirements from shadowCore.

import { SHADOW_DEFINITIONS } from "../data/shadowConfig";
import { evaluateRequirements, getDifficultQuestsCount, getAllShadows } from "./shadowCore";
import { getSystemState, setShadowSignalStage } from "./systemCore";
import { getConsistencyState } from "./consistencyCore";

/**
 * Maps a progress percentage to a stage number.
 * Stage 0 = no signal yet.
 */
function computeStage(pct) {
  if (pct <= 0) return 0;
  if (pct <= 25) return 1;
  if (pct <= 50) return 2;
  if (pct <= 75) return 3;
  return 4;
}

function stageLabel(stage) {
  switch (stage) {
    case 1: return "UNKNOWN SIGNAL";
    case 2: return "CLASSIFIED SHADOW";
    case 3: return "SIGNAL DECRYPTED";
    case 4: return "SHADOW READY";
    default: return "";
  }
}

/**
 * Evaluates all Shadow definitions.
 * Returns the signal event for the most-progressed shadow that:
 *  - is NOT yet fully unlocked
 *  - has advanced to a NEW stage since last seen
 * Returns null if nothing new to show.
 */
export function evaluateShadowSignals() {
  try {
    const state = getSystemState();
    const storedSignals = state.shadowSignals || {};

    // Current player stats for requirement evaluation
    const player = state.player;
    const consistency = getConsistencyState();
    const difficultCount = getDifficultQuestsCount();

    // Get which shadows are already unlocked (from shadowCore persistent state)
    const allShadows = getAllShadows();
    const unlockedIds = new Set(
      allShadows.filter((s) => s.unlocked).map((s) => s.id)
    );

    const stats = {
      level: player.level,
      totalQuestsCompleted: player.totalQuestsCompleted,
      difficultQuestsCount: difficultCount,
      currentStreak: consistency.currentStreak || 0,
      bestStreak: consistency.bestStreak || 0,
      secretQuestsCompleted: player.secretQuestsCompleted || 0,
    };

    let bestSignal = null;

    for (const def of SHADOW_DEFINITIONS) {
      // Skip already unlocked shadows — they don't need a signal
      if (unlockedIds.has(def.id)) continue;

      const evalResult = evaluateRequirements(def, stats);

      // If all satisfied → shadow should be unlockable via normal flow; skip signal
      if (evalResult.allSatisfied) continue;

      // Count how many requirement checks pass
      const details = evalResult.details;
      const checks = Object.values(details);
      const satisfiedCount = checks.filter((c) => c.ok).length;
      const totalCount = checks.length;
      const progressPct = totalCount > 0 ? Math.round((satisfiedCount / totalCount) * 100) : 0;

      const newStage = computeStage(progressPct);
      if (newStage === 0) continue;

      const storedStage = storedSignals[def.id] || 0;

      // Only emit signal if stage has IMPROVED
      if (newStage <= storedStage) continue;

      // Track the best (most advanced) new signal
      if (!bestSignal || newStage > bestSignal.newStage) {
        bestSignal = { def, newStage, progressPct, storedStage };
      }
    }

    if (!bestSignal) return null;

    const { def, newStage, progressPct } = bestSignal;

    // Persist the new stage so the same stage won't be shown again
    setShadowSignalStage(def.id, newStage);

    return {
      shadow: def,
      stage: newStage,
      progressPct,
      stageLabel: stageLabel(newStage),
    };
  } catch (err) {
    console.error("SHADOW SIGNAL EVAL ERROR:", err);
    return null;
  }
}
