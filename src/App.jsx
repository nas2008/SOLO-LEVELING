import SystemNav from "./components/SystemNav";
import SystemAssistant from "./components/SystemAssistant";
//import PWAUpdateBanner from "./components/PWAUpdateBanner";
import SystemBootSequence from "./components/SystemBootSequence";
import PageTransitionWrapper from "./components/PageTransitionWrapper";
import QuestCompletionCelebration from "./components/QuestCompletionCelebration";
import LevelUpCinematicModal from "./components/LevelUpCinematicModal";
import ShadowAcquisitionModal from "./components/ShadowAcquisitionModal";
import ShadowActivationModal from "./components/ShadowActivationModal";

// ── Finishing-touch systems ───────────────────────────────────────────────────
import DailyBriefingModal from "./components/DailyBriefingModal";
import MilestoneCinematicModal from "./components/MilestoneCinematicModal";
import ShadowSignalModal from "./components/ShadowSignalModal";
import { hasSeenBriefingToday, markBriefingSeen, generateBriefingData } from "./core/dailyBriefingCore";
import { checkMilestones } from "./core/milestoneCore";
import { evaluateShadowSignals } from "./core/shadowSignalCore";

// ── Momentum / Daily Consistency system ──────────────────────────────────────
import MissConsequenceModal from "./components/MissConsequenceModal";
import MomentumMilestoneModal from "./components/MomentumMilestoneModal";
import {
  getMomentumState,
  recordDayComplete,
  recordDayMissed,
  useRecoveryChance,
  acceptMissConsequence,
  hasPendingMissToday,
} from "./core/momentumCore";
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState, useCallback, useRef } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

import {
  getSystemState,
  completeQuest,
  addCoins,
} from "./core/systemCore";

import {
  evaluateShadowUnlocks,
  markAcquisitionShown,
  processQuestRewardsWithShadows,
  incrementDifficultQuestCount,
} from "./core/shadowCore";

import {
  getDailyQuests,
  completeDailyQuest,
  areAllQuestsComplete,
  setDailyTopic,
  setWorkoutMode,
  setWorkoutDay,
} from "./data/questEngine";

import {
  getConsistencyState,
  completeDay,
  startNextDay,
} from "./core/consistencyCore";

import {
  getDailyCycleState,
  startDay,
  completeDailyCycle,
} from "./core/dailyCycleCore";

import {
  getDayManagerState,
  initializeDayManager,
} from "./core/dayManager";

import { pushNotification } from "./core/notificationCore";
import { playSystemSound } from "./core/settingsCore";
import { isQuestRewarded } from "./core/validationCore";
import { fetchCloudProgress, restoreCloudSnapshotToLocalStorage } from "./core/cloudSyncCore";

import Home from "./pages/Home";
import DailyQuests from "./pages/DailyQuests";
import Status from "./pages/Status";
import SecretQuests from "./pages/SecretQuests";
import JobQuests from "./pages/JobQuests";
import UrgentQuest from "./pages/UrgentQuest";
import QuestLog from "./pages/QuestLog";
import Store from "./pages/Store";
import Achievements from "./pages/Achievements";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import ShadowArmy from "./pages/ShadowArmy";
import EvidenceArchive from "./pages/EvidenceArchive";
import AuthGate from "./components/AuthGate";
import { supabase } from "./lib/supabaseClient";

function App() {
  const [systemState, setSystemState] = useState(getSystemState());
  const [quests, setQuests] = useState(getDailyQuests());
  const [, setConsistency] = useState(getConsistencyState());
  const [dailyCycle, setDailyCycle] = useState(getDailyCycleState());
  const [dayManager, setDayManager] = useState(getDayManagerState());
  const [message, setMessage] = useState("DAILY QUEST SYSTEM: ONLINE.");
  const [reward, setReward] = useState(null);
  const [levelUp, setLevelUp] = useState(false);
  const [studyTopic, setStudyTopic] = useState("");
  const [codingTopic, setCodingTopic] = useState("");
  const [pendingAcquisitions, setPendingAcquisitions] = useState([]);
  const [activeShadowCinematic, setActiveShadowCinematic] = useState(null);

  // ── Finishing-touch state ─────────────────────────────────────────────────
  const [briefingData, setBriefingData] = useState(null);
  const [currentMilestone, setCurrentMilestone] = useState(null);
  const [currentSignal, setCurrentSignal] = useState(null);

  // ── Momentum system state ─────────────────────────────────────────────────
  const [momentumState, setMomentumState] = useState(getMomentumState());
  const [pendingMomentumMilestone, setPendingMomentumMilestone] = useState(null);
  const [missResult, setMissResult] = useState(null); // non-null = show miss modal

  const disciplineTasks = [
    "ARRANGE THE BED",
    "EAT MORNING MEAL",
    "BE CLEAN",
    "EAT NIGHT MEAL",
    "GET BETTER SLEEP AT CORRECT TIME",
  ];

  const [disciplineCompleted, setDisciplineCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem("LEVELUP_DISCIPLINE_TASKS");
      return saved ? JSON.parse(saved) : [false, false, false, false, false];
    } catch {
      return [false, false, false, false, false];
    }
  });

  const gymWorkouts = ["CHEST", "BACK", "TRICEPS", "BICEPS", "SHOULDER", "LEG"];

  const [selectedGymWorkout, setSelectedGymWorkout] = useState(() => {
    return localStorage.getItem("LEVELUP_GYM_WORKOUT") || "CHEST";
  });

  const [isBooting, setIsBooting] = useState(true);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const restoringUidRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function handlePostLoginRestore(uid) {
      if (!uid) return;
      if (sessionStorage.getItem("LEVELUP_CLOUD_RESTORED_UID") === uid) return;
      if (restoringUidRef.current === uid) return;

      restoringUidRef.current = uid;
      try {
        const { data: cloudRow, error: fetchErr } = await fetchCloudProgress(uid);
        if (!mounted) return;

        if (fetchErr) {
          setMessage(`CLOUD RESTORE FAILED: ${fetchErr.message.toUpperCase()}`);
          return;
        }

        if (!cloudRow) {
          sessionStorage.setItem("LEVELUP_CLOUD_RESTORED_UID", uid);
          return;
        }

        const res = restoreCloudSnapshotToLocalStorage(cloudRow.progress);
        if (res.success) {
          sessionStorage.setItem("LEVELUP_CLOUD_RESTORED_UID", uid);
          window.location.reload();
          return;
        }

        setMessage(res.message || "CLOUD RESTORE FAILED: INVALID SNAPSHOT.");
      } finally {
        if (restoringUidRef.current === uid) {
          restoringUidRef.current = null;
        }
      }
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data?.session ?? null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      if (event === "SIGNED_OUT") {
        sessionStorage.removeItem("LEVELUP_CLOUD_RESTORED_UID");
        restoringUidRef.current = null;
      }
      if (event === "SIGNED_IN" && nextSession?.user?.id) {
        const uid = nextSession.user.id;
        queueMicrotask(() => {
          if (mounted) handlePostLoginRestore(uid);
        });
      }
      setSession(nextSession ?? null);
      setAuthLoading(false);
      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // ── Shared: run level milestone + shadow signal checks ───────────────────
  const runProgressionChecks = useCallback(() => {
    const milestone = checkMilestones();
    if (milestone) {
      if (milestone.coinReward > 0) addCoins(milestone.coinReward);
      setCurrentMilestone(milestone);
      pushNotification("SYSTEM", "MILESTONE REACHED", `Level ${milestone.level}: ${milestone.title}`);
      return;
    }
    if (!currentMilestone) {
      const signal = evaluateShadowSignals();
      if (signal) {
        setCurrentSignal(signal);
        pushNotification("SYSTEM", "SHADOW SIGNAL DETECTED",
          `Stage ${signal.stage}: ${signal.stageLabel}`);
      }
    }
  }, [currentMilestone]);

  // ── Boot complete handler ─────────────────────────────────────────────────
  const handleBootComplete = useCallback(() => {
    setIsBooting(false);
    if (!hasSeenBriefingToday()) {
      setBriefingData(generateBriefingData());
    }
    runProgressionChecks();
  }, [runProgressionChecks]);

  // ── Persist discipline & gym ──────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("LEVELUP_DISCIPLINE_TASKS", JSON.stringify(disciplineCompleted));
  }, [disciplineCompleted]);

  useEffect(() => {
    localStorage.setItem("LEVELUP_GYM_WORKOUT", selectedGymWorkout);
  }, [selectedGymWorkout]);

  // ── Tab/focus sync ────────────────────────────────────────────────────────
  useEffect(() => {
    const syncAll = () => {
      setSystemState(getSystemState());
      setQuests(getDailyQuests());
      setConsistency(getConsistencyState());
      setDailyCycle(getDailyCycleState());
      setDayManager(getDayManagerState());
      setMomentumState(getMomentumState());
    };
    window.addEventListener("focus", syncAll);
    document.addEventListener("visibilitychange", syncAll);
    return () => {
      window.removeEventListener("focus", syncAll);
      document.removeEventListener("visibilitychange", syncAll);
    };
  }, []);

  // ── On mount: check shadow unlocks + day init ─────────────────────────────
  useEffect(() => {
    const unlocked = evaluateShadowUnlocks();
    if (unlocked && unlocked.length > 0) setPendingAcquisitions(unlocked);
  }, []);

  useEffect(() => {
    const result = initializeDayManager();
    setDayManager(getDayManagerState());

    if (result.status === "FIRST_LAUNCH" || result.status === "NEW_DAY") {
      startDay(result.systemDay);
      startNextDay(result.systemDay);
      setDailyCycle(getDailyCycleState());
      setQuests(getDailyQuests());
      setDisciplineCompleted([false, false, false, false, false]);

      const logMsg =
        result.status === "FIRST_LAUNCH"
          ? `DAY ${String(result.systemDay).padStart(2, "0")} INITIALIZED.`
          : `NEW DAY DETECTED. DAY ${String(result.systemDay).padStart(2, "0")} INITIALIZED.`;
      setMessage(logMsg);
      pushNotification("SYSTEM", "CALENDAR SYNC", logMsg);

      // ── Momentum: check if previous day was missed (new day, no completion yesterday) ──
      if (result.status === "NEW_DAY") {
        const mState = getMomentumState();
        const today = new Date().toISOString().split("T")[0];
        // If lastCompletedDate is not today and not yesterday → missed
        const lastDate = mState.lastCompletedDate;
        if (lastDate) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          if (lastDate !== yesterdayStr && lastDate !== today) {
            if (!hasPendingMissToday()) {
              const mr = recordDayMissed();
              setMomentumState(getMomentumState());
              setMissResult(mr);
            }
          }
        }
      }
    }
  }, []);

  // ── Quest handlers ────────────────────────────────────────────────────────
  function handleStudyTopicUpdate() {
    const result = setDailyTopic("STUDY", studyTopic);
    if (!result?.success) { setMessage(result?.message || "FAILED."); playSystemSound("error"); return; }
    setQuests(getDailyQuests());
    setMessage(`STUDY TOPIC UPDATED: ${result.topic}`);
    setStudyTopic("");
    playSystemSound("click");
  }

  function handleCodingTopicUpdate() {
    const result = setDailyTopic("CODING", codingTopic);
    if (!result?.success) { setMessage(result?.message || "FAILED."); playSystemSound("error"); return; }
    setQuests(getDailyQuests());
    setMessage(`CODING TOPIC UPDATED: ${result.topic}`);
    setCodingTopic("");
    playSystemSound("click");
  }

  function handleWorkoutModeChange(mode) {
    const result = setWorkoutMode(mode);
    if (!result?.success) { setMessage(result?.message || "FAILED."); playSystemSound("error"); return; }
    setQuests(getDailyQuests());
    setMessage(`WORKOUT MODE: ${result.mode}`);
    playSystemSound("click");
  }

  function handleGymWorkoutChange(workout) {
    setSelectedGymWorkout(workout);
    setWorkoutDay(workout);
    setQuests(getDailyQuests());
    setMessage(`GYM WORKOUT SELECTED: ${workout}`);
    playSystemSound("click");
  }

  function handleDisciplineToggle(index) {
    setDisciplineCompleted((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      playSystemSound("click");
      return updated;
    });
  }

  const allDisciplineComplete = disciplineCompleted.every((t) => t === true);

  function handleQuestComplete(questId) {
    const quest = quests.find((item) => item.id === questId);

    if (!isQuestRewarded(questId, "DAILY")) {
      setMessage("MISSION VALIDATION REQUIRED BEFORE CLAIMING REWARDS.");
      playSystemSound("error");
      return;
    }

    if (quest?.title === "DISCIPLINE" && !allDisciplineComplete) {
      setMessage("COMPLETE ALL DISCIPLINE TASKS FIRST.");
      playSystemSound("error");
      return;
    }
    if (quest?.title === "EXERCISE") {
      const mode = quest.workoutMode || "HOME";
      if (mode === "GYM" && !selectedGymWorkout) {
        setMessage("SELECT A GYM WORKOUT FIRST.");
        playSystemSound("error");
        return;
      }
    }

    const result = completeDailyQuest(questId);
    if (!result?.success) {
      setMessage(result?.message || "QUEST PROCESSING ERROR.");
      playSystemSound("error");
      return;
    }

    if (result.quest?.title === "EXERCISE" || result.quest?.title === "CODING") {
      incrementDifficultQuestCount();
    }

    const shadowBoost = processQuestRewardsWithShadows(result.xpReward, result.coinReward || 0, "DAILY");
    const xpResult = completeQuest(shadowBoost.xp, shadowBoost.coins);

    setQuests(getDailyQuests());
    setSystemState(getSystemState());
    setConsistency(getConsistencyState());

    const newShadows = evaluateShadowUnlocks();
    if (newShadows?.length > 0) setPendingAcquisitions((prev) => [...prev, ...newShadows]);

    setMessage(`QUEST COMPLETE: ${result.quest.title}`);
    setReward({ title: result.quest.title, xp: shadowBoost.xp, coins: shadowBoost.coins });

    if (xpResult?.levelUp) setLevelUp(true);

    // ── All quests done: record day complete for consistency + momentum ──────
    if (areAllQuestsComplete()) {
      const dayResult = completeDay();
      if (dayResult?.success) {
        const updatedConsistency = getConsistencyState();
        setConsistency(updatedConsistency);
        const cycleResult = completeDailyCycle(updatedConsistency.currentDay);
        if (cycleResult?.success) setDailyCycle(getDailyCycleState());

        setMessage(`ALL DAILY QUESTS CLEARED! DAY ${String(updatedConsistency.currentDay).padStart(2, "0")} COMPLETED.`);
        pushNotification("SYSTEM", "DAY COMPLETE",
          `Day ${updatedConsistency.currentDay} cleared! Streak: ${updatedConsistency.currentStreak} days.`);

        // ── MOMENTUM: record the completed day, check streak milestones ──────
        const momResult = recordDayComplete();
        setMomentumState(getMomentumState());

        if (momResult.newMilestones?.length > 0) {
          // Queue first milestone — user dismisses one at a time
          setPendingMomentumMilestone(momResult.newMilestones[0]);
        }
      }
    }

    // Level-up / shadow progression checks
    setTimeout(runProgressionChecks, 400);
  }

  const completedCount = quests.filter((q) => q.completed).length;
  const totalCount = quests.length;
  const requiredXP = systemState.player.level * 100;
  const xpPercentage = Math.min((systemState.player.xp / requiredXP) * 100, 100);

  // ── Briefing dismiss ──────────────────────────────────────────────────────
  const handleBriefingDismiss = () => {
    markBriefingSeen();
    setBriefingData(null);
    runProgressionChecks();
  };

  // ── Milestone dismiss ─────────────────────────────────────────────────────
  const handleMilestoneDismiss = () => {
    setCurrentMilestone(null);
    const signal = evaluateShadowSignals();
    if (signal) {
      setCurrentSignal(signal);
      pushNotification("SYSTEM", "SHADOW SIGNAL DETECTED", `Stage ${signal.stage}: ${signal.stageLabel}`);
    }
  };

  // ── Miss consequence modal handlers ───────────────────────────────────────
  const handleMissRecover = () => {
    useRecoveryChance();
    setMomentumState(getMomentumState());
    setMissResult(null);
    pushNotification("SYSTEM", "RECOVERY ACTIVATED", "One recovery chance used. Momentum partially restored.");
  };

  const handleMissAccept = () => {
    acceptMissConsequence();
    setMomentumState(getMomentumState());
    setMissResult(null);
  };

  if (authLoading) {
    return (
      <div className="auth-gate-container">
        <div className="auth-gate-card" style={{ textAlign: "center" }}>
          <div className="auth-tag">// VERIFYING SYSTEM ACCESS...</div>
        </div>
      </div>
    );
  }

  if (!session || isPasswordRecovery) {
    return (
      <AuthGate
        initialMode={isPasswordRecovery ? "UPDATE_PASSWORD" : "SIGN_IN"}
        onPasswordUpdated={() => setIsPasswordRecovery(false)}
      />
    );
  }

  if (authLoading) {
    return (
      <div className="auth-gate-container">
        <div className="auth-gate-card" style={{ textAlign: "center" }}>
          <div className="auth-tag">// VERIFYING SYSTEM ACCESS...</div>
        </div>
      </div>
    );
  }

  if (!session || isPasswordRecovery) {
    return (
      <AuthGate
        initialMode={isPasswordRecovery ? "UPDATE_PASSWORD" : "SIGN_IN"}
        onPasswordUpdated={() => setIsPasswordRecovery(false)}
      />
    );
  }

  if (authLoading) {
    return (
      <div className="auth-gate-container">
        <div className="auth-gate-card" style={{ textAlign: "center" }}>
          <div className="auth-tag">// VERIFYING SYSTEM ACCESS...</div>
        </div>
      </div>
    );
  }

  if (!session || isPasswordRecovery) {
    return (
      <AuthGate
        initialMode={isPasswordRecovery ? "UPDATE_PASSWORD" : "SIGN_IN"}
        onPasswordUpdated={() => setIsPasswordRecovery(false)}
      />
    );
  }

  return (
    <>
      {isBooting && <SystemBootSequence onComplete={handleBootComplete} />}
      {/* <PWAUpdateBanner /> */}
      <SystemNav />

      <PageTransitionWrapper>
        <Routes>
          <Route
            path="/"
            element={
              <Status
                systemState={systemState}
                dayManager={dayManager}
                dailyCycle={dailyCycle}
                quests={quests}
                completedCount={completedCount}
                totalCount={totalCount}
                requiredXP={requiredXP}
                xpPercentage={xpPercentage}
                message={message}
              />
            }
          />
          <Route
            path="/status"
            element={
              <Status
                systemState={systemState}
                dayManager={dayManager}
                dailyCycle={dailyCycle}
                quests={quests}
                completedCount={completedCount}
                totalCount={totalCount}
                requiredXP={requiredXP}
                xpPercentage={xpPercentage}
                message={message}
              />
            }
          />
          <Route path="/home" element={<Home />} />
          <Route
            path="/daily"
            element={
              <DailyQuests
                quests={quests}
                studyTopic={studyTopic}
                setStudyTopic={setStudyTopic}
                codingTopic={codingTopic}
                setCodingTopic={setCodingTopic}
                handleStudyTopicUpdate={handleStudyTopicUpdate}
                handleCodingTopicUpdate={handleCodingTopicUpdate}
                disciplineTasks={disciplineTasks}
                disciplineCompleted={disciplineCompleted}
                handleDisciplineToggle={handleDisciplineToggle}
                allDisciplineComplete={allDisciplineComplete}
                handleWorkoutModeChange={handleWorkoutModeChange}
                gymWorkouts={gymWorkouts}
                selectedGymWorkout={selectedGymWorkout}
                handleGymWorkoutChange={handleGymWorkoutChange}
                handleQuestComplete={handleQuestComplete}
                momentumState={momentumState}
              />
            }
          />
          <Route
            path="/shadows"
            element={
              <ShadowArmy
                onTriggerActivation={(shadow, detail) => {
                  setActiveShadowCinematic({ shadow, detail });
                }}
              />
            }
          />
          <Route path="/secret" element={<SecretQuests />} />
          <Route path="/job" element={<JobQuests />} />
          <Route path="/urgent" element={<UrgentQuest />} />
          <Route path="/log" element={<QuestLog />} />
          <Route path="/store" element={<Store />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/evidence" element={<EvidenceArchive />} />
        </Routes>
      </PageTransitionWrapper>

      <SystemAssistant />

      {/* ── DAILY BRIEFING ────────────────────────────────────────────────── */}
      {!isBooting && briefingData && !currentMilestone && !currentSignal && !missResult && (
        <DailyBriefingModal briefingData={briefingData} onDismiss={handleBriefingDismiss} />
      )}

      {/* ── LEVEL MILESTONE CINEMATIC ─────────────────────────────────────── */}
      {currentMilestone && !briefingData && (
        <MilestoneCinematicModal milestone={currentMilestone} onDismiss={handleMilestoneDismiss} />
      )}

      {/* ── SHADOW SIGNAL ────────────────────────────────────────────────── */}
      {currentSignal && !briefingData && !currentMilestone && (
        <ShadowSignalModal signalEvent={currentSignal} onDismiss={() => setCurrentSignal(null)} />
      )}

      {/* ── MOMENTUM MILESTONE ───────────────────────────────────────────── */}
      {pendingMomentumMilestone && !briefingData && !currentMilestone && !currentSignal && !missResult && (
        <MomentumMilestoneModal
          milestone={pendingMomentumMilestone}
          currentStreak={momentumState.currentStreak}
          onDismiss={() => setPendingMomentumMilestone(null)}
        />
      )}

      {/* ── MISS CONSEQUENCE ─────────────────────────────────────────────── */}
      {missResult && !briefingData && (
        <MissConsequenceModal
          missResult={missResult}
          onRecover={handleMissRecover}
          onAccept={handleMissAccept}
        />
      )}

      {/* ── QUEST COMPLETION CELEBRATION ──────────────────────────────────── */}
      {reward && (
        <QuestCompletionCelebration reward={reward} onConfirm={() => setReward(null)} />
      )}

      {/* ── LEVEL UP ─────────────────────────────────────────────────────── */}
      {levelUp && (
        <LevelUpCinematicModal
          newLevel={systemState.player.level}
          rank={systemState.player.rank}
          title={systemState.player.title}
          onAccept={() => {
            setLevelUp(false);
            setTimeout(runProgressionChecks, 100);
          }}
        />
      )}

      {/* ── SHADOW ACQUISITION ───────────────────────────────────────────── */}
      {pendingAcquisitions.length > 0 && (
        <ShadowAcquisitionModal
          shadow={pendingAcquisitions[0]}
          onDismiss={() => {
            const current = pendingAcquisitions[0];
            markAcquisitionShown(current.id);
            setPendingAcquisitions((prev) => prev.slice(1));
          }}
        />
      )}

      {/* ── SHADOW ACTIVATION ─────────────────────────────────────────────── */}
      {activeShadowCinematic && (
        <ShadowActivationModal
          shadow={activeShadowCinematic.shadow}
          detail={activeShadowCinematic.detail}
          onComplete={() => setActiveShadowCinematic(null)}
        />
      )}
    </>
  );
}

export default App;
