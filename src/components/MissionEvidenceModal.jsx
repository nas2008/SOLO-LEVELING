import { useEffect, useState } from "react";
import { compressImageFile, saveEvidence } from "../core/evidenceCore";
import {
  startQuestMission,
  getRemainingDurationMs,
  validateAndApproveQuestCompletion,
} from "../core/validationCore";
import "./MissionEvidenceModal.css";

export default function MissionEvidenceModal({ quest, category = "DAILY", onSubmit, onCancel }) {
  const [description, setDescription] = useState("");
  const [reportWork, setReportWork] = useState("");
  const [reportOutcome, setReportOutcome] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [error, setError] = useState("");
  const [loadingImg, setLoadingImg] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);

  useEffect(() => {
    if (!quest) return;
    startQuestMission(quest.id, category);
    const updateTimer = () => {
      setRemainingSec(Math.ceil(getRemainingDurationMs(quest.id, category) / 1000));
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [quest, category]);

  if (!quest) return null;

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoadingImg(true);
    try {
      const compressed = await compressImageFile(file);
      setImageDataUrl(compressed);
    } catch {
      setError("COULD NOT PROCESS IMAGE. TRY ANOTHER FILE.");
    } finally {
      setLoadingImg(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const evRes = saveEvidence({
      questId: quest.id,
      questTitle: quest.title || quest.name,
      category,
      description: description || reportWork,
      imageDataUrl,
    });

    if (!evRes.success) {
      setError(evRes.message || "FAILED TO SAVE EVIDENCE.");
      return;
    }

    const validation = validateAndApproveQuestCompletion({
      questId: quest.id,
      category,
      questTitle: quest.title || quest.name,
      reportWork,
      reportOutcome,
    });

    if (!validation.valid) {
      setError(validation.reason);
      return;
    }

    onSubmit?.(evRes.entry);
  }

  return (
    <div className="evidence-overlay" role="dialog" aria-modal="true" aria-label="Mission Validation Protocol">
      <form className="evidence-modal" onSubmit={handleSubmit}>
        <div className="evidence-tag">
          // MISSION VALIDATION [{category}] {remainingSec > 0 ? `• ${remainingSec}s` : "• READY"}
        </div>
        <h3 className="evidence-title">{quest.title || quest.name}</h3>

        <textarea
          className="evidence-textarea"
          value={reportWork}
          onChange={(e) => setReportWork(e.target.value)}
          placeholder="1. What specific task or milestone did you complete? (min 10 chars)"
        />

        <textarea
          className="evidence-textarea"
          style={{ marginTop: "8px", minHeight: "64px" }}
          value={reportOutcome}
          onChange={(e) => setReportOutcome(e.target.value)}
          placeholder="2. What was the outcome or key takeaway? (min 8 chars)"
        />

        <textarea
          className="evidence-textarea"
          style={{ marginTop: "8px", minHeight: "56px" }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional extra evidence notes..."
        />

        <div className="evidence-file-row">
          <label className="evidence-file-label">
            {loadingImg ? "PROCESSING..." : imageDataUrl ? "REPLACE PHOTO / SCREENSHOT" : "ATTACH PHOTO / SCREENSHOT"}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>
          {imageDataUrl && (
            <button
              type="button"
              className="evidence-btn-cancel"
              style={{ flex: "0 0 auto", padding: "0 14px" }}
              onClick={() => setImageDataUrl(null)}
            >
              REMOVE PHOTO
            </button>
          )}
        </div>

        {imageDataUrl && (
          <div className="evidence-preview">
            <img src={imageDataUrl} alt="Evidence preview" />
          </div>
        )}

        {error && <div className="evidence-error">⚠ {error}</div>}

        <div className="evidence-actions">
          <button type="button" className="evidence-btn-cancel" onClick={onCancel}>
            CANCEL
          </button>
          <button type="submit" className="evidence-btn-submit" disabled={loadingImg}>
            VALIDATE &amp; COMPLETE
          </button>
        </div>
      </form>
    </div>
  );
}
