import { useLocation } from "react-router-dom";
import "./PageTransitionWrapper.css";

/**
 * Wraps page routes to provide distinct, cinematic entrance & exit animations.
 * Unique visual choreography based on route:
 * - /status -> Assemble from sides
 * - /daily -> Materialize cards sequentially
 * - /achievements -> Staggered milestone unlock
 * - /profile -> Progressive scanner reveal
 * - /secret -> Mysterious interference glitch
 * - /urgent -> Warning pulse reveal
 */
export default function PageTransitionWrapper({ children }) {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition-container anim-page-unified">
      {/* Cinematic HUD Top Scanline */}
      <div className="page-hud-scanline" />
      {children}
    </div>
  );
}
