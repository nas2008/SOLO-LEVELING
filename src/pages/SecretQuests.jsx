import { useEffect, useState } from "react";
import "./SecretQuests.css";
import {
  getSecretQuestState,
  unlockSecretQuest,
  completeSecretQuest,
} from "../core/secretQuestCore";

import {
  completeQuest,
} from "../core/systemCore";

function SecretQuests() {
  const [secretState, setSecretState] = useState(() => getSecretQuestState());
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [completedReward, setCompletedReward] = useState(null);

  useEffect(() => {
    const handleSync = () => {
      setSecretState(getSecretQuestState());
    };
    window.addEventListener("focus", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
    };
  }, []);

  function handleUnlock() {
    const result = unlockSecretQuest(password);

    setMessage(result.message);

    if (result.success) {
      setSecretState(result.state);
      setPassword("");
    }
  }

  function handleComplete() {
    const result = completeSecretQuest();

    setMessage(result.message);

    if (!result.success) {
      return;
    }

    completeQuest(result.xpReward, 50);

    setCompletedReward({
      xp: result.xpReward,
      targetShadow: result.targetShadow,
    });

    setSecretState(result.state);
  }

  if (!secretState) {
    return (
      <div className="levelup-system">
        <main className="system-main">
          <section className="system-window">
            <div className="window-title">
              <span>SECRET QUEST</span>
              <span className="window-code">
                SECRET-001
              </span>
            </div>

            <div className="quest-content">
              SYSTEM INITIALIZING...
            </div>
          </section>
        </main>
      </div>
    );
  }

  const targetShadow = secretState.targetShadow;

  return (
    <div className="levelup-system">

      <header className="system-header">
        <div className="system-name">
          <span className="system-small">
            CLASSIFIED SYSTEM
          </span>

          <h1>SECRET QUEST</h1>

          <span className="system-online">
            ● RESTRICTED
          </span>
        </div>

        <div className="system-info">
          <span>SECRET PROTOCOL</span>
          <span>SHADOW EXTRACTION</span>
        </div>
      </header>

      <main className="system-main">

        {!secretState.unlocked && (
          <section className="system-window">

            <div className="window-title">
              <span>SYSTEM CLASSIFIED</span>

              <span className="window-code">
                LOCK-001
              </span>
            </div>

            <div className="secret-lock">

              <div className="secret-icon">
                🔒
              </div>

              <h2>
                SECRET QUEST LOCKED
              </h2>

              <p>
                This quest is restricted to authorized players.
              </p>

              <div className="secret-input-area">

                <label>
                  SYSTEM PASSWORD
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleUnlock();
                    }
                  }}
                  placeholder="ENTER PASSWORD"
                />

                <button
                  className="system-button"
                  onClick={handleUnlock}
                >
                  UNLOCK SECRET QUEST
                </button>

              </div>

              {message && (
                <div className="system-message">
                  {message}
                </div>
              )}

            </div>

          </section>
        )}

        {secretState.unlocked && (
          <>
            <section className="system-window">

              <div className="window-title">
                <span>SECRET QUEST</span>

                <span className="window-code">
                  SECRET-002
                </span>
              </div>

              <div className="secret-quest-content">

                <div className="secret-status">
                  ● ACCESS GRANTED
                </div>

                <h2>
                  {secretState.currentQuest?.title}
                </h2>

                <div className="quest-type">
                  TYPE: {secretState.currentQuest?.type}
                </div>

                <p className="secret-description">
                  {secretState.currentQuest?.description}
                </p>

                <div className="secret-rewards">

                  <div>
                    <span>XP REWARD</span>

                    <strong>
                      +{secretState.currentQuest?.xpReward} XP
                    </strong>
                  </div>

                  <div>
                    <span>TARGET SHADOW PROGRESS</span>

                    <strong>
                      {targetShadow ? targetShadow.name : "SHADOW ARMY"}
                    </strong>
                  </div>

                </div>

                {!secretState.completed && (
                  <button
                    className="system-button secret-complete-button"
                    onClick={handleComplete}
                  >
                    COMPLETE SECRET QUEST
                  </button>
                )}

                {secretState.completed && (
                  <div className="completed-state">
                    ✓ SECRET QUEST COMPLETED
                  </div>
                )}

                {message && (
                  <div className="system-message">
                    {message}
                  </div>
                )}

              </div>

            </section>

            {/* REAL SHADOW PROGRESSION DISCOVERY BOX */}
            {targetShadow && (
              <section className="system-window">
                <div className="window-title">
                  <span>SHADOW DISCOVERED // EXTRACTION TARGET</span>
                  <span className="window-code">
                    {targetShadow.rank}
                  </span>
                </div>

                <div className="shadow-target-discovery" style={{ padding: "18px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
                    <h3 style={{ margin: 0, fontSize: "1.4rem", letterSpacing: "2px", color: "#00f0ff" }}>
                      {targetShadow.name}
                    </h3>
                    <span style={{ fontSize: "0.8rem", color: "#ffd700", border: "1px solid rgba(255, 215, 0, 0.4)", padding: "2px 8px", borderRadius: "4px" }}>
                      {targetShadow.rarity || "RARE"}
                    </span>
                  </div>

                  <div style={{ fontSize: "0.85rem", color: "#a0aec0", marginBottom: "16px" }}>
                    ABILITY: <strong style={{ color: "#fff" }}>{targetShadow.abilityName}</strong> — {targetShadow.description}
                  </div>

                  <div style={{ background: "rgba(0, 0, 0, 0.4)", border: "1px solid rgba(0, 240, 255, 0.2)", borderRadius: "6px", padding: "14px" }}>
                    <div style={{ fontSize: "0.75rem", letterSpacing: "1.5px", color: "#64748b", marginBottom: "10px" }}>
                      UNLOCK REQUIREMENTS PROGRESS
                    </div>

                    {targetShadow.progress && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.85rem" }}>
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                            <span>HUNTER LEVEL</span>
                            <span>{targetShadow.progress.level.current} / {targetShadow.progress.level.target}</span>
                          </div>
                          <div style={{ height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{
                              height: "100%",
                              width: `${Math.min(100, (targetShadow.progress.level.current / (targetShadow.progress.level.target || 1)) * 100)}%`,
                              background: targetShadow.progress.level.ok ? "#00ffaa" : "#00f0ff"
                            }} />
                          </div>
                        </div>

                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                            <span>TOTAL COMPLETED QUESTS</span>
                            <span>{targetShadow.progress.quests.current} / {targetShadow.progress.quests.target}</span>
                          </div>
                          <div style={{ height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{
                              height: "100%",
                              width: `${Math.min(100, (targetShadow.progress.quests.current / (targetShadow.progress.quests.target || 1)) * 100)}%`,
                              background: targetShadow.progress.quests.ok ? "#00ffaa" : "#00f0ff"
                            }} />
                          </div>
                        </div>

                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                            <span>DIFFICULT QUESTS</span>
                            <span>{targetShadow.progress.difficultQuests.current} / {targetShadow.progress.difficultQuests.target}</span>
                          </div>
                          <div style={{ height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{
                              height: "100%",
                              width: `${Math.min(100, (targetShadow.progress.difficultQuests.current / (targetShadow.progress.difficultQuests.target || 1)) * 100)}%`,
                              background: targetShadow.progress.difficultQuests.ok ? "#00ffaa" : "#00f0ff"
                            }} />
                          </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "6px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                          <span>CONSISTENCY MILESTONE</span>
                          <span style={{ color: targetShadow.progress.consistency.ok ? "#00ffaa" : "#ffaa00" }}>
                            {targetShadow.progress.consistency.ok ? "✓ COMPLETE" : `STREAK ${targetShadow.progress.consistency.current}/${targetShadow.progress.consistency.target}`}
                          </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>REQUIRED ACHIEVEMENTS</span>
                          <span style={{ color: targetShadow.progress.achievements.ok ? "#00ffaa" : "#ffaa00" }}>
                            {targetShadow.progress.achievements.ok ? "✓ COMPLETE" : "PENDING"}
                          </span>
                        </div>

                        {targetShadow.unlockRequirements?.requiredSpecialQuest && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>SECRET QUEST REQUIREMENT</span>
                            <span style={{ color: targetShadow.progress.special.ok ? "#00ffaa" : "#ffaa00" }}>
                              {targetShadow.progress.special.ok ? "✓ SATISFIED" : "PENDING CLEAR"}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

      </main>

      {completedReward && (
        <div className="system-overlay">

          <div className="popup-window reward-popup">

            <div className="popup-code">
              SECRET-REWARD
            </div>

            <div className="popup-title">
              SECRET PROTOCOL CLEARED
            </div>

            <div className="popup-line" />

            <div className="xp-reward">
              +{completedReward.xp} XP
            </div>

            <div className="popup-quest">
              {completedReward.targetShadow
                ? `Progression advanced toward ${completedReward.targetShadow.name}!`
                : "Shadow requirement progress recorded."}
            </div>

            <button
              className="popup-button"
              onClick={() =>
                setCompletedReward(null)
              }
            >
              SYSTEM CONFIRMED
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default SecretQuests;
