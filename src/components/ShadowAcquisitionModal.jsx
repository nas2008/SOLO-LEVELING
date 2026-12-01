import React, { useEffect, useState } from "react";
import "./ShadowAcquisitionModal.css";

/**
 * Large First-Time Shadow Acquisition Cinematic Sequence
 * Expected flow:
 * Darken screen -> Shadow energy gathering -> Silhouette reveal -> Character FX
 * -> Name, Rank, Ability reveal -> "SHADOW ACQUIRED" -> Add to Army
 */
export default function ShadowAcquisitionModal({ shadow, onDismiss }) {
  const [stage, setStage] = useState(0); // 0: Darken/Gather, 1: Silhouette/Burst, 2: Reveal Info, 3: Stamp Acquired

  useEffect(() => {
    if (!shadow) return;

    // Stage progression timers
    const timer1 = setTimeout(() => setStage(1), 1200); // Silhouette & burst
    const timer2 = setTimeout(() => setStage(2), 2600); // Name & Ability reveal
    const timer3 = setTimeout(() => setStage(3), 4000); // SHADOW ACQUIRED stamp

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [shadow]);

  if (!shadow) return null;

  const acq = shadow.acquisitionAnimation || {};
  const isBellion = shadow.id === "bellion";

  return (
    <div className={`shadow-acq-overlay ${isBellion ? "acq-bellion-theme" : ""}`}>
      {/* Background Dark Mist & Particle Sparks */}
      <div className="shadow-acq-particles">
        <div className="shadow-vortex-ring" style={{ borderColor: acq.primaryColor || "#00f0ff" }} />
        <div className="shadow-dark-energy-sweep" />
      </div>

      <div className="shadow-acq-container">
        {/* Step Header */}
        <div className="shadow-acq-header">
          <span className="shadow-system-tag">SYSTEM NOTIFICATION // MONARCH AUTHORITY</span>
          <h2 className="shadow-alert-title">SHADOW EXTRACTION DETECTED</h2>
        </div>

        {/* Silhouette & Aura Visualizer */}
        <div className={`shadow-silhouette-frame stage-${stage}`}>
          <div
            className="shadow-aura-glow"
            style={{
              boxShadow: `0 0 80px ${acq.primaryColor || "#00f0ff"}88, inset 0 0 50px ${acq.primaryColor || "#00f0ff"}44`,
            }}
          />

          {/* SVG Silhouette representation per shadow */}
          <div className="shadow-avatar-silhouette">
            {renderSilhouette(shadow.id, acq.primaryColor)}
          </div>

          {/* Atmospheric Energy Ribbons */}
          <div className="energy-ribbon ribbon-1" style={{ background: acq.primaryColor }} />
          <div className="energy-ribbon ribbon-2" style={{ background: acq.primaryColor }} />
        </div>

        {/* Detailed Info Card */}
        {stage >= 2 && (
          <div className="shadow-info-card animate-slide-up">
            <div className="shadow-rank-badge">{shadow.rank}</div>
            <h1 className="shadow-hero-name" style={{ textShadow: `0 0 25px ${acq.primaryColor}` }}>
              {shadow.name}
            </h1>
            <div className="shadow-ability-box">
              <span className="ability-lbl">SPECIAL ABILITY:</span>
              <span className="ability-val" style={{ color: acq.primaryColor }}>
                {shadow.abilityName}
              </span>
            </div>
            <p className="shadow-desc-text">{shadow.description}</p>
          </div>
        )}

        {/* Acquired Stamp & CTA */}
        {stage >= 3 && (
          <div className="shadow-acq-actions animate-stamp">
            <div className="shadow-acquired-banner" style={{ borderColor: acq.primaryColor }}>
              <span className="stamp-icon">⚔</span>
              <span>SHADOW ACQUIRED // ADDED TO SHADOW ARMY</span>
            </div>
            <button
              className="shadow-confirm-btn"
              onClick={onDismiss}
              style={{
                borderColor: acq.primaryColor,
                boxShadow: `0 0 25px ${acq.primaryColor}66`,
              }}
            >
              COMMAND YOUR ARMY [ ACCEPT ]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function renderSilhouette(id, color) {
  // SVG silhouette vectors for each soldier
  switch (id) {
    case "igris":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Crimson Knight Helm & Cape */}
          <path d="M50 15 L58 35 L70 40 L62 55 L75 90 L50 78 L25 90 L38 55 L30 40 L42 35 Z" fill={color || "#ff003c"} />
          <line x1="50" y1="5" x2="50" y2="75" stroke="#fff" strokeWidth="2.5" />
          <circle cx="50" cy="30" r="4" fill="#fff" />
        </svg>
      );
    case "tank":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Armored Bear / Ice Beast */}
          <path d="M30 30 Q50 15 70 30 Q85 45 80 75 Q50 95 20 75 Q15 45 30 30 Z" fill={color || "#00f0ff"} />
          <path d="M35 50 L45 60 L35 70 M65 50 L55 60 L65 70" stroke="#fff" strokeWidth="3" />
        </svg>
      );
    case "iron":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Heavy Shield & Hammer Knight */}
          <rect x="28" y="22" width="44" height="60" rx="6" fill={color || "#a8c0d8"} />
          <polygon points="50,10 65,22 35,22" fill="#fff" />
          <line x1="28" y1="50" x2="72" y2="50" stroke="#111" strokeWidth="4" />
        </svg>
      );
    case "kaisel":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Wyvern Wings Silhouette */}
          <path d="M50 30 L85 10 L70 50 L95 65 L50 85 L5 65 L30 50 L15 10 Z" fill={color || "#9d4edd"} />
          <circle cx="50" cy="45" r="5" fill="#fff" />
        </svg>
      );
    case "tusk":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* High Orc Shaman with Beads & Fire Skull */}
          <path d="M50 20 Q75 35 70 70 Q50 90 30 70 Q25 35 50 20 Z" fill={color || "#ff3366"} />
          <circle cx="50" cy="12" r="8" fill="#ffd700" />
          <circle cx="43" cy="45" r="3" fill="#fff" />
          <circle cx="57" cy="45" r="3" fill="#fff" />
        </svg>
      );
    case "greed":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Golden Predator Mask */}
          <path d="M50 15 L78 35 L68 75 L50 90 L32 75 L22 35 Z" fill={color || "#ffd700"} />
          <line x1="38" y1="45" x2="62" y2="45" stroke="#000" strokeWidth="4" />
        </svg>
      );
    case "beru":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Ant King Supersonic Silhouette */}
          <path d="M50 10 L60 30 L85 35 L68 55 L80 90 L50 72 L20 90 L32 55 L15 35 L40 30 Z" fill={color || "#b5179e"} />
          <line x1="35" y1="18" x2="25" y2="5" stroke="#fff" strokeWidth="3" />
          <line x1="65" y1="18" x2="75" y2="5" stroke="#fff" strokeWidth="3" />
        </svg>
      );
    case "jima":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Serpentine Naga Water Silhouette */}
          <path d="M50 15 Q75 30 60 55 Q45 80 65 92 Q35 95 38 65 Q40 40 50 15 Z" fill={color || "#00e5ff"} />
          <circle cx="52" cy="28" r="4" fill="#fff" />
        </svg>
      );
    case "bellion":
      return (
        <svg viewBox="0 0 100 100" className="silhouette-svg">
          {/* Grand Marshal Centurion Wings & Sword */}
          <path d="M50 8 L65 25 L95 25 L75 50 L90 85 L50 75 L10 85 L25 50 L5 25 L35 25 Z" fill={color || "#00f7ff"} />
          <circle cx="50" cy="38" r="7" fill="#fff" />
          <line x1="50" y1="2" x2="50" y2="95" stroke="#000" strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
}
