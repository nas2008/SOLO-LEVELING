import React from "react";
import "./LevelUpLogo.css";

/**
 * Custom LEVELUP Logo System
 *
 * Variants:
 * - "full" : Geometric Monogram Symbol + Futuristic Wordmark + HUD Subtitle
 * - "symbol" : Standalone Geometric Monogram (for favicon, pwa, small icon)
 * - "compact" : Small Symbol + Inline LEVELUP Wordmark (for Navbar)
 * - "monochrome" : High contrast single-tone outline for monochrome contexts
 *
 * Props:
 * - variant: "full" | "symbol" | "compact" | "monochrome"
 * - size: number | string (e.g. 40, "32px", "100%")
 * - glow: boolean (enables subtle neon cyan/monarch glow)
 * - animated: boolean (triggers line tracing / assembly effect)
 * - className: string
 */
export default function LevelUpLogo({
  variant = "full",
  size,
  glow = true,
  animated = false,
  className = "",
  style = {},
  ...props
}) {
  const isSymbolOnly = variant === "symbol";
  const isCompact = variant === "compact";
  const isMonochrome = variant === "monochrome";

  // Base dimension defaults per variant
  const defaultSize = isSymbolOnly ? 48 : isCompact ? 36 : 64;
  const logoHeight = size || defaultSize;

  return (
    <div
      className={`levelup-logo-root variant-${variant} ${glow ? "has-glow" : ""} ${
        animated ? "is-animated" : ""
      } ${className}`}
      style={{
        "--logo-height": typeof logoHeight === "number" ? `${logoHeight}px` : logoHeight,
        ...style,
      }}
      aria-label="LEVELUP System Logo"
      role="img"
      {...props}
    >
      {/* 1. GEOMETRIC MONOGRAM SYMBOL ("L" + "U" + Chevron Ascending Vector) */}
      <svg
        className="levelup-symbol-svg"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="lu-cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f7ff" />
            <stop offset="50%" stopColor="#00b4d8" />
            <stop offset="100%" stopColor="#0077b6" />
          </linearGradient>

          <linearGradient id="lu-purple-accent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9d4edd" />
            <stop offset="100%" stopColor="#480ca8" />
          </linearGradient>

          <filter id="lu-glow-filter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Hexagonal Framing Notches */}
        <path
          className="logo-bracket-tl"
          d="M 12 32 L 12 18 L 26 18"
          stroke={isMonochrome ? "#ffffff" : "#00f7ff"}
          strokeWidth="2.5"
          strokeLinecap="square"
          opacity="0.8"
        />
        <path
          className="logo-bracket-br"
          d="M 88 68 L 88 82 L 74 82"
          stroke={isMonochrome ? "#ffffff" : "#00f7ff"}
          strokeWidth="2.5"
          strokeLinecap="square"
          opacity="0.8"
        />

        {/* Outer Tech Ring / Grid Accents */}
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke={isMonochrome ? "rgba(255,255,255,0.2)" : "rgba(0, 247, 255, 0.25)"}
          strokeWidth="1.2"
          strokeDasharray="4 8"
          className="logo-tech-orbit"
        />

        {/* "L" Segment: Sharp Geometric Left-to-Bottom Foundation Bar */}
        <path
          className="logo-path-l"
          d="M 28 24 L 28 72 L 56 72 L 56 64 L 36 64 L 36 24 Z"
          fill={isMonochrome ? "#ffffff" : "url(#lu-cyan-grad)"}
          filter={glow && !isMonochrome ? "url(#lu-glow-filter)" : undefined}
        />

        {/* "U" Upward Vector / Ascending Apex Spearhead */}
        {/* Forms the 'U' that ascends sharply through the center into a Level-Up Arrowhead */}
        <path
          className="logo-path-u"
          d="M 46 44 L 46 64 L 72 64 L 72 36 L 64 36 L 64 56 L 54 56 L 54 44 Z"
          fill={isMonochrome ? "#dddddd" : "#d8faff"}
          opacity="0.95"
        />

        {/* Ascending Apex Progression Chevron (Level Up Core) */}
        <polygon
          className="logo-chevron-apex"
          points="68,18 82,32 75,32 75,44 61,44 61,32 54,32"
          fill={isMonochrome ? "#ffffff" : "url(#lu-cyan-grad)"}
          filter={glow && !isMonochrome ? "url(#lu-glow-filter)" : undefined}
        />

        {/* Subtle Monarch Core Jewel Node */}
        <polygon
          className="logo-core-pip"
          points="50,44 55,50 50,56 45,50"
          fill={isMonochrome ? "#ffffff" : "url(#lu-purple-accent)"}
        />
      </svg>

      {/* 2. LEVELUP WORDMARK & SYSTEM HUD LABELS */}
      {!isSymbolOnly && (
        <div className="levelup-wordmark-wrap">
          <div className="wordmark-title-row">
            <span className="wordmark-level">LEVEL</span>
            <span className="wordmark-up">UP</span>
          </div>
          {!isCompact && (
            <div className="wordmark-sub-row">
              <span className="wordmark-badge">HUNTER OS</span>
              <span className="wordmark-divider">/</span>
              <span className="wordmark-protocol">V3.0 ONLINE</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
