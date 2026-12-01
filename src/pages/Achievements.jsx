import { useEffect, useState } from "react";
import { getSystemState } from "../core/systemCore";
import { ACHIEVEMENTS, calculateAchievementState, checkAndNotifyAchievements } from "../core/achievementsCore";

export default function Achievements() {
  const [systemState, setSystemState] = useState(getSystemState());
  const [achievementState, setAchievementState] = useState(() =>
    calculateAchievementState(getSystemState())
  );
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const refreshAchievements = () => {
      const latest = getSystemState();
      setSystemState(latest);
      const { state } = checkAndNotifyAchievements(latest);
      setAchievementState(state);
    };
    window.addEventListener("focus", refreshAchievements);
    document.addEventListener("visibilitychange", refreshAchievements);
    return () => {
      window.removeEventListener("focus", refreshAchievements);
      document.removeEventListener("visibilitychange", refreshAchievements);
    };
  }, []);

  const filteredAchievements =
    filter === "ALL"
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((achievement) => achievement.type === filter);

  const unlockedCount = ACHIEVEMENTS.filter((a) => achievementState[a.id]).length;
  const totalCount = ACHIEVEMENTS.length;
  const progressPercentage = Math.floor((unlockedCount / totalCount) * 100);
  const player = systemState?.player || {};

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
          <span>SYSTEM ACHIEVEMENTS</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>ACH-001</span>
        </div>

        {/* SUMMARY CARDS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            padding: "20px 25px",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
          }}
        >
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "15px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px" }}>PLAYER LEVEL</div>
            <div style={{ color: "#ffffff", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              LV {player.level || 1}
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "15px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px" }}>HUNTER RANK</div>
            <div style={{ color: "#35dfff", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {player.rank || "E"}-RANK
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "15px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px" }}>ACHIEVEMENTS CLEARED</div>
            <div style={{ color: "#62ffb2", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {unlockedCount} / {totalCount}
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "15px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px" }}>COMPLETION RATE</div>
            <div style={{ color: "#ffd866", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {progressPercentage}%
            </div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div style={{ padding: "20px 25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "11px", color: "#6b9ca8" }}>
            <span>PROGRESSION MATRIX</span>
            <span style={{ color: "#35dfff" }}>{progressPercentage}% UNLOCKED</span>
          </div>
          <div style={{ height: "8px", background: "#05131a", border: "1px solid rgba(0, 217, 255, 0.2)", overflow: "hidden" }}>
            <div
              style={{
                width: `${progressPercentage}%`,
                height: "100%",
                background: "linear-gradient(90deg, #0b7185, #35dfff)",
                boxShadow: "0 0 10px rgba(53, 223, 255, 0.5)",
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>

        {/* FILTERS */}
        <div style={{ padding: "18px 25px", borderBottom: "1px solid rgba(11,113,133,0.5)", display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {["ALL", "PROGRESSION", "SYSTEM", "LEVEL", "SECRET", "JOB"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              style={{
                padding: "8px 14px",
                border: filter === item ? "1px solid #35dfff" : "1px solid #31515a",
                background: filter === item ? "#06232d" : "transparent",
                color: filter === item ? "#35dfff" : "#6b9ca8",
                cursor: "pointer",
                fontSize: "10px",
                fontFamily: "monospace",
                fontWeight: filter === item ? "bold" : "normal",
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ACHIEVEMENT CARDS */}
        <div style={{ padding: "25px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "15px" }}>
          {filteredAchievements.map((achievement) => {
            const unlocked = achievementState[achievement.id];
            return (
              <div
                key={achievement.id}
                style={{
                  border: unlocked ? "1px solid rgba(98, 255, 178, 0.5)" : "1px solid #0b7185",
                  background: unlocked ? "rgba(98, 255, 178, 0.05)" : "rgba(0,35,48,0.22)",
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "10px", color: unlocked ? "#62ffb2" : "#6b9ca8", letterSpacing: "1px" }}>
                      {achievement.type}
                    </span>
                    <span
                      style={{
                        padding: "3px 6px",
                        fontSize: "9px",
                        border: unlocked ? "1px solid #62ffb2" : "1px solid #31515a",
                        color: unlocked ? "#62ffb2" : "#6b9ca8",
                        fontWeight: "bold",
                      }}
                    >
                      {unlocked ? "✓ UNLOCKED" : "LOCKED"}
                    </span>
                  </div>

                  <h3 style={{ margin: "14px 0 6px", fontSize: "16px", color: unlocked ? "#ffffff" : "#91b6c0", letterSpacing: "1px" }}>
                    {achievement.title}
                  </h3>

                  <p style={{ margin: 0, fontSize: "12px", color: "#77959c", lineHeight: "1.6" }}>
                    {achievement.description}
                  </p>
                </div>

                <div style={{ marginTop: "16px", fontSize: "10px", color: unlocked ? "#62ffb2" : "#41636b" }}>
                  STATUS: {unlocked ? "ACHIEVED" : "INCOMPLETE"}
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>TROPHY & MILESTONE REGISTRY</span>
        </div>
      </section>
    </div>
  );
}
