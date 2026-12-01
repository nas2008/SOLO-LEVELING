// ==========================================
// LEVELUP QUEST LOG ENGINE
// ==========================================

import { getSecretQuestState } from "./secretQuestCore";

export const QUEST_LOG_KEY = "LEVELUP_QUEST_LOG";

function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function getQuestHistory() {
  const saved = readJSON(QUEST_LOG_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

function saveQuestHistory(history) {
  try {
    localStorage.setItem(QUEST_LOG_KEY, JSON.stringify(history.slice(0, 200)));
  } catch (error) {
    console.error("QUEST LOG SAVE ERROR:", error);
  }
}

export function recordQuestCompletion({
  id,
  type,
  title,
  description = "",
  xp = 0,
  coins = 0,
  rewardLabel = null,
}) {
  const history = getQuestHistory();

  const entry = {
    id: id || `${type}-${Date.now()}`,
    type: String(type || "QUEST").toUpperCase(),
    title: title || "QUEST",
    description,
    xp: Number(xp) || 0,
    coins: Number(coins) || 0,
    reward: rewardLabel || Number(xp) || 0,
    completed: true,
    completedAt: new Date().toISOString(),
  };

  const updated = [entry, ...history];
  saveQuestHistory(updated);
  return updated;
}

export function clearQuestHistory() {
  saveQuestHistory([]);
  return [];
}

export function getUnifiedQuestLog() {
  const history = getQuestHistory();
  const activeRecords = [];

  // Active Daily Quests
  const dailyData = readJSON("LEVELUP_DAILY_QUESTS", null);
  const dailyList = Array.isArray(dailyData)
    ? dailyData
    : Array.isArray(dailyData?.quests)
      ? dailyData.quests
      : [];

  dailyList.forEach((quest) => {
    if (!quest.completed) {
      activeRecords.push({
        id: `active-daily-${quest.id}`,
        type: "DAILY",
        title: quest.title || "DAILY QUEST",
        description: quest.description || "",
        completed: false,
        xp: quest.xp || 0,
        coins: quest.coins || 0,
        reward: quest.xp || 0,
      });
    }
  });

  // Active Secret Quest (from secretQuestCore in-memory safe state)
  const secretState = getSecretQuestState();
  if (secretState?.unlocked && secretState?.currentQuest && !secretState.completed) {
    activeRecords.push({
      id: `active-secret-${secretState.currentQuest.id}`,
      type: "SECRET",
      title: secretState.currentQuest.title || "SECRET QUEST",
      description: secretState.currentQuest.description || "",
      completed: false,
      xp: secretState.currentQuest.xpReward || 0,
      coins: 0,
      reward: secretState.currentQuest.shadowReward || "SHADOW",
    });
  }

  // Active Job Quest
  const jobQuest = readJSON("LEVELUP_JOB_QUEST", null);
  if (jobQuest && !jobQuest.completed) {
    activeRecords.push({
      id: `active-job-${jobQuest.id}`,
      type: "JOB",
      title: jobQuest.title || "JOB QUEST",
      description: jobQuest.description || "",
      completed: false,
      xp: jobQuest.xp ?? jobQuest.reward ?? 0,
      coins: jobQuest.coins || 0,
      reward: jobQuest.xp ?? jobQuest.reward ?? 0,
    });
  }

  // Active Urgent Quest
  const urgentQuest = readJSON("LEVELUP_URGENT_QUEST", null);
  if (urgentQuest && urgentQuest.active !== false && !urgentQuest.completed) {
    activeRecords.push({
      id: `active-urgent-${urgentQuest.id}`,
      type: "URGENT",
      title: urgentQuest.title || "URGENT QUEST",
      description: urgentQuest.description || "",
      completed: false,
      xp: urgentQuest.xp || 100,
      coins: urgentQuest.coins || 50,
      reward: urgentQuest.priority || "PRIORITY",
    });
  }

  return [...activeRecords, ...history];
}
