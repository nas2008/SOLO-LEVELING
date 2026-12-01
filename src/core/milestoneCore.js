// ==========================================
// LEVELUP MILESTONE CORE
// ==========================================
// Checks player level against configurable milestones.
// A milestone triggers once; completion is stored permanently.

import { getSystemState, addMilestoneCompleted } from "./systemCore";

/**
 * Configurable milestone table.
 * Add or remove rows here to change milestone levels.
 * Tiers: MINOR → 1-2s animation | MAJOR → 3-4s | ELITE → cinematic
 */
export const MILESTONE_CONFIG = [
  {
    level: 5,
    tier: "MINOR",
    title: "AWAKENED HUNTER",
    description: "Your dormant power has begun to awaken.",
    xpReward: 0,     // No XP reward – milestone is about recognition, not duplicating XP
    coinReward: 50,
  },
  {
    level: 10,
    tier: "MAJOR",
    title: "VETERAN HUNTER",
    description: "Experience forges a true hunter. The system acknowledges your growth.",
    xpReward: 0,
    coinReward: 150,
  },
  {
    level: 25,
    tier: "ELITE",
    title: "NATIONAL HUNTER",
    description: "Only the strongest reach this height. The Shadow Army watches.",
    xpReward: 0,
    coinReward: 400,
  },
  {
    level: 50,
    tier: "ELITE",
    title: "SHADOW MONARCH",
    description: "You have transcended all limits. The realm bends to your will.",
    xpReward: 0,
    coinReward: 1000,
  },
];

/**
 * Checks whether the player's current level triggers any new (not yet completed) milestone.
 * Returns the milestone config object if triggered, otherwise null.
 * Does NOT grant XP (to avoid duplication). Coin reward is handled by the caller using addCoins().
 */
export function checkMilestones() {
  try {
    const state = getSystemState();
    const playerLevel = state.player.level;
    const completed = Array.isArray(state.milestonesCompleted)
      ? state.milestonesCompleted
      : [];

    // Find the lowest unbeaten milestone that is now satisfied
    const pending = MILESTONE_CONFIG.find(
      (m) => playerLevel >= m.level && !completed.includes(m.level)
    );

    if (!pending) return null;

    // Persist milestone as completed immediately (before returning, to prevent double-fire on re-render)
    addMilestoneCompleted(pending.level);

    return pending;
  } catch (err) {
    console.error("MILESTONE CHECK ERROR:", err);
    return null;
  }
}
