
import { useState } from "react";
import MomentumDashboard from "../components/MomentumDashboard";
import MissionEvidenceModal from "../components/MissionEvidenceModal";

function DailyQuests({
  quests = [],
  studyTopic = "",
  setStudyTopic,
  codingTopic = "",
  setCodingTopic,
  handleStudyTopicUpdate,
  handleCodingTopicUpdate,
  disciplineTasks = [],
  disciplineCompleted = [],
  handleDisciplineToggle,
  handleWorkoutModeChange,
  gymWorkouts = [],
  selectedGymWorkout,
  handleGymWorkoutChange,
  handleQuestComplete,
  momentumState = null,
}) {
  const [message] = useState("");
  const [evidenceQuest, setEvidenceQuest] = useState(null);

  const completedCount = quests.filter(
    (quest) => quest.completed
  ).length;

  const totalCount = quests.length;

  const progress =
    totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

  function completeQuest(questId) {
    const target = quests.find((q) => q.id === questId);
    if (target) {
      setEvidenceQuest(target);
    } else if (handleQuestComplete) {
      handleQuestComplete(questId);
    }
  }

  return (
    <div className="daily-quests-page">
      <style>{`
        .daily-quests-page {
          min-height: 100vh;
          width: 100%;
          padding: clamp(12px, 3vw, 30px);
          box-sizing: border-box;
          color: #d8faff;
          font-family: monospace;
          background:
            radial-gradient(
              ellipse at 50% 0%,
              rgba(0, 139, 180, 0.13),
              transparent 55%
            );
        }

        .daily-quests-page *,
        .daily-quests-page *::before,
        .daily-quests-page *::after {
          box-sizing: border-box;
        }

        .daily-quests-page .system-window {
          width: 100%;
          max-width: 1100px;
          min-width: 0;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid rgba(53, 223, 255, 0.5);
          background: rgba(2, 12, 18, 0.96);
          box-shadow: 0 0 32px rgba(0, 180, 220, 0.08);
        }

        .daily-quests-page .window-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 18px clamp(14px, 3vw, 24px);
          color: #35dfff;
          border-bottom: 1px solid rgba(53, 223, 255, 0.35);
          background: linear-gradient(
            90deg,
            rgba(0, 85, 110, 0.24),
            transparent
          );
          font-size: 15px;
          font-weight: bold;
          letter-spacing: 3px;
        }

        .daily-quests-page .window-code {
          color: #6b9ca8;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .daily-quests-page .quest-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: clamp(18px, 4vw, 30px);
          border-bottom: 1px solid rgba(53, 223, 255, 0.17);
        }

        .daily-quests-page .quest-label {
          color: #35dfff;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .daily-quests-page .quest-header h2 {
          margin: 10px 0 0;
          color: #f0fdff;
          font-size: clamp(18px, 3.5vw, 27px);
          line-height: 1.4;
          letter-spacing: 1px;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-counter {
          flex-shrink: 0;
          color: #35dfff;
          font-size: clamp(20px, 4vw, 30px);
          font-weight: bold;
          text-shadow: 0 0 14px rgba(53, 223, 255, 0.3);
        }

        .daily-quests-page .quest-overview {
          padding: 0 clamp(18px, 4vw, 30px) 22px;
          border-bottom: 1px solid rgba(53, 223, 255, 0.17);
        }

        .daily-quests-page .quest-overview-line {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
          color: #82b6c1;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .daily-quests-page .quest-overview-track {
          height: 7px;
          overflow: hidden;
          border: 1px solid rgba(53, 223, 255, 0.25);
          background: #06141a;
        }

        .daily-quests-page .quest-overview-fill {
          height: 100%;
          background: linear-gradient(
            90deg,
            #087fa8,
            #35dfff,
            #b4fbff
          );
          box-shadow: 0 0 12px rgba(53, 223, 255, 0.5);
          transition: width 0.3s ease;
        }

        .daily-quests-page .quest-list {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 14px;
          padding: clamp(12px, 3vw, 24px);
        }

        /* Every quest card uses the same two-row layout. */
        .daily-quests-page .quest-item {
          display: grid;
          grid-template-columns: 42px minmax(0, 1fr) 68px;
          grid-template-areas:
            "icon info reward"
            ". button button";
          align-items: start;
          column-gap: 14px;
          row-gap: 16px;
          width: 100%;
          min-width: 0;
          padding: clamp(14px, 2.5vw, 22px);
          border: 1px solid rgba(53, 223, 255, 0.27);
          background: linear-gradient(
            120deg,
            rgba(0, 54, 70, 0.28),
            rgba(2, 12, 18, 0.7)
          );
          transition:
            border-color 0.2s ease,
            background 0.2s ease;
        }

        .daily-quests-page .quest-item:hover {
          border-color: rgba(53, 223, 255, 0.65);
          background: linear-gradient(
            120deg,
            rgba(0, 70, 88, 0.36),
            rgba(2, 12, 18, 0.8)
          );
        }

        .daily-quests-page .quest-item.completed {
          border-color: rgba(67, 210, 157, 0.3);
          background: linear-gradient(
            120deg,
            rgba(20, 75, 60, 0.18),
            rgba(2, 12, 18, 0.7)
          );
        }

        .daily-quests-page .quest-icon {
          grid-area: icon;
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          color: #35dfff;
          border: 1px solid rgba(53, 223, 255, 0.5);
          background: rgba(53, 223, 255, 0.07);
          font-size: 20px;
          font-weight: bold;
        }

        .daily-quests-page .quest-item.completed .quest-icon {
          color: #43d29d;
          border-color: rgba(67, 210, 157, 0.5);
        }

        .daily-quests-page .quest-information {
          grid-area: info;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-name {
          margin: 2px 0 12px;
          color: #f0fdff;
          font-size: 16px;
          font-weight: bold;
          letter-spacing: 2px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-description {
          margin: 10px 0;
          color: #91b6c0;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-category {
          display: inline-block;
          max-width: 100%;
          margin-top: 12px;
          padding: 5px 8px;
          color: #7fcbd8;
          border: 1px solid rgba(53, 223, 255, 0.2);
          background: rgba(53, 223, 255, 0.04);
          font-size: 9px;
          letter-spacing: 1.5px;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-reward {
          grid-area: reward;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 68px;
          min-width: 0;
          min-height: 58px;
          padding: 7px 3px;
          color: #35dfff;
          border: 1px solid rgba(53, 223, 255, 0.2);
          background: rgba(53, 223, 255, 0.04);
          text-align: center;
        }

        .daily-quests-page .quest-reward span {
          font-size: 17px;
          font-weight: bold;
          overflow-wrap: anywhere;
        }

        .daily-quests-page .quest-reward small {
          margin-top: 4px;
          color: #78aab6;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .daily-quests-page .quest-button,
        .daily-quests-page .topic-button {
          min-height: 38px;
          padding: 10px 13px;
          color: #35dfff;
          border: 1px solid rgba(53, 223, 255, 0.55);
          background: rgba(0, 75, 95, 0.22);
          font-family: inherit;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 1px;
          cursor: pointer;
          transition:
            background 0.2s ease,
            box-shadow 0.2s ease;
        }

        .daily-quests-page .quest-button {
          grid-area: button;
          justify-self: start;
          align-self: start;
          max-width: 100%;
          margin: 0;
          text-align: center;
        }

        .daily-quests-page .quest-button:hover,
        .daily-quests-page .topic-button:hover,
        .daily-quests-page .topic-button.active {
          background: rgba(0, 140, 175, 0.25);
          box-shadow: 0 0 12px rgba(53, 223, 255, 0.1);
        }

        .daily-quests-page .quest-completed {
          grid-area: button;
          justify-self: start;
          align-self: center;
          color: #43d29d;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .daily-quests-page .quest-topic-area {
          min-width: 0;
          width: 100%;
        }

        .daily-quests-page .topic-input-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          width: 100%;
          margin-top: 12px;
        }

        .daily-quests-page .topic-input {
          flex: 1 1 180px;
          width: 100%;
          min-width: 0;
          min-height: 40px;
          padding: 10px 12px;
          color: #d8faff;
          border: 1px solid rgba(53, 223, 255, 0.3);
          outline: none;
          background: #041117;
          font-family: inherit;
          font-size: 12px;
        }

        .daily-quests-page .topic-input:focus {
          border-color: #35dfff;
          box-shadow: 0 0 10px rgba(53, 223, 255, 0.1);
        }

        .daily-quests-page .topic-input::placeholder {
          color: #567d87;
        }

        .daily-quests-page .discipline-list {
          display: grid;
          gap: 8px;
          margin-top: 12px;
        }

        .daily-quests-page .discipline-task {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
          padding: 10px;
          color: #9cc6d0;
          border: 1px solid rgba(53, 223, 255, 0.13);
          background: rgba(53, 223, 255, 0.025);
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
          cursor: pointer;
        }

        .daily-quests-page .discipline-task.completed {
          color: #43d29d;
        }

        .daily-quests-page .discipline-task input {
          flex-shrink: 0;
          margin-top: 3px;
          accent-color: #35dfff;
        }

        .daily-quests-page .discipline-progress,
        .daily-quests-page .workout-mode-label {
          margin-top: 13px;
          color: #35dfff;
          font-size: 10px;
          line-height: 1.6;
          letter-spacing: 1.5px;
        }

        .daily-quests-page .gym-workout-area {
          margin-top: 15px;
        }

        .daily-quests-page .gym-workout-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }

        .daily-quests-page .system-message {
          max-width: 1100px;
          margin: 16px auto;
          padding: 14px;
          color: #35dfff;
          border: 1px solid rgba(53, 223, 255, 0.3);
          overflow-wrap: anywhere;
        }

        @media (max-width: 650px) {
          .daily-quests-page .quest-header {
            align-items: flex-start;
            gap: 12px;
          }

          .daily-quests-page .quest-item {
            grid-template-columns: 32px minmax(0, 1fr) 52px;
            grid-template-areas:
              "icon info reward"
              ". button button";
            column-gap: 10px;
            row-gap: 14px;
            padding: 14px;
          }

          .daily-quests-page .quest-icon {
            width: 32px;
            height: 32px;
          }

          .daily-quests-page .quest-reward {
            width: 52px;
            min-height: 52px;
          }

          .daily-quests-page .quest-reward span {
            font-size: 14px;
          }

          .daily-quests-page .quest-name {
            font-size: 14px;
            letter-spacing: 1px;
          }

          .daily-quests-page .quest-button {
            justify-self: stretch;
            width: 100%;
            white-space: normal;
          }

          .daily-quests-page .quest-completed {
            justify-self: start;
          }

          .daily-quests-page .topic-input-row > button {
            flex: 1 1 auto;
          }
        }

        @media (max-width: 400px) {
          .daily-quests-page {
            padding: 8px;
          }

          .daily-quests-page .window-title {
            font-size: 12px;
            letter-spacing: 2px;
          }

          .daily-quests-page .quest-header {
            padding: 16px 12px;
          }

          .daily-quests-page .quest-overview {
            padding: 0 12px 18px;
          }

          .daily-quests-page .quest-list {
            padding: 10px;
            gap: 10px;
          }

          .daily-quests-page .quest-item {
            grid-template-columns: minmax(0, 1fr) 48px;
            grid-template-areas:
              "info reward"
              "button button";
            column-gap: 10px;
            row-gap: 14px;
            padding: 12px;
          }

          .daily-quests-page .quest-icon {
            display: none;
          }

          .daily-quests-page .quest-reward {
            width: 48px;
          }

          .daily-quests-page .quest-name {
            font-size: 13px;
          }

          .daily-quests-page .quest-description {
            font-size: 11px;
          }

          .daily-quests-page .quest-button {
            width: 100%;
          }

          .daily-quests-page .quest-completed {
            align-self: start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .daily-quests-page .quest-item,
          .daily-quests-page .quest-button,
          .daily-quests-page .topic-button,
          .daily-quests-page .quest-overview-fill {
            transition: none;
          }
        }
      `}</style>

      <section className="system-window">
        <div className="window-title">
          <span>DAILY QUESTS</span>
          <span className="window-code">QUEST-001</span>
        </div>

        <div className="quest-header">
          <div>
            <span className="quest-label">TODAY'S QUESTS</span>
            <h2>SYSTEM DAILY PROGRAM</h2>
          </div>

          <div className="quest-counter">
            {completedCount} / {totalCount}
          </div>
        </div>

        <div className="quest-overview">
          <div className="quest-overview-line">
            <span>DAILY COMPLETION</span>
            <span>{progress}%</span>
          </div>

          <div
            className="quest-overview-track"
            role="progressbar"
            aria-label="Daily quest completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="quest-overview-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* ── MOMENTUM DASHBOARD ─────────────────────────── */}
        <MomentumDashboard momentumState={momentumState} />

        <div className="quest-list">
          {quests.map((quest) => (
            <div
              className={`quest-item ${quest.completed ? "completed" : ""}`}
              key={quest.id}
            >
              <div className="quest-icon" aria-hidden="true">
                {quest.completed ? "✓" : "!"}
              </div>

              <div className="quest-information">
                <div className="quest-name">{quest.title}</div>

                {quest.title === "STUDY" && (
                  <div className="quest-topic-area">
                    <div className="quest-description">
                      {quest.description}
                    </div>

                    {!quest.completed && (
                      <div className="topic-input-row">
                        <input
                          type="text"
                          value={studyTopic}
                          onChange={(event) =>
                            setStudyTopic(event.target.value)
                          }
                          placeholder="Enter today's study topic..."
                          className="topic-input"
                        />

                        <button
                          type="button"
                          className="topic-button"
                          onClick={handleStudyTopicUpdate}
                        >
                          UPDATE
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {quest.title === "CODING" && (
                  <div className="quest-topic-area">
                    <div className="quest-description">
                      {quest.description}
                    </div>

                    {!quest.completed && (
                      <div className="topic-input-row">
                        <input
                          type="text"
                          value={codingTopic}
                          onChange={(event) =>
                            setCodingTopic(event.target.value)
                          }
                          placeholder="Enter today's coding topic..."
                          className="topic-input"
                        />

                        <button
                          type="button"
                          className="topic-button"
                          onClick={handleCodingTopicUpdate}
                        >
                          UPDATE
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {quest.title === "DISCIPLINE" && (
                  <div className="quest-topic-area">
                    <div className="quest-description">
                      COMPLETE ALL 5 DAILY DISCIPLINE TASKS.
                    </div>

                    <div className="discipline-list">
                      {disciplineTasks.map((task, index) => (
                        <label
                          className={`discipline-task ${
                            disciplineCompleted[index] ? "completed" : ""
                          }`}
                          key={task}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(disciplineCompleted[index])}
                            disabled={quest.completed}
                            onChange={() =>
                              handleDisciplineToggle?.(index)
                            }
                          />

                          <span>{task}</span>
                        </label>
                      ))}
                    </div>

                    <div className="discipline-progress">
                      DISCIPLINE:{" "}
                      {disciplineCompleted.filter(Boolean).length} /{" "}
                      {disciplineTasks.length || 5}
                    </div>
                  </div>
                )}

                {quest.title === "EXERCISE" && (
                  <div className="quest-topic-area">
                    <div className="quest-description">
                      {quest.description}
                    </div>

                    {!quest.completed && (
                      <>
                        <div className="workout-mode-label">
                          WORKOUT MODE
                        </div>

                        <div className="topic-input-row">
                          <button
                            type="button"
                            className={`topic-button ${
                              quest.workoutMode === "HOME" ? "active" : ""
                            }`}
                            onClick={() =>
                              handleWorkoutModeChange?.("HOME")
                            }
                          >
                            HOME WORKOUT
                          </button>

                          <button
                            type="button"
                            className={`topic-button ${
                              quest.workoutMode === "GYM" ? "active" : ""
                            }`}
                            onClick={() =>
                              handleWorkoutModeChange?.("GYM")
                            }
                          >
                            GYM WORKOUT
                          </button>
                        </div>

                        {quest.workoutMode === "GYM" && (
                          <div className="gym-workout-area">
                            <div className="workout-mode-label">
                              SELECT TODAY'S GYM FOCUS
                            </div>

                            <div className="gym-workout-grid">
                              {gymWorkouts.map((workout) => (
                                <button
                                  type="button"
                                  key={workout}
                                  className={`topic-button ${
                                    selectedGymWorkout === workout
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    handleGymWorkoutChange?.(workout)
                                  }
                                >
                                  {workout}
                                </button>
                              ))}
                            </div>

                            <div className="quest-description">
                              TODAY:{" "}
                              <strong>{selectedGymWorkout}</strong>
                              {" DAY — AIM FOR 4–5 EXERCISES."}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div className="quest-category">
                  {quest.category}
                </div>
              </div>

              <div className="quest-reward">
                <span>+{quest.xp}</span>
                <small>XP</small>
              </div>

              {!quest.completed && (
                <button
                  type="button"
                  className="quest-button"
                  onClick={() => completeQuest(quest.id)}
                >
                  COMPLETE QUEST
                </button>
              )}

              {quest.completed && (
                <div className="quest-completed">
                  ✓ COMPLETED
                </div>
              )}
            </div>
          ))}

          {totalCount === 0 && (
            <div className="quest-description">
              NO QUEST DATA AVAILABLE. RETURN TO THE SYSTEM HOME AND TRY AGAIN.
            </div>
          )}
        </div>
      </section>

      {message && (
        <div className="system-message">{message}</div>
      )}

      {evidenceQuest && (
        <MissionEvidenceModal
          quest={evidenceQuest}
          category="DAILY"
          onSubmit={() => {
            const qId = evidenceQuest.id;
            setEvidenceQuest(null);
            if (handleQuestComplete) handleQuestComplete(qId);
          }}
          onCancel={() => setEvidenceQuest(null)}
        />
      )}
    </div>
  );
}

export default DailyQuests;
