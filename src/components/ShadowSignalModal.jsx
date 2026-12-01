import React, { useState } from "react";
import LevelUpLogo from "./LevelUpLogo";
import "./ShadowSignalModal.css";

/**
 * ShadowSignalModal
 * Props:
 *  - signalEvent: { shadow, stage, progressPct, stageLabel }
 *  - onDismiss: () => void
 */
export default function ShadowSignalModal({ signalEvent, onDismiss }) {
  const [decrypted, setDecrypted] = useState(false);

  if (!signalEvent) return null;

  const { shadow, stage, progressPct, stageLabel } = signalEvent;
  const revealIdentity = stage >= 3 || decrypted;
  const revealRank     = stage >= 2 || decrypted;
  const isReady        = stage >= 4;

  const barBlocks = 10;
  const filled = Math.round((progressPct / 100) * barBlocks);

  const blockBar = Array.from({ length: barBlocks }, (_, i) =>
    i < filled ? "█" : "░"
  ).join("");

  return (
    <div className="ss-overlay" role="dialog" aria-modal="true" aria-label="Shadow Signal Detected">
      <div className="ss-scanlines" />
      <div className="ss-noise" />

      <div className="ss-panel">
        {/* Top bar */}
        <div className="ss-top-row">
          <LevelUpLogo variant="symbol" size={36} glow={true} />
          <div className="ss-freq-badge">
            <span className="ss-beacon" />
            FREQ: 944.2 MHZ // ANOMALOUS
          </div>
        </div>

        {/* Title */}
        <div className="ss-title-block">
          <span className="ss-tag">DEEP REALM RADAR // SHADOW PROTOCOL</span>
          <h2 className="ss-main-title">{stageLabel}</h2>
        </div>

        <div className="ss-divider" />

        {/* Signal strength */}
        <div className="ss-data-row">
          <span className="ss-key">SIGNAL STRENGTH</span>
          <div className="ss-bar-wrap">
            <span className="ss-bar-blocks">{blockBar}</span>
            <span className="ss-pct">{progressPct}%</span>
          </div>
        </div>

        {/* Identity */}
        <div className="ss-data-row">
          <span className="ss-key">IDENTITY</span>
          <span className={`ss-val ${revealIdentity ? "ss-val--clear" : "ss-val--glitch"}`}>
            {revealIdentity ? shadow.name : "████████████"}
          </span>
        </div>

        {/* Rank */}
        <div className="ss-data-row">
          <span className="ss-key">RANK</span>
          <span className={`ss-val ${revealRank ? "ss-val--clear" : ""}`}>
            {revealRank ? shadow.rank : "██████"}
          </span>
        </div>

        {/* Status */}
        <div className="ss-data-row">
          <span className="ss-key">STATUS</span>
          <span className={`ss-val ss-val--status ${isReady ? "ss-val--ready" : ""}`}>
            {isReady ? "EXTRACTION READY" : "DORMANT"}
          </span>
        </div>

        {/* Ability (stage 3+) */}
        {revealIdentity && (
          <div className="ss-data-row">
            <span className="ss-key">ABILITY</span>
            <span className="ss-val ss-val--ability">{shadow.abilityName}</span>
          </div>
        )}

        <div className="ss-divider" />

        {/* Lore quote */}
        <p className="ss-quote">
          "A powerful presence has been detected radiating<br />beyond your current hunter progression."
        </p>

        {/* Actions */}
        <div className="ss-actions">
          {!revealIdentity && !decrypted ? (
            <button className="ss-btn ss-btn--decrypt" onClick={() => setDecrypted(true)}>
              DECRYPT FREQUENCY
            </button>
          ) : (
            <button className="ss-btn ss-btn--ack" onClick={onDismiss}>
              SYSTEM ACKNOWLEDGED
            </button>
          )}
          <button className="ss-btn ss-btn--dismiss" onClick={onDismiss}>
            CLOSE CHANNEL
          </button>
        </div>
      </div>
    </div>
  );
}
