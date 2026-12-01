import React, { useState } from "react";
import "./MissConsequenceModal.css";

/**
 * MissConsequenceModal
 * Shows when a daily quest day was missed.
 * Props:
 *  - missResult: { consecutiveMisses, thresholdLabel, severity, recoveryAvailable, recoveryObjective }
 *  - onRecover: () => void  — user chooses to spend a recovery chance
 *  - onAccept:  () => void  — user accepts the consequence
 */
export default function MissConsequenceModal({ missResult, onRecover, onAccept }) {
  const [phase, setPhase] = useState(0);

  React.useEffect(() => {
    if (!missResult) return;
    const t = setTimeout(() => setPhase(1), 400);
    return () => clearTimeout(t);
  }, [missResult]);

  if (!missResult) return null;

  const { consecutiveMisses, thresholdLabel, severity, recoveryAvailable, recoveryObjective } = missResult;

  const severityColor = severity === "critical" ? "#f43f5e"
    : severity === "high" ? "#fb923c"
    : severity === "medium" ? "#f59e0b"
    : "#35dfff";

  const severityGlow = severity === "critical" ? "0 0 40px rgba(244,63,94,0.2)"
    : severity === "high" ? "0 0 40px rgba(251,146,60,0.15)"
    : "0 0 24px rgba(53,223,255,0.08)";

  return (
    <div className="mcm-overlay" role="dialog" aria-modal="true" aria-label="Daily Objective Missed">
      <div className="mcm-scanlines" />

      <div
        className={`mcm-panel ${phase >= 1 ? "mcm-panel--in" : ""}`}
        style={{ borderColor: `${severityColor}44`, boxShadow: severityGlow }}
      >
        {/* Corner accents */}
        <div className="mcm-corner mcm-corner--tl" style={{ borderColor: severityColor }} />
        <div className="mcm-corner mcm-corner--br" style={{ borderColor: severityColor }} />

        {/* Header */}
        <div className="mcm-header">
          <span className="mcm-tag" style={{ color: `${severityColor}88` }}>
            // SYSTEM ALERT — DAILY PROTOCOL
          </span>
          <h2 className="mcm-title" style={{ color: severityColor }}>
            DAILY OBJECTIVE MISSED
          </h2>
          {consecutiveMisses > 1 && (
            <div className="mcm-miss-count" style={{ borderColor: `${severityColor}44`, color: severityColor }}>
              {consecutiveMisses}× CONSECUTIVE — {thresholdLabel}
            </div>
          )}
        </div>

        <div className="mcm-divider" style={{ background: `linear-gradient(90deg, ${severityColor}, transparent)` }} />

        {/* Core damage indicator */}
        <div className="mcm-core-status">
          <span className="mcm-core-label">CONSISTENCY CORE</span>
          <div className="mcm-core-pulse" style={{ background: `${severityColor}22`, borderColor: `${severityColor}44` }}>
            <div className="mcm-pulse-ring" style={{ borderColor: severityColor }} />
            <span className="mcm-core-icon" style={{ color: severityColor }}>⬡</span>
          </div>
          <span className="mcm-core-status-text" style={{ color: severityColor }}>DAMAGED</span>
        </div>

        {/* Message */}
        <p className="mcm-message">
          {consecutiveMisses >= 5
            ? "Multiple objectives missed. Recovery protocol recommended."
            : consecutiveMisses >= 3
            ? "Consistency warning. The system is destabilizing."
            : consecutiveMisses >= 2
            ? "Second consecutive miss detected. Take action."
            : "You missed today's objective. Momentum has decreased."}
        </p>

        {/* Recovery objective info */}
        {recoveryObjective && (
          <div className="mcm-recovery-info">
            <span className="mcm-recovery-tag">◆ RECOVERY PROTOCOL ACTIVE</span>
            <p className="mcm-recovery-desc">{recoveryObjective.description}</p>
          </div>
        )}

        <div className="mcm-divider" style={{ background: `linear-gradient(90deg, ${severityColor}, transparent)`, opacity: 0.2 }} />

        {/* Actions */}
        <div className="mcm-actions">
          {recoveryAvailable ? (
            <>
              <button
                className="mcm-btn mcm-btn--recover"
                onClick={onRecover}
              >
                ◈ USE RECOVERY CHANCE
              </button>
              <button
                className="mcm-btn mcm-btn--accept"
                onClick={onAccept}
              >
                ACCEPT CONSEQUENCE
              </button>
            </>
          ) : (
            <button
              className="mcm-btn mcm-btn--accept"
              onClick={onAccept}
            >
              ACKNOWLEDGE — RESUME OPERATIONS
            </button>
          )}
        </div>

        <p className="mcm-footer-note">
          Complete today's daily quests to begin restoring momentum.
        </p>
      </div>
    </div>
  );
}
