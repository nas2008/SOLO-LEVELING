import React, { useEffect, useState } from "react";
import LevelUpLogo from "./LevelUpLogo";
import "./MilestoneCinematicModal.css";

/**
 * MilestoneCinematicModal
 * Props:
 *  - milestone: object from MILESTONE_CONFIG (level, tier, title, description, coinReward)
 *  - onDismiss: () => void
 */
export default function MilestoneCinematicModal({ milestone, onDismiss }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!milestone) return;
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 1000);
    const t3 = setTimeout(() => setPhase(3), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [milestone]);

  if (!milestone) return null;

  const tierClass = `ms-tier-${(milestone.tier || "minor").toLowerCase()}`;

  return (
    <div className={`ms-overlay ${tierClass}`} role="dialog" aria-modal="true" aria-label="Milestone Reached">
      <div className="ms-bg">
        <div className="ms-shockwave" />
        <div className="ms-particles" />
      </div>

      <div className={`ms-container ${phase >= 1 ? "ms-container--in" : ""}`}>
        {/* Logo */}
        <div className="ms-logo">
          <LevelUpLogo variant="symbol" size={48} glow={true} />
        </div>

        {/* Header */}
        <div className={`ms-header ${phase >= 1 ? "ms-header--in" : ""}`}>
          <span className="ms-tag">SYSTEM EVOLUTION // CORE MILESTONE</span>
          <h2 className="ms-alert">MILESTONE REACHED</h2>
        </div>

        {/* Level emblem */}
        <div className={`ms-emblem ${phase >= 2 ? "ms-emblem--in" : ""}`}>
          <div className="ms-ring ms-ring--outer" />
          <div className="ms-ring ms-ring--inner" />
          <div className="ms-level-label">
            <span className="ms-lv">LV.</span>
            <span className="ms-lv-num">{milestone.level}</span>
          </div>
        </div>

        {/* Title card */}
        <div className={`ms-title-card ${phase >= 2 ? "ms-title-card--in" : ""}`}>
          <span className="ms-status">EVOLUTION STATUS: COMPLETE</span>
          <h1 className="ms-title">{milestone.title}</h1>
          <p className="ms-desc">{milestone.description}</p>
        </div>

        {/* Rewards */}
        {milestone.coinReward > 0 && (
          <div className={`ms-rewards ${phase >= 3 ? "ms-rewards--in" : ""}`}>
            <div className="ms-reward-pill ms-reward-gold">
              <span>⌾</span>
              <span>+{milestone.coinReward} COINS GRANTED</span>
            </div>
          </div>
        )}

        {/* Button */}
        <button
          className={`ms-btn ${phase >= 3 ? "ms-btn--in" : ""}`}
          onClick={onDismiss}
        >
          CONFIRM EVOLUTION [ INITIALIZE ]
        </button>
      </div>
    </div>
  );
}
