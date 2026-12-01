// LEVELUP SYSTEM CORE
// Version 1.0.0

export const STORAGE_KEY = "LEVELUP_SYSTEM_STATE";
const PROFILE_KEY = "LEVELUP_PROFILE";

function getRankAndTitleForLevel(level) {
  if (level >= 25) return { rank: "S", title: "SHADOW MONARCH" };
  if (level >= 20) return { rank: "A", title: "NATIONAL HUNTER" };
  if (level >= 15) return { rank: "B", title: "ELITE HUNTER" };
  if (level >= 10) return { rank: "C", title: "VETERAN HUNTER" };
  if (level >= 5) return { rank: "D", title: "AWAKENED HUNTER" };
  return { rank: "E", title: "BEGINNER" };
}

function loadSavedProfileName() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed?.name?.trim() || null;
  } catch {
    return null;
  }
}

const defaultSystemState = {
  system: {
    version: "1.0.0",
    online: true,
  },

  player: {
    id: "iu1pwc",
    name: "PLAYER",
    level: 1,
    xp: 0,
    totalXP: 0,
    xpRequired: 100,
    coins: 0,
    totalCoinsEarned: 0,
    consistency: 0,
    rank: "E",
    hunterRank: "E",
    title: "BEGINNER",
    totalQuestsCompleted: 0,
    totalLevelUps: 0,
    shadowsAcquired: 0,
  },

  // Finishing-touch persistence fields
  dailyBriefingDate: null,   // ISO date string "YYYY-MM-DD"
  milestonesCompleted: [],   // array of level numbers already triggered
  shadowSignals: {},         // { [shadowId]: stageNumber }
};

function normalizePlayer(rawPlayer = {}) {
  const level = Math.max(1, Number(rawPlayer.level) || 1);
  const rank = rawPlayer.rank || rawPlayer.hunterRank || getRankAndTitleForLevel(level).rank;
  const profileName = loadSavedProfileName();

  return {
    ...defaultSystemState.player,
    ...rawPlayer,
    name: profileName || rawPlayer.name || defaultSystemState.player.name,
    level,
    xp: Math.max(0, Number(rawPlayer.xp) || 0),
    totalXP: Math.max(0, Number(rawPlayer.totalXP) || Number(rawPlayer.xp) || 0),
    xpRequired: level * 100,
    coins: Math.max(0, Number(rawPlayer.coins) || 0),
    totalCoinsEarned: Math.max(
      0,
      Number(rawPlayer.totalCoinsEarned) || Number(rawPlayer.coins) || 0
    ),
    consistency: Math.max(0, Number(rawPlayer.consistency) || 0),
    rank,
    hunterRank: rank,
    title: rawPlayer.title || getRankAndTitleForLevel(level).title,
    totalQuestsCompleted: Math.max(0, Number(rawPlayer.totalQuestsCompleted) || 0),
    totalLevelUps: Math.max(0, Number(rawPlayer.totalLevelUps) || 0),
    shadowsAcquired: Math.max(0, Number(rawPlayer.shadowsAcquired) || 0),
  };
}

function loadSystemState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      const initial = structuredClone(defaultSystemState);
      initial.player = normalizePlayer(initial.player);
      return initial;
    }

    const parsedState = JSON.parse(savedState);

    return {
      ...structuredClone(defaultSystemState),
      ...parsedState,
      system: {
        ...defaultSystemState.system,
        ...(parsedState.system || {}),
        version: defaultSystemState.system.version,
      },
      player: normalizePlayer(parsedState.player || {}),
      // Preserve finishing-touch fields from storage, fall back to defaults
      dailyBriefingDate: parsedState.dailyBriefingDate || null,
      milestonesCompleted: Array.isArray(parsedState.milestonesCompleted)
        ? parsedState.milestonesCompleted
        : [],
      shadowSignals:
        parsedState.shadowSignals && typeof parsedState.shadowSignals === "object"
          ? parsedState.shadowSignals
          : {},
    };
  } catch (error) {
    console.error("SYSTEM STATE LOAD ERROR:", error);
    return structuredClone(defaultSystemState);
  }
}

let systemState = loadSystemState();

function notifySystemChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("levelup:update"));
  }
}

export function saveSystemState() {
  try {
    systemState.player.xpRequired = systemState.player.level * 100;
    systemState.player.hunterRank = systemState.player.rank;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(systemState));
    notifySystemChange();
  } catch (error) {
    console.error("SYSTEM STATE SAVE ERROR:", error);
  }
}

export function getSystemState() {
  return structuredClone(systemState);
}

export function reloadSystemState() {
  systemState = loadSystemState();
  return getSystemState();
}

// ── Finishing-touch: persist dailyBriefingDate, milestonesCompleted, shadowSignals ──

export function setDailyBriefingDate(dateStr) {
  systemState.dailyBriefingDate = dateStr;
  saveSystemState();
}

export function addMilestoneCompleted(level) {
  if (!Array.isArray(systemState.milestonesCompleted)) {
    systemState.milestonesCompleted = [];
  }
  if (!systemState.milestonesCompleted.includes(level)) {
    systemState.milestonesCompleted.push(level);
    saveSystemState();
  }
}

export function setShadowSignalStage(shadowId, stage) {
  if (!systemState.shadowSignals || typeof systemState.shadowSignals !== "object") {
    systemState.shadowSignals = {};
  }
  systemState.shadowSignals[shadowId] = stage;
  saveSystemState();
}

// ─────────────────────────────────────────────────────────────────────────────

export function addXP(amount = 0) {
  const safeAmount = Math.max(0, Number(amount) || 0);

  systemState.player.xp += safeAmount;
  systemState.player.totalXP += safeAmount;

  saveSystemState();

  return getSystemState();
}

export function checkLevel() {
  let levelsGained = 0;

  while (systemState.player.xp >= systemState.player.level * 100) {
    const requiredXP = systemState.player.level * 100;
    systemState.player.xp -= requiredXP;
    systemState.player.level += 1;
    systemState.player.totalLevelUps += 1;
    levelsGained += 1;
  }

  if (levelsGained > 0) {
    const progression = getRankAndTitleForLevel(systemState.player.level);
    systemState.player.rank = progression.rank;
    systemState.player.hunterRank = progression.rank;
    systemState.player.title = progression.title;
    systemState.player.xpRequired = systemState.player.level * 100;

    saveSystemState();

    return {
      levelUp: true,
      levelsGained,
      newLevel: systemState.player.level,
      requiredXP: systemState.player.level * 100,
      player: getSystemState().player,
    };
  }

  return {
    levelUp: false,
    levelsGained: 0,
    newLevel: systemState.player.level,
    requiredXP: systemState.player.level * 100,
    player: getSystemState().player,
  };
}

export function getXPProgress() {
  const currentXP = systemState.player.xp;
  const requiredXP = systemState.player.level * 100;

  const percentage =
    requiredXP > 0
      ? Math.min(100, Math.floor((currentXP / requiredXP) * 100))
      : 0;

  return {
    currentXP,
    requiredXP,
    percentage,
  };
}

export function addCoins(amount = 0) {
  const safeAmount = Math.max(0, Number(amount) || 0);

  systemState.player.coins += safeAmount;
  systemState.player.totalCoinsEarned += safeAmount;

  saveSystemState();

  return getSystemState();
}

export function getCoins() {
  return systemState.player.coins;
}

export function canAfford(amount = 0) {
  const safeAmount = Math.max(0, Number(amount) || 0);
  return systemState.player.coins >= safeAmount;
}

export function spendCoins(amount = 0) {
  const safeAmount = Math.max(0, Number(amount) || 0);

  if (!canAfford(safeAmount)) {
    return {
      success: false,
      message: "NOT ENOUGH COINS.",
      coins: systemState.player.coins,
    };
  }

  systemState.player.coins -= safeAmount;

  saveSystemState();

  return {
    success: true,
    message: "COINS SPENT SUCCESSFULLY.",
    coins: systemState.player.coins,
  };
}

// Compatibility function used by Store.jsx
export function removeCoins(amount = 0) {
  return spendCoins(amount);
}

export function completeQuest(xpReward = 0, coinReward = 0) {
  const safeXP = Math.max(0, Number(xpReward) || 0);
  const safeCoins = Math.max(0, Number(coinReward) || 0);

  const oldLevel = systemState.player.level;

  systemState.player.totalQuestsCompleted += 1;
  addXP(safeXP);
  addCoins(safeCoins);

  const levelResult = checkLevel();

  saveSystemState();

  return {
    success: true,
    xpGained: safeXP,
    coinsGained: safeCoins,
    levelUp: levelResult.levelUp || systemState.player.level > oldLevel,
    levelsGained: levelResult.levelsGained || 0,
    player: getSystemState().player,
  };
}

export function setPlayerName(name = "PLAYER") {
  const cleanName = String(name || "").trim() || "PLAYER";
  systemState.player.name = cleanName;
  saveSystemState();
  return getSystemState();
}

export function updatePlayerProfile({ name, bio } = {}) {
  const cleanName = String(name || "").trim() || "PLAYER";
  const cleanBio = String(bio || "").trim() || "LEVELUP SYSTEM USER";
  systemState.player.name = cleanName;
  systemState.player.bio = cleanBio;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ name: cleanName, bio: cleanBio }));
  } catch {
    // Ignore storage errors
  }
  saveSystemState();
  return getSystemState();
}

export function setShadowsCount(count = 0) {
  systemState.player.shadowsAcquired = Math.max(0, Number(count) || 0);
  saveSystemState();
  return getSystemState();
}

export function incrementShadows(amount = 1) {
  const safeAmount = Math.max(0, Number(amount) || 0);
  systemState.player.shadowsAcquired += safeAmount;
  saveSystemState();
  return getSystemState();
}

export function setConsistency(value = 0) {
  systemState.player.consistency = Math.max(0, Number(value) || 0);

  saveSystemState();

  return getSystemState();
}

export function getConsistency() {
  return systemState.player.consistency;
}

export function increaseConsistency(amount = 1) {
  const safeAmount = Math.max(0, Number(amount) || 0);

  systemState.player.consistency += safeAmount;

  saveSystemState();

  return getSystemState();
}

export function decreaseConsistency(amount = 1) {
  const safeAmount = Math.max(0, Number(amount) || 0);

  systemState.player.consistency = Math.max(
    0,
    systemState.player.consistency - safeAmount
  );

  saveSystemState();

  return getSystemState();
}

export function setRank(rank = "E") {
  systemState.player.rank = rank;
  systemState.player.hunterRank = rank;

  saveSystemState();

  return getSystemState();
}

export function setTitle(title = "BEGINNER") {
  systemState.player.title = title;

  saveSystemState();

  return getSystemState();
}

export function resetSystem() {
  systemState = structuredClone(defaultSystemState);

  saveSystemState();

  return getSystemState();
}

export function isSystemOnline() {
  return systemState.system.online;
}
