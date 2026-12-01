import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { supabase } from "./lib/supabaseClient";
import { fetchCloudProgress, restoreCloudSnapshotToLocalStorage } from "./core/cloudSyncCore";

const root = createRoot(document.getElementById("root"));

async function renderApp() {
  const { default: App } = await import("./App.jsx");
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}

function renderCloudErrorScreen(errorMessage) {
  root.render(
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "#02070b",
        color: "#d8faff",
        fontFamily: "monospace",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "linear-gradient(145deg, #06131f, #02080e)",
          border: "1px solid #00d9ff",
          borderRadius: "10px",
          padding: "24px 20px",
          boxShadow: "0 0 28px rgba(0, 217, 255, 0.2)",
        }}
      >
        <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#00d9ff", marginBottom: "8px" }}>
          // CLOUD SYNC VERIFICATION
        </div>
        <h2 style={{ margin: "0 0 10px", fontSize: "16px", color: "#ffffff" }}>
          CLOUD RESTORE INTERRUPTED
        </h2>
        <p style={{ margin: "0 0 16px", fontSize: "12px", color: "#ff8fa3", lineHeight: 1.5 }}>
          {errorMessage}
        </p>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => bootstrapApp()}
            style={{
              flex: 1,
              minHeight: "44px",
              background: "#00d9ff",
              border: "1px solid #00d9ff",
              borderRadius: "6px",
              color: "#02080e",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "11px",
            }}
          >
            RETRY CLOUD SYNC
          </button>
          <button
            type="button"
            onClick={() => renderApp()}
            style={{
              flex: 1,
              minHeight: "44px",
              background: "transparent",
              border: "1px solid rgba(0, 217, 255, 0.4)",
              borderRadius: "6px",
              color: "#8fbcc5",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "11px",
            }}
          >
            CONTINUE OFFLINE / LOCAL
          </button>
        </div>
      </div>
    </div>
  );
}

async function bootstrapApp() {
  try {
    const { data, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr) {
      renderCloudErrorScreen(`SESSION CHECK FAILED: ${sessionErr.message.toUpperCase()}`);
      return;
    }

    const userId = data?.session?.user?.id;
    if (userId) {
      const { data: cloudRow, error: fetchErr } = await fetchCloudProgress(userId);
      if (fetchErr) {
        renderCloudErrorScreen(`COULD NOT VERIFY CLOUD PROGRESS: ${fetchErr.message.toUpperCase()}`);
        return;
      }
      if (cloudRow?.progress) {
        const res = restoreCloudSnapshotToLocalStorage(cloudRow.progress);
        if (!res.success) {
          renderCloudErrorScreen(res.message || "CLOUD SNAPSHOT RESTORE FAILED.");
          return;
        }
      }
    }

    await renderApp();
  } catch (err) {
    renderCloudErrorScreen(err?.message?.toUpperCase() || "UNEXPECTED CLOUD BOOTSTRAP ERROR.");
  }
}

bootstrapApp();
