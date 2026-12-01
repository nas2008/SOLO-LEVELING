// ==========================================
// LEVELUP DAILY CYCLE ENGINE
// Version: 0.5.0
// ==========================================

import { getLocalToday } from "./dateUtils";

const CYCLE_STORAGE_KEY =
  "LEVELUP_DAILY_CYCLE";


// ==========================================
// DEFAULT STATE
// ==========================================

const defaultCycleState = {

  activeDate: null,

  dayStarted: false,

  dayCompleted: false,

  lastCompletedDay: 0,

};


// ==========================================
// GET TODAY
// ==========================================

function getToday() {
  return getLocalToday();
}


// ==========================================
// LOAD CYCLE STATE
// ==========================================

function loadCycleState() {

  const saved =
    localStorage.getItem(
      CYCLE_STORAGE_KEY
    );


  if (!saved) {

    return {
      ...defaultCycleState
    };

  }


  try {

    return {
      ...defaultCycleState,
      ...JSON.parse(saved)
    };

  } catch {

    return {
      ...defaultCycleState
    };

  }

}


// ==========================================
// CURRENT STATE
// ==========================================

let cycleState =
  loadCycleState();


// ==========================================
// SAVE STATE
// ==========================================

function saveCycleState() {

  localStorage.setItem(
    CYCLE_STORAGE_KEY,
    JSON.stringify(
      cycleState
    )
  );

}


// ==========================================
// GET CYCLE STATE
// ==========================================

export function getDailyCycleState() {

  return {
    ...cycleState
  };

}


// ==========================================
// START DAY
// ==========================================

export function startDay(dayNumber) {

  const today =
    getToday();


  cycleState.activeDate =
    today;

  cycleState.dayStarted =
    true;

  cycleState.dayCompleted =
    false;

  cycleState.lastCompletedDay =
    dayNumber - 1;


  saveCycleState();


  return {

    success: true,

    message:
      `DAY ${String(
        dayNumber
      ).padStart(2, "0")} STARTED.`,

    state:
      getDailyCycleState()

  };

}


// ==========================================
// COMPLETE DAY
// ==========================================

export function completeDailyCycle(dayNumber) {

  if (
    !cycleState.dayStarted
  ) {

    return {

      success: false,

      message:
        "DAY HAS NOT STARTED.",

      state:
        getDailyCycleState()

    };

  }


  if (
    cycleState.dayCompleted
  ) {

    return {

      success: false,

      message:
        "TODAY'S CYCLE IS ALREADY COMPLETE.",

      state:
        getDailyCycleState()

    };

  }


  cycleState.dayCompleted =
    true;

  cycleState.lastCompletedDay =
    dayNumber;


  saveCycleState();


  return {

    success: true,

    message:
      `DAY ${String(
        dayNumber
      ).padStart(2, "0")} COMPLETED.`,

    state:
      getDailyCycleState()

  };

}


// ==========================================
// START NEXT DAY
// ==========================================

export function startNextDay(dayNumber) {

  const today =
    getToday();


  cycleState.activeDate =
    today;

  cycleState.dayStarted =
    true;

  cycleState.dayCompleted =
    false;


  saveCycleState();


  return {

    success: true,

    message:
      `DAY ${String(
        dayNumber
      ).padStart(2, "0")} STARTED.`,

    state:
      getDailyCycleState()

  };

}


// ==========================================
// CHECK ACTIVE DAY
// ==========================================

export function isDayActive() {

  return cycleState.dayStarted;

}


// ==========================================
// CHECK COMPLETED
// ==========================================

export function isCycleCompleted() {

  return cycleState.dayCompleted;

}


// ==========================================
// RESET CYCLE
// ==========================================

export function resetDailyCycle() {

  cycleState = {
    ...defaultCycleState
  };


  saveCycleState();


  return getDailyCycleState();

}