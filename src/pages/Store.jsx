import { useEffect, useState } from "react";
import { getSystemState, spendCoins } from "../core/systemCore";
import { pushNotification } from "../core/notificationCore";
import { playSystemSound } from "../core/settingsCore";

const PURCHASE_KEY = "LEVELUP_STORE_PURCHASES";

const STORE_ITEMS = [
  {
    id: "comfort_15",
    name: "15 MIN COMFORT TIME",
    description: "Take 15 minutes of uninterrupted, guilt-free relaxation.",
    cost: 50,
  },
  {
    id: "comfort_30",
    name: "30 MIN COMFORT TIME",
    description: "Take 30 minutes of personal freedom / recreation.",
    cost: 100,
  },
  {
    id: "entertainment",
    name: "MOVIE / STREAMING PASS",
    description: "Redeem your hard-earned coins for an entertainment session.",
    cost: 150,
  },
  {
    id: "favorite_food",
    name: "FAVORITE MEAL / CHEAT ITEM",
    description: "Redeem coins for your favorite meal or sweet indulgence.",
    cost: 200,
  },
  {
    id: "rest_day",
    name: "SANCTIONED REST PASS",
    description: "System-approved recovery pass for intense workout cycles.",
    cost: 250,
  },
];

function loadPurchases() {
  try {
    const saved = localStorage.getItem(PURCHASE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function Store() {
  const [systemState, setSystemState] = useState(getSystemState());
  const [purchases, setPurchases] = useState(loadPurchases());
  const [message, setMessage] = useState("");

  const refreshStore = () => {
    setSystemState(getSystemState());
  };

  useEffect(() => {
    const handleFocus = () => {
      setSystemState(getSystemState());
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  const purchaseItem = (item) => {
    const currentState = getSystemState();
    const currentCoins = currentState.player.coins || 0;

    if (currentCoins < item.cost) {
      setMessage(`INSUFFICIENT COINS. NEED ${item.cost - currentCoins} MORE.`);
      playSystemSound("error");
      return;
    }

    const result = spendCoins(item.cost);

    if (!result || !result.success) {
      setMessage(result?.message || "PURCHASE FAILED.");
      playSystemSound("error");
      return;
    }

    const purchase = {
      id: Date.now(),
      itemId: item.id,
      itemName: item.name,
      cost: item.cost,
      date: new Date().toLocaleString(),
    };

    const updatedPurchases = [purchase, ...purchases];
    setPurchases(updatedPurchases);
    localStorage.setItem(PURCHASE_KEY, JSON.stringify(updatedPurchases));

    pushNotification("SYSTEM", `PURCHASE REDEEMED: ${item.name}`, `Deducted ${item.cost} Coins. Enjoy your reward.`);
    playSystemSound("complete");
    refreshStore();
    setMessage(`PURCHASE SUCCESSFUL: ${item.name} (-${item.cost} COINS)`);
  };

  const coins = systemState.player?.coins || 0;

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
          <span>SYSTEM STORE</span>
          <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#6b9ca8" }}>ECON-001</span>
        </div>

        {/* BALANCE BANNER */}
        <div
          style={{
            padding: "20px 25px",
            borderBottom: "1px solid rgba(11,113,133,0.5)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div>
            <div style={{ color: "#6b9ca8", fontSize: "10px", letterSpacing: "2px" }}>AVAILABLE SYSTEM CURRENCY</div>
            <div style={{ color: "#ffd866", fontSize: "28px", marginTop: "4px", fontWeight: "bold" }}>
              {coins} COINS
            </div>
          </div>
          <div style={{ textAlign: "right", color: "#35dfff", fontSize: "11px", letterSpacing: "1px" }}>
            REDEEM COINS EARNED
            <br />
            FROM CLEARED QUESTS
          </div>
        </div>

        {message && (
          <div style={{ padding: "12px 25px", background: "rgba(0, 217, 255, 0.06)", borderBottom: "1px solid rgba(0,217,255,0.2)", color: "#35dfff", fontSize: "11px" }}>
            SYSTEM: {message}
          </div>
        )}

        {/* STORE ITEMS */}
        <div style={{ padding: "25px" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "15px" }}>
            AVAILABLE REWARDS
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "15px",
            }}
          >
            {STORE_ITEMS.map((item) => {
              const canAffordItem = coins >= item.cost;
              return (
                <div
                  key={item.id}
                  style={{
                    border: canAffordItem ? "1px solid #0b7185" : "1px solid #1a353d",
                    background: canAffordItem ? "rgba(0,35,48,0.22)" : "rgba(3,10,15,0.4)",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    opacity: canAffordItem ? 1 : 0.6,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "#6b9ca8", fontSize: "9px" }}>{item.id.toUpperCase()}</span>
                      <span style={{ color: "#ffd866", fontSize: "13px", fontWeight: "bold" }}>
                        {item.cost} COINS
                      </span>
                    </div>
                    <div style={{ color: "#ffffff", fontSize: "16px", marginTop: "10px", fontWeight: "bold" }}>
                      {item.name}
                    </div>
                    <p style={{ color: "#8fbcc5", fontSize: "12px", lineHeight: "1.6", marginTop: "8px" }}>
                      {item.description}
                    </p>
                  </div>

                  <button
                    onClick={() => purchaseItem(item)}
                    disabled={!canAffordItem}
                    style={{
                      marginTop: "15px",
                      padding: "12px",
                      background: canAffordItem ? "#06232d" : "transparent",
                      border: canAffordItem ? "1px solid #ffd866" : "1px solid #31515a",
                      color: canAffordItem ? "#ffd866" : "#6b9ca8",
                      fontFamily: "monospace",
                      letterSpacing: "2px",
                      cursor: canAffordItem ? "pointer" : "not-allowed",
                      fontWeight: "bold",
                    }}
                  >
                    {canAffordItem ? "REDEEM REWARD" : "INSUFFICIENT COINS"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* PURCHASE HISTORY */}
        <div style={{ padding: "0 25px 25px" }}>
          <div style={{ color: "#35dfff", fontSize: "11px", letterSpacing: "3px", marginBottom: "12px" }}>
            PURCHASE REDEMPTION ARCHIVE
          </div>

          {purchases.length === 0 ? (
            <div style={{ border: "1px solid #0b7185", padding: "20px", color: "#6b9ca8", fontSize: "11px", textAlign: "center" }}>
              NO RECENT REDEMPTIONS RECORDED.
            </div>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {purchases.slice(0, 8).map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    border: "1px solid rgba(11,113,133,0.3)",
                    background: "rgba(0,35,48,0.15)",
                    fontSize: "12px",
                  }}
                >
                  <div>
                    <span style={{ color: "#ffffff", fontWeight: "bold" }}>{p.itemName}</span>
                    <span style={{ color: "#6b9ca8", marginLeft: "12px", fontSize: "10px" }}>{p.date}</span>
                  </div>
                  <span style={{ color: "#ff3d67", fontWeight: "bold" }}>-{p.cost} COINS</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", color: "#467783", fontSize: "10px", letterSpacing: "2px" }}>
          <span>LEVELUP SYSTEM</span>
          <span>REWARD INCENTIVE ECONOMY</span>
        </div>
      </section>
    </div>
  );
}

export default Store;
