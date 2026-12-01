import { useEffect, useState } from "react";
import "./QuestCompletionCelebration.css";

/**
 * Cinematic Quest Completion Modal & Flying XP Energy Animation.
 * Steps:
 * 1. Quest card locks & enters completion state [✓]
 * 2. Energy Ring & Particle Expansion
 * 3. XP reward counter animation (+XP, +COINS)
 * 4. Flying XP orbs travel toward player status
 * 5. Audio-ready hooks and auto-dismiss or manual confirm
 */
export default function QuestCompletionCelebration({ reward, onConfirm }) {
  const [stage, setStage] = useState("BURST"); // BURST -> XP_FLY -> CONFIRM
  const [xpDisplay, setXpDisplay] = useState(0);

  useEffect(() => {
    // Stage 1: Burst & count XP
    const targetXP = reward?.xp || 50;
    const duration = 600;
    const steps = 20;
    const stepDuration = duration / steps;
    const increment = targetXP / steps;

    let current = 0;
    const counterTimer = setInterval(() => {
      current += increment;
      if (current >= targetXP) {
        setXpDisplay(targetXP);
        clearInterval(counterTimer);
        // Stage 2: Trigger Flying XP Energy toward header
        setTimeout(() => setStage("XP_FLY"), 300);
        setTimeout(() => setStage("CONFIRM"), 1200);
      } else {
        setXpDisplay(Math.floor(current));
      }
    }, stepDuration);

    return () => {
      clearInterval(counterTimer);
    };
  }, [reward]);

  if (!reward) return null;

  return (
    <div className="quest-cinematic-overlay" role="dialog" aria-modal="true">
      {/* Shockwave Energy Rings */}
      <div className="quest-energy-ring ring-1" />
      <div className="quest-energy-ring ring-2" />

      {/* Flying XP Particles Traveling Upward */}
      {stage === "XP_FLY" && (
        <div className="flying-xp-stream">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="flying-xp-orb"
              style={{
                left: `calc(50% + ${(i - 6) * 18}px)`,
                animationDelay: `${i * 0.04}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="quest-cinematic-modal">
        {/* Holographic Header Bar */}
        <div className="quest-cinematic-code">SYSTEM_PROTOCOL // QUEST_RESOLVED</div>

        <div className="quest-badge-wrap">
          <div className="quest-check-glow">✓</div>
        </div>

        <h2 className="quest-cinematic-title">QUEST COMPLETE</h2>
        <div className="quest-target-name">[{reward.title}]</div>

        <div className="quest-reward-row">
          <div className="reward-box xp">
            <span className="reward-label">EXPERIENCE</span>
            <span className="reward-val">+{xpDisplay} XP</span>
          </div>

          <div className="reward-box coins">
            <span className="reward-label">HUNTER COINS</span>
            <span className="reward-val">+{reward.coins || 0} G</span>
          </div>
        </div>

        <div className="quest-status-note">
          {stage === "XP_FLY" ? "TRANSFERRING ENERGY TO CORE..." : "SYSTEM SYNC CONFIRMED"}
        </div>

        <button
          className="quest-confirm-btn"
          onClick={onConfirm}
          autoFocus
        >
          CONFIRM REWARD [SYSTEM ACCEPT]
        </button>
      </div>
    </div>
  );
}
