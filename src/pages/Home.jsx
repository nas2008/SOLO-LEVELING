import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getSystemState } from "../core/systemCore";
import { getCompletedQuestCount, getTotalQuestCount } from "../data/questEngine";
import { getConsistencyState } from "../core/consistencyCore";
import { getUnreadNotificationCount } from "../core/notificationCore";

function Home() {
  const navigate = useNavigate();
  const [systemState, setSystemState] = useState(getSystemState());
  const [completedCount, setCompletedCount] = useState(getCompletedQuestCount());
  const [totalCount, setTotalCount] = useState(getTotalQuestCount());
  const [, setConsistency] = useState(getConsistencyState());
  const [unreadCount, setUnreadCount] = useState(getUnreadNotificationCount());

  useEffect(() => {
    const refresh = () => {
      setSystemState(getSystemState());
      setCompletedCount(getCompletedQuestCount());
      setTotalCount(getTotalQuestCount());
      setConsistency(getConsistencyState());
      setUnreadCount(getUnreadNotificationCount());
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const navItems = [
    {
      id: "status",
      title: "STATUS",
      tag: `LV.${systemState.player.level} (${systemState.player.rank}-RANK)`,
      desc: "Player attributes, level, hunter rank, title and XP progress",
      path: "/status",
    },
    {
      id: "daily",
      title: "DAILY QUESTS",
      tag: `${completedCount}/${totalCount} COMPLETE`,
      desc: "Today's Study, Coding, Discipline & Workout programs",
      path: "/daily",
    },
    {
      id: "shadows",
      title: "SHADOW ARMY",
      tag: "SOLO MONARCH POWER",
      desc: "Summon extracted shadow soldiers: Igris, Beru, Tank, Kaisel & Bellion",
      path: "/shadows",
    },
    {
      id: "secret",
      title: "SECRET QUEST",
      tag: "RESTRICTED",
      desc: "Classified shadow challenges and dark realm archives",
      path: "/secret",
    },
    {
      id: "job",
      title: "JOB QUEST",
      tag: "CAREER OBJECTIVE",
      desc: "Long-term progression, projects, and milestone challenges",
      path: "/job",
    },
    {
      id: "urgent",
      title: "URGENT QUEST",
      tag: "HIGH PRIORITY",
      desc: "Temporary priority alerts and immediate emergency goals",
      path: "/urgent",
    },
    {
      id: "log",
      title: "QUEST LOG",
      tag: "RECORDS",
      desc: "Complete quest history, filtering, rewards, and completion logs",
      path: "/log",
    },
    {
      id: "store",
      title: "STORE",
      tag: `${systemState.player.coins} COINS`,
      desc: "Spend system coins on comfort, entertainment, and player rewards",
      path: "/store",
    },
    {
      id: "achievements",
      title: "ACHIEVEMENTS",
      tag: `${systemState.player.totalQuestsCompleted} CLEARS`,
      desc: "Trophies, hunter badges, milestones, and progression tracking",
      path: "/achievements",
    },
    {
      id: "profile",
      title: "PROFILE",
      tag: systemState.player.name,
      desc: "Custom player identity, biography, and lifetime statistics",
      path: "/profile",
    },
    {
      id: "notifications",
      title: "NOTIFICATIONS",
      tag: unreadCount > 0 ? `${unreadCount} UNREAD` : "ALL READ",
      desc: "System alerts, quest completions, rank ups, and live transmissions",
      path: "/notifications",
    },
    {
      id: "settings",
      title: "SETTINGS",
      tag: "CONFIG",
      desc: "Audio toggle, notification preferences, backups, and data controls",
      path: "/settings",
    },
  ];

  return (
    <div className="levelup-system">
      <main className="system-main">
        <section className="system-window">
          <div className="window-title">
            <span>COMMAND CENTER // DASHBOARD</span>
            <span className="window-code">SYS-HUB</span>
          </div>

          <div
            style={{
              padding: "24px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
            }}
          >
            {navItems.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(item.path)}
                style={{
                  padding: "18px",
                  border: "1px solid rgba(0, 217, 255, 0.25)",
                  background: "linear-gradient(135deg, rgba(0, 217, 255, 0.05), rgba(4, 15, 25, 0.8))",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#00d9ff";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 217, 255, 0.25)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "10px",
                    }}
                  >
                    <span
                      style={{
                        color: "#00d9ff",
                        fontSize: "14px",
                        fontWeight: "bold",
                        letterSpacing: "2px",
                      }}
                    >
                      {item.title}
                    </span>
                    <span
                      style={{
                        color: "#62ffb2",
                        fontSize: "10px",
                        border: "1px solid rgba(98, 255, 178, 0.3)",
                        padding: "2px 6px",
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>

                  <p
                    style={{
                      color: "#83a5ae",
                      fontSize: "11px",
                      lineHeight: "1.6",
                      margin: 0,
                    }}
                  >
                    {item.desc}
                  </p>
                </div>

                <div
                  style={{
                    marginTop: "16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderTop: "1px solid rgba(0, 217, 255, 0.1)",
                    paddingTop: "10px",
                  }}
                >
                  <span style={{ color: "#41636b", fontSize: "9px" }}>ACCESS PROTOCOL</span>
                  <span style={{ color: "#00d9ff", fontSize: "11px", fontWeight: "bold" }}>OPEN ▸</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
