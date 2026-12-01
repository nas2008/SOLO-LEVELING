import { useState, useEffect } from "react";
import { getJobQuest, createJobQuest, completeJobQuest, deleteJobQuest } from "../data/questEngine";
import { getSystemState } from "../core/systemCore";

function JobQuests() {
  const [systemState, setSystemState] = useState(getSystemState());
  const [jobQuest, setJobQuest] = useState(getJobQuest());
  const [message, setMessage] = useState("");
  const [questType, setQuestType] = useState("PROJECT");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reward, setReward] = useState("100");
  const [levelUpReward, setLevelUpReward] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setSystemState(getSystemState());
      setJobQuest(getJobQuest());
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const level = systemState.player.level;

  function handleCreate() {
    if (!title.trim()) {
      setMessage("ENTER A JOB QUEST TITLE.");
      return;
    }
    if (!description.trim()) {
      setMessage("ENTER A QUEST DESCRIPTION.");
      return;
    }

    const res = createJobQuest(level, title.trim(), description.trim(), Number(reward) || 100);
    if (res.success) {
      setJobQuest(res.quest);
      setMessage("JOB QUEST CREATED & ACTIVATED.");
      setTitle("");
      setDescription("");
      setReward("100");
    }
  }

  function handleComplete() {
    const res = completeJobQuest();
    if (res.success) {
      setJobQuest(res.quest);
      setMessage(`JOB QUEST COMPLETED! +${res.xpReward} XP, +${res.coinReward} Coins.`);
      setSystemState(getSystemState());
      if (res.levelUp) {
        setLevelUpReward(true);
      }
    } else {
      setMessage(res.message);
    }
  }

  function handleDelete() {
    deleteJobQuest();
    setJobQuest(null);
    setMessage("JOB QUEST REMOVED.");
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
            color: "#35dfff",
            letterSpacing: "4px",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          <span>JOB QUEST SYSTEM</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px" }}>JOB-001</span>
        </div>

        {/* LEVEL TRIGGER */}
        <div
          style={{
            padding: "18px 25px",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>
              CURRENT PLAYER LEVEL
            </div>
            <div style={{ color: "#ffffff", fontSize: "25px", marginTop: "5px" }}>
              LEVEL {level} ({systemState.player.rank}-RANK)
            </div>
          </div>
          <div style={{ textAlign: "right", color: "#35dfff", fontSize: "11px", letterSpacing: "1px" }}>
            LONG-TERM MILESTONE
            <br />
            MAJOR ADVANCEMENT GOALS
          </div>
        </div>

        {/* ACTIVE QUEST */}
        {jobQuest && (
          <div style={{ padding: "25px" }}>
            <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "15px" }}>
              CURRENT ACTIVE JOB QUEST
            </div>

            <div style={{ border: "1px solid #0b7185", padding: "25px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "20px" }}>
                <div>
                  <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>
                    {jobQuest.type || "PROJECT"}
                  </div>
                  <div style={{ color: "#ffffff", fontSize: "24px", marginTop: "8px", fontWeight: "bold" }}>
                    {jobQuest.title}
                  </div>
                </div>

                <div style={{ border: "1px solid #0b7185", padding: "10px 16px", textAlign: "center", minWidth: "80px" }}>
                  <div style={{ color: "#6b9ca8", fontSize: "9px" }}>CREATED</div>
                  <div style={{ color: "#35dfff", marginTop: "5px" }}>
                    LV.{jobQuest.levelCreated || jobQuest.requiredLevel || 1}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "20px", color: "#9bc7d0", fontSize: "13px", lineHeight: "1.8" }}>
                {jobQuest.description}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginTop: "25px" }}>
                <div style={{ border: "1px solid #0b7185", padding: "15px" }}>
                  <div style={{ color: "#6b9ca8", fontSize: "9px" }}>XP REWARD</div>
                  <div style={{ color: "#35dfff", fontSize: "20px", marginTop: "6px" }}>
                    +{jobQuest.xp ?? jobQuest.reward ?? 100} XP
                  </div>
                </div>
                <div style={{ border: "1px solid #0b7185", padding: "15px" }}>
                  <div style={{ color: "#6b9ca8", fontSize: "9px" }}>COINS REWARD</div>
                  <div style={{ color: "#ffd866", fontSize: "20px", marginTop: "6px" }}>
                    +{jobQuest.coins || 50} COINS
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: "20px",
                  padding: "12px",
                  border: "1px solid rgba(11,113,133,0.5)",
                  color: jobQuest.completed ? "#62ffb2" : "#35dfff",
                  fontSize: "11px",
                  letterSpacing: "2px",
                }}
              >
                STATUS: {jobQuest.completed ? "✓ COMPLETED" : "● ACTIVE OBJECTIVE"}
              </div>

              {!jobQuest.completed && (
                <button
                  onClick={handleComplete}
                  style={{
                    width: "100%",
                    marginTop: "20px",
                    padding: "14px",
                    background: "#06232d",
                    border: "1px solid #35dfff",
                    color: "#35dfff",
                    fontFamily: "monospace",
                    letterSpacing: "3px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  COMPLETE JOB QUEST
                </button>
              )}

              <button
                onClick={handleDelete}
                style={{
                  width: "100%",
                  marginTop: "10px",
                  padding: "10px",
                  background: "transparent",
                  border: "1px solid #31515a",
                  color: "#6b9ca8",
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                  cursor: "pointer",
                }}
              >
                REMOVE / RESET JOB QUEST
              </button>
            </div>
          </div>
        )}

        {/* CREATE NEW QUEST */}
        {!jobQuest && (
          <div style={{ padding: "30px 25px" }}>
            <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "20px" }}>
              INITIALIZE NEW JOB QUEST
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "8px" }}>
                OBJECTIVE TYPE
              </label>
              <select
                value={questType}
                onChange={(e) => setQuestType(e.target.value)}
                style={{
                  width: "100%",
                  padding: "13px",
                  background: "#030b10",
                  border: "1px solid #0b7185",
                  color: "#d8faff",
                  fontFamily: "monospace",
                }}
              >
                <option value="PROJECT">PROJECT ADVANCEMENT</option>
                <option value="MILESTONE">CAREER MILESTONE</option>
                <option value="CHALLENGE">MASTERY CHALLENGE</option>
                <option value="CERTIFICATION">SKILL CERTIFICATION</option>
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "8px" }}>
                QUEST TITLE
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.G. BUILD FULL-STACK PROTOCOL / FINISH PORTFOLIO"
                style={{
                  width: "100%",
                  padding: "13px",
                  boxSizing: "border-box",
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
                QUEST SPECIFICATION
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key deliverable, steps, and criteria of completion..."
                rows="4"
                style={{
                  width: "100%",
                  padding: "13px",
                  boxSizing: "border-box",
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
                XP REWARD VALUE
              </label>
              <input
                type="number"
                min="50"
                step="25"
                value={reward}
                onChange={(e) => setReward(e.target.value)}
                style={{
                  width: "100%",
                  padding: "13px",
                  boxSizing: "border-box",
                  background: "#030b10",
                  border: "1px solid #0b7185",
                  color: "#d8faff",
                  fontFamily: "monospace",
                  outline: "none",
                }}
              />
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
              DEPLOY JOB QUEST
            </button>
          </div>
        )}

        {message && (
          <div style={{ padding: "15px 25px", borderTop: "1px solid rgba(11,113,133,0.5)", color: "#35dfff", fontSize: "12px", letterSpacing: "1px" }}>
            {message}
          </div>
        )}

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>LONG-TERM PROGRESSION PROTOCOL</span>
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
            <div className="levelup-message">HUNTER CAPACITY EXPANDED</div>
            <button className="popup-button" onClick={() => setLevelUpReward(false)}>
              SYSTEM CONFIRMED
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobQuests;
