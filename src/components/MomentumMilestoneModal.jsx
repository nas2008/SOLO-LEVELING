import React, { useEffect, useState } from "react";
import "./MomentumMilestoneModal.css";

/**
 * MomentumMilestoneModal
 * Shown when the player hits a momentum streak milestone.
 * Props:
 *  - milestone: { days, label, coinReward, xpBonus, description }
 *  - currentStreak: number
 *  - onDismiss: () => void
 */
export default function MomentumMilestoneModal({ milestone, currentStreak, onDismiss }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!milestone) return;
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 1100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [milestone]);

  if (!milestone) return null;

  const accentColor = {
    STARTING: "#8ab4c0",
    FOCUSED: "#35dfff",
    DISCIPLINED: "#35dfff",
    ELITE: "#a78bfa",
    ASCENDED: "#f59e0b",
    UNBREAKABLE: "#f43f5e",
  }[milestone.label] || "#35dfff";

  return (
    <div className="mmm-overlay" role="dialog" aria-modal="true" aria-label="Momentum Milestone">
      <div className="mmm-bg">
        <div className="mmm-shockwave" style={{ borderColor: accentColor }} />
      </div>

      <div className={`mmm-panel ${phase >= 1 ? "mmm-panel--in" : ""}`}
           style={{ borderColor: `${accentColor}44` }}>
        <div className="mmm-corner mmm-corner--tl" style={{ borderColor: accentColor }} />
        <div className="mmm-corner mmm-corner--br" style={{ borderColor: accentColor }} />

        {/* Header */}
        <div className="mmm-header">
          <span className="mmm-tag" style={{ color: `${accentColor}66` }}>
            // MOMENTUM SYSTEM — MILESTONE REACHED
          </span>
          <h2 className="mmm-title" style={{ color: accentColor }}>
            {milestone.label}
          </h2>
        </div>

        {/* Streak emblem */}
        <div className={`mmm-emblem ${phase >= 1 ? "mmm-emblem--in" : ""}`}
             style={{ borderColor: `${accentColor}55` }}>
          <div className="mmm-ring" style={{ borderColor: `${accentColor}30` }} />
          <div className="mmm-emblem-inner">
            <span className="mmm-streak-num" style={{ color: accentColor }}>
              🔥{currentStreak}
            </span>
            <span className="mmm-streak-sub">DAYS</span>
          </div>
        </div>

        {/* Description */}
        <div className={`mmm-desc-block ${phase >= 2 ? "mmm-desc-block--in" : ""}`}>
          <p className="mmm-desc">{milestone.description}</p>
        </div>

        {/* Rewards */}
        <div className={`mmm-rewards ${phase >= 2 ? "mmm-rewards--in" : ""}`}>
          {milestone.coinReward > 0 && (
            <div className="mmm-pill mmm-pill--gold">
              <span>⌾</span>
              <span>+{milestone.coinReward} COINS</span>
            </div>
          )}
          {milestone.xpBonus > 0 && (
            <div className="mmm-pill mmm-pill--xp">
              <span>✦</span>
              <span>+{milestone.xpBonus} BONUS XP / QUEST</span>
            </div>
          )}
        </div>

        <button
          className={`mmm-btn ${phase >= 2 ? "mmm-btn--in" : ""}`}
          style={{ borderColor: `${accentColor}55`, color: accentColor }}
          onClick={onDismiss}
        >
          MOMENTUM CONFIRMED [ CONTINUE ]
        </button>
      </div>
    </div>
  );
}
