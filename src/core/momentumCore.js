// ==========================================
// LEVELUP MOMENTUM CORE
// Daily Consistency & Momentum System
// Applies ONLY to Daily Quests.
// ==========================================

import { getLocalToday } from "./dateUtils";
import { pushNotification } from "./notificationCore";
import { addCoins } from "./systemCore";

export const MOMENTUM_KEY = "LEVELUP_MOMENTUM_STATE";

// ─── Configurable Milestone Table ──────────────────────────────────────────
export const MOMENTUM_MILESTONES = [
  { days: 1,  label: "STARTING",     coinReward: 0,   xpBonus: 0,  description: "First step taken." },
  { days: 3,  label: "FOCUSED",      coinReward: 20,  xpBonus: 0,  description: "Momentum is building." },
  { days: 7,  label: "DISCIPLINED",  coinReward: 50,  xpBonus: 10, description: "One week of consistency." },
  { days: 14, label: "ELITE",        coinReward: 100, xpBonus: 20, description: "Elite operational status." },
  { days: 30, label: "ASCENDED",     coinReward: 250, xpBonus: 0,  description: "30 days. Truly ascended." },
  { days: 60, label: "UNBREAKABLE",  coinReward: 500, xpBonus: 0,  description: "Unbreakable. The system bows." },
];

// XP bonus added to each daily quest completion (scales with momentum label)
export const MOMENTUM_XP_BONUS_BY_LABEL = {
  STARTING: 0,
  FOCUSED: 0,
  DISCIPLINED: 10,
  ELITE: 20,
  ASCENDED: 30,
  UNBREAKABLE: 50,
};

// Consecutive miss consequence thresholds
export const MISS_THRESHOLDS = [
  { count: 1, label: "OBJECTIVE MISSED",         severity: "low" },
  { count: 2, label: "CONSISTENCY WARNING",       severity: "medium" },
  { count: 3, label: "SYSTEM ALERT — CRITICAL",   severity: "high" },
  { count: 5, label: "SYSTEM LOCKDOWN",           severity: "critical" },
];

// Max recovery chances held at once; earned per 7 days of consistent completion
const MAX_RECOVERY_CHANCES = 3;
const RECOVERY_XP = 20;
const RECOVERY_COINS = 10;

// ─── Default State ──────────────────────────────────────────────────────────
function defaultState() {
  return {
    currentStreak: 0,         // consecutive days ALL daily quests completed
    longestStreak: 0,
    totalDaysCompleted: 0,
    lastCompletedDate: null,  // ISO date "YYYY-MM-DD"
    consecutiveMisses: 0,
    momentumLabel: "STARTING",
    coreEnergy: 0,            // 0-100 visual percentage
    milestonesUnlocked: [],   // array of days (e.g. [3, 7])
    recoveryChances: 1,       // start with 1 chance
    recoveryObjective: null,  // { title, xp, coins, date } or null
    lastRecoveryDate: null,
    missHistory: [],          // [{ date, used: "recovery"|"accepted"|null }]
    questBonusXP: 0,          // bonus XP per individual quest from active milestone
  };
}

// ─── Persistence ────────────────────────────────────────────────────────────
function load() {
  try {
    const raw = localStorage.getItem(MOMENTUM_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function save(state) {
  try {
    localStorage.setItem(MOMENTUM_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("MOMENTUM SAVE ERROR:", err);
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getDaysDiff(dateA, dateB) {
  // dateA, dateB are "YYYY-MM-DD" strings
  const a = new Date(dateA);
  const b = new Date(dateB);
  return Math.round((b - a) / 86400000);
}

function computeLabel(streak) {
  let label = "STARTING";
  for (const m of MOMENTUM_MILESTONES) {
    if (streak >= m.days) label = m.label;
  }
  return label;
}

function computeCoreEnergy(streak) {
  // Logarithmic scaling: 60 days = 100%
  if (streak <= 0) return 0;
  return Math.min(100, Math.round((Math.log(streak + 1) / Math.log(61)) * 100));
}

/** Returns pending (newly reached) milestones not yet in milestonesUnlocked */
function findNewMilestones(streak, milestonesUnlocked) {
  return MOMENTUM_MILESTONES.filter(
    (m) => streak >= m.days && !milestonesUnlocked.includes(m.days)
  );
}

/** Earned recovery chance logic: 1 chance per 7-day streak multiple */
function computeEarnedChances(streak) {
  return Math.min(MAX_RECOVERY_CHANCES, Math.floor(streak / 7));
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function getMomentumState() {
  return { ...load() };
}

/**
 * Called after ALL daily quests are completed for the day.
 * Returns { newMilestones, bonusXP, bonusCoins, state }
 */
export function recordDayComplete() {
  const today = getLocalToday();
  const state = load();

  // Guard: already recorded today
  if (state.lastCompletedDate === today) {
    return { newMilestones: [], bonusXP: 0, bonusCoins: 0, state: getMomentumState() };
  }

  // Streak continuity: gap > 1 day resets streak (but can recover via recovery)
  if (state.lastCompletedDate) {
    const gap = getDaysDiff(state.lastCompletedDate, today);
    if (gap > 1) {
      // Streak broken
      state.currentStreak = 0;
      state.consecutiveMisses = 0; // fresh start on completion
    }
  }

  state.currentStreak += 1;
  state.totalDaysCompleted += 1;
  state.consecutiveMisses = 0;
  state.lastCompletedDate = today;

  if (state.currentStreak > state.longestStreak) {
    state.longestStreak = state.currentStreak;
  }

  // Core energy
  state.coreEnergy = computeCoreEnergy(state.currentStreak);

  // Momentum label
  state.momentumLabel = computeLabel(state.currentStreak);

  // Quest bonus XP for future individual quests
  state.questBonusXP = MOMENTUM_XP_BONUS_BY_LABEL[state.momentumLabel] || 0;

  // Earned recovery chances (never reduce on completion)
  const earned = computeEarnedChances(state.currentStreak);
  if (earned > state.recoveryChances) {
    state.recoveryChances = Math.min(MAX_RECOVERY_CHANCES, earned);
  }

  // Check new milestones
  const newMilestones = findNewMilestones(state.currentStreak, state.milestonesUnlocked);
  let bonusCoins = 0;
  newMilestones.forEach((m) => {
    state.milestonesUnlocked.push(m.days);
    bonusCoins += m.coinReward;
    pushNotification(
      "SYSTEM",
      "MOMENTUM MILESTONE",
      `${state.currentStreak} DAYS — ${m.label}: ${m.description}`
    );
  });

  // Grant milestone coin rewards via existing addCoins
  if (bonusCoins > 0) addCoins(bonusCoins);

  save(state);

  return { newMilestones, bonusXP: 0, bonusCoins, state: getMomentumState() };
}

/**
 * Returns the per-quest XP bonus from active momentum (0 if below DISCIPLINED).
 */
export function getQuestBonusXP() {
  const state = load();
  return state.questBonusXP || 0;
}

/**
 * Records a missed day. Called when a new day starts and yesterday was not completed.
 * Returns the consequence level, and whether a recovery chance is available.
 */
export function recordDayMissed() {
  const today = getLocalToday();
  const state = load();

  // Guard: already recorded a miss for today
  const alreadyMissed = state.missHistory.some((m) => m.date === today);
  if (alreadyMissed) return buildMissResult(state);

  state.consecutiveMisses += 1;

  // Streak consequence: each miss reduces streak by configured amount (not to 0 immediately)
  const streakPenalty = Math.min(state.currentStreak, Math.ceil(state.currentStreak * 0.1) + 1);
  state.currentStreak = Math.max(0, state.currentStreak - streakPenalty);

  // Core energy drops
  state.coreEnergy = Math.max(0, state.coreEnergy - 15);

  // Recompute label after streak penalty
  state.momentumLabel = computeLabel(state.currentStreak);
  state.questBonusXP = MOMENTUM_XP_BONUS_BY_LABEL[state.momentumLabel] || 0;

  // Add to miss history
  state.missHistory.push({ date: today, used: null });

  // If 5+ consecutive misses: generate recovery objective (once per miss sequence)
  if (state.consecutiveMisses >= 5 && !state.recoveryObjective) {
    state.recoveryObjective = {
      title: "SYSTEM RECOVERY PROTOCOL",
      description: "Complete today's daily quests to begin restoring Momentum.",
      xp: RECOVERY_XP,
      coins: RECOVERY_COINS,
      date: today,
    };
    pushNotification("SYSTEM", "RECOVERY PROTOCOL ACTIVATED", "Complete today's objectives to restore your Momentum.");
  }

  save(state);

  pushNotification(
    "SYSTEM",
    "DAILY OBJECTIVE MISSED",
    `Consecutive misses: ${state.consecutiveMisses}. ${state.recoveryChances > 0 ? "Recovery available." : "Complete today's objective to begin recovery."}`
  );

  return buildMissResult(state);
}

function buildMissResult(state) {
  const threshold = [...MISS_THRESHOLDS].reverse().find((t) => state.consecutiveMisses >= t.count) || MISS_THRESHOLDS[0];
  return {
    consecutiveMisses: state.consecutiveMisses,
    thresholdLabel: threshold.label,
    severity: threshold.severity,
    recoveryAvailable: state.recoveryChances > 0,
    recoveryObjective: state.recoveryObjective,
    state: getMomentumState(),
  };
}

/**
 * Uses one recovery chance to protect the streak from the last missed day.
 * Returns updated state.
 */
export function useRecoveryChance() {
  const state = load();

  if (state.recoveryChances <= 0) {
    return { success: false, message: "NO RECOVERY CHANCES AVAILABLE.", state: getMomentumState() };
  }

  // Find last unresolved miss
  const today = getLocalToday();
  const lastMiss = [...state.missHistory].reverse().find((m) => m.used === null);

  if (!lastMiss) {
    return { success: false, message: "NO PENDING MISS TO RECOVER.", state: getMomentumState() };
  }

  // Restore streak penalty partially
  state.currentStreak += 1;
  state.coreEnergy = Math.min(100, state.coreEnergy + 10);
  state.recoveryChances -= 1;
  state.consecutiveMisses = Math.max(0, state.consecutiveMisses - 1);
  lastMiss.used = "recovery";

  state.momentumLabel = computeLabel(state.currentStreak);
  state.questBonusXP = MOMENTUM_XP_BONUS_BY_LABEL[state.momentumLabel] || 0;

  // Clear recovery objective if misses are now below 5
  if (state.consecutiveMisses < 5) {
    state.recoveryObjective = null;
  }

  save(state);
  pushNotification("SYSTEM", "RECOVERY ACTIVATED", "Momentum partially restored. Keep going.");

  return { success: true, state: getMomentumState() };
}

/**
 * User accepts the consequence (skips recovery) for the last miss.
 */
export function acceptMissConsequence() {
  const state = load();
  const lastMiss = [...state.missHistory].reverse().find((m) => m.used === null);
  if (lastMiss) lastMiss.used = "accepted";
  save(state);
  return { success: true, state: getMomentumState() };
}

/**
 * Returns the current momentum milestone label for the given streak.
 */
export function getMomentumLabel(streak) {
  return computeLabel(streak);
}

/**
 * Returns next milestone the user is working toward.
 */
export function getNextMilestone(streak) {
  return MOMENTUM_MILESTONES.find((m) => m.days > streak) || null;
}

/**
 * Checks whether today has an unresolved miss pending (for UI prompt).
 */
export function hasPendingMissToday() {
  const today = getLocalToday();
  const state = load();
  return state.missHistory.some((m) => m.date === today && m.used === null);
}
