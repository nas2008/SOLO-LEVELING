// ==========================================
// LEVELUP DAY MANAGER
// Version: 0.6.0
// ==========================================

import { getLocalToday } from "./dateUtils";

const DAY_MANAGER_KEY =
  "LEVELUP_DAY_MANAGER";


// ==========================================
// DEFAULT STATE
// ==========================================

const defaultState = {

  lastKnownDate: null,

  systemDay: 1,

  initialized: false,

};


// ==========================================
// GET TODAY
// ==========================================

function getToday() {
  return getLocalToday();
}


// ==========================================
// LOAD STATE
// ==========================================

function loadState() {

  const saved =
    localStorage.getItem(
      DAY_MANAGER_KEY
    );


  if (!saved) {

    return {
      ...defaultState
    };

  }


  try {

    return {
      ...defaultState,
      ...JSON.parse(saved)
    };

  } catch {

    return {
      ...defaultState
    };

  }

}


// ==========================================
// STATE
// ==========================================

let state =
  loadState();


// ==========================================
// SAVE
// ==========================================

function saveState() {

  localStorage.setItem(
    DAY_MANAGER_KEY,
    JSON.stringify(state)
  );

}


// ==========================================
// GET STATE
// ==========================================

export function getDayManagerState() {

  return {
    ...state
  };

}


// ==========================================
// INITIALIZE
// ==========================================

export function initializeDayManager() {

  const today =
    getToday();


  // First launch

  if (!state.initialized) {

    state.lastKnownDate =
      today;

    state.systemDay =
      1;

    state.initialized =
      true;

    saveState();


    return {

      status: "FIRST_LAUNCH",

      newDay: true,

      systemDay:
        state.systemDay,

      date:
        today

    };

  }


  // Same calendar day

  if (
    state.lastKnownDate ===
    today
  ) {

    return {

      status: "SAME_DAY",

      newDay: false,

      systemDay:
        state.systemDay,

      date:
        today

    };

  }


  // New calendar day

  state.systemDay += 1;

  state.lastKnownDate =
    today;

  saveState();


  return {

    status: "NEW_DAY",

    newDay: true,

    systemDay:
      state.systemDay,

    date:
      today

  };

}


// ==========================================
// GET SYSTEM DAY
// ==========================================

export function getSystemDay() {

  return state.systemDay;

}


// ==========================================
// GET DATE
// ==========================================

export function getActiveDate() {

  return state.lastKnownDate;

}


// ==========================================
// CHECK NEW DAY
// ==========================================

export function isNewCalendarDay() {

  return (
    state.lastKnownDate !==
    getToday()
  );

}


// ==========================================
// RESET DAY MANAGER
// ==========================================

export function resetDayManager() {

  state = {
    ...defaultState
  };


  saveState();


  return getDayManagerState();

}