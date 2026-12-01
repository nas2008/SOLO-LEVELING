import { useEffect, useState } from "react";
import {
  getUrgentQuest,
  createUrgentQuest,
  completeUrgentQuest,
  cancelUrgentQuest,
} from "../data/questEngine";
import { getSystemState } from "../core/systemCore";

function UrgentQuest() {
  const [urgentQuest, setUrgentQuest] = useState(getUrgentQuest());
  const [systemState, setSystemState] = useState(getSystemState());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("HIGH");
  const [message, setMessage] = useState("");
  const [levelUpReward, setLevelUpReward] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setUrgentQuest(getUrgentQuest());
      setSystemState(getSystemState());
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  function handleCreate() {
    if (!title.trim()) {
      setMessage("ENTER AN URGENT QUEST TITLE.");
      return;
    }
    if (!description.trim()) {
      setMessage("ENTER THE QUEST OBJECTIVE.");
      return;
    }

    const res = createUrgentQuest(title.trim(), description.trim(), priority);
    if (res.success) {
      setUrgentQuest(res.quest);
      setMessage("URGENT PROTOCOL BROADCASTED.");
      setTitle("");
      setDescription("");
    }
  }

  function handleComplete() {
    const res = completeUrgentQuest();
    if (res.success) {
      setUrgentQuest(res.quest);
      setMessage(`URGENT QUEST COMPLETED! +${res.xpReward} XP, +${res.coinReward} Coins.`);
      setSystemState(getSystemState());
      if (res.levelUp) {
        setLevelUpReward(true);
      }
    } else {
      setMessage(res.message);
    }
  }

  function handleCancel() {
    cancelUrgentQuest();
    setUrgentQuest(null);
    setMessage("URGENT PROTOCOL DEACTIVATED.");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "clamp(15px, 3vw, 30px)",
        boxSizing: "border-box",
        background: "#02070b",
        color: "#d8faff",
        fontFamily: "monospace",
      }}
    >
      <section
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          border: "1px solid #0b7185",
          background: "rgba(2, 12, 18, 0.96)",
          boxShadow: "0 0 30px rgba(0, 180, 220, 0.08)",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 22px",
            borderBottom: "1px solid #0b7185",
            color: "#ff3d67",
            letterSpacing: "4px",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          <span>URGENT QUEST ALERT</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>URGENT-001</span>
        </div>

        {/* WARNING */}
        <div style={{ padding: "20px 25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#ff3d67", fontSize: "11px", letterSpacing: "3px" }}>
            HIGH-PRIORITY EMERGENCIES
          </div>
          <div style={{ marginTop: "10px", color: "#8fbcc5", fontSize: "12px", lineHeight: "1.7" }}>
            Immediate high-priority objectives. Clearing urgent quests rewards bonus experience, system coins,
            and maintains hunter alertness across all daily sectors.
          </div>
        </div>

        {/* ACTIVE QUEST */}
        {urgentQuest && (
          <div style={{ padding: "25px" }}>
            <div
              style={{
                border: "1px solid #ff3d67",
                background: "rgba(255, 61, 103, 0.05)",
                padding: "25px",
                boxShadow: "0 0 20px rgba(255, 61, 103, 0.1)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "20px" }}>
                <div>
                  <div style={{ color: "#ff3d67", fontSize: "10px", letterSpacing: "2px" }}>
                    PRIORITY LEVEL: {urgentQuest.priority}
                  </div>
                  <div style={{ color: "#ffffff", fontSize: "26px", marginTop: "8px", fontWeight: "bold" }}>
                    {urgentQuest.title}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "#6b9ca8", fontSize: "10px" }}>STATUS</div>
                  <div
                    style={{
                      marginTop: "6px",
                      color: urgentQuest.completed ? "#62ffb2" : "#ff3d67",
                      fontSize: "12px",
                      letterSpacing: "2px",
                      fontWeight: "bold",
                    }}
                  >
                    {urgentQuest.completed ? "✓ COMPLETED" : "● ACTIVE ALERT"}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "20px", color: "#9bc7d0", fontSize: "13px", lineHeight: "1.8" }}>
                {urgentQuest.description}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginTop: "20px" }}>
                <div style={{ border: "1px solid #0b7185", padding: "12px" }}>
                  <span style={{ fontSize: "9px", color: "#6b9ca8" }}>REWARD XP</span>
                  <div style={{ fontSize: "18px", color: "#35dfff", marginTop: "4px" }}>
                    +{urgentQuest.xp || 100} XP
                  </div>
                </div>
                <div style={{ border: "1px solid #0b7185", padding: "12px" }}>
                  <span style={{ fontSize: "9px", color: "#6b9ca8" }}>REWARD COINS</span>
                  <div style={{ fontSize: "18px", color: "#ffd866", marginTop: "4px" }}>
                    +{urgentQuest.coins || 50} COINS
                  </div>
                </div>
              </div>

              {!urgentQuest.completed && (
                <button
                  onClick={handleComplete}
                  style={{
                    width: "100%",
                    marginTop: "25px",
                    padding: "15px",
                    background: "#ff3d67",
                    border: "1px solid #ff3d67",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    letterSpacing: "3px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  CLEAR URGENT QUEST
                </button>
              )}

              <button
                onClick={handleCancel}
                style={{
                  width: "100%",
                  marginTop: "10px",
                  padding: "11px",
                  background: "transparent",
                  border: "1px solid #31515a",
                  color: "#6b9ca8",
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                  cursor: "pointer",
                }}
              >
                DISMISS URGENT QUEST
              </button>
            </div>
          </div>
        )}

        {/* CREATE QUEST */}
        {!urgentQuest && (
          <div style={{ padding: "30px 25px" }}>
            <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "22px" }}>
              DECLARE URGENT PRIORITY MISSION
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "8px" }}>
                MISSION TITLE
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ENTER CRITICAL DEADLINE OR EMERGENCY TASK"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px",
                  background: "#030b10",
                  border: "1px solid #0b7185",
                  color: "#d8faff",
                  fontFamily: "monospace",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "8px" }}>
                OBJECTIVE DETAILS
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the urgent objective..."
                rows="4"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px",
                  background: "#030b10",
                  border: "1px solid #0b7185",
                  color: "#d8faff",
                  fontFamily: "monospace",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ marginBottom: "25px" }}>
              <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "8px" }}>
                PRIORITY TIER
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{
                  width: "100%",
                  padding: "13px",
                  boxSizing: "border-box",
                  background: "#030b10",
                  border: "1px solid #0b7185",
                  color: "#d8faff",
                  fontFamily: "monospace",
                }}
              >
                <option value="CRITICAL">CRITICAL PRIORITY (+150 XP, +75 COINS)</option>
                <option value="HIGH">HIGH PRIORITY (+100 XP, +50 COINS)</option>
                <option value="NORMAL">NORMAL PRIORITY (+75 XP, +35 COINS)</option>
              </select>
            </div>

            <button
              onClick={handleCreate}
              style={{
                width: "100%",
                padding: "15px",
                background: "#06232d",
                border: "1px solid #35dfff",
                color: "#35dfff",
                fontFamily: "monospace",
                letterSpacing: "3px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              TRIGGER URGENT ALERT
            </button>
          </div>
        )}

        {message && (
          <div style={{ padding: "15px 25px", borderTop: "1px solid rgba(11,113,133,0.5)", color: "#35dfff", fontSize: "12px", letterSpacing: "1px" }}>
            {message}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>HIGH PRIORITY DIRECTIVE</span>
        </div>
      </section>

      {/* LEVEL UP MODAL */}
      {levelUpReward && (
        <div className="system-overlay">
          <div className="popup-window level-popup">
            <div className="popup-code">SYSTEM-LEVEL</div>
            <div className="levelup-title">LEVEL UP</div>
            <div className="levelup-level">LV {String(systemState.player.level).padStart(2, "0")}</div>
            <div className="popup-line"></div>
            <div className="levelup-message">POWER INCREASE CONFIRMED</div>
            <button className="popup-button" onClick={() => setLevelUpReward(false)}>
              SYSTEM CONFIRMED
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UrgentQuest;
