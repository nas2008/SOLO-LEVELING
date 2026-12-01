import React, { useEffect } from "react";
import "./ShadowActivationModal.css";

/**
 * Short Functional Shadow Ability Activation Cinematic (1-3 seconds)
 * Triggered whenever a shadow power is executed.
 */
export default function ShadowActivationModal({ shadow, detail, onComplete }) {
  useEffect(() => {
    if (!shadow) return;
    const duration = shadow.animation?.durationMs || 2200;
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [shadow, onComplete]);

  if (!shadow) return null;

  const anim = shadow.animation || {};
  const primaryColor = anim.primaryColor || "#00f0ff";

  return (
    <div className="shadow-act-overlay">
      <div className="shadow-act-container">
        {/* Ability Shockwave Ring */}
        <div
          className="shadow-act-ring"
          style={{ borderColor: primaryColor, boxShadow: `0 0 40px ${primaryColor}` }}
        />

        {/* Dynamic Shadow Visualizer Icon / Slash Effect */}
        <div className="shadow-act-fx-box">
          <div className="shadow-slash-flash" style={{ background: primaryColor }} />
          <div className="shadow-act-name-badge">{shadow.rank}</div>
          <h1 className="shadow-act-name" style={{ color: primaryColor, textShadow: `0 0 20px ${primaryColor}` }}>
            {shadow.name}
          </h1>
          <div className="shadow-act-ability">{shadow.abilityName}</div>
        </div>

        {/* Resolution Banner */}
        <div className="shadow-act-resolution" style={{ borderColor: primaryColor }}>
          <span className="res-icon">⚡</span>
          <span className="res-detail">{detail || "ABILITY EXECUTED"}</span>
        </div>

        {/* Cooldown Stamp */}
        <div className="shadow-cooldown-stamp">
          COOLDOWN INITIATED // {Math.round(shadow.cooldown / (24 * 60 * 60 * 1000))} DAYS
        </div>
      </div>
    </div>
  );
}
