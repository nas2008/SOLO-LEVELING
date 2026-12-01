// ==========================================
// LEVELUP QUEST ENGINE
// Version: 2.1.0
// ==========================================

import { getLocalToday } from "../core/dateUtils";
import { completeQuest } from "../core/systemCore";
import { recordQuestCompletion } from "../core/questLogCore";
import { pushNotification } from "../core/notificationCore";
import { checkAndNotifyAchievements } from "../core/achievementsCore";
import { processQuestRewardsWithShadows, incrementDifficultQuestCount } from "../core/shadowCore";

// STORAGE KEYS
const QUEST_STORAGE_KEY = "LEVELUP_DAILY_QUESTS";
const WORKOUT_MODE_KEY = "LEVELUP_WORKOUT_MODE";
const WORKOUT_DAY_KEY = "LEVELUP_WORKOUT_DAY";
const DAILY_TOPICS_KEY = "LEVELUP_DAILY_TOPICS";
const JOB_QUEST_KEY = "LEVELUP_JOB_QUEST";
const URGENT_QUEST_KEY = "LEVELUP_URGENT_QUEST";

const defaultTopics = {
  study: "Set today's study topic.",
  coding: "Set today's coding topic.",
};

const disciplineTasks = [
  "Arrange the bed.",
  "Eat morning meal.",
  "Be clean.",
  "Eat night meal.",
  "Get better sleep at the correct time.",
];

const workoutRoutine = {
  CHEST: {
    name: "CHEST DAY",
    exercises: ["Bench Press", "Incline Press", "Chest Fly", "Push-Ups", "Cable Crossover"],
  },
  BACK: {
    name: "BACK DAY",
    exercises: ["Lat Pulldown", "Seated Row", "Pull-Ups", "Single Arm Row", "Back Extension"],
  },
  TRICEPS: {
    name: "TRICEPS DAY",
    exercises: ["Triceps Pushdown", "Overhead Triceps Extension", "Close Grip Push-Ups", "Bench Dips", "Triceps Kickback"],
  },
  BICEPS: {
    name: "BICEPS DAY",
    exercises: ["Bicep Curl", "Hammer Curl", "Incline Curl", "Concentration Curl", "Cable Curl"],
  },
  SHOULDER: {
    name: "SHOULDER DAY",
    exercises: ["Shoulder Press", "Lateral Raise", "Front Raise", "Rear Delt Fly", "Shrugs"],
  },
  LEG: {
    name: "LEG DAY",
    exercises: ["Squats", "Lunges", "Leg Press", "Leg Curl", "Calf Raises"],
  },
};

function getWorkoutMode() {
  const savedMode = localStorage.getItem(WORKOUT_MODE_KEY);
  return savedMode === "HOME" || savedMode === "GYM" ? savedMode : "HOME";
}

function getWorkoutDay() {
  const savedDay = localStorage.getItem(WORKOUT_DAY_KEY);
  return savedDay && workoutRoutine[savedDay] ? savedDay : "CHEST";
}

function getSavedTopics() {
  try {
    const saved = localStorage.getItem(DAILY_TOPICS_KEY);
    return saved ? { ...defaultTopics, ...JSON.parse(saved) } : { ...defaultTopics };
  } catch {
    return { ...defaultTopics };
  }
}

function saveTopics(topics) {
  localStorage.setItem(DAILY_TOPICS_KEY, JSON.stringify(topics));
}

function updateExerciseDescription(exerciseQuest) {
  const mode = exerciseQuest.workoutMode || getWorkoutMode();
  const workoutDay = exerciseQuest.workoutDay || getWorkoutDay();
  const workout = workoutRoutine[workoutDay] || workoutRoutine.CHEST;

  exerciseQuest.workoutMode = mode;
  exerciseQuest.workoutDay = workoutDay;
  exerciseQuest.workoutName = workout.name;
  exerciseQuest.exercises = [...workout.exercises];
  exerciseQuest.description = `${workout.name} — ${mode} WORKOUT`;
  return exerciseQuest;
}

function createDailyQuests() {
  const workoutMode = getWorkoutMode();
  const workoutDay = getWorkoutDay();
  const topics = getSavedTopics();
  const workout = workoutRoutine[workoutDay] || workoutRoutine.CHEST;

  return {
    date: getLocalToday(),
    quests: [
      {
        id: 1,
        title: "STUDY",
        description: topics.study,
        category: "KNOWLEDGE",
        xp: 50,
        coins: 20,
        completed: false,
      },
      {
        id: 2,
        title: "CODING",
        description: topics.coding,
        category: "SKILL",
        xp: 75,
        coins: 30,
        completed: false,
      },
      {
        id: 3,
        title: "DISCIPLINE",
        description: disciplineTasks.join(" • "),
        tasks: [...disciplineTasks],
        category: "DISCIPLINE",
        xp: 40,
        coins: 15,
        completed: false,
      },
      {
        id: 4,
        title: "EXERCISE",
        description: `${workout.name} — ${workoutMode} WORKOUT`,
        category: "BODY",
        xp: 50,
        coins: 20,
        workoutMode,
        workoutDay,
        workoutName: workout.name,
        exercises: [...workout.exercises],
        completed: false,
      },
    ],
  };
}

function loadQuests() {
  try {
    const savedData = localStorage.getItem(QUEST_STORAGE_KEY);
    const today = getLocalToday();

    if (!savedData) {
      const newDay = createDailyQuests();
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(newDay));
      return newDay;
    }

    const parsedData = JSON.parse(savedData);
    if (parsedData.date !== today) {
      const newDay = createDailyQuests();
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(newDay));
      return newDay;
    }

    return parsedData;
  } catch (error) {
    console.error("LEVELUP: Failed to load quests.", error);
    const newDay = createDailyQuests();
    localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(newDay));
    return newDay;
  }
}

let questState = loadQuests();

function saveQuests() {
  localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(questState));
}

export function setDailyTopic(type, topic) {
  if (type !== "STUDY" && type !== "CODING") {
    return { success: false, message: "INVALID DAILY TOPIC TYPE." };
  }
  if (!topic || topic.trim() === "") {
    return { success: false, message: "TOPIC CANNOT BE EMPTY." };
  }

  const topics = getSavedTopics();
  if (type === "STUDY") topics.study = topic.trim();
  if (type === "CODING") topics.coding = topic.trim();
  saveTopics(topics);

  if (questState?.quests) {
    const quest = questState.quests.find((item) => item.title === type);
    if (quest) {
      quest.description = topic.trim();
      saveQuests();
    }
  }

  return { success: true, type, topic: topic.trim() };
}

export function setWorkoutMode(mode) {
  if (mode !== "HOME" && mode !== "GYM") {
    return { success: false, message: "INVALID WORKOUT MODE." };
  }

  localStorage.setItem(WORKOUT_MODE_KEY, mode);

  if (questState?.quests) {
    const exerciseQuest = questState.quests.find((quest) => quest.title === "EXERCISE");
    if (exerciseQuest) {
      exerciseQuest.workoutMode = mode;
      updateExerciseDescription(exerciseQuest);
      saveQuests();
    }
  }

  return { success: true, mode };
}

export function setWorkoutDay(day) {
  const workoutDay = String(day).toUpperCase();
  if (!workoutRoutine[workoutDay]) {
    return { success: false, message: "INVALID WORKOUT DAY." };
  }

  localStorage.setItem(WORKOUT_DAY_KEY, workoutDay);

  if (questState?.quests) {
    const exerciseQuest = questState.quests.find((quest) => quest.title === "EXERCISE");
    if (exerciseQuest) {
      exerciseQuest.workoutDay = workoutDay;
      updateExerciseDescription(exerciseQuest);
      saveQuests();
    }
  }

  return { success: true, day: workoutDay, workout: workoutRoutine[workoutDay] };
}

export function checkQuestDay() {
  const today = getLocalToday();
  if (questState.date === today) {
    return { newDay: false, date: today, quests: getDailyQuests() };
  }

  questState = createDailyQuests();
  saveQuests();
  return { newDay: true, date: today, quests: getDailyQuests() };
}

export function resetDailyQuests() {
  questState = createDailyQuests();
  saveQuests();
  return getDailyQuests();
}

export function getDailyQuests() {
  return questState.quests.map((quest) => ({
    ...quest,
    tasks: quest.tasks ? [...quest.tasks] : undefined,
    exercises: quest.exercises ? [...quest.exercises] : undefined,
  }));
}

export function getQuestDate() {
  return questState.date;
}

export function completeDailyQuest(questId) {
  checkQuestDay();

  const quest = questState.quests.find((item) => item.id === questId);
  if (!quest) {
    return { success: false, message: "QUEST NOT FOUND." };
  }

  if (quest.completed) {
    return { success: false, message: "QUEST ALREADY COMPLETED.", quest };
  }

  quest.completed = true;
  saveQuests();

  const xpReward = quest.xp || 0;
  const coinReward = quest.coins || 0;

  recordQuestCompletion({
    id: `daily-${quest.id}`,
    type: "DAILY",
    title: quest.title,
    description: quest.description,
    xp: xpReward,
    coins: coinReward,
    rewardLabel: `+${xpReward} XP`,
  });

  pushNotification("QUEST", "DAILY QUEST COMPLETE", `${quest.title}: +${xpReward} XP, +${coinReward} Coins`);
  checkAndNotifyAchievements();

  return {
    success: true,
    message: "QUEST COMPLETED.",
    quest: { ...quest },
    xpReward,
    coinReward,
  };
}

export function areAllQuestsComplete() {
  return questState.quests.every((quest) => quest.completed);
}

export function getCompletedQuestCount() {
  return questState.quests.filter((quest) => quest.completed).length;
}

export function getTotalQuestCount() {
  return questState.quests.length;
}

export function getQuestProgress() {
  const total = getTotalQuestCount();
  const completed = getCompletedQuestCount();
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export function getWorkoutRoutine() {
  return Object.keys(workoutRoutine).map((key) => ({
    id: key,
    name: workoutRoutine[key].name,
    exercises: [...workoutRoutine[key].exercises],
  }));
}

export function getCurrentWorkout() {
  const day = getWorkoutDay();
  return {
    day,
    name: workoutRoutine[day].name,
    exercises: [...workoutRoutine[day].exercises],
    mode: getWorkoutMode(),
  };
}

// ==========================================
// JOB QUEST
// ==========================================
export function createJobQuest(level, customTitle, customDescription, customXp = 100) {
  const quest = {
    id: `JOB-${Date.now()}`,
    title: customTitle || `JOB QUEST — LEVEL ${level}`,
    description: customDescription || "Complete your career advancement objective.",
    category: "CAREER",
    type: "PROJECT",
    reward: Number(customXp) || 100,
    xp: Number(customXp) || 100,
    coins: 50,
    shadowReward: 1,
    levelCreated: level || 1,
    requiredLevel: level || 1,
    completed: false,
    active: true,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(JOB_QUEST_KEY, JSON.stringify(quest));
  pushNotification("QUEST", "JOB QUEST ACTIVATED", quest.title);

  return { success: true, quest };
}

export function getJobQuest() {
  try {
    const saved = localStorage.getItem(JOB_QUEST_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function completeJobQuest() {
  const quest = getJobQuest();
  if (!quest) return { success: false, message: "NO JOB QUEST ACTIVE." };
  if (quest.completed) return { success: false, message: "JOB QUEST ALREADY COMPLETED.", quest };

  quest.completed = true;
  quest.completedAt = new Date().toISOString();
  localStorage.setItem(JOB_QUEST_KEY, JSON.stringify(quest));

  const baseXP = quest.xp ?? quest.reward ?? 100;
  const baseCoins = quest.coins || 50;

  // Track as difficult quest for Shadow unlock requirements
  incrementDifficultQuestCount();

  const shadowBoost = processQuestRewardsWithShadows(baseXP, baseCoins, "JOB");
  const xpReward = shadowBoost.xp;
  const coinReward = shadowBoost.coins;

  const xpResult = completeQuest(xpReward, coinReward);

  recordQuestCompletion({
    id: `job-${quest.id}`,
    type: "JOB",
    title: quest.title,
    description: quest.description,
    xp: xpReward,
    coins: coinReward,
    rewardLabel: `+${xpReward} XP`,
  });

  pushNotification("QUEST", "JOB QUEST CLEARED", `${quest.title} (+${xpReward} XP, +${coinReward} Coins)`);
  checkAndNotifyAchievements();

  return {
    success: true,
    quest,
    xpReward,
    coinReward,
    levelUp: xpResult.levelUp,
  };
}

export function deleteJobQuest() {
  localStorage.removeItem(JOB_QUEST_KEY);
  return { success: true, message: "JOB QUEST REMOVED." };
}

// ==========================================
// URGENT QUEST
// ==========================================
export function createUrgentQuest(title, description, priority = "HIGH") {
  if (!title || title.trim() === "") {
    return { success: false, message: "URGENT QUEST TITLE CANNOT BE EMPTY." };
  }

  const quest = {
    id: `URGENT-${Date.now()}`,
    title: title.trim(),
    description: description || "Complete this urgent objective.",
    category: "URGENT",
    priority,
    xp: priority === "CRITICAL" ? 150 : priority === "HIGH" ? 100 : 75,
    coins: priority === "CRITICAL" ? 75 : priority === "HIGH" ? 50 : 35,
    completed: false,
    active: true,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(URGENT_QUEST_KEY, JSON.stringify(quest));
  pushNotification("QUEST", "URGENT QUEST ACTIVATED", `${quest.priority} PRIORITY: ${quest.title}`);

  return { success: true, quest };
}

export function getUrgentQuest() {
  try {
    const saved = localStorage.getItem(URGENT_QUEST_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function setUrgentQuestActive(active) {
  const quest = getUrgentQuest();
  if (!quest) return { success: false, message: "NO URGENT QUEST EXISTS." };
  quest.active = Boolean(active);
  localStorage.setItem(URGENT_QUEST_KEY, JSON.stringify(quest));
  return { success: true, quest };
}

export function completeUrgentQuest() {
  const quest = getUrgentQuest();
  if (!quest) return { success: false, message: "NO URGENT QUEST ACTIVE." };
  if (!quest.active) return { success: false, message: "URGENT QUEST IS DISABLED." };
  if (quest.completed) return { success: false, message: "URGENT QUEST ALREADY COMPLETED." };

  quest.completed = true;
  quest.active = false;
  quest.completedAt = new Date().toISOString();
  localStorage.setItem(URGENT_QUEST_KEY, JSON.stringify(quest));

  const baseXP = quest.xp || 100;
  const baseCoins = quest.coins || 50;

  // Track as difficult quest for Shadow unlock requirements
  incrementDifficultQuestCount();

  const shadowBoost = processQuestRewardsWithShadows(baseXP, baseCoins, "URGENT");
  const xpReward = shadowBoost.xp;
  const coinReward = shadowBoost.coins;

  const xpResult = completeQuest(xpReward, coinReward);

  recordQuestCompletion({
    id: `urgent-${quest.id}`,
    type: "URGENT",
    title: quest.title,
    description: quest.description,
    xp: xpReward,
    coins: coinReward,
    rewardLabel: quest.priority || "HIGH",
  });

  pushNotification("QUEST", "URGENT QUEST COMPLETED", `${quest.title} (+${xpReward} XP, +${coinReward} Coins)`);
  checkAndNotifyAchievements();

  return {
    success: true,
    quest,
    xpReward,
    coinReward,
    levelUp: xpResult.levelUp,
  };
}

export function cancelUrgentQuest() {
  localStorage.removeItem(URGENT_QUEST_KEY);
  return { success: true, message: "URGENT QUEST DEACTIVATED." };
}
