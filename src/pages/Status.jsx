import { useNavigate } from "react-router-dom";
import { getSystemState } from "../core/systemCore";
import { getConsistencyState } from "../core/consistencyCore";
import { getMomentumState } from "../core/momentumCore";
import { getAllShadows } from "../core/shadowCore";
import { MILESTONE_CONFIG } from "../core/milestoneCore";
import LevelUpLogo from "../components/LevelUpLogo";
import jinwooAvatar from "/jinwoo-avatar.jpg";
import "./Status.css";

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

  const fullSystem = getSystemState();
  const player = systemState?.player || fullSystem.player || {};
  const system = systemState?.system || fullSystem.system || { version: "3.0" };
  const consistencyState = getConsistencyState();
  const momentumState = getMomentumState();
  const allShadows = getAllShadows();

  const level = player.level ?? 1;
  const xp = player.xp ?? 0;
  const coins = player.coins ?? 0;
  const hunterRank = player.rank || player.hunterRank || "E";
  const title = player.title || "PLAYER";
  const playerName = player.name || "SUNG JINWOO";
  const reqXP = requiredXP || level * 100;
  const remainingXP = Math.max(reqXP - xp, 0);
  const progressPct =
    xpPercentage !== undefined ? xpPercentage : Math.min((xp / reqXP) * 100, 100);

  const doneCount = completedCount !== undefined ? completedCount : quests.filter((q) => q.completed).length;
  const allCount = totalCount !== undefined ? totalCount : quests.length;
  const dailyCompletionPct = allCount > 0 ? Math.round((doneCount / allCount) * 100) : 0;
  const currentDay = dayManager?.systemDay ?? consistencyState.currentDay ?? 1;
  const isDayCompleted = dailyCycle?.dayCompleted ?? false;
  const statusMsg = message || "DAILY QUEST SYSTEM: ONLINE.";

  // Real statistics from existing state
  const totalQuestsCompleted = player.totalQuestsCompleted ?? fullSystem.player?.totalQuestsCompleted ?? 0;
  const totalXpEarned = player.totalXpEarned ?? fullSystem.player?.totalXpEarned ?? xp;
  const totalCoinsEarned = player.totalCoinsEarned ?? fullSystem.player?.totalCoinsEarned ?? coins;
  const currentStreak = momentumState.currentStreak ?? consistencyState.currentStreak ?? player.consistency ?? 0;
  const longestStreak = momentumState.longestStreak ?? consistencyState.longestStreak ?? currentStreak;
  const totalCompletedDays = momentumState.totalCompletedDays ?? consistencyState.totalCompletedDays ?? 0;

  // Milestones
  const completedMilestoneLevels = fullSystem.milestonesCompleted || [];
  const milestoneEntries = Object.entries(MILESTONE_CONFIG || {}).map(([lvl, data]) => ({
    level: Number(lvl),
    ...data,
    achieved: completedMilestoneLevels.includes(Number(lvl)) || level >= Number(lvl),
  }));
  const completedMilestones = milestoneEntries.filter((m) => m.achieved);
  const nextMilestone = milestoneEntries.find((m) => !m.achieved) || null;

  // Shadows
  const unlockedShadows = allShadows.filter((s) => s.unlocked);
  const shadowRankCounts = unlockedShadows.reduce((acc, s) => {
    const r = s.rank || "NORMAL";
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});
  const recentShadows = unlockedShadows.slice(-3).reverse();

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
        {/* 1. PLAYER OVERVIEW */}
        <section className="system-window">
          <div className="window-title">
            <span>HUNTER STATUS // SYS-001</span>
            <span className="window-code">PLAYER OVERVIEW</span>
          </div>

          <div className="status-content">
            <div className="player-section">
              <div className="player-symbol" title={`Hunter ID: ${playerName}`}>
                <img
                  src={jinwooAvatar}
                  alt={playerName}
                  className="hunter-avatar-img"
                />
                <span className="hunter-avatar-overlay-badge">LV.{String(level).padStart(2, "0")}</span>
              </div>
              <div>
                <span className="label">{playerName}</span>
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
                <strong>{currentStreak} DAYS</strong>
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

        {/* 2. DETAILED PROGRESS STATISTICS */}
        <section className="system-window">
          <div className="window-title">
            <span>SYSTEM ANALYTICS // TELEMETRY</span>
            <span className="window-code">CORE METRICS</span>
          </div>

          <div className="status-stats-grid">
            <div className="status-stat-card">
              <span className="status-stat-label">TOTAL QUESTS</span>
              <span className="status-stat-value">{totalQuestsCompleted}</span>
              <span className="status-stat-sub">Completed overall</span>
            </div>
            <div className="status-stat-card">
              <span className="status-stat-label">TOTAL XP EARNED</span>
              <span className="status-stat-value">{totalXpEarned}</span>
              <span className="status-stat-sub">{remainingXP} XP to LV.{level + 1}</span>
            </div>
            <div className="status-stat-card">
              <span className="status-stat-label">COINS EARNED</span>
              <span className="status-stat-value">{totalCoinsEarned}</span>
              <span className="status-stat-sub">Current balance: {coins}</span>
            </div>
            <div className="status-stat-card">
              <span className="status-stat-label">CURRENT STREAK</span>
              <span className="status-stat-value">{currentStreak}D</span>
              <span className="status-stat-sub">Longest: {longestStreak}D</span>
            </div>
            <div className="status-stat-card">
              <span className="status-stat-label">COMPLETED DAYS</span>
              <span className="status-stat-value">{totalCompletedDays}</span>
              <span className="status-stat-sub">Core: {momentumState.corePercent ?? 0}%</span>
            </div>
            <div className="status-stat-card">
              <span className="status-stat-label">SHADOWS ACQUIRED</span>
              <span className="status-stat-value">{unlockedShadows.length}</span>
              <span className="status-stat-sub">Of {allShadows.length} total</span>
            </div>
          </div>
        </section>

        {/* 3. PROGRESSION ANALYTICS & PERSONAL SUMMARY */}
        <section className="system-window">
          <div className="window-title">
            <span>PROGRESSION ANALYTICS // MILESTONES</span>
            <span className="window-code">STAGE {hunterRank}-RANK</span>
          </div>

          <div className="status-two-col">
            <div className="status-panel-block">
              <h3 className="status-block-title">DAILY &amp; MOMENTUM TREND</h3>
              <div className="status-bar-row">
                <div className="status-bar-meta">
                  <span>TODAY&apos;S QUESTS</span>
                  <span>{doneCount} / {allCount} ({dailyCompletionPct}%)</span>
                </div>
                <div className="status-bar-track">
                  <div className="status-bar-fill" style={{ width: `${dailyCompletionPct}%` }} />
                </div>
              </div>

              <div className="status-bar-row">
                <div className="status-bar-meta">
                  <span>CONSISTENCY CORE</span>
                  <span>{momentumState.corePercent ?? 0}%</span>
                </div>
                <div className="status-bar-track">
                  <div className="status-bar-fill" style={{ width: `${momentumState.corePercent ?? 0}%` }} />
                </div>
              </div>

              <div className="status-bar-row">
                <div className="status-bar-meta">
                  <span>LEVEL {level} → {level + 1}</span>
                  <span>{Math.floor(progressPct)}%</span>
                </div>
                <div className="status-bar-track">
                  <div className="status-bar-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              <div className="status-empty-note">
                Historical XP time-series: Not stored by current core (live telemetry active).
              </div>
            </div>

            <div className="status-panel-block">
              <h3 className="status-block-title">PERSONAL PROGRESS SUMMARY</h3>
              <div className="status-list">
                <div className="status-list-item">
                  <span>Next Level Target</span>
                  <span className="status-badge">{remainingXP} XP LEFT</span>
                </div>
                <div className="status-list-item">
                  <span>Milestones Achieved</span>
                  <span className="status-badge">{completedMilestones.length} / {milestoneEntries.length}</span>
                </div>
                <div className="status-list-item">
                  <span>Next Milestone</span>
                  <span className="status-badge">
                    {nextMilestone ? `LV.${nextMilestone.level} ${nextMilestone.title}` : "ALL CLEARED"}
                  </span>
                </div>
              </div>
              <button
                className="status-action-btn"
                onClick={() => navigate("/achievements")}
              >
                VIEW MILESTONES &gt;
              </button>
            </div>
          </div>
        </section>

        {/* 4. SHADOW ARMY SUMMARY */}
        <section className="system-window">
          <div className="window-title">
            <span>SHADOW ARMY SUMMARY</span>
            <span className="window-code">{unlockedShadows.length} EXTRACTED</span>
          </div>

          <div className="status-two-col">
            <div className="status-panel-block">
              <h3 className="status-block-title">RANK DISTRIBUTION</h3>
              {Object.keys(shadowRankCounts).length > 0 ? (
                <div className="status-list">
                  {Object.entries(shadowRankCounts).map(([rank, count]) => (
                    <div className="status-list-item" key={rank}>
                      <span>{rank} RANK</span>
                      <span className="status-badge">{count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="status-empty-note">No shadows extracted yet.</div>
              )}
            </div>

            <div className="status-panel-block">
              <h3 className="status-block-title">RECENTLY ACQUIRED</h3>
              {recentShadows.length > 0 ? (
                <div className="status-list">
                  {recentShadows.map((shadow) => (
                    <div className="status-list-item" key={shadow.id}>
                      <span>{shadow.name}</span>
                      <span className="status-badge">{shadow.rank || "SHADOW"}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="status-empty-note">Complete quests to unlock shadows.</div>
              )}
              <button
                className="status-action-btn"
                onClick={() => navigate("/shadows")}
              >
                OPEN SHADOW ARMY &gt;
              </button>
            </div>
          </div>
        </section>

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
