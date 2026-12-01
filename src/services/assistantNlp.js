// ==========================================
// LEVELUP SYSTEM AI ASSISTANT NLP CORE
// Intent Recognition, Entity Extraction & Real Data Binding
// Supports: English, Tamil, Tanglish & Conversational Queries
// Integrated with Controlled Action Manager
// ==========================================

import { getSystemState, getXPProgress } from "../core/systemCore";
import {
  getDailyQuests,
  completeDailyQuest,
  setDailyTopic,
  setWorkoutMode,
  getJobQuest,
  getUrgentQuest,
  getQuestProgress,
} from "../data/questEngine";
import { getConsistencyState } from "../core/consistencyCore";
import { getSecretQuestState, unlockSecretQuest } from "../core/secretQuestCore";
import { calculateAchievementState } from "../core/achievementsCore";
import { getSettings } from "../core/settingsCore";
import {
  ALLOWED_ACTIONS,
  ALLOWED_ROUTES,
  executeControlledAction,
  openPage,
  goBack,
} from "./actionManager";
import { parseWakeCommand } from "./wakeWordEngine";

// Clean and normalize text
function normalizeText(text) {
  if (!text) return "";
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, " ")
    .replace(/\s+/g, " ");

  // Automatically strip "arise" wake word prefix if present in text or STT
  const parsed = parseWakeCommand(cleaned);
  return (parsed.command || cleaned).trim();
}

/**
 * Detect navigation / routing commands.
 * Handles: "open status", "go to daily", "show my achievements", "open my profile", "go back", etc.
 */
function checkNavigationCommands(query) {
  // Navigation back command
  if (
    query === "go back" ||
    query === "back" ||
    query === "navigate back" ||
    query.includes("pinnadi po") ||
    query.includes("previous page")
  ) {
    goBack();
    return {
      text: "NAVIGATION: Returning to previous window.",
      speakText: "Navigating back.",
      intent: "NAVIGATE_BACK",
      actionExecuted: true,
      route: -1,
    };
  }

  // Route matches (Starting with Status as requested, then expanding to all pages)
  if (
    query.includes("open status") ||
    query.includes("go to status") ||
    query === "status page" ||
    query === "show status" ||
    query === "open status page" ||
    query.includes("status page open")
  ) {
    openPage(ALLOWED_ROUTES.STATUS);
    return {
      text: "NAVIGATION: Opening Hunter Status window.",
      speakText: "Opening status window.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.STATUS,
    };
  }

  // Daily Quests
  if (
    query.includes("open daily") ||
    query.includes("go to daily") ||
    query.includes("daily quests page") ||
    query.includes("show daily") ||
    query.includes("open quests") ||
    query === "daily page"
  ) {
    openPage(ALLOWED_ROUTES.DAILY);
    return {
      text: "NAVIGATION: Opening Daily Quests window.",
      speakText: "Navigating to daily quests.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.DAILY,
    };
  }

  // Achievements
  if (
    query.includes("show my achievements") ||
    query.includes("open achievements") ||
    query.includes("go to achievements") ||
    query.includes("achievements page") ||
    query.includes("show achievements")
  ) {
    openPage(ALLOWED_ROUTES.ACHIEVEMENTS);
    return {
      text: "NAVIGATION: Opening System Achievements registry.",
      speakText: "Opening achievements.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.ACHIEVEMENTS,
    };
  }

  // Profile
  if (
    query.includes("open my profile") ||
    query.includes("open profile") ||
    query.includes("go to profile") ||
    query.includes("show profile") ||
    query.includes("profile page")
  ) {
    openPage(ALLOWED_ROUTES.PROFILE);
    return {
      text: "NAVIGATION: Opening Hunter Profile window.",
      speakText: "Opening profile.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.PROFILE,
    };
  }

  // Settings
  if (
    query.includes("open settings") ||
    query.includes("go to settings") ||
    query.includes("show settings") ||
    query.includes("settings page")
  ) {
    openPage(ALLOWED_ROUTES.SETTINGS);
    return {
      text: "NAVIGATION: Opening System Settings.",
      speakText: "Opening settings.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.SETTINGS,
    };
  }

  // Store
  if (
    query.includes("open store") ||
    query.includes("go to store") ||
    query.includes("open shop") ||
    query.includes("store page") ||
    query.includes("shop page")
  ) {
    openPage(ALLOWED_ROUTES.STORE);
    return {
      text: "NAVIGATION: Opening Reward Store.",
      speakText: "Opening store.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.STORE,
    };
  }

  // Secret Quests
  if (
    query.includes("open secret") ||
    query.includes("go to secret") ||
    query.includes("secret quests page")
  ) {
    openPage(ALLOWED_ROUTES.SECRET);
    return {
      text: "NAVIGATION: Opening Secret Quests vault.",
      speakText: "Opening secret quests.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.SECRET,
    };
  }

  // Job Quests
  if (
    query.includes("open job") ||
    query.includes("go to job") ||
    query.includes("job quests page")
  ) {
    openPage(ALLOWED_ROUTES.JOB);
    return {
      text: "NAVIGATION: Opening Job Change Quest window.",
      speakText: "Opening job quest window.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.JOB,
    };
  }

  // Urgent Quest
  if (
    query.includes("open urgent") ||
    query.includes("go to urgent") ||
    query.includes("urgent quest page")
  ) {
    openPage(ALLOWED_ROUTES.URGENT);
    return {
      text: "NAVIGATION: Opening Urgent Emergency Directive.",
      speakText: "Opening urgent quest.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.URGENT,
    };
  }

  // Quest Log
  if (
    query.includes("open log") ||
    query.includes("go to log") ||
    query.includes("quest log") ||
    query.includes("open quest log")
  ) {
    openPage(ALLOWED_ROUTES.QUEST_LOG);
    return {
      text: "NAVIGATION: Opening Quest History Log.",
      speakText: "Opening quest log.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.QUEST_LOG,
    };
  }

  // Notifications
  if (
    query.includes("open notification") ||
    query.includes("open notifications") ||
    query.includes("go to notifications") ||
    query.includes("show notifications")
  ) {
    openPage(ALLOWED_ROUTES.NOTIFICATIONS);
    return {
      text: "NAVIGATION: Opening System Transmission Notifications.",
      speakText: "Opening notifications.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.NOTIFICATIONS,
    };
  }

  // Home / Dashboard
  if (
    query.includes("open home") ||
    query.includes("go to home") ||
    query.includes("go home") ||
    query.includes("open dashboard") ||
    query.includes("go to dashboard") ||
    query === "home page"
  ) {
    openPage(ALLOWED_ROUTES.HOME);
    return {
      text: "NAVIGATION: Returning to Main System Dashboard.",
      speakText: "Opening home dashboard.",
      intent: "NAVIGATE",
      actionExecuted: true,
      route: ALLOWED_ROUTES.HOME,
    };
  }

  return null;
}

/**
 * Process a user query through Intent Recognition and Real Data Fetching or Action Execution.
 * @param {string} rawInput - User text or STT transcript.
 * @param {object} context - Prior conversation context.
 * @returns {object} { text, speakText, intent, actionExecuted, needClarification }
 */
export async function processAssistantQuery(rawInput, _context = {}) {
  const query = normalizeText(rawInput);

  if (!query) {
    return {
      text: "SYSTEM: Command is empty. Please speak or type your request.",
      speakText: "Command is empty. Please state your request.",
      intent: "EMPTY",
    };
  }

  // 1. CHECK CONTROLLED NAVIGATION COMMANDS FIRST
  const navResult = checkNavigationCommands(query);
  if (navResult) {
    return navResult;
  }

  // 2. GREETINGS / IDENTITY
  if (
    query === "hi" ||
    query === "hello" ||
    query === "hey" ||
    query.includes("vanakkam") ||
    query.includes("who are you") ||
    query.includes("who r u") ||
    query.includes("yaaru nee") ||
    query.includes("un peru enna")
  ) {
    const state = getSystemState();
    return {
      text: `SYSTEM AI ONLINE. Greetings, Hunter ${state.player.name}. State your directive.`,
      speakText: `System online. Greetings, Hunter ${state.player.name}. How can I assist you?`,
      intent: "GREETING",
    };
  }

  // 3. PLAYER STATUS / LEVEL / RANK / XP
  if (
    query.includes("status") ||
    query.includes("my level") ||
    query.includes("what level") ||
    query.includes("level enna") ||
    query.includes("rank enna") ||
    query.includes("hunter rank") ||
    query.includes("my rank") ||
    query.includes("xp") ||
    query.includes("experience")
  ) {
    const state = getSystemState();
    const xp = getXPProgress();
    const p = state.player;

    const resText = `STATUS: LV ${p.level} (${p.rank}-RANK, ${p.title}). XP: ${p.xp}/${xp.requiredXP} (${xp.percentage}%). Coins: ${p.coins}.`;
    const speakText = `You are Level ${p.level}, with ${p.rank} rank and ${p.title} title. Current experience is ${p.xp} out of ${xp.requiredXP}.`;

    return {
      text: resText,
      speakText,
      intent: "GET_STATUS",
      data: { level: p.level, rank: p.rank, xp: p.xp, coins: p.coins },
    };
  }

  // 4. COINS & BALANCE
  if (
    query.includes("coin") ||
    query.includes("coins") ||
    query.includes("kaasu") ||
    query.includes("panam") ||
    query.includes("evalo coins") ||
    query.includes("balance") ||
    query.includes("gold")
  ) {
    const state = getSystemState();
    const p = state.player;
    return {
      text: `INVENTORY BALANCE: ${p.coins} Coins. Total Earned Today: ${p.dayCoins || 0} Coins.`,
      speakText: `You currently possess ${p.coins} coins.`,
      intent: "GET_COINS",
      data: { coins: p.coins },
    };
  }

  // 5. STREAK & CONSISTENCY SCORE
  if (
    query.includes("streak") ||
    query.includes("consistency") ||
    query.includes("score") ||
    query.includes("multiplier")
  ) {
    const consistency = getConsistencyState();
    const resText = `CONSISTENCY SYSTEM: Current Streak: ${consistency.streak} Days | Highest: ${consistency.bestStreak} Days | Score: ${consistency.score}% | XP Multiplier: x${consistency.multiplier.toFixed(2)}.`;
    const speakText = `Your current streak is ${consistency.streak} days, with a consistency score of ${consistency.score} percent.`;
    return {
      text: resText,
      speakText,
      intent: "GET_STREAK",
      data: consistency,
    };
  }

  // 6. TODAY'S DAILY QUESTS
  if (
    (query.includes("quest") || query.includes("quests") || query.includes("task") || query.includes("tasks") || query.includes("today")) &&
    !query.includes("complete") &&
    !query.includes("finish") &&
    !query.includes("done") &&
    !query.includes("mudichen")
  ) {
    const quests = getDailyQuests();
    const progress = getQuestProgress();

    const questSummary = quests
      .map(
        (q) =>
          `• [${q.completed ? "COMPLETED" : "PENDING"}] ${q.title} (+${q.xp} XP, +${q.coins} Coins)`
      )
      .join("\n");

    const resText = `DAILY DIRECTIVES (${progress.completed}/${progress.total} Complete):\n${questSummary}`;
    const speakText = `You have completed ${progress.completed} of ${progress.total} daily quests today.`;

    return {
      text: resText,
      speakText,
      intent: "GET_DAILY_QUESTS",
      data: { quests, progress },
    };
  }

  // 7. COMPLETE A SPECIFIC QUEST
  if (
    query.includes("complete") ||
    query.includes("finish") ||
    query.includes("done") ||
    query.includes("mudichiten") ||
    query.includes("mudichen")
  ) {
    let questKey = null;

    if (query.includes("study") || query.includes("learn") || query.includes("reading") || query.includes("pading")) {
      questKey = "study";
    } else if (query.includes("code") || query.includes("coding") || query.includes("program")) {
      questKey = "coding";
    } else if (query.includes("discipline") || query.includes("routine") || query.includes("water") || query.includes("screen")) {
      questKey = "discipline";
    } else if (query.includes("workout") || query.includes("exercise") || query.includes("gym") || query.includes("pushup")) {
      questKey = "exercise";
    }

    if (!questKey) {
      return {
        text: "CLARIFICATION REQUIRED: Which quest did you complete? (Study, Coding, Discipline, or Exercise?)",
        speakText: "Which quest did you complete? Study, Coding, Discipline, or Exercise?",
        intent: "COMPLETE_QUEST_CLARIFY",
        needClarification: true,
      };
    }

    // Complete the daily quest directly via validated action
    executeControlledAction(ALLOWED_ACTIONS.COMPLETE_DAILY_QUEST, { questKey });
    const result = completeDailyQuest(questKey);
    if (!result) {
      return {
        text: `QUEST ALERT: '${questKey.toUpperCase()}' is already completed today or unavailable.`,
        speakText: `${questKey} quest is already finished today.`,
        intent: "QUEST_ALREADY_DONE",
      };
    }

    const { quest, levelResult } = result;
    const lvlText = levelResult?.levelUp ? ` ★ LEVEL UP! Reached LV ${levelResult.newLevel}! ★` : "";

    return {
      text: `SYSTEM CONFIRMED: Completed [${quest.title}]! Earned +${quest.xp} XP & +${quest.coins} Coins.${lvlText}`,
      speakText: `Quest completed: ${quest.title}. You received ${quest.xp} experience and ${quest.coins} coins.`,
      intent: "COMPLETE_QUEST",
      actionExecuted: true,
      data: result,
    };
  }

  // 8. SET TOPIC
  if (query.includes("topic") || query.includes("set topic")) {
    let type = "study";
    if (query.includes("code") || query.includes("coding")) type = "coding";

    const parts = rawInput.split(/topic|to/i);
    const topicVal = parts[parts.length - 1]?.trim();

    if (!topicVal || topicVal.length < 2) {
      return {
        text: `CLARIFICATION: What ${type} topic would you like to set for today?`,
        speakText: `What topic would you like to set for ${type}?`,
        intent: "SET_TOPIC_CLARIFY",
        needClarification: true,
      };
    }

    setDailyTopic(type, topicVal);
    executeControlledAction(ALLOWED_ACTIONS.SET_DAILY_TOPIC, { type, topic: topicVal });

    return {
      text: `DIRECTIVE UPDATED: Today's ${type.toUpperCase()} topic set to '${topicVal}'.`,
      speakText: `Topic set to ${topicVal}.`,
      intent: "SET_TOPIC",
      actionExecuted: true,
      data: { type, topic: topicVal },
    };
  }

  // 9. SET WORKOUT MODE
  if (query.includes("workout mode") || query.includes("set workout") || query.includes("change workout")) {
    let mode = "home";
    if (query.includes("gym")) mode = "gym";
    if (query.includes("custom")) mode = "custom";

    setWorkoutMode(mode);
    executeControlledAction(ALLOWED_ACTIONS.SET_WORKOUT_MODE, { mode });

    return {
      text: `WORKOUT CONFIGURATION: Mode set to ${mode.toUpperCase()}.`,
      speakText: `Workout mode updated to ${mode}.`,
      intent: "SET_WORKOUT_MODE",
      actionExecuted: true,
      data: { mode },
    };
  }

  // 10. SECRET QUESTS
  if (query.includes("secret") || query.includes("hidden")) {
    const secretState = getSecretQuestState();
    if (!secretState.unlocked) {
      if (query.includes("unlock")) {
        const unlockRes = unlockSecretQuest("SYSTEM");
        if (unlockRes.success) {
          executeControlledAction(ALLOWED_ACTIONS.UNLOCK_SECRET_QUEST);
          return {
            text: "AUTHORIZATION GRANTED: Secret Quest Vault has been unlocked for this session!",
            speakText: "Authorization granted. Secret quest unlocked.",
            intent: "UNLOCK_SECRET",
            actionExecuted: true,
          };
        }
      }
      return {
        text: "SECRET PROTOCOL: Secret Quests are locked. Say 'unlock secret' to initialize authorization.",
        speakText: "Secret quests are currently locked. Request unlock authorization to access.",
        intent: "SECRET_LOCKED",
      };
    }

    return {
      text: `SECRET QUEST: '${secretState.quest?.title}' (${secretState.quest?.tier}-Rank). Reward: +${secretState.quest?.xpReward} XP.`,
      speakText: `Active secret quest is ${secretState.quest?.title}.`,
      intent: "GET_SECRET",
      data: secretState,
    };
  }

  // 11. JOB QUEST
  if (query.includes("job") || query.includes("class") || query.includes("promotion")) {
    const job = getJobQuest();
    return {
      text: `JOB CHANGE SYSTEM: Available Path: ${job.title} (${job.requiredLevel ? `Req LV ${job.requiredLevel}` : "Available"}). Status: ${job.status}.`,
      speakText: `Job change path is ${job.title}. Current status is ${job.status}.`,
      intent: "GET_JOB_QUEST",
      data: job,
    };
  }

  // 12. URGENT QUEST
  if (query.includes("urgent") || query.includes("emergency") || query.includes("alert")) {
    const urgent = getUrgentQuest();
    if (!urgent || urgent.completed || urgent.active === false) {
      return {
        text: "URGENT QUEST: No active emergency directives at this time.",
        speakText: "No urgent quests are currently active.",
        intent: "GET_URGENT_QUEST",
      };
    }
    return {
      text: `URGENT ALERT [${urgent.priority}]: '${urgent.title}' - ${urgent.description}.`,
      speakText: `Urgent mission active: ${urgent.title}. Priority is ${urgent.priority}.`,
      intent: "GET_URGENT_QUEST",
    };
  }

  // 13. STORE / PURCHASES / REWARDS
  if (query.includes("store") || query.includes("shop") || query.includes("buy") || query.includes("reward")) {
    const state = getSystemState();
    return {
      text: `STORE STATUS: Available balance: ${state.player.coins} coins. Rewards: Comfort, Streaming Pass, Favorite Meal, Rest Pass.`,
      speakText: `You have ${state.player.coins} coins to redeem in the store.`,
      intent: "GET_STORE",
    };
  }

  // 14. ACHIEVEMENTS
  if (query.includes("achievement") || query.includes("trophy") || query.includes("medal")) {
    const ach = calculateAchievementState();
    const count = Object.keys(ach).filter((k) => ach[k] === true && k !== "totalQuestsCompleted").length;
    return {
      text: `ACHIEVEMENTS: ${count}/6 milestones achieved. Say 'show my achievements' to open the achievements window.`,
      speakText: `You have achieved ${count} out of 6 system milestones.`,
      intent: "GET_ACHIEVEMENTS",
    };
  }

  // 15. SETTINGS / AUDIO
  if (query.includes("sound") || query.includes("audio") || query.includes("setting")) {
    const s = getSettings();
    return {
      text: `SETTINGS: System Audio: ${s.sound ? "ON" : "OFF"}, Notifications: ${s.notifications ? "ON" : "OFF"}. Say 'open settings' to change.`,
      speakText: `System sound is currently ${s.sound ? "enabled" : "disabled"}.`,
      intent: "GET_SETTINGS",
    };
  }

  // 16. EXTENSION HOOK FOR TRUSTED / NAMMA CITY APIS (MODULAR)
  if (query.includes("city") || query.includes("weather") || query.includes("namma") || query.includes("bus")) {
    return {
      text: "EXTERNAL SERVICES: Connected to Namma City modular gateway. Real-world municipal and weather feeds ready for activation.",
      speakText: "Namma City service interface is connected and ready for future municipal data feeds.",
      intent: "CITY_DATA_HOOK",
    };
  }

  // FALLBACK / UNRECOGNIZED QUERY
  return {
    text: `DIRECTIVE NOT RECOGNIZED: '${rawInput}'. Try asking: 'open status', 'go to daily', 'show my achievements', 'open my profile', 'go back', 'coins', or 'complete coding'.`,
    speakText: "Directive not recognized. Try asking to open status, go to daily quests, or check your profile.",
    intent: "UNKNOWN",
  };
}
