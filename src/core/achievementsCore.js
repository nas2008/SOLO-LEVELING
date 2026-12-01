// LEVELUP ACHIEVEMENTS CORE
import { getSystemState } from "./systemCore";
import { getConsistencyState } from "./consistencyCore";
import { getSecretQuestState } from "./secretQuestCore";
import { getQuestHistory } from "./questLogCore";
import { pushNotification } from "./notificationCore";

const UNLOCKED_ACHIEVEMENTS_KEY = "LEVELUP_UNLOCKED_ACHIEVEMENTS";

export const ACHIEVEMENTS = [
  {
    id: "first-step",
    title: "FIRST STEP",
    description: "Complete your first quest.",
    type: "PROGRESSION",
  },
  {
    id: "daily-warrior",
    title: "DAILY WARRIOR",
    description: "Complete 5 quests.",
    type: "PROGRESSION",
  },
  {
    id: "consistency",
    title: "CONSISTENCY",
    description: "Reach 3 consistency days.",
    type: "SYSTEM",
  },
  {
    id: "level-5",
    title: "LEVEL 5",
    description: "Reach Level 5.",
    type: "LEVEL",
  },
  {
    id: "shadow-awakened",
    title: "SHADOW AWAKENED",
    description: "Complete a Secret Quest.",
    type: "SECRET",
  },
  {
    id: "job-clear",
    title: "JOB CLEAR",
    description: "Complete a Job Quest.",
    type: "JOB",
  },
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    return JSON.parse(saved);
  } catch {
    return fallback;
  }
}

export function calculateAchievementState(passedSystemState = null) {
  const systemState = passedSystemState || getSystemState();
  const player = systemState?.player || {};
  const consistencyData = getConsistencyState();
  const secretData = getSecretQuestState();
  const history = getQuestHistory();

  const dailyData = readStorage("LEVELUP_DAILY_QUESTS", null);
  const dailyList = Array.isArray(dailyData?.quests) ? dailyData.quests : [];
  const dailyCompleted = dailyList.filter((q) => q?.completed === true).length;

  const jobData = readStorage("LEVELUP_JOB_QUEST", null);

  const totalQuestsCompleted = Math.max(
    Number(player.totalQuestsCompleted) || 0,
    history.length,
    dailyCompleted
  );

  const level = Number(player.level) || 1;
  const consistency = Math.max(
    Number(player.consistency) || 0,
    Number(consistencyData.currentStreak) || 0,
    Number(consistencyData.bestStreak) || 0
  );

  const secretCompleted =
    secretData.completed === true ||
    (Array.isArray(secretData.shadowArchive) &&
      secretData.shadowArchive.some((s) => s.source === "SECRET QUEST")) ||
    history.some((q) => q.type === "SECRET");

  const jobCompleted =
    jobData?.completed === true || history.some((q) => q.type === "JOB");

  return {
    "first-step": totalQuestsCompleted >= 1,
    "daily-warrior": totalQuestsCompleted >= 5,
    consistency: consistency >= 3,
    "level-5": level >= 5,
    "shadow-awakened": secretCompleted,
    "job-clear": jobCompleted,
    totalQuestsCompleted,
    dailyCompleted,
    consistencyDays: consistency,
    level,
    secretCompleted,
    jobCompleted,
  };
}

export function checkAndNotifyAchievements(systemState = null) {
  const state = calculateAchievementState(systemState);
  const prevUnlocked = readStorage(UNLOCKED_ACHIEVEMENTS_KEY, []);
  const prevSet = new Set(Array.isArray(prevUnlocked) ? prevUnlocked : []);
  const newlyUnlocked = [];

  ACHIEVEMENTS.forEach((ach) => {
    if (state[ach.id] && !prevSet.has(ach.id)) {
      prevSet.add(ach.id);
      newlyUnlocked.push(ach);
      pushNotification(
        "SYSTEM",
        `ACHIEVEMENT UNLOCKED: ${ach.title}`,
        ach.description
      );
    }
  });

  if (newlyUnlocked.length > 0) {
    localStorage.setItem(
      UNLOCKED_ACHIEVEMENTS_KEY,
      JSON.stringify(Array.from(prevSet))
    );
  }

  return { state, newlyUnlocked };
}
