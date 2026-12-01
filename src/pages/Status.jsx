import { useNavigate } from "react-router-dom";
import { getSystemState } from "../core/systemCore";
import LevelUpLogo from "../components/LevelUpLogo";
import jinwooAvatar from "/jinwoo-avatar.jpg";

function Status({
  systemState,
  dayManager,
  dailyCycle,
  quests = [],
  completedCount,
  totalCount,
  requiredXP,
  xpPercentage,
  message,
}) {
  const navigate = useNavigate();

  // Robust fallback to full system state
  const fullSystem = getSystemState();
  const player = systemState?.player || fullSystem.player || {};
  const system = systemState?.system || fullSystem.system || { version: "2.0" };

  const level = player.level ?? 1;
  const xp = player.xp ?? 0;
  const coins = player.coins ?? 0;
  const hunterRank = player.rank || player.hunterRank || "E";
  const title = player.title || "PLAYER";
  const reqXP = requiredXP || level * 100;
  const progressPct =
    xpPercentage !== undefined ? xpPercentage : Math.min((xp / reqXP) * 100, 100);

  const doneCount = completedCount !== undefined ? completedCount : quests.filter((q) => q.completed).length;
  const allCount = totalCount !== undefined ? totalCount : quests.length;
  const currentDay = dayManager?.systemDay ?? 1;
  const isDayCompleted = dailyCycle?.dayCompleted ?? false;
  const statusMsg = message || "DAILY QUEST SYSTEM: ONLINE.";

  return (
    <div className="levelup-system">
      {/* OS Header */}
      <header className="system-header">
        <div className="system-name" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <LevelUpLogo variant="compact" size={40} glow={true} />
          <span className="system-online">● SYSTEM ONLINE</span>
        </div>

        <div className="system-info">
          <span>VERSION {system.version || "3.0"}</span>
          <span>HUNTER: ACTIVE</span>
        </div>
      </header>

      <main className="system-main system-dashboard-main">
        {/* UNIFIED STATUS WINDOW */}
        <section className="system-window">
          <div className="window-title">
            <span>HUNTER STATUS // SYS-001</span>
            <span className="window-code">HEX-STATUS</span>
          </div>

          <div className="status-content">
            <div className="player-section">
              <div className="player-symbol" title="Hunter ID: Sung Jinwoo">
                <img
                  src={jinwooAvatar}
                  alt="Hunter Sung Jinwoo"
                  className="hunter-avatar-img"
                />
                <span className="hunter-avatar-overlay-badge">LV.{String(level).padStart(2, "0")}</span>
              </div>
              <div>
                <span className="label">PLAYER LEVEL</span>
                <div className="level-number">
                  {String(level).padStart(2, "0")}
                </div>
              </div>
            </div>

            <div className="player-details">
              <div className="detail">
                <span>HUNTER RANK</span>
                <strong>{hunterRank}-RANK</strong>
              </div>
              <div className="detail">
                <span>TITLE</span>
                <strong>{title}</strong>
              </div>
              <div className="detail">
                <span>CONSISTENCY</span>
                <strong>{player.consistency || 0} DAYS</strong>
              </div>
              <div className="detail">
                <span>COINS BALANCE</span>
                <strong>{coins} COINS</strong>
              </div>
              <div className="detail">
                <span>CURRENT DAY</span>
                <strong>DAY {String(currentDay).padStart(2, "0")}</strong>
              </div>
              <div className="detail">
                <span>DAY STATUS</span>
                <strong>{isDayCompleted ? "COMPLETED" : "IN PROGRESS"}</strong>
              </div>
            </div>
          </div>

          {/* XP PROGRESS BAR */}
          <div className="xp-section">
            <div className="xp-header">
              <span>EXPERIENCE PROGRESSION</span>
              <span>
                {xp} / {reqXP} XP ({Math.floor(progressPct)}%)
              </span>
            </div>
            <div className="xp-bar" role="progressbar" aria-valuenow={Math.floor(progressPct)}>
              <div className="xp-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </section>

        {/* DAILY QUEST SYNC PREVIEW */}
        {quests && quests.length > 0 && (
          <section className="system-window">
            <div className="window-title">
              <span>DAILY DIRECTIVES</span>
              <span className="window-code">
                {doneCount} / {allCount} COMPLETE
              </span>
            </div>

            <div className="quest-header">
              <div>
                <span className="quest-label">ACTIVE PROGRAM</span>
                <h2>SYSTEM DAILY QUESTS</h2>
              </div>
              <button
                className="popup-button"
                style={{ padding: "8px 16px", fontSize: "11px" }}
                onClick={() => navigate("/daily")}
              >
                OPEN QUESTS &gt;
              </button>
            </div>

            <div className="quest-list">
              {quests.map((quest) => (
                <div
                  className={`quest-item ${quest.completed ? "completed" : ""}`}
                  key={quest.id}
                >
                  <div className="quest-icon">{quest.completed ? "✓" : "!"}</div>
                  <div
                    className={`quest-rank rank-${
                      quest.xp >= 100
                        ? "s"
                        : quest.xp >= 75
                        ? "a"
                        : quest.xp >= 50
                        ? "b"
                        : quest.xp >= 30
                        ? "c"
                        : "d"
                    }`}
                  >
                    {quest.xp >= 100
                      ? "S-RANK"
                      : quest.xp >= 75
                      ? "A-RANK"
                      : quest.xp >= 50
                      ? "B-RANK"
                      : quest.xp >= 30
                      ? "C-RANK"
                      : "D-RANK"}
                  </div>

                  <div className="quest-information">
                    <div className="quest-name">{quest.title}</div>
                    <div className="quest-description">{quest.description}</div>
                    <div className="quest-category">{quest.category}</div>
                  </div>

                  <div className="quest-reward">
                    <span>+{quest.xp}</span>
                    <small>XP</small>
                  </div>

                  {!quest.completed ? (
                    <button
                      className="quest-button"
                      onClick={() => navigate("/daily")}
                    >
                      OPEN
                    </button>
                  ) : (
                    <div className="quest-completed">COMPLETED</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SYSTEM STATUS TRANSMISSION */}
        <section className="system-window">
          <div className="window-title">
            <span>SYSTEM LOG</span>
            <span className="window-code">SYS-002</span>
          </div>

          <div className="message-content">
            <div className="message-line">
              <span className="cursor">▸</span>
              <span>LEVELUP SYSTEM CORE INITIALIZED.</span>
            </div>
            <div className="message-line">
              <span className="cursor">▸</span>
              <span>{statusMsg}</span>
            </div>
            <div className="message-line">
              <span className="cursor">▸</span>
              <span>ALL PROTOCOLS SYNCHRONIZED AND SECURE.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="system-footer">
        <span>LEVELUP SYSTEM</span>
        <span>CORE v{system.version || "3.0"}</span>
        <span>● ONLINE</span>
      </footer>
    </div>
  );
}

export default Status;
