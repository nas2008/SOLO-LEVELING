import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { getUnreadNotificationCount } from "../core/notificationCore";
import LevelUpLogo from "./LevelUpLogo";
import jinwooAvatar from "/jinwoo-avatar.jpg";
import "./SystemNav.css";

function SystemNav() {
  const [unreadCount, setUnreadCount] = useState(getUnreadNotificationCount());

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
    </nav>
  );
}

export default SystemNav;
