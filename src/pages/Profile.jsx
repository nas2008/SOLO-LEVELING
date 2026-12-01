import { useEffect, useState } from "react";
import { getSystemState, updatePlayerProfile, getXPProgress } from "../core/systemCore";
import jinwooAvatar from "/jinwoo-avatar.jpg";

export default function Profile() {
  const [systemState, setSystemState] = useState(getSystemState());
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(systemState.player.name || "PLAYER");
  const [bio, setBio] = useState(systemState.player.bio || "LEVELUP SYSTEM USER");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const refreshProfile = () => {
      const current = getSystemState();
      setSystemState(current);
      setName(current.player.name);
      setBio(current.player.bio);
    };
    window.addEventListener("focus", refreshProfile);
    document.addEventListener("visibilitychange", refreshProfile);
    return () => {
      window.removeEventListener("focus", refreshProfile);
      document.removeEventListener("visibilitychange", refreshProfile);
    };
  }, []);

  function handleSave() {
    const updated = updatePlayerProfile({ name, bio });
    setSystemState(updated);
    setEditing(false);
    setMessage("HUNTER IDENTITY UPDATED IN SYSTEM CORE.");
    setTimeout(() => setMessage(""), 3000);
  }

  const player = systemState.player;
  const xpProgress = getXPProgress();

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
          <span>HUNTER PROFILE</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>ID-001</span>
        </div>

        {/* IDENTITY SECTION */}
        <div style={{ padding: "25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "15px" }}>
            HUNTER IDENTIFICATION & DOSSIER
          </div>

          {!editing ? (
            <div style={{ border: "1px solid #0b7185", padding: "22px", background: "rgba(0,35,48,0.22)", display: "flex", gap: "20px", alignItems: "flex-start", flexWrap: "wrap" }}>
              <div
                className="profile-hunter-avatar"
                style={{
                  width: "90px",
                  height: "90px",
                  minWidth: "90px",
                  minHeight: "90px",
                  borderRadius: "8px",
                  border: "2px solid #00d9ff",
                  overflow: "hidden",
                  boxShadow: "0 0 20px rgba(0, 217, 255, 0.35)",
                  flexShrink: 0,
                  position: "relative",
                  background: "#040e18",
                }}
              >
                <img
                  src={jinwooAvatar}
                  alt="Hunter Sung Jinwoo"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    background: "rgba(4, 14, 24, 0.95)",
                    borderTop: "1px solid #00d9ff",
                    borderLeft: "1px solid #00d9ff",
                    padding: "1px 4px",
                    fontSize: "8px",
                    color: "#00ffaa",
                    fontFamily: "monospace",
                    fontWeight: "bold",
                  }}
                >
                  {player.rank || "E"}-RANK
                </span>
              </div>

              <div style={{ flex: 1, minWidth: "220px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <h1 style={{ margin: 0, fontSize: "28px", color: "#ffffff", fontWeight: "bold", letterSpacing: "2px" }}>
                      {player.name}
                    </h1>
                    <div style={{ color: "#35dfff", fontSize: "12px", marginTop: "6px", letterSpacing: "2px" }}>
                      TITLE: {player.title} ({player.rank}-RANK)
                    </div>
                  </div>

                  <button
                    onClick={() => setEditing(true)}
                    style={{
                      padding: "9px 16px",
                      background: "transparent",
                      border: "1px solid #35dfff",
                      color: "#35dfff",
                      cursor: "pointer",
                      fontSize: "11px",
                      fontFamily: "monospace",
                      letterSpacing: "1px",
                      fontWeight: "bold",
                    }}
                  >
                    EDIT IDENTITY
                  </button>
                </div>

                <div style={{ marginTop: "16px", color: "#9bc7d0", fontSize: "13px", lineHeight: "1.7" }}>
                  {player.bio}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ border: "1px solid #35dfff", padding: "22px", background: "rgba(0,35,48,0.35)" }}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px", marginBottom: "6px" }}>
                  HUNTER NAME
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    background: "#030b10",
                    border: "1px solid #0b7185",
                    color: "#d8faff",
                    fontFamily: "monospace",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", color: "#6b9ca8", fontSize: "10px", letterSpacing: "1px", marginBottom: "6px" }}>
                  BIOGRAPHY / OBJECTIVE
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows="3"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    background: "#030b10",
                    border: "1px solid #0b7185",
                    color: "#d8faff",
                    fontFamily: "monospace",
                    fontSize: "13px",
                    outline: "none",
                    resize: "vertical",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={handleSave}
                  style={{
                    padding: "10px 20px",
                    background: "#06232d",
                    border: "1px solid #35dfff",
                    color: "#35dfff",
                    cursor: "pointer",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    fontWeight: "bold",
                  }}
                >
                  SAVE CHANGES
                </button>
                <button
                  onClick={() => setEditing(false)}
                  style={{
                    padding: "10px 20px",
                    background: "transparent",
                    border: "1px solid #31515a",
                    color: "#6b9ca8",
                    cursor: "pointer",
                    fontSize: "11px",
                    fontFamily: "monospace",
                  }}
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}

          {message && (
            <div style={{ marginTop: "14px", color: "#62ffb2", fontSize: "11px", letterSpacing: "1px" }}>
              ✓ {message}
            </div>
          )}
        </div>

        {/* PROGRESSION STATS */}
        <div style={{ padding: "25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "15px" }}>
            LIFETIME HUNTER ATTRIBUTES
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>LEVEL</div>
              <div style={{ color: "#ffffff", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                LV {player.level}
              </div>
            </div>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>HUNTER RANK</div>
              <div style={{ color: "#35dfff", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                {player.rank}
              </div>
            </div>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>TOTAL COINS</div>
              <div style={{ color: "#ffd866", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                {player.coins}
              </div>
            </div>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>TOTAL XP EARNED</div>
              <div style={{ color: "#ffffff", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                {player.totalXP || player.xp}
              </div>
            </div>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>QUESTS COMPLETED</div>
              <div style={{ color: "#62ffb2", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                {player.totalQuestsCompleted}
              </div>
            </div>
            <div style={{ border: "1px solid #0b7185", padding: "16px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#6b9ca8", fontSize: "9px" }}>CONSISTENCY STREAK</div>
              <div style={{ color: "#35dfff", fontSize: "22px", marginTop: "4px", fontWeight: "bold" }}>
                {player.consistency} DAYS
              </div>
            </div>
          </div>
        </div>

        {/* XP BAR */}
        <div style={{ padding: "20px 25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "11px", color: "#6b9ca8" }}>
            <span>LEVEL PROGRESSION</span>
            <span style={{ color: "#35dfff" }}>
              {player.xp} / {xpProgress.requiredXP} XP ({xpProgress.percentage}%)
            </span>
          </div>
          <div style={{ height: "8px", background: "#05131a", border: "1px solid rgba(0, 217, 255, 0.2)", overflow: "hidden" }}>
            <div
              style={{
                width: `${xpProgress.percentage}%`,
                height: "100%",
                background: "linear-gradient(90deg, #0b7185, #35dfff)",
                boxShadow: "0 0 10px rgba(53, 223, 255, 0.5)",
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>HUNTER DOSSIER & BIOGRAPHY</span>
        </div>
      </section>
    </div>
  );
}
