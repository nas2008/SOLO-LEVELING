import { useEffect, useState } from "react";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotificationById,
  clearAllNotifications,
  restoreSystemNotification,
} from "../core/notificationCore";

export default function Notifications() {
  const [notifications, setNotifications] = useState(getNotifications());
  const [filter, setFilter] = useState("ALL");
  const [message, setMessage] = useState("");

  const refreshList = () => {
    setNotifications(getNotifications());
  };

  useEffect(() => {
    const handleSync = () => {
      setNotifications(getNotifications());
    };
    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
    };
  }, []);

  function handleRead(id) {
    markNotificationRead(id);
    refreshList();
  }

  function handleReadAll() {
    markAllNotificationsRead();
    refreshList();
    setMessage("ALL NOTIFICATIONS MARKED AS READ.");
    setTimeout(() => setMessage(""), 2500);
  }

  function handleDelete(id) {
    deleteNotificationById(id);
    refreshList();
  }

  function handleClearAll() {
    clearAllNotifications();
    refreshList();
    setMessage("NOTIFICATION ARCHIVE CLEARED.");
    setTimeout(() => setMessage(""), 2500);
  }

  function handleRestore() {
    restoreSystemNotification();
    refreshList();
    setMessage("DEFAULT SYSTEM NOTIFICATION RESTORED.");
    setTimeout(() => setMessage(""), 2500);
  }

  const filtered =
    filter === "ALL"
      ? notifications
      : notifications.filter((item) => item.type === filter);

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "clamp(15px, 3vw, 30px)",
        boxSizing: "border-box",
        background: "#02070b",
        color: "#d8faff",
        fontFamily: "monospace",
      }}
    >
      <section
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          border: "1px solid #0b7185",
          background: "rgba(2, 12, 18, 0.96)",
          boxShadow: "0 0 30px rgba(0, 180, 220, 0.08)",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 22px",
            borderBottom: "1px solid #0b7185",
            color: "#35dfff",
            letterSpacing: "4px",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          <span>SYSTEM TRANSMISSIONS</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>NOTIF-001</span>
        </div>

        {/* SUMMARY BAR */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            padding: "20px 25px",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
          }}
        >
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "14px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px" }}>TOTAL MESSAGES</div>
            <div style={{ color: "#ffffff", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {notifications.length}
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "14px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px" }}>UNREAD ALERTS</div>
            <div style={{ color: unreadCount > 0 ? "#ff3d67" : "#62ffb2", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {unreadCount}
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "14px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px" }}>SYSTEM ALERTS</div>
            <div style={{ color: "#35dfff", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {notifications.filter((n) => n.type === "SYSTEM").length}
            </div>
          </div>
          <div style={{ border: "1px solid rgba(11,113,133,0.4)", padding: "14px", background: "rgba(0,35,48,0.2)" }}>
            <div style={{ color: "#6b9ca8", fontSize: "10px" }}>QUEST SIGNALS</div>
            <div style={{ color: "#ffd866", fontSize: "24px", marginTop: "4px", fontWeight: "bold" }}>
              {notifications.filter((n) => n.type === "QUEST").length}
            </div>
          </div>
        </div>

        {/* FILTERS & ACTIONS */}
        <div
          style={{
            padding: "16px 25px",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["ALL", "SYSTEM", "QUEST", "INFO"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                style={{
                  padding: "8px 14px",
                  border: filter === item ? "1px solid #35dfff" : "1px solid #31515a",
                  background: filter === item ? "#06232d" : "transparent",
                  color: filter === item ? "#35dfff" : "#6b9ca8",
                  cursor: "pointer",
                  fontSize: "10px",
                  fontFamily: "monospace",
                  fontWeight: filter === item ? "bold" : "normal",
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              onClick={handleReadAll}
              style={{
                padding: "8px 12px",
                background: "transparent",
                border: "1px solid #35dfff",
                color: "#35dfff",
                cursor: "pointer",
                fontSize: "10px",
                fontFamily: "monospace",
              }}
            >
              ✓ READ ALL
            </button>
            <button
              onClick={handleRestore}
              style={{
                padding: "8px 12px",
                background: "transparent",
                border: "1px solid #31515a",
                color: "#6b9ca8",
                cursor: "pointer",
                fontSize: "10px",
                fontFamily: "monospace",
              }}
            >
              RESTORE INITIAL
            </button>
            <button
              onClick={handleClearAll}
              style={{
                padding: "8px 12px",
                background: "transparent",
                border: "1px solid #ff3d67",
                color: "#ff3d67",
                cursor: "pointer",
                fontSize: "10px",
                fontFamily: "monospace",
              }}
            >
              CLEAR ALL
            </button>
          </div>
        </div>

        {message && (
          <div style={{ padding: "12px 25px", background: "rgba(0, 217, 255, 0.06)", borderBottom: "1px solid rgba(0,217,255,0.2)", color: "#35dfff", fontSize: "11px" }}>
            {message}
          </div>
        )}

        {/* NOTIFICATIONS LIST */}
        <div style={{ padding: "25px", display: "grid", gap: "10px" }}>
          {filtered.length === 0 ? (
            <div style={{ border: "1px solid #0b7185", padding: "40px", textAlign: "center", color: "#6b9ca8", fontSize: "12px" }}>
              NO TRANSMISSIONS RECORDED IN THIS SECTOR.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                style={{
                  border: !item.read ? "1px solid #35dfff" : "1px solid rgba(11,113,133,0.4)",
                  background: !item.read ? "rgba(0, 217, 255, 0.08)" : "rgba(0,35,48,0.22)",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "15px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "9px", color: "#35dfff", letterSpacing: "1px" }}>
                      [{item.type}]
                    </span>
                    <span style={{ color: "#ffffff", fontSize: "14px", fontWeight: "bold" }}>
                      {item.title}
                    </span>
                    {!item.read && (
                      <span style={{ background: "#ff3d67", color: "#ffffff", fontSize: "8px", padding: "1px 5px", fontWeight: "bold" }}>
                        NEW
                      </span>
                    )}
                  </div>
                  <p style={{ margin: "8px 0 6px", color: "#8fbcc5", fontSize: "12px", lineHeight: "1.5" }}>
                    {item.message}
                  </p>
                  <div style={{ color: "#4d7580", fontSize: "9px" }}>
                    {new Date(item.time).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  {!item.read && (
                    <button
                      onClick={() => handleRead(item.id)}
                      style={{
                        padding: "6px 10px",
                        background: "#06232d",
                        border: "1px solid #35dfff",
                        color: "#35dfff",
                        cursor: "pointer",
                        fontSize: "9px",
                        fontFamily: "monospace",
                      }}
                    >
                      READ
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      padding: "6px 10px",
                      background: "transparent",
                      border: "1px solid #31515a",
                      color: "#6b9ca8",
                      cursor: "pointer",
                      fontSize: "9px",
                      fontFamily: "monospace",
                    }}
                  >
                    DEL
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>COMMUNICATION TELEMETRY HUB</span>
        </div>
      </section>
    </div>
  );
}
