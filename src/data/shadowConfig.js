// ==========================================
// LEVELUP SHADOW CONFIGURATION & METADATA
// ==========================================

export const SHADOW_RANKS = {
  KNIGHT: "KNIGHT",
  ELITE_KNIGHT: "ELITE KNIGHT",
  COMMANDER: "COMMANDER",
  MARSHAL: "MARSHAL",
  GRAND_MARSHAL: "GRAND MARSHAL",
};

export const SHADOW_RARITIES = {
  COMMON: "COMMON",
  RARE: "RARE",
  EPIC: "EPIC",
  LEGENDARY: "LEGENDARY",
  MYTHIC: "MYTHIC",
};

/**
 * Centralized Shadow Definitions
 * Each Shadow contains:
 * - id
 * - name
 * - rank
 * - rarity
 * - abilityName
 * - description
 * - unlockRequirements: {
 *     requiredLevel: number,
 *     requiredCompletedQuests: number,
 *     requiredDifficultQuests: number,
 *     requiredConsistency: number,
 *     requiredAchievements?: string[], // ids of achievements required
 *     requiredSpecialQuest?: string, // e.g. "SECRET_QUEST_CLEAR" or specific condition
 *     description: string
 *   }
 * - cooldown: duration in milliseconds
 * - effect: ability metadata
 * - eligibleQuestTypes: array of quest types permitted
 * - unlocked: default false
 * - lastUsedAt: timestamp in ms (null initially)
 * - animation: styling & theme tokens for short activation cinematic
 * - acquisitionAnimation: theme tokens & cinematic script for large unlock cinematic
 */
export const SHADOW_DEFINITIONS = [
  // --- TIER 1 — EARLY ---
  {
    id: "tank",
    name: "TANK",
    rank: SHADOW_RANKS.KNIGHT,
    tier: "TIER 1 — EARLY",
    rarity: SHADOW_RARITIES.RARE,
    abilityName: "STREAK SHIELD",
    description: "Protect the player's consistency streak from resetting when an eligible daily requirement is missed.",
    unlockRequirements: {
      requiredLevel: 5,
      requiredCompletedQuests: 10,
      requiredDifficultQuests: 2,
      requiredConsistency: 0,
      requiredAchievements: [],
      description: "Level 5, 10 completed quests, 2 difficult quests",
    },
    cooldown: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    effect: {
      type: "PROTECT_STREAK",
      protectionDurationDays: 1,
    },
    eligibleQuestTypes: ["DAILY", "CONSISTENCY"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "ICE_SHIELD",
      primaryColor: "#00f0ff",
      secondaryColor: "#004488",
      sound: "shield",
      durationMs: 2200,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: TANK",
      vibe: "Cold atmosphere & frost particles",
      primaryColor: "#00f0ff",
      particles: "frost",
      silhouette: "large-beast",
      durationMs: 5000,
    },
  },
  {
    id: "iron",
    name: "IRON",
    rank: SHADOW_RANKS.KNIGHT,
    tier: "TIER 1 — EARLY",
    rarity: SHADOW_RARITIES.RARE,
    abilityName: "SECOND CHANCE",
    description: "Restore one eligible failed or cancelled quest so you can attempt it again.",
    unlockRequirements: {
      requiredLevel: 8,
      requiredCompletedQuests: 15,
      requiredDifficultQuests: 3,
      requiredConsistency: 0,
      requiredAchievements: ["first-step"], // at least 1 achievement
      description: "Level 8, 15 completed quests, 3 difficult quests, 1 achievement",
    },
    cooldown: 5 * 24 * 60 * 60 * 1000, // 5 days in ms
    effect: {
      type: "RESTORE_FAILED_QUEST",
    },
    eligibleQuestTypes: ["DAILY", "URGENT", "SECRET", "JOB"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "METALLIC_IMPACT",
      primaryColor: "#a8c0d8",
      secondaryColor: "#2a3a4a",
      sound: "impact",
      durationMs: 2200,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: IRON",
      vibe: "Heavy footsteps & metallic armor impact",
      primaryColor: "#a8c0d8",
      particles: "metallic",
      silhouette: "heavy-armor",
      durationMs: 5200,
    },
  },

  // --- TIER 2 — ADVANCED ---
  {
    id: "jima",
    name: "JIMA",
    rank: SHADOW_RANKS.ELITE_KNIGHT,
    tier: "TIER 2 — ADVANCED",
    rarity: SHADOW_RARITIES.EPIC,
    abilityName: "QUEST SPLIT",
    description: "Break one large eligible multi-step quest into smaller manageable checkpoints without duplicating XP rewards.",
    unlockRequirements: {
      requiredLevel: 12,
      requiredCompletedQuests: 25,
      requiredDifficultQuests: 5,
      requiredConsistency: 2, // 2-day consistency milestone
      requiredAchievements: [],
      description: "Level 12, 25 completed quests, 5 difficult quests, 2-day consistency streak",
    },
    cooldown: 3 * 24 * 60 * 60 * 1000, // 3 days in ms
    effect: {
      type: "SPLIT_QUEST",
      splitCount: 4,
    },
    eligibleQuestTypes: ["DAILY", "JOB"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "SERPENTINE_WAVE",
      primaryColor: "#00e5ff",
      secondaryColor: "#002b4d",
      sound: "wave",
      durationMs: 2000,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: JIMA",
      vibe: "Deep aquatic energy wave & serpentine emergence",
      primaryColor: "#00e5ff",
      particles: "surge",
      silhouette: "serpentine-naga",
      durationMs: 5000,
    },
  },
  {
    id: "kaisel",
    name: "KAISEL",
    rank: SHADOW_RANKS.ELITE_KNIGHT,
    tier: "TIER 2 — ADVANCED",
    rarity: SHADOW_RARITIES.EPIC,
    abilityName: "TIME EXTENSION",
    description: "Extend the remaining time or deadline of an eligible timed quest by +30 minutes.",
    unlockRequirements: {
      requiredLevel: 15,
      requiredCompletedQuests: 35,
      requiredDifficultQuests: 7,
      requiredConsistency: 3,
      requiredAchievements: ["consistency"], // consistency achievement
      description: "Level 15, 35 completed quests, 7 difficult quests, consistency achievement",
    },
    cooldown: 3 * 24 * 60 * 60 * 1000, // 3 days in ms
    effect: {
      type: "EXTEND_TIME",
      minutes: 30,
    },
    eligibleQuestTypes: ["DAILY", "URGENT"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "DARK_WINGS_AERIAL",
      primaryColor: "#7928ca",
      secondaryColor: "#1a0b2e",
      sound: "swoosh",
      durationMs: 2000,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: KAISEL",
      vibe: "Dark stormy sky, wind vortex & massive dragon wings",
      primaryColor: "#9d4edd",
      particles: "gust",
      silhouette: "wyvern-wings",
      durationMs: 5500,
    },
  },

  // --- TIER 3 — HIGH ---
  {
    id: "tusk",
    name: "TUSK",
    rank: SHADOW_RANKS.ELITE_KNIGHT,
    tier: "TIER 3 — HIGH",
    rarity: SHADOW_RARITIES.EPIC,
    abilityName: "XP BOOST",
    description: "Empower the system runes to double (2×) the XP gained from the next eligible quest cleared.",
    unlockRequirements: {
      requiredLevel: 20,
      requiredCompletedQuests: 50,
      requiredDifficultQuests: 10,
      requiredConsistency: 3,
      requiredAchievements: ["level-5"],
      description: "Level 20, 50 completed quests, 10 difficult quests, special achievement",
    },
    cooldown: 5 * 24 * 60 * 60 * 1000, // 5 days in ms
    effect: {
      type: "XP_MULTIPLIER",
      multiplier: 2,
    },
    eligibleQuestTypes: ["DAILY", "JOB", "URGENT"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "SHAMAN_FIRE_ORB",
      primaryColor: "#ff4d4d",
      secondaryColor: "#4a0000",
      sound: "chant",
      durationMs: 2200,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: TUSK",
      vibe: "Dark shamanic hymn, red gravity sphere & towering orb",
      primaryColor: "#ff3366",
      particles: "fire-runes",
      silhouette: "high-orc-shaman",
      durationMs: 5600,
    },
  },
  {
    id: "greed",
    name: "GREED",
    rank: SHADOW_RANKS.COMMANDER,
    tier: "TIER 3 — HIGH",
    rarity: SHADOW_RARITIES.LEGENDARY,
    abilityName: "REWARD MULTIPLIER",
    description: "Harness avarice runes to multiply Coins earned (2×) from the next eligible quest cleared.",
    unlockRequirements: {
      requiredLevel: 25,
      requiredCompletedQuests: 60,
      requiredDifficultQuests: 12,
      requiredConsistency: 4,
      requiredAchievements: ["daily-warrior"],
      description: "Level 25, 60 completed quests, 12 difficult quests, reward/progression achievement",
    },
    cooldown: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    effect: {
      type: "COIN_MULTIPLIER",
      multiplier: 2,
    },
    eligibleQuestTypes: ["DAILY", "JOB", "URGENT"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "GOLDEN_SHOCKWAVE",
      primaryColor: "#ffd700",
      secondaryColor: "#3d2b00",
      sound: "coin-burst",
      durationMs: 2000,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: GREED",
      vibe: "Heavy dark auric shockwave & ferocious predator silhouette",
      primaryColor: "#ffb703",
      particles: "gold-energy",
      silhouette: "iron-predator",
      durationMs: 5500,
    },
  },

  // --- TIER 4 — ELITE ---
  {
    id: "igris",
    name: "IGRIS",
    rank: SHADOW_RANKS.MARSHAL,
    tier: "TIER 4 — ELITE",
    rarity: SHADOW_RARITIES.LEGENDARY,
    abilityName: "DEADLINE RESCUE",
    description: "Summon the Red Blood Knight to execute a critical slash and rescue an eligible overdue or expiring quest.",
    unlockRequirements: {
      requiredLevel: 30,
      requiredCompletedQuests: 75,
      requiredDifficultQuests: 15,
      requiredConsistency: 5,
      requiredAchievements: ["shadow-awakened"],
      description: "Level 30, 75 completed quests, 15 difficult quests, major achievement, consistency milestone",
    },
    cooldown: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    effect: {
      type: "RESCUE_DEADLINE",
    },
    eligibleQuestTypes: ["DAILY", "URGENT"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "CRIMSON_SWORD_SLASH",
      primaryColor: "#ff003c",
      secondaryColor: "#550011",
      sound: "blade-slash",
      durationMs: 2500,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: IGRIS",
      vibe: "Crimson battlefield, cape flurry & demonic greatsword unseathe",
      primaryColor: "#ff003c",
      particles: "crimson-lightning",
      silhouette: "red-knight-igris",
      durationMs: 6500,
    },
  },
  {
    id: "beru",
    name: "BERU",
    rank: SHADOW_RANKS.MARSHAL,
    tier: "TIER 4 — ELITE",
    rarity: SHADOW_RARITIES.LEGENDARY,
    abilityName: "RAPID COMPLETION",
    description: "Summon the Ant King to instantly execute one standard eligible task with supersonic speed.",
    unlockRequirements: {
      requiredLevel: 40,
      requiredCompletedQuests: 120,
      requiredDifficultQuests: 25,
      requiredConsistency: 7,
      requiredAchievements: ["job-clear", "shadow-awakened"],
      description: "Level 40, 120 completed quests, 25 difficult quests, multiple major achievements, special milestone",
    },
    cooldown: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    effect: {
      type: "INSTANT_COMPLETE_TASK",
    },
    eligibleQuestTypes: ["DAILY"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "SUPERSONIC_STRIKE",
      primaryColor: "#9400d3",
      secondaryColor: "#200030",
      sound: "screech-slash",
      durationMs: 2000,
    },
    acquisitionAnimation: {
      title: "SHADOW DETECTED: BERU",
      vibe: "Supersonic sonic-boom, violet shadow blades & King of Ants roar",
      primaryColor: "#b5179e",
      particles: "violet-hyper-speed",
      silhouette: "ant-king-beru",
      durationMs: 6800,
    },
  },

  // --- TIER 5 — ENDGAME ---
  {
    id: "bellion",
    name: "BELLION",
    rank: SHADOW_RANKS.GRAND_MARSHAL,
    tier: "TIER 5 — ENDGAME",
    rarity: SHADOW_RARITIES.MYTHIC,
    abilityName: "SYSTEM OVERRIDE",
    description: "The Grand Marshal intervenes to trigger an emergency System Override, restoring a lost streak or critical quest failure.",
    unlockRequirements: {
      requiredLevel: 50,
      requiredCompletedQuests: 200,
      requiredDifficultQuests: 30,
      requiredConsistency: 10,
      requiredAchievements: ["level-5", "daily-warrior", "consistency", "shadow-awakened", "job-clear"],
      requiredSpecialQuest: "SECRET_QUEST_CLEAR", // Requires special Secret Quest clearing
      description: "Level 50, 200 completed quests, 30 difficult quests, multiple major achievements, high consistency, special Secret Quest requirement",
    },
    cooldown: 14 * 24 * 60 * 60 * 1000, // 14 days in ms
    effect: {
      type: "EMERGENCY_RECOVERY",
      powers: ["RESTORE_STREAK", "RESTORE_ANY_QUEST"],
    },
    eligibleQuestTypes: ["DAILY", "CONSISTENCY", "URGENT", "JOB", "SECRET"],
    unlocked: false,
    lastUsedAt: null,
    animation: {
      type: "COSMIC_VOID_OVERRIDE",
      primaryColor: "#00f7ff",
      secondaryColor: "#050014",
      sound: "abyssal-roar",
      durationMs: 3200,
    },
    acquisitionAnimation: {
      title: "GRAND MARSHAL DETECTED: BELLION",
      vibe: "Total UI blackout, cosmic monarch aura & celestial winged centurion",
      primaryColor: "#00f7ff",
      particles: "void-celestial",
      silhouette: "grand-marshal-bellion",
      durationMs: 8000,
    },
  },
];
