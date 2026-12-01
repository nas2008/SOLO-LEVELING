import React, { useEffect, useState } from "react";
import "./DailyBriefingModal.css";

/**
 * DailyBriefingModal
 * Props:
 *  - briefingData: object from generateBriefingData()
 *  - onDismiss: () => void
 */
export default function DailyBriefingModal({ briefingData, onDismiss }) {
  const [phase, setPhase] = useState(0); // 0=scanning 1=data 2=ready

  useEffect(() => {
    if (!briefingData) return;
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [briefingData]);

  if (!briefingData) return null;

  const {
    totalAvailable,
    totalCompleted,
    totalQuests,
    urgentCount,
    highPriorityCount,
    secretAvailable,
    currentStreak,
    recommendedTitle,
    allClear,
  } = briefingData;

  return (
    <div className="db-overlay" role="dialog" aria-modal="true" aria-label="Daily Mission Briefing">
      <div className="db-scanlines" />
      <div className={`db-panel ${phase >= 1 ? "db-panel--visible" : ""}`}>
        {/* Header */}
        <div className="db-header">
          <span className="db-tag">// SYSTEM BRIEFING — {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          <h2 className="db-title">DAILY MISSION BRIEFING</h2>
          <div className="db-divider" />
        </div>

        {/* Stats grid */}
        <div className={`db-stats ${phase >= 1 ? "db-stats--in" : ""}`}>
          <div className="db-stat-row">
            <span className="db-stat-label">QUESTS AVAILABLE</span>
            <span className="db-stat-value">{totalAvailable}</span>
          </div>
          <div className="db-stat-row">
            <span className="db-stat-label">COMPLETED TODAY</span>
            <span className="db-stat-value">{totalCompleted} / {totalQuests}</span>
          </div>
          {urgentCount > 0 && (
            <div className="db-stat-row db-stat-row--alert">
              <span className="db-stat-label">⚠ URGENT OBJECTIVES</span>
              <span className="db-stat-value">{urgentCount}</span>
            </div>
          )}
          {highPriorityCount > 0 && (
            <div className="db-stat-row">
              <span className="db-stat-label">HIGH PRIORITY</span>
              <span className="db-stat-value">{highPriorityCount}</span>
            </div>
          )}
          {secretAvailable && (
            <div className="db-stat-row db-stat-row--secret">
              <span className="db-stat-label">◆ SECRET SIGNAL DETECTED</span>
              <span className="db-stat-value">1</span>
            </div>
          )}
          <div className="db-stat-row">
            <span className="db-stat-label">CURRENT STREAK</span>
            <span className="db-stat-value">{currentStreak} DAYS</span>
          </div>
        </div>

        {/* Recommendation */}
        <div className={`db-recommend ${phase >= 2 ? "db-recommend--in" : ""}`}>
          {allClear ? (
            <p className="db-recommend-msg">ALL SYSTEMS STABLE<br /><small>NO PRIORITY OBJECTIVES DETECTED</small></p>
          ) : recommendedTitle ? (
            <p className="db-recommend-msg">
              RECOMMENDED:<br />
              <span className="db-recommend-quest">[ {recommendedTitle} ]</span>
            </p>
          ) : (
            <p className="db-recommend-msg">ALL SYSTEMS NOMINAL</p>
          )}
        </div>

        {/* Actions */}
        <div className={`db-actions ${phase >= 2 ? "db-actions--in" : ""}`}>
          <button className="db-btn db-btn--primary" onClick={onDismiss}>
            INITIALIZE DAILY OBJECTIVES
          </button>
          <button className="db-btn db-btn--skip" onClick={onDismiss}>
            SKIP
          </button>
        </div>
      </div>
    </div>
  );
}
