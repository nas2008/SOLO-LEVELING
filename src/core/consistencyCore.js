// ==========================================
// LEVELUP CONSISTENCY ENGINE
// ==========================================

import { getDaysDifference, getLocalToday } from "./dateUtils";
import { setConsistency } from "./systemCore";

const STORAGE_KEY = "LEVELUP_CONSISTENCY";

const defaultState = {
  currentStreak: 0,
  bestStreak: 0,
  totalCompletedDays: 0,

  currentDay: 1,
  dayStatus: "IN PROGRESS",

  lastCompletedDate: null,
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return { ...defaultState };
  }

  try {
    return {
      ...defaultState,
      ...JSON.parse(saved),
    };
  } catch {
    return { ...defaultState };
  }
}

let consistencyState = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(consistencyState));
}

export function reloadConsistency() {
  consistencyState = loadState();
  return getConsistencyState();
}

export function getConsistencyState() {
  return { ...consistencyState };
}

export function completeDay() {
  const today = getLocalToday();

  // Prevent duplicate completion
  if (consistencyState.lastCompletedDate === today) {
    return {
      success: false,
      message: "TODAY HAS ALREADY BEEN COMPLETED.",
      state: getConsistencyState(),
    };
  }

  // Check streak continuity
  if (consistencyState.lastCompletedDate) {
    const gap = getDaysDifference(consistencyState.lastCompletedDate, today);
    if (gap !== null && gap > 1) {
      consistencyState.currentStreak = 0;
    }
  }

  consistencyState.currentStreak += 1;
  consistencyState.totalCompletedDays += 1;

  if (consistencyState.currentStreak > consistencyState.bestStreak) {
    consistencyState.bestStreak = consistencyState.currentStreak;
  }

  consistencyState.lastCompletedDate = today;
  consistencyState.dayStatus = "COMPLETED";

  saveState();
  setConsistency(consistencyState.currentStreak);

  return {
    success: true,
    message: `DAY ${String(consistencyState.currentDay).padStart(2, "0")} COMPLETED.`,
    state: getConsistencyState(),
  };
}

export function startNextDay(dayNumber = null) {
  const today = getLocalToday();

  // If yesterday wasn't completed, streak resets on new day
  if (consistencyState.lastCompletedDate) {
    const gap = getDaysDifference(consistencyState.lastCompletedDate, today);
    if (gap !== null && gap > 1) {
      consistencyState.currentStreak = 0;
      setConsistency(0);
    }
  }

  consistencyState.currentDay =
    typeof dayNumber === "number" && dayNumber > 0
      ? dayNumber
      : consistencyState.currentDay + 1;

  consistencyState.dayStatus =
    consistencyState.lastCompletedDate === today ? "COMPLETED" : "IN PROGRESS";

  saveState();

  return {
    success: true,
    state: getConsistencyState(),
  };
}

export function getCurrentDay() {
  return consistencyState.currentDay;
}

export function resetConsistency() {
  consistencyState = { ...defaultState };
  saveState();
  setConsistency(0);
  return getConsistencyState();
}

export function isDayCompleted() {
  return consistencyState.dayStatus === "COMPLETED";
}

export function advanceToNextDay() {
  if (consistencyState.dayStatus !== "COMPLETED") {
    return {
      success: false,
      message: "CURRENT DAY IS NOT COMPLETED.",
      state: getConsistencyState(),
    };
  }

  consistencyState.currentDay += 1;
  consistencyState.dayStatus = "IN PROGRESS";

  saveState();

  return {
    success: true,
    message: `DAY ${String(consistencyState.currentDay).padStart(2, "0")} STARTED.`,
    state: getConsistencyState(),
  };
}
