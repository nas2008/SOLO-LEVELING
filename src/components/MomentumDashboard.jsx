import React from "react";
import { getMomentumState, getNextMilestone } from "../core/momentumCore";
import "./MomentumDashboard.css";

/**
 * MomentumDashboard (Daily Consistency Engine)
 * Inline SYSTEM MODULE on the DailyQuests page.
 * Reads from momentumCore directly or uses passed momentumState prop.
 */
export default function MomentumDashboard({ momentumState }) {
  const state = momentumState || getMomentumState();

  const {
    currentStreak = 0,
    longestStreak = 0,
    coreEnergy = 0,
    momentumLabel = "STARTING",
    recoveryChances = 0,
    consecutiveMisses = 0,
    milestonesUnlocked = [],
  } = state;

  const nextMilestone = getNextMilestone(currentStreak);
  const nextDays = nextMilestone ? nextMilestone.days : null;
  const remainingDays = nextDays ? Math.max(nextDays - currentStreak, 0) : 0;
  const progressToNext = nextDays
    ? Math.min(100, Math.round((currentStreak / nextDays) * 100))
    : 100;

  const labelColor =
    {
      STARTING: "#8ab4c0",
      FOCUSED: "#35dfff",
      DISCIPLINED: "#35dfff",
      ELITE: "#a78bfa",
      ASCENDED: "#f59e0b",
      UNBREAKABLE: "#f43f5e",
    }[momentumLabel] || "#35dfff";

  const severityColor =
    consecutiveMisses >= 5
      ? "#f43f5e"
      : consecutiveMisses >= 3
      ? "#f59e0b"
      : consecutiveMisses >= 1
      ? "#fb923c"
      : null;

  // Weekly 7-day cycle progress derived from real currentStreak
  const activeWeekDays = currentStreak >= 7 ? 7 : currentStreak % 7;
  const weekLabels = ["D1", "D2", "D3", "D4", "D5", "D6", "D7"];

  return (
    <section
      className={`dce-module ${milestonesUnlocked?.length > 0 ? "milestone-glow" : ""}`}
      aria-label="Daily Consistency Engine"
    >
      {/* Header */}
      <div className="dce-header">
        <div className="dce-title-group">
          <span className="dce-tag">// SYSTEM MODULE</span>
          <h3 className="dce-title">DAILY CONSISTENCY</h3>
        </div>
        <span
          className="dce-rank-badge"
          style={{ color: labelColor, borderColor: labelColor }}
        >
          {momentumLabel}
        </span>
      </div>

      {/* Hero Streak + Mini Stats */}
      <div className="dce-hero-grid">
        <div className="dce-streak-card">
          <div className="dce-streak-main">
            <span className="dce-sub-label">CURRENT STREAK</span>
            <div className="dce-streak-value" style={{ color: labelColor }}>
              {currentStreak}
            </div>
            <span className="dce-streak-unit">CONSECUTIVE DAYS</span>
          </div>
          <div className="dce-streak-main" style={{ alignItems: "flex-end" }}>
            <span className="dce-sub-label">CORE ENERGY</span>
            <div className="dce-mini-val" style={{ color: labelColor }}>
              {coreEnergy}%
            </div>
          </div>
        </div>

        <div className="dce-mini-cards">
          <div className="dce-mini-card">
            <span className="dce-sub-label">BEST STREAK</span>
            <span className="dce-mini-val">{longestStreak}D</span>
          </div>
          <div className="dce-mini-card">
            <span className="dce-sub-label">RECOVERY</span>
            <span className="dce-mini-val">{recoveryChances}</span>
          </div>
          <div className="dce-mini-card">
            <span className="dce-sub-label">MILESTONES</span>
            <span className="dce-mini-val">{milestonesUnlocked?.length || 0}</span>
          </div>
        </div>
      </div>

      {/* Weekly Consistency Tracker */}
      <div className="dce-weekly-section">
        <div className="dce-weekly-header">
          <span className="dce-sub-label">WEEKLY CONSISTENCY TRACKER</span>
          <span className="dce-sub-label" style={{ color: labelColor }}>
            {activeWeekDays} / 7 DAYS
          </span>
        </div>
        <div className="dce-weekly-grid">
          {weekLabels.map((day, idx) => {
            const isActive = idx < activeWeekDays;
            return (
              <div
                key={day}
                className={`dce-day-pill ${isActive ? "active" : ""}`}
                aria-label={`${day} ${isActive ? "completed" : "pending"}`}
              >
                <span className="dce-day-dot" />
                <span className="dce-day-name">{day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestone Progression */}
      <div className="dce-milestone-section">
        {nextMilestone ? (
          <>
            <div className="dce-milestone-meta">
              <span className="dce-sub-label">
                NEXT MILESTONE: {nextMilestone.label} ({nextMilestone.days}D)
              </span>
              <span style={{ color: labelColor, fontWeight: 700 }}>
                {remainingDays} DAYS LEFT ({progressToNext}%)
              </span>
            </div>
            <div className="dce-bar-track" role="progressbar" aria-valuenow={progressToNext}>
              <div className="dce-bar-fill" style={{ width: `${progressToNext}%` }} />
            </div>
          </>
        ) : (
          <div className="dce-milestone-meta">
            <span style={{ color: "#f43f5e", fontWeight: 700 }}>
              ◆ MAXIMUM MOMENTUM ACHIEVED — UNBREAKABLE
            </span>
          </div>
        )}
      </div>

      {/* Miss warning if applicable */}
      {severityColor && (
        <div
          className="dce-alert"
          style={{
            color: severityColor,
            borderColor: severityColor,
            background: "rgba(244, 63, 94, 0.08)",
          }}
        >
          ⚠ {consecutiveMisses} CONSECUTIVE MISS{consecutiveMisses > 1 ? "ES" : ""} DETECTED — COMPLETE TODAY&apos;S QUESTS TO RESTORE MOMENTUM.
        </div>
      )}
    </section>
  );
}
