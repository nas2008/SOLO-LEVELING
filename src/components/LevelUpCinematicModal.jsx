import "./LevelUpCinematicModal.css";

/**
 * Epic Level-Up Cinematic Sequence:
 * - Screen darkens and UI pauses focus
 * - Large holographic HUD shields appear
 * - Level number reveals with particle pulse
 * - Player rank and stat power notifications
 * - Sound hook & system acceptance
 */
export default function LevelUpCinematicModal({ newLevel, rank, title, onAccept }) {
  return (
    <div className="levelup-cinematic-overlay" role="dialog" aria-modal="true">
      {/* Radial Laser Scanlines */}
      <div className="levelup-shockwave wave-1" />
      <div className="levelup-shockwave wave-2" />

      <div className="levelup-cinematic-card">
        <div className="levelup-code-tag">SYSTEM_ALERT // PLAYER_POWER_ASCENSION</div>

        <div className="levelup-hex-badge">
          <span className="levelup-badge-sub">RANK UP</span>
          <div className="levelup-badge-level">LV {String(newLevel).padStart(2, "0")}</div>
        </div>

        <div className="levelup-title-group">
          <span className="levelup-alert-pill">⚠ HUNTER STATUS ASCENSION</span>
          <h1 className="levelup-hero-title">LEVEL UP</h1>
          <p className="levelup-subtitle">PLAYER CAPACITY EXPANDED // HP, MP &amp; XP MULTIPLIER BOOSTED</p>
        </div>

        <div className="levelup-perks-grid">
          <div className="perk-card">
            <span className="perk-label">HUNTER RANK</span>
            <span className="perk-value">{rank || "E"}-RANK</span>
          </div>
          <div className="perk-card">
            <span className="perk-label">HONORARY TITLE</span>
            <span className="perk-value">{title || "PLAYER"}</span>
          </div>
        </div>

        <button className="levelup-accept-btn" onClick={onAccept} autoFocus>
          ACCEPT SYSTEM POWER [PROCEED]
        </button>
      </div>
    </div>
  );
}
