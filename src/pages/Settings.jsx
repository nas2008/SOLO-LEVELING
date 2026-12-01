import { useEffect, useState } from "react";
import {
  getSettings,
  updateSetting,
  resetAllSettings,
  playSystemSound,
} from "../core/settingsCore";

export default function Settings() {
  const [settings, setSettings] = useState(getSettings());
  const [message, setMessage] = useState("");

  useEffect(() => {
    const refreshSettings = () => {
      setSettings(getSettings());
    };
    window.addEventListener("focus", refreshSettings);
    return () => {
      window.removeEventListener("focus", refreshSettings);
    };
  }, []);

  function handleToggle(key) {
    const updated = updateSetting(key);
    setSettings(updated);
    playSystemSound("click");
    setMessage(`SETTING "${key.toUpperCase()}" UPDATED.`);
    setTimeout(() => setMessage(""), 2000);
  }

  function handleReset() {
    const reset = resetAllSettings();
    setSettings(reset);
    playSystemSound("click");
    setMessage("ALL SYSTEM SETTINGS RESTORED TO DEFAULT.");
    setTimeout(() => setMessage(""), 2500);
  }

  function handleExport() {
    try {
      const backup = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("LEVELUP_")) {
          backup[key] = localStorage.getItem(key);
        }
      }

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `LEVELUP-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      playSystemSound("complete");
      setMessage("LOCAL SYSTEM BACKUP EXPORTED SUCCESSFULLY.");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      console.error(err);
      setMessage("BACKUP EXPORT FAILED.");
    }
  }

  function handleImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      try {
        const data = JSON.parse(loadEvent.target.result);
        let count = 0;
        Object.keys(data).forEach((key) => {
          if (key.startsWith("LEVELUP_")) {
            localStorage.setItem(key, data[key]);
            count++;
          }
        });

        playSystemSound("complete");
        setMessage(`IMPORTED ${count} DATA REGISTERS. REFRESHING SYSTEM...`);
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } catch (err) {
        console.error(err);
        setMessage("INVALID BACKUP FILE FORMAT.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function handleClearAll() {
    const confirmed = window.confirm(
      "CONFIRM SYSTEM RESET: All LEVELUP player data, streaks, and achievements will be erased."
    );
    if (!confirmed) return;

    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith("LEVELUP_")) {
        localStorage.removeItem(key);
      }
    }
    window.location.reload();
  }

  const toggles = [
    { key: "sound", title: "SYSTEM AUDIO CUES", desc: "Interactive synthesizers for clicks, level-ups, clears, and errors." },
    { key: "notifications", title: "IN-APP SYSTEM TRANSMISSIONS", desc: "Allow automatic recording of quest events and achievements." },
    { key: "dailyReminders", title: "DAILY COMPLETION MONITOR", desc: "Monitor daily status and progress on application launch." },
    { key: "confirmQuestComplete", title: "CONFIRM QUEST COMPLETION", desc: "Safety check when triggering complete buttons." },
    { key: "compactMode", title: "COMPACT HUD RENDERING", desc: "Optimized viewport spacing for narrow mobile displays." },
  ];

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
          <span>SYSTEM CONFIGURATION</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>SET-001</span>
        </div>

        {message && (
          <div style={{ padding: "12px 25px", background: "rgba(0, 217, 255, 0.06)", borderBottom: "1px solid rgba(0,217,255,0.2)", color: "#35dfff", fontSize: "11px" }}>
            SYSTEM: {message}
          </div>
        )}

        {/* SETTINGS TOGGLES */}
        <div style={{ padding: "25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "16px" }}>
            OPERATING PARAMETERS
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {toggles.map((item) => {
              const enabled = Boolean(settings[item.key]);
              return (
                <div
                  key={item.key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    border: "1px solid rgba(11,113,133,0.3)",
                    background: "rgba(0,35,48,0.22)",
                  }}
                >
                  <div>
                    <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: "bold", letterSpacing: "1px" }}>
                      {item.title}
                    </div>
                    <div style={{ color: "#779ca7", fontSize: "11px", marginTop: "4px" }}>
                      {item.desc}
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggle(item.key)}
                    style={{
                      padding: "8px 16px",
                      background: enabled ? "#00d9ff" : "transparent",
                      border: enabled ? "1px solid #00d9ff" : "1px solid #31515a",
                      color: enabled ? "#031016" : "#6b9ca8",
                      fontFamily: "monospace",
                      fontWeight: "bold",
                      cursor: "pointer",
                      fontSize: "10px",
                      letterSpacing: "1px",
                    }}
                  >
                    {enabled ? "ENABLED" : "DISABLED"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* BACKUP & RESTORE */}
        <div style={{ padding: "25px", borderBottom: "1px solid rgba(11,113,133,0.5)" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "16px" }}>
            DATA ARCHIVAL & RESTORATION
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "15px" }}>
            <div style={{ border: "1px solid #0b7185", padding: "18px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: "bold" }}>EXPORT SYSTEM BACKUP</div>
              <p style={{ color: "#779ca7", fontSize: "11px", margin: "8px 0 14px", lineHeight: "1.5" }}>
                Export all local player records, quests, and unlocked achievements as a standalone JSON file.
              </p>
              <button
                onClick={handleExport}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: "#06232d",
                  border: "1px solid #35dfff",
                  color: "#35dfff",
                  fontFamily: "monospace",
                  cursor: "pointer",
                  fontSize: "10px",
                  fontWeight: "bold",
                }}
              >
                EXPORT JSON BACKUP
              </button>
            </div>

            <div style={{ border: "1px solid #0b7185", padding: "18px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: "bold" }}>IMPORT SYSTEM BACKUP</div>
              <p style={{ color: "#779ca7", fontSize: "11px", margin: "8px 0 14px", lineHeight: "1.5" }}>
                Restore your previous LEVELUP configuration and stats from an existing backup file.
              </p>
              <label
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "10px",
                  background: "#06232d",
                  border: "1px solid #35dfff",
                  color: "#35dfff",
                  fontFamily: "monospace",
                  cursor: "pointer",
                  fontSize: "10px",
                  fontWeight: "bold",
                }}
              >
                SELECT BACKUP FILE
                <input type="file" accept=".json,application/json" onChange={handleImport} hidden />
              </label>
            </div>

            <div style={{ border: "1px solid #0b7185", padding: "18px", background: "rgba(0,35,48,0.22)" }}>
              <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: "bold" }}>RESET CONFIGURATION</div>
              <p style={{ color: "#779ca7", fontSize: "11px", margin: "8px 0 14px", lineHeight: "1.5" }}>
                Reset audio, notification, and display settings back to default operating states.
              </p>
              <button
                onClick={handleReset}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: "transparent",
                  border: "1px solid #31515a",
                  color: "#6b9ca8",
                  fontFamily: "monospace",
                  cursor: "pointer",
                  fontSize: "10px",
                }}
              >
                RESET TO DEFAULTS
              </button>
            </div>
          </div>
        </div>

        {/* DANGER ZONE */}
        <div style={{ padding: "25px" }}>
          <div style={{ border: "1px solid #ff3d67", padding: "20px", background: "rgba(255, 61, 103, 0.05)" }}>
            <div style={{ color: "#ff3d67", fontSize: "12px", fontWeight: "bold", letterSpacing: "2px" }}>
              DANGER ZONE: FACTORY DATA RESET
            </div>
            <p style={{ color: "#8fbcc5", fontSize: "12px", margin: "10px 0 16px", lineHeight: "1.6" }}>
              Permanently purges all hunter progression, consistency streaks, coins, and secret quests from browser storage.
            </p>
            <button
              onClick={handleClearAll}
              style={{
                padding: "12px 20px",
                background: "#ff3d67",
                border: "1px solid #ff3d67",
                color: "#ffffff",
                fontFamily: "monospace",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "11px",
                letterSpacing: "1px",
              }}
            >
              PURGE ALL SYSTEM DATA
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>CONFIGURATION & LOCAL REGISTRY</span>
        </div>
      </section>
    </div>
  );
}
