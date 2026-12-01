import React, { useMemo } from "react";
import { getMomentumState, getNextMilestone, MOMENTUM_MILESTONES } from "../core/momentumCore";

/**
 * MomentumDashboard
 * Inline component added to the DailyQuests page.
 * Reads from momentumCore directly (no extra props needed).
 * Optional prop: momentumState — if passed, uses that; otherwise reads live state.
 */
export default function MomentumDashboard({ momentumState }) {
  const state = momentumState || getMomentumState();

  const {
    currentStreak,
    longestStreak,
    coreEnergy,
    momentumLabel,
    recoveryChances,
    consecutiveMisses,
    milestonesUnlocked,
  } = state;

  const nextMilestone = getNextMilestone(currentStreak);
  const nextDays = nextMilestone ? nextMilestone.days : null;
  const progressToNext = nextDays
    ? Math.min(100, Math.round((currentStreak / nextDays) * 100))
    : 100;

  // Build bar string (20 blocks)
  const BAR_LEN = 20;
  const filledCore = Math.round((coreEnergy / 100) * BAR_LEN);
  const coreBar = "█".repeat(filledCore) + "░".repeat(BAR_LEN - filledCore);

  const filledNext = Math.round((progressToNext / 100) * BAR_LEN);
  const nextBar = "█".repeat(filledNext) + "░".repeat(BAR_LEN - filledNext);

  // Label colour
  const labelColor = {
    STARTING: "#8ab4c0",
    FOCUSED: "#35dfff",
    DISCIPLINED: "#35dfff",
    ELITE: "#a78bfa",
    ASCENDED: "#f59e0b",
    UNBREAKABLE: "#f43f5e",
  }[momentumLabel] || "#35dfff";

  const severityColor = consecutiveMisses >= 5 ? "#f43f5e"
    : consecutiveMisses >= 3 ? "#f59e0b"
    : consecutiveMisses >= 1 ? "#fb923c"
    : null;

  return (
    <div style={styles.wrapper}>
      {/* Title row */}
      <div style={styles.titleRow}>
        <span style={styles.sectionTag}>// DAILY CONSISTENCY ENGINE</span>
        <span style={{ ...styles.labelBadge, color: labelColor, borderColor: labelColor }}>
          {momentumLabel}
        </span>
      </div>

      {/* Streak + Core row */}
      <div style={styles.mainRow}>
        {/* Streak */}
        <div style={styles.statBox}>
          <span style={styles.statLabel}>MOMENTUM</span>
          <span style={{ ...styles.streakNum, color: labelColor }}>
            🔥 {currentStreak}
          </span>
          <span style={styles.statSub}>DAYS</span>
        </div>

        {/* Divider */}
        <div style={styles.vDivider} />

        {/* Consistency Core */}
        <div style={styles.coreBox}>
          <span style={styles.statLabel}>CONSISTENCY CORE</span>
          <span style={styles.barText}>{coreBar}</span>
          <div style={styles.barSubRow}>
            <span style={styles.statSub}>ENERGY</span>
            <span style={{ ...styles.statSub, color: labelColor }}>{coreEnergy}%</span>
          </div>
        </div>
      </div>

      {/* Next milestone progress */}
      {nextMilestone && (
        <div style={styles.nextSection}>
          <div style={styles.nextRow}>
            <span style={styles.statLabel}>NEXT MILESTONE</span>
            <span style={styles.nextLabel}>{nextMilestone.label} — {nextMilestone.days} DAYS</span>
          </div>
          <span style={styles.barText}>{nextBar}</span>
          <div style={styles.barSubRow}>
            <span style={styles.statSub}>{currentStreak} / {nextMilestone.days}</span>
            <span style={styles.statSub}>{progressToNext}%</span>
          </div>
        </div>
      )}

      {!nextMilestone && (
        <div style={styles.maxRow}>
          <span style={{ color: "#f43f5e", fontSize: "10px", letterSpacing: "2px" }}>
            ◆ MAXIMUM MOMENTUM ACHIEVED — UNBREAKABLE
          </span>
        </div>
      )}

      {/* Stats row */}
      <div style={styles.statsGrid}>
        <div style={styles.miniStat}>
          <span style={styles.miniLabel}>BEST STREAK</span>
          <span style={styles.miniVal}>{longestStreak}D</span>
        </div>
        <div style={styles.miniStat}>
          <span style={styles.miniLabel}>RECOVERY</span>
          <span style={styles.miniVal}>{recoveryChances}</span>
        </div>
        <div style={styles.miniStat}>
          <span style={styles.miniLabel}>MILESTONES</span>
          <span style={styles.miniVal}>{milestonesUnlocked.length} / {MOMENTUM_MILESTONES.length}</span>
        </div>
      </div>

      {/* Consecutive miss warning */}
      {consecutiveMisses > 0 && (
        <div style={{ ...styles.warnBanner, borderColor: severityColor, color: severityColor }}>
          ⚠ {consecutiveMisses} CONSECUTIVE MISS{consecutiveMisses > 1 ? "ES" : ""} — RECOVERY RECOMMENDED
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    width: "100%",
    padding: "18px 20px",
    marginBottom: "2px",
    borderBottom: "1px solid rgba(53,223,255,0.17)",
    background: "linear-gradient(135deg, rgba(0,54,70,0.18), rgba(2,12,18,0.6))",
    fontFamily: "monospace",
    boxSizing: "border-box",
  },
  titleRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    flexWrap: "wrap",
    gap: "8px",
  },
  sectionTag: {
    fontSize: "9px",
    letterSpacing: "2px",
    color: "rgba(53,223,255,0.45)",
  },
  labelBadge: {
    fontSize: "9px",
    fontWeight: "bold",
    letterSpacing: "2px",
    padding: "3px 8px",
    border: "1px solid",
  },
  mainRow: {
    display: "flex",
    gap: "0",
    alignItems: "stretch",
    marginBottom: "14px",
  },
  statBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "90px",
    paddingRight: "16px",
  },
  coreBox: {
    flex: 1,
    paddingLeft: "16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  vDivider: {
    width: "1px",
    background: "rgba(53,223,255,0.2)",
    alignSelf: "stretch",
  },
  statLabel: {
    fontSize: "8px",
    letterSpacing: "2px",
    color: "rgba(53,223,255,0.5)",
    marginBottom: "5px",
    display: "block",
  },
  streakNum: {
    fontSize: "28px",
    fontWeight: "900",
    lineHeight: 1,
    letterSpacing: "-1px",
  },
  statSub: {
    fontSize: "8px",
    letterSpacing: "1.5px",
    color: "rgba(255,255,255,0.35)",
    marginTop: "3px",
    display: "block",
  },
  barText: {
    fontSize: "11px",
    letterSpacing: "1px",
    color: "#35dfff",
    display: "block",
    margin: "5px 0 3px",
    wordBreak: "break-all",
  },
  barSubRow: {
    display: "flex",
    justifyContent: "space-between",
  },
  nextSection: {
    marginBottom: "14px",
    paddingTop: "12px",
    borderTop: "1px solid rgba(53,223,255,0.1)",
  },
  nextRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2px",
    flexWrap: "wrap",
    gap: "6px",
  },
  nextLabel: {
    fontSize: "9px",
    letterSpacing: "1.5px",
    color: "#35dfff",
  },
  maxRow: {
    textAlign: "center",
    paddingTop: "10px",
    borderTop: "1px solid rgba(53,223,255,0.1)",
    marginBottom: "14px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    paddingTop: "12px",
    borderTop: "1px solid rgba(53,223,255,0.1)",
  },
  miniStat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "3px",
  },
  miniLabel: {
    fontSize: "7px",
    letterSpacing: "1.5px",
    color: "rgba(53,223,255,0.4)",
  },
  miniVal: {
    fontSize: "13px",
    fontWeight: "bold",
    color: "#d8faff",
  },
  warnBanner: {
    marginTop: "12px",
    padding: "7px 10px",
    border: "1px solid",
    fontSize: "9px",
    letterSpacing: "1.5px",
    textAlign: "center",
  },
};
