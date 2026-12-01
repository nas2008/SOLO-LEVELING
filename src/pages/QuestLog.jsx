import { useEffect, useState } from "react";
import { getUnifiedQuestLog, clearQuestHistory } from "../core/questLogCore";

function QuestLog() {
  const [quests, setQuests] = useState([]);
  const [filter, setFilter] = useState("ALL");

  const refreshLog = () => {
    setQuests(getUnifiedQuestLog());
  };

  useEffect(() => {
    const handleSync = () => {
      setQuests(getUnifiedQuestLog());
    };
    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
    };
  }, []);

  function handleClear() {
    clearQuestHistory();
    refreshLog();
  }

  const filteredQuests =
    filter === "ALL"
      ? quests
      : quests.filter((quest) => quest.type === filter);

  const completedCount = quests.filter((quest) => quest.completed).length;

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
          <span>SYSTEM QUEST LOG</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px" }}>LOG-001</span>
        </div>

        {/* SUMMARY */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
          }}
        >
          <div style={{ padding: "20px", borderRight: "1px solid rgba(11,113,133,0.5)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>TOTAL RECORDS</div>
            <div style={{ color: "#ffffff", fontSize: "28px", marginTop: "7px", fontWeight: "bold" }}>
              {quests.length}
            </div>
          </div>
          <div style={{ padding: "20px", borderRight: "1px solid rgba(11,113,133,0.5)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>COMPLETED</div>
            <div style={{ color: "#62ffb2", fontSize: "28px", marginTop: "7px", fontWeight: "bold" }}>
              {completedCount}
            </div>
          </div>
          <div style={{ padding: "20px" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>ACTIVE</div>
            <div style={{ color: "#35dfff", fontSize: "28px", marginTop: "7px", fontWeight: "bold" }}>
              {quests.length - completedCount}
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <div style={{ padding: "20px 25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px", marginBottom: "12px" }}>
            FILTER LOG ENTRIES
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["ALL", "DAILY", "SECRET", "JOB", "URGENT"].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                style={{
                  padding: "9px 15px",
                  background: filter === type ? "#06232d" : "transparent",
                  border: filter === type ? "1px solid #35dfff" : "1px solid #31515a",
                  color: filter === type ? "#35dfff" : "#6b9ca8",
                  fontFamily: "monospace",
                  fontSize: "10px",
                  letterSpacing: "1px",
                  cursor: "pointer",
                  fontWeight: filter === type ? "bold" : "normal",
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* QUEST LIST */}
        <div style={{ padding: "25px" }}>
          {filteredQuests.length === 0 ? (
            <div style={{ border: "1px solid #0b7185", padding: "50px 20px", textAlign: "center" }}>
              <div style={{ color: "#35dfff", fontSize: "18px", letterSpacing: "3px" }}>
                NO QUEST RECORDS
              </div>
              <div style={{ color: "#6b9ca8", fontSize: "11px", marginTop: "12px" }}>
                Active and completed quests across Daily, Secret, Job & Urgent will be archived here.
              </div>
            </div>
          ) : (
            filteredQuests.map((quest) => (
              <div
                key={quest.id}
                style={{
                  border: quest.completed ? "1px solid rgba(98, 255, 178, 0.3)" : "1px solid #0b7185",
                  background: quest.completed ? "rgba(98, 255, 178, 0.04)" : "rgba(0,35,48,0.22)",
                  padding: "20px",
                  marginBottom: "12px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "20px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#35dfff", fontSize: "10px", letterSpacing: "2px" }}>
                      {quest.type} PROTOCOL
                    </div>
                    <div style={{ color: "#ffffff", fontSize: "18px", marginTop: "7px", fontWeight: "bold" }}>
                      {quest.title}
                    </div>
                    {quest.description && (
                      <div style={{ color: "#8fbcc5", fontSize: "12px", lineHeight: "1.6", marginTop: "8px" }}>
                        {quest.description}
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: "right", minWidth: "100px" }}>
                    <div style={{ color: "#6b9ca8", fontSize: "9px" }}>REWARD</div>
                    <div style={{ color: "#ffd866", marginTop: "5px", fontWeight: "bold" }}>
                      {typeof quest.reward === "number" ? `+${quest.reward} XP` : quest.reward}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "15px",
                    paddingTop: "12px",
                    borderTop: "1px solid rgba(11,113,133,0.3)",
                    display: "flex",
                    justifyContent: "space-between",
                    color: quest.completed ? "#62ffb2" : "#35dfff",
                    fontSize: "10px",
                    letterSpacing: "2px",
                  }}
                >
                  <span>STATUS: {quest.completed ? "✓ COMPLETED" : "● IN PROGRESS"}</span>
                  {quest.completedAt && (
                    <span style={{ color: "#6b9ca8" }}>{new Date(quest.completedAt).toLocaleTimeString()}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* CONTROLS */}
        <div style={{ padding: "0 25px 25px", display: "flex", gap: "10px" }}>
          <button
            onClick={refreshLog}
            style={{
              flex: 1,
              padding: "12px",
              background: "#06232d",
              border: "1px solid #0b7185",
              color: "#35dfff",
              fontFamily: "monospace",
              letterSpacing: "2px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ↻ REFRESH QUEST LOG
          </button>
          <button
            onClick={handleClear}
            style={{
              flex: 1,
              padding: "12px",
              background: "transparent",
              border: "1px solid #31515a",
              color: "#6b9ca8",
              fontFamily: "monospace",
              letterSpacing: "2px",
              cursor: "pointer",
            }}
          >
            CLEAR LOG HISTORY
          </button>
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>COMPREHENSIVE QUEST REPOSITORY</span>
        </div>
      </section>
    </div>
  );
}

export default QuestLog;
