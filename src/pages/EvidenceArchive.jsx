import { useState } from "react";
import { getAllEvidence } from "../core/evidenceCore";

export default function EvidenceArchive() {
  const [entries] = useState(() => getAllEvidence());
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);

  const categories = ["ALL", "DAILY", "SECRET", "URGENT", "JOB"];
  const filtered =
    categoryFilter === "ALL"
      ? entries
      : entries.filter((e) => e.category === categoryFilter);

  return (
    <div style={{ minHeight: "100vh", padding: "clamp(12px, 3vw, 28px)", background: "#02070b", color: "#d8faff", fontFamily: "var(--font-body, sans-serif)" }}>
      <section style={{ maxWidth: "1000px", margin: "0 auto", border: "1px solid #0b7185", background: "rgba(2, 12, 18, 0.96)", borderRadius: "10px", overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #0b7185", color: "#35dfff", fontFamily: "var(--font-display, Orbitron, sans-serif)", fontSize: "16px", letterSpacing: "2px", flexWrap: "wrap", gap: "8px" }}>
          <span>MISSION EVIDENCE ARCHIVE</span>
          <span style={{ fontFamily: "var(--font-mono, monospace)", fontSize: "11px", color: "#6b9ca8" }}>{filtered.length} ENTRIES</span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "14px 20px", borderBottom: "1px solid rgba(11,113,133,0.4)" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              style={{
                padding: "8px 14px",
                minHeight: "40px",
                border: categoryFilter === cat ? "1px solid #35dfff" : "1px solid #31515a",
                background: categoryFilter === cat ? "#06232d" : "transparent",
                color: categoryFilter === cat ? "#35dfff" : "#6b9ca8",
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "11px",
                cursor: "pointer",
                borderRadius: "6px",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ padding: "18px 20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))", gap: "14px" }}>
          {filtered.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "36px", color: "#6b9ca8", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
              NO MISSION EVIDENCE RECORDED IN THIS CATEGORY.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.key}
                onClick={() => setSelected(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setSelected(item)}
                style={{
                  border: "1px solid rgba(0, 217, 255, 0.25)",
                  background: "rgba(0, 35, 48, 0.25)",
                  borderRadius: "8px",
                  padding: "14px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", fontFamily: "var(--font-mono, monospace)", color: "#35dfff" }}>
                  <span>[{item.category}]</span>
                  <span style={{ color: "#62ffb2" }}>{item.status}</span>
                </div>
                <div style={{ fontFamily: "var(--font-display, Orbitron, sans-serif)", fontSize: "14px", color: "#ffffff" }}>
                  {item.questTitle}
                </div>
                {item.imageDataUrl && (
                  <img src={item.imageDataUrl} alt={item.questTitle} style={{ width: "100%", height: "120px", objectFit: "cover", borderRadius: "6px" }} />
                )}
                {item.description && (
                  <p style={{ margin: 0, fontSize: "12px", color: "#8fbcc5", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.description}
                  </p>
                )}
                <div style={{ fontSize: "10px", fontFamily: "var(--font-mono, monospace)", color: "#52727b" }}>
                  {new Date(item.submittedAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          style={{ position: "fixed", inset: 0, zIndex: 10040, background: "rgba(2, 8, 14, 0.88)", backdropFilter: "blur(6px)", display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "calc(16px + var(--safe-top, 0px)) 12px" }}
        >
          <div style={{ width: "100%", maxWidth: "520px", background: "linear-gradient(145deg, #06131f, #02080e)", border: "1px solid #35dfff", borderRadius: "10px", padding: "18px", color: "#d8faff" }}>
            <div style={{ fontFamily: "var(--font-mono, monospace)", fontSize: "10px", color: "#35dfff", marginBottom: "6px" }}>
              [{selected.category}] // {selected.status}
            </div>
            <h3 style={{ margin: "0 0 10px", fontFamily: "var(--font-display, Orbitron, sans-serif)", fontSize: "17px", color: "#ffffff" }}>
              {selected.questTitle}
            </h3>
            {selected.imageDataUrl && (
              <img src={selected.imageDataUrl} alt={selected.questTitle} style={{ width: "100%", maxHeight: "300px", objectFit: "contain", borderRadius: "8px", marginBottom: "10px", background: "#02070b" }} />
            )}
            <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#d8faff", lineHeight: 1.5 }}>
              {selected.description || "No written description provided."}
            </p>
            <div style={{ fontSize: "11px", fontFamily: "var(--font-mono, monospace)", color: "#6b9ca8", marginBottom: "14px" }}>
              Submitted: {new Date(selected.submittedAt).toLocaleString()}
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              style={{ width: "100%", minHeight: "44px", background: "rgba(0, 217, 255, 0.12)", border: "1px solid #35dfff", borderRadius: "6px", color: "#35dfff", fontFamily: "var(--font-display, Orbitron, sans-serif)", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}
            >
              ← BACK TO ARCHIVE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
