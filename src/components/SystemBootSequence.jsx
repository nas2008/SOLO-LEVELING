import { useState, useEffect, useRef, useCallback } from "react";
import LevelUpLogo from "./LevelUpLogo";
import jinwooSlash from "/jinwoo-slash.jpg";
import igrisSlash from "/igris-slash.jpg";
import clashImage from "/jinwoo-vs-igris.jpg";
import "./SystemBootSequence.css";

// 5 Cinematic Stages:
// 1. "BLACK" (0 - 0.8s): Dark embers, deep silence
// 2. "VIDEO_CUTS" (0.8s - 3.2s): Rapid multi-shot anime fight cuts:
//    - Shot A (0.8s - 1.5s): Jinwoo lunging with cyan dagger strike & speedlines
//    - Shot B (1.5s - 2.3s): Igris swinging crimson greatsword downward
//    - Shot C (2.3s - 3.2s): Direct blade clash zoom & energy compression
// 3. "IMPACT" (3.2s - 3.8s): White impact flash, synthesized blade clash sound, screen shake & sparks
// 4. "ACTIVATION" (3.8s - 5.5s): System Awakening sequence (HUD scanning & diagnostic stream)
// 5. "ASSEMBLE" (5.5s - 6.2s): Smooth scale-out reveal of the active dashboard

const SYSTEM_LOGS = [
  "SYSTEM CORE INITIALIZING...",
  "SCANNING HUNTER BIOMETRICS...",
  "SYNCHRONIZING SHADOW PROTOCOLS...",
  "STATUS: SHADOW MONARCH ONLINE",
];

// Synthesize cinematic blade impact sound using Web Audio API (zero audio file dependencies)
function playCinematicImpactSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    // 1. Low bass shockwave boom
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.6);
    gain.gain.setValueAtTime(0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);

    // 2. High metallic sword clash ring
    const metalOsc = ctx.createOscillator();
    const metalGain = ctx.createGain();
    metalOsc.type = "triangle";
    metalOsc.frequency.setValueAtTime(880, ctx.currentTime);
    metalOsc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.08);
    metalOsc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4);
    metalGain.gain.setValueAtTime(0.4, ctx.currentTime);
    metalGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    metalOsc.connect(metalGain);
    metalGain.connect(ctx.destination);
    metalOsc.start();
    metalOsc.stop(ctx.currentTime + 0.45);

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch {
    // Ignore audio permission or context restrictions
  }
}

export default function SystemBootSequence({ onComplete }) {
  const [stage, setStage] = useState("BLACK"); // BLACK | VIDEO_CUTS | IMPACT | ACTIVATION | ASSEMBLE
  const [shotIndex, setShotIndex] = useState(0); // 0 = Jinwoo Slash, 1 = Igris Slash, 2 = Clash
  const [logIndex, setLogIndex] = useState(0);
  const containerRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishBoot = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current?.();
  }, []);

  useEffect(() => {
    let tComplete = null;

    // Stage 1 -> Stage 2: Rapid cinematic fight cuts
    const tStartFight = setTimeout(() => {
      setStage("VIDEO_CUTS");
      setShotIndex(0); // Shot 1: Jinwoo
    }, 800);

    const tShot2 = setTimeout(() => {
      setShotIndex(1); // Shot 2: Igris downward swing
    }, 1600);

    const tShot3 = setTimeout(() => {
      setShotIndex(2); // Shot 3: Mid-air collision zoom
    }, 2400);

    // Stage 2 -> Stage 3: Blade Impact, Shockwave & Metal Clash Sound
    const tImpact = setTimeout(() => {
      setStage("IMPACT");
      playCinematicImpactSound();
    }, 3200);

    // Stage 3 -> Stage 4: System Awakening
    const tActivation = setTimeout(() => {
      setStage("ACTIVATION");
    }, 3800);

    // Progressive logs reveal
    const logTimer = setInterval(() => {
      setLogIndex((prev) => {
        if (prev < SYSTEM_LOGS.length - 1) return prev + 1;
        return prev;
      });
    }, 360);

    // Stage 4 -> Stage 5: Final HUD Assemble & Dashboard entrance
    const tAssemble = setTimeout(() => {
      setStage("ASSEMBLE");
      tComplete = setTimeout(() => {
        finishBoot();
      }, 700);
    }, 5600);

    return () => {
      clearTimeout(tStartFight);
      clearTimeout(tShot2);
      clearTimeout(tShot3);
      clearTimeout(tImpact);
      clearTimeout(tActivation);
      clearTimeout(tAssemble);
      if (tComplete) clearTimeout(tComplete);
      clearInterval(logTimer);
    };
  }, [finishBoot]);

  return (
    <div
      ref={containerRef}
      className={`cinematic-boot-container stage-${stage.toLowerCase()}`}
      role="dialog"
      aria-label="System Initializing"
    >
      {/* PHASE 1: BLACK ATMOSPHERE & EMBERS */}
      {stage === "BLACK" && (
        <div className="phase-black-intro">
          <div className="black-particles">
            {[...Array(12)].map((_, i) => (
              <span
                key={i}
                className="dark-ember"
                style={{ left: `${i * 8 + 4}%`, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
          <div className="black-pulse-text">INITIALIZING CONSCIOUSNESS...</div>
        </div>
      )}

      {/* PHASE 2 & 3: MULTI-SHOT ANIME BATTLE SEQUENCE */}
      {(stage === "VIDEO_CUTS" || stage === "IMPACT") && (
        <div className={`phase-battle-cuts ${stage === "IMPACT" ? "battle-impact-shake" : ""}`}>
          {/* Dynamic Anime Cuts */}
          {shotIndex === 0 && (
            <div className="anime-shot shot-jinwoo">
              <img src={jinwooSlash} alt="Jinwoo Rapid Strike" className="shot-img" />
              <div className="slash-laser cyan-slash" />
              <div className="shot-letterbox top" />
              <div className="shot-letterbox bottom" />
              <div className="shot-tag">TARGET LOCKED // SUNG JINWOO</div>
            </div>
          )}

          {shotIndex === 1 && (
            <div className="anime-shot shot-igris">
              <img src={igrisSlash} alt="Igris Crimson Slash" className="shot-img" />
              <div className="slash-laser red-slash" />
              <div className="shot-letterbox top" />
              <div className="shot-letterbox bottom" />
              <div className="shot-tag red-tag">HOSTILE // BLOOD-RED COMMANDER IGRIS</div>
            </div>
          )}

          {shotIndex === 2 && (
            <div className="anime-shot shot-clash">
              <img src={clashImage} alt="Direct Sword Clash" className="shot-img clash-zoom" />
              <div className="clash-light-core" />
              <div className="shot-letterbox top" />
              <div className="shot-letterbox bottom" />
              <div className="shot-tag">CRITICAL IMPACT // DUNGEON CORE</div>
            </div>
          )}

          {/* Rapid Anime Action Speedlines */}
          <div className="dynamic-speedlines" />
          <div className="battle-vignette" />

          {/* Flash & Sparks during Impact */}
          {stage === "IMPACT" && (
            <>
              <div className="impact-flash-burst" />
              <div className="impact-shockwave-ring" />
              <div className="impact-sparks">
                {[...Array(20)].map((_, i) => (
                  <span
                    key={i}
                    className="spark-ray"
                    style={{ transform: `rotate(${i * 18}deg) translateY(-90px)` }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* PHASE 4 & 5: SYSTEM ACTIVATION & HUD ASSEMBLY */}
      {(stage === "ACTIVATION" || stage === "ASSEMBLE") && (
        <div className="phase-activation-hud">
          {/* Laser Scanning Grid */}
          <div className="hud-scan-beam" />
          <div className="hud-corner-brackets" />

          <div className="hud-awakening-core">
            {/* Holographic Logo Formation Matrix */}
            <div className="hud-logo-formation-area">
              <LevelUpLogo variant="full" size={72} glow={true} animated={true} />
            </div>

            <div className="hud-title-wrap">
              <span className="hud-tag">SYSTEM BOOT // V3.0</span>
              <span className="hud-status-badge">● SHADOW MONARCH SYSTEM ONLINE</span>
            </div>

            {/* Diagnostic Terminal Logs */}
            <div className="hud-terminal-feed">
              <div className="feed-header">
                <span>TERMINAL_DIAGNOSTIC_IO</span>
                <span className="feed-id">HEX-771</span>
              </div>
              <div className="feed-stream">
                {SYSTEM_LOGS.slice(0, logIndex + 1).map((log, idx) => (
                  <div key={idx} className={`feed-line ${idx === logIndex ? "active" : ""}`}>
                    <span className="feed-pointer">▸</span> {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Skip Button for Accessibility */}
      <button
        className="cinematic-skip-action"
        onClick={() => {
          setStage("ASSEMBLE");
          setTimeout(() => onComplete?.(), 200);
        }}
      >
        [SKIP SEQUENCE]
      </button>
    </div>
  );
}
