import React, { useState, useEffect } from "react";
import {
  getAllShadows,
  executeShadowAbility,
  formatRemainingCooldown,
  getShadowBuffSummary,
} from "../core/shadowCore";
import { playSystemSound } from "../core/settingsCore";
import "./ShadowArmy.css";

export default function ShadowArmy({ onTriggerActivation }) {
  const [shadows, setShadows] = useState(getAllShadows());
  const [selectedShadow, setSelectedShadow] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [buffSummary, setBuffSummary] = useState(getShadowBuffSummary());

  useEffect(() => {
    // Refresh periodically for cooldown countdown
    const refresh = () => {
      setShadows(getAllShadows());
      setBuffSummary(getShadowBuffSummary());
    };
    const timer = setInterval(refresh, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSummonClick = (shadow) => {
    if (!shadow.isAvailable) {
      playSystemSound("error");
      return;
    }

    // High tier shadows require confirmation
    if (["MARSHAL", "GRAND MARSHAL", "COMMANDER"].includes(shadow.rank) || shadow.id === "tank" || shadow.id === "iron") {
      setConfirmDialog(shadow);
    } else {
      executeSummon(shadow);
    }
  };

  const executeSummon = (shadow) => {
    setConfirmDialog(null);
    const result = executeShadowAbility(shadow.id, {
      questType: "DAILY",
      recoveryType: "RESTORE_STREAK",
    });

    if (result.success) {
      setShadows(getAllShadows());
      setBuffSummary(getShadowBuffSummary());
      if (onTriggerActivation) {
        onTriggerActivation(shadow, result.detail);
      }
    } else {
      alert(result.message);
    }
  };

  const unlockedCount = shadows.filter((s) => s.unlocked).length;

  return (
    <div className="shadow-army-page">
      {/* HUD Header */}
      <div className="shadow-army-hud-header">
        <div className="hud-title-wrap">
          <span className="hud-subtitle">MONARCH SANCTUARY // ROYAL GUARD</span>
          <h1 className="hud-main-title">SHADOW ARMY PROTOCOL</h1>
        </div>

        <div className="hud-stats-group">
          <div className="hud-stat-box">
            <span className="stat-label">EXTRACTED</span>
            <span className="stat-value">{unlockedCount} / {shadows.length}</span>
          </div>
          {buffSummary.hasActiveBuff && (
            <div className="hud-stat-box buff-active">
              <span className="stat-label">ACTIVE RUNES</span>
              <span className="stat-value">
                {buffSummary.xpMultiplier > 1 ? `XP ×${buffSummary.xpMultiplier}` : `COINS ×${buffSummary.coinMultiplier}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Shadow Soldiers Roster */}
      <div className="shadow-army-grid">
        {shadows.map((shadow) => {
          const isSelected = selectedShadow?.id === shadow.id;

          return (
            <div
              key={shadow.id}
              className={`shadow-card ${shadow.unlocked ? "unlocked" : "locked"} ${shadow.onCooldown ? "on-cooldown" : ""} ${isSelected ? "selected" : ""}`}
              onClick={() => setSelectedShadow(shadow)}
            >
              <div className="shadow-card-top">
                <span className="shadow-card-rank">{shadow.rank}</span>
                <span style={{ fontSize: "0.75rem", color: "#ffd700", border: "1px solid rgba(255,215,0,0.3)", padding: "2px 6px", borderRadius: "3px" }}>
                  {shadow.rarity}
                </span>
                <span className={`shadow-card-status ${shadow.isAvailable ? "status-ready" : ""}`}>
                  {!shadow.unlocked ? "LOCKED" : shadow.onCooldown ? "COOLDOWN" : "AVAILABLE"}
                </span>
              </div>

              <div className="shadow-card-body">
                <h3 className="shadow-soldier-name">{shadow.name}</h3>
                <div className="shadow-ability-badge">{shadow.abilityName}</div>
                <p className="shadow-card-desc">{shadow.description}</p>
              </div>

              <div className="shadow-card-footer">
                {!shadow.unlocked ? (
                  <div className="shadow-unlock-req" style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span className="req-icon">🔒</span>
                      <span className="req-text" style={{ fontWeight: 600 }}>{shadow.unlockRequirements?.description}</span>
                    </div>
                    {shadow.progress && (
                      <div style={{ fontSize: "0.75rem", color: "#64748b", width: "100%", marginTop: "4px" }}>
                        Lv.{shadow.progress.level.current}/{shadow.progress.level.target} | Quests: {shadow.progress.quests.current}/{shadow.progress.quests.target} | Hard: {shadow.progress.difficultQuests.current}/{shadow.progress.difficultQuests.target}
                      </div>
                    )}
                  </div>
                ) : shadow.onCooldown ? (
                  <div className="shadow-cooldown-timer">
                    <span className="cd-icon">⏳</span>
                    <span className="cd-text">{formatRemainingCooldown(shadow.remainingCooldownMs)}</span>
                  </div>
                ) : (
                  <button
                    className="shadow-summon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSummonClick(shadow);
                    }}
                  >
                    SUMMON {shadow.name}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {confirmDialog && (
        <div className="shadow-confirm-overlay">
          <div className="shadow-confirm-modal">
            <span className="modal-tag">AUTHORIZATION REQUIRED</span>
            <h2 className="modal-title">SUMMON {confirmDialog.name}?</h2>
            <p className="modal-desc">
              {confirmDialog.description}
            </p>
            <div className="modal-cooldown-notice">
              COOLDOWN AFTER USE: {Math.round(confirmDialog.cooldown / (24 * 60 * 60 * 1000))} DAYS
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setConfirmDialog(null)}>
                ABORT
              </button>
              <button className="btn-confirm" onClick={() => executeSummon(confirmDialog)}>
                ENGAGE ABILITY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
