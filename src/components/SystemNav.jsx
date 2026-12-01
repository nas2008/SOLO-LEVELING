import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useEffect, useState } from "react";
import { getUnreadNotificationCount } from "../core/notificationCore";
import LevelUpLogo from "./LevelUpLogo";
import jinwooAvatar from "/jinwoo-avatar.jpg";
import "./SystemNav.css";

function SystemNav() {
  const [unreadCount, setUnreadCount] = useState(getUnreadNotificationCount());
  const navigate = useNavigate();
  const location = useLocation();
  const showBackButton = location.pathname !== "/" && location.pathname !== "/status";

  const handleBack = () => {
    if (window.history.length > 1 && location.key !== "default") {
      navigate(-1);
    } else {
      navigate("/status");
    }
  };

  useEffect(() => {
    const updateUnread = () => {
      setUnreadCount(getUnreadNotificationCount());
    };

    window.addEventListener("focus", updateUnread);
    document.addEventListener("visibilitychange", updateUnread);

    const interval = setInterval(updateUnread, 2000);
    return () => {
      window.removeEventListener("focus", updateUnread);
      document.removeEventListener("visibilitychange", updateUnread);
      clearInterval(interval);
    };
  }, []);

  const links = [
    { path: "/status", label: "STATUS DASHBOARD", icon: "◈" },
    { path: "/daily", label: "DAILY", icon: "✦" },
    { path: "/shadows", label: "SHADOW ARMY", icon: "⚔" },
    { path: "/secret", label: "SECRET", icon: "⬡" },
    { path: "/job", label: "JOB", icon: "⚔" },
    { path: "/urgent", label: "URGENT", icon: "⚠" },
    { path: "/log", label: "QUEST LOG", icon: "≡" },
    { path: "/evidence", label: "EVIDENCE", icon: "◫" },
    { path: "/store", label: "STORE", icon: "⌾" },
    { path: "/achievements", label: "MILESTONES", icon: "★" },
    { path: "/profile", label: "PROFILE", icon: "👤" },
    {
      path: "/notifications",
      label: "ALERTS",
      icon: "✉",
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { path: "/settings", label: "SETTINGS", icon: "⚙" },
  ];

  return (
    <nav className="system-nav" aria-label="System Main Navigation">
      <div className="system-nav-inner">
        <div className="system-nav-brand">
          <div className="nav-hunter-avatar" title="Shadow Monarch: Sung Jinwoo">
            <img
              src={jinwooAvatar}
              alt="Sung Jinwoo"
              className="nav-avatar-img"
            />
          </div>
          <NavLink to="/status" style={{ textDecoration: "none", display: "inline-flex" }}>
            <LevelUpLogo variant="compact" size={32} glow={true} />
          </NavLink>
          <span className="system-live-pill">
            <span className="live-dot" /> ONLINE
          </span>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            style={{
              background: "transparent",
              border: "1px solid rgba(255, 61, 103, 0.45)",
              color: "#ff8fa3",
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "1px",
              padding: "4px 8px",
              borderRadius: "4px",
              cursor: "pointer",
              minHeight: "28px",
            }}
            title="Sign out of LEVELUP"
          >
            LOGOUT
          </button>
        </div>

        <div className="system-nav-scroller">
          <div className="system-nav-grid">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `system-nav-link ${isActive ? "active" : ""}`
                }
              >
                <span className="nav-icon">{link.icon}</span>
                <span className="nav-label">{link.label}</span>
                {link.badge && (
                  <span className="nav-badge" aria-label={`${link.badge} unread notifications`}>
                    {link.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      {showBackButton && (
        <div className="system-back-bar">
          <button
            type="button"
            className="system-back-btn"
            onClick={handleBack}
            aria-label="Back to previous page"
          >
            <span className="system-back-arrow" aria-hidden="true">←</span>
            <span>BACK TO PREVIOUS</span>
          </button>
        </div>
      )}
    </nav>
  );
}

export default SystemNav;
