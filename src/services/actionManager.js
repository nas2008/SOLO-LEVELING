// ==========================================
// LEVELUP SYSTEM AI - CONTROLLED ACTION MANAGER
// Security & Control Boundary for Assistant Actions
// Explicit, Whitelisted Functions Only (openPage, goBack, etc.)
// ==========================================
// Strictly allows ONLY predetermined, safe actions.
// Never evaluates arbitrary code, scripts, or unrestricted browser APIs.

export const ALLOWED_ACTIONS = Object.freeze({
  NAVIGATE: "NAVIGATE",
  NAVIGATE_BACK: "NAVIGATE_BACK",
  COMPLETE_DAILY_QUEST: "COMPLETE_DAILY_QUEST",
  SET_DAILY_TOPIC: "SET_DAILY_TOPIC",
  SET_WORKOUT_MODE: "SET_WORKOUT_MODE",
  UNLOCK_SECRET_QUEST: "UNLOCK_SECRET_QUEST",
  TOGGLE_VOICE_MUTED: "TOGGLE_VOICE_MUTED",
  OPEN_ASSISTANT: "OPEN_ASSISTANT",
  CLOSE_ASSISTANT: "CLOSE_ASSISTANT",
});

// Whitelist of valid routes in LEVELUP PWA
export const ALLOWED_ROUTES = Object.freeze({
  HOME: "/",
  DASHBOARD: "/",
  DAILY: "/daily",
  STATUS: "/status",
  SECRET: "/secret",
  JOB: "/job",
  URGENT: "/urgent",
  LOG: "/log",
  QUEST_LOG: "/log",
  STORE: "/store",
  ACHIEVEMENTS: "/achievements",
  PROFILE: "/profile",
  NOTIFICATIONS: "/notifications",
  SETTINGS: "/settings",
});

// Listener registry for UI / Router integrations
const actionListeners = new Set();

/**
 * Register a listener to execute authorized action dispatch.
 * @param {Function} listener - Callback (action) => void
 * @returns {Function} Unsubscribe function
 */
export function subscribeToActions(listener) {
  if (typeof listener === "function") {
    actionListeners.add(listener);
  }
  return () => {
    actionListeners.delete(listener);
  };
}

/**
 * Explicit Safe Action: Navigate to an approved page.
 * @param {string} route - Must be a member of ALLOWED_ROUTES
 */
export function openPage(route) {
  return executeControlledAction(ALLOWED_ACTIONS.NAVIGATE, { route });
}

/**
 * Explicit Safe Action: Navigate to previous page.
 */
export function goBack() {
  return executeControlledAction(ALLOWED_ACTIONS.NAVIGATE_BACK);
}

/**
 * Execute a strictly controlled action.
 * @param {string} actionType - Must be in ALLOWED_ACTIONS
 * @param {object} payload - Validated parameters
 * @returns {object} { success: boolean, message: string, data?: any }
 */
export function executeControlledAction(actionType, payload = {}) {
  if (!ALLOWED_ACTIONS[actionType]) {
    console.warn(`[ActionManager] Unauthorized action attempted: ${actionType}`);
    return {
      success: false,
      message: `SECURITY ALERT: Action '${actionType}' is unauthorized.`,
    };
  }

  // Validate specific payloads
  if (actionType === ALLOWED_ACTIONS.NAVIGATE) {
    const targetRoute = payload.route;
    const isValidRoute = Object.values(ALLOWED_ROUTES).includes(targetRoute);
    if (!isValidRoute) {
      console.warn(`[ActionManager] Unauthorized route navigation rejected: ${targetRoute}`);
      return {
        success: false,
        message: `Navigation blocked: '${targetRoute}' is not an authorized route.`,
      };
    }
  }

  const actionEvent = {
    type: actionType,
    payload,
    timestamp: Date.now(),
  };

  // Dispatch to registered UI / router listeners
  actionListeners.forEach((listener) => {
    try {
      listener(actionEvent);
    } catch (err) {
      console.error("[ActionManager] Listener execution error:", err);
    }
  });

  return {
    success: true,
    message: `Action executed: ${actionType}`,
    action: actionEvent,
  };
}
