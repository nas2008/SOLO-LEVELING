import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { processAssistantQuery } from "../services/assistantNlp";
import {
  createSpeechRecognizer,
  speakAssistantText,
  stopAssistantSpeech,
  isSpeechRecognitionSupported,
} from "../services/speechService";
import { playSystemSound } from "../core/settingsCore";
import {
  subscribeToActions,
  ALLOWED_ACTIONS,
} from "../services/actionManager";
import {
  startHandsFreeWakeWord,
  stopHandsFreeWakeWord,
  subscribeWakeWord,
} from "../services/wakeWordEngine";
import "./SystemAssistant.css";

// Visual States: IDLE | ACTIVATED | LISTENING | PROCESSING | EXECUTING | SUCCESS | ERROR
export default function SystemAssistant() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [assistantState, setAssistantState] = useState("IDLE");
  const [activeCommand, setActiveCommand] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: "init",
      sender: "ai",
      text: "SYSTEM AI ONLINE. Voice ready: Say 'Arise' followed by a command (e.g. 'Arise, open status') or type below.",
    },
  ]);

  const messagesEndRef = useRef(null);
  const manualRecognizerRef = useRef(null);
  const queryExecutorRef = useRef(null);
  const stateResetTimerRef = useRef(null);

  // Auto scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Subscribe to Controlled Action Manager events
  useEffect(() => {
    const unsubscribe = subscribeToActions((actionEvent) => {
      if (actionEvent.type === ALLOWED_ACTIONS.NAVIGATE) {
        if (actionEvent.payload?.route) {
          navigate(actionEvent.payload.route);
        }
      } else if (actionEvent.type === ALLOWED_ACTIONS.NAVIGATE_BACK) {
        navigate(-1);
      } else if (actionEvent.type === ALLOWED_ACTIONS.OPEN_ASSISTANT) {
        setIsOpen(true);
      } else if (actionEvent.type === ALLOWED_ACTIONS.CLOSE_ASSISTANT) {
        setIsOpen(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [navigate]);

  const handleToggleOpen = () => {
    setIsOpen((prev) => !prev);
    playSystemSound("click");
  };

  const handleExecuteQuery = useCallback(async (queryText) => {
    if (!queryText || !queryText.trim()) return;

    clearTimeout(stateResetTimerRef.current);
    setAssistantState("PROCESSING");
    setActiveCommand(queryText.trim());
    setStatusMessage("Processing command...");

    const msgId = "usr-" + Math.random().toString(36).substring(2, 9);
    const userMsg = {
      id: msgId,
      sender: "user",
      text: queryText.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");

    try {
      // Transition to EXECUTING briefly
      setAssistantState("EXECUTING");
      setStatusMessage("Executing directive...");

      // Process through LEVELUP Assistant NLP & Action Manager
      const result = await processAssistantQuery(queryText.trim());

      const aiMsg = {
        id: "ai-" + Math.random().toString(36).substring(2, 9),
        sender: "ai",
        text: result.text,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setAssistantState("SUCCESS");
      setStatusMessage(result.speakText || "Directive executed.");

      // If voice enabled, speak response
      if (isVoiceEnabled && result.speakText) {
        speakAssistantText(result.speakText, {
          onEnd: () => {
            stateResetTimerRef.current = setTimeout(() => {
              setAssistantState("IDLE");
              setActiveCommand("");
              setStatusMessage("");
            }, 2500);
          },
          onError: () => {
            stateResetTimerRef.current = setTimeout(() => {
              setAssistantState("IDLE");
              setActiveCommand("");
              setStatusMessage("");
            }, 1500);
          },
        });
      } else {
        stateResetTimerRef.current = setTimeout(() => {
          setAssistantState("IDLE");
          setActiveCommand("");
          setStatusMessage("");
        }, 2500);
      }

      if (result.actionExecuted) {
        playSystemSound("complete");
      } else {
        playSystemSound("click");
      }
    } catch (err) {
      console.error("Assistant execution error:", err);
      setAssistantState("ERROR");
      setStatusMessage("Processing interrupted.");
      setMessages((prev) => [
        ...prev,
        {
          id: "ai-err-" + Math.random().toString(36).substring(2, 9),
          sender: "system-alert",
          text: "SYSTEM ERROR: Assistant processing interrupted.",
        },
      ]);
      playSystemSound("error");

      stateResetTimerRef.current = setTimeout(() => {
        setAssistantState("IDLE");
        setActiveCommand("");
        setStatusMessage("");
      }, 3000);
    }
  }, [isVoiceEnabled]);

  useEffect(() => {
    queryExecutorRef.current = handleExecuteQuery;
  }, [handleExecuteQuery]);

  // Setup Hands-Free "Arise" Wake Word Engine with visual state flow
  useEffect(() => {
    const unsubWake = subscribeWakeWord((event) => {
      if (event.type === "WAKE_TRIGGERED") {
        setAssistantState("ACTIVATED");
        setStatusMessage("ARISE DETECTED");
        clearTimeout(stateResetTimerRef.current);
      } else if (event.type === "STATUS") {
        if (event.state === "LISTENING_COMMAND") {
          setAssistantState("LISTENING");
          setStatusMessage("Listening for command...");
        } else if (event.state === "STANDBY_ARISE") {
          if (assistantState !== "PROCESSING" && assistantState !== "EXECUTING") {
            setAssistantState("IDLE");
            setStatusMessage("");
          }
        } else if (event.state === "OFF") {
          setAssistantState("IDLE");
          setStatusMessage("");
        }
      } else if (event.type === "COMMAND_CAPTURED") {
        setActiveCommand(event.command);
      } else if (event.type === "TRANSCRIPT" && event.isAwaitingCommand) {
        setAssistantState("LISTENING");
        setActiveCommand(event.transcript);
      } else if (event.type === "ERROR") {
        setAssistantState("ERROR");
        setStatusMessage(event.error);
        stateResetTimerRef.current = setTimeout(() => {
          setAssistantState("IDLE");
          setStatusMessage("");
        }, 3000);
      }
    });

    // Start background wake-word listening on mount
    startHandsFreeWakeWord({
      onWake: () => {
        playSystemSound("click");
      },
      onCommand: (command) => {
        queryExecutorRef.current?.(command);
      },
      onError: (err) => {
        console.warn("Hands-free wake notice:", err);
      },
    });

    return () => {
      unsubWake();
      stopHandsFreeWakeWord();
      clearTimeout(stateResetTimerRef.current);
    };
  }, [assistantState]);

  // Setup Manual STT recognizer for mic button inside panel
  useEffect(() => {
    const recognizer = createSpeechRecognizer({
      onStart: () => {
        setAssistantState("LISTENING");
        setStatusMessage("Listening to microphone...");
        playSystemSound("click");
      },
      onResult: (transcript, isFinal) => {
        setInputText(transcript);
        setActiveCommand(transcript);
        if (isFinal && transcript.trim()) {
          queryExecutorRef.current?.(transcript.trim());
          recognizer.stop();
        }
      },
      onError: (errMsg) => {
        setAssistantState("ERROR");
        setStatusMessage(errMsg);
        setMessages((prev) => [
          ...prev,
          { id: `err-${Math.random().toString(36).substring(2, 9)}`, sender: "system-alert", text: `MIC ALERT: ${errMsg}` },
        ]);
        playSystemSound("error");
      },
      onEnd: () => {
        if (assistantState === "LISTENING") {
          setAssistantState("IDLE");
          setStatusMessage("");
        }
      },
    });

    manualRecognizerRef.current = recognizer;

    return () => {
      recognizer.abort();
      stopAssistantSpeech();
    };
  }, [assistantState]);

  const handleSubmitText = (e) => {
    e?.preventDefault();
    handleExecuteQuery(inputText);
  };

  const handleToggleMic = () => {
    if (!isSpeechRecognitionSupported()) {
      setAssistantState("ERROR");
      setStatusMessage("Web Speech API not supported.");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Math.random().toString(36).substring(2, 9)}`,
          sender: "system-alert",
          text: "VOICE INPUT: Web Speech API is not supported in this browser. Please use text commands.",
        },
      ]);
      playSystemSound("error");
      return;
    }

    if (assistantState === "LISTENING") {
      manualRecognizerRef.current?.stop();
      setAssistantState("IDLE");
      setStatusMessage("");
    } else {
      stopAssistantSpeech();
      manualRecognizerRef.current?.start();
    }
  };

  const handleQuickChip = (chipText) => {
    setInputText(chipText);
    handleExecuteQuery(chipText);
  };

  const quickPrompts = [
    "Arise, open status",
    "Arise, go to daily",
    "Arise, show my achievements",
    "Arise, open my profile",
    "Arise, go back",
    "Arise, open settings",
    "Coins evalo?",
    "Complete study",
  ];

  return (
    <>
      {/* Sleek Floating Compact Assistant HUD */}
      <div className="system-assistant-floating">
        {/* Subtle status tooltip badge when active */}
        {assistantState !== "IDLE" && (
          <div className={`assistant-hud-status-badge state-${assistantState.toLowerCase()}`}>
            <span className="state-orb" />
            <span className="state-label">
              {assistantState}: {activeCommand ? `"${activeCommand}"` : statusMessage}
            </span>
          </div>
        )}

        <button
          className={`assistant-trigger-btn state-${assistantState.toLowerCase()}`}
          onClick={handleToggleOpen}
          title="Open LEVELUP AI Assistant (Hands-Free: say 'Arise')"
          aria-label="Open AI Assistant"
        >
          <span className="assistant-orb" />
          <span className="assistant-state-text">
            {assistantState === "IDLE" ? "ARISE AI ONLINE" : assistantState}
          </span>
          <span className="assistant-mic-icon">🎙️</span>
        </button>
      </div>

      {/* Slide-out / Modal HUD Assistant Interface */}
      {isOpen && (
        <div className="assistant-panel-overlay" onClick={handleToggleOpen}>
          <div className="assistant-panel" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="assistant-header">
              <div className="assistant-header-title">
                <img
                  src="/jinwoo-avatar.jpg"
                  alt="Jinwoo Hunter Avatar"
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    border: "1px solid #00d9ff",
                    boxShadow: "0 0 8px rgba(0,217,255,0.5)",
                    objectFit: "cover",
                  }}
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
                <span className={`assistant-orb-mini state-${assistantState.toLowerCase()}`} />
                <span>LEVELUP AI // OPERATING SYSTEM ASSISTANT</span>
              </div>
              <div className="assistant-header-controls">
                <button
                  className="assistant-ctrl-btn"
                  onClick={() => {
                    stopAssistantSpeech();
                    setIsVoiceEnabled(!isVoiceEnabled);
                  }}
                  title={isVoiceEnabled ? "Mute Spoken Responses" : "Unmute Spoken Responses"}
                >
                  {isVoiceEnabled ? "🔊 VOICE ON" : "🔇 VOICE OFF"}
                </button>
                <button
                  className="assistant-ctrl-btn close-btn"
                  onClick={handleToggleOpen}
                  title="Close Assistant"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Live State Tracker Bar */}
            <div className={`assistant-state-bar state-${assistantState.toLowerCase()}`}>
              <div className="state-pulse-bar" />
              <span>
                CURRENT STATE: <strong>{assistantState}</strong>
                {activeCommand ? ` — "${activeCommand}"` : statusMessage ? ` — ${statusMessage}` : " — Ready for 'Arise'"}
              </span>
            </div>

            {/* Conversation Stream */}
            <div className="assistant-messages">
              {messages.map((m) => (
                <div key={m.id} className={`assistant-bubble ${m.sender}`}>
                  {m.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Command & Prompt Chips */}
            <div className="assistant-suggestions">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  className="assistant-chip"
                  onClick={() => handleQuickChip(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form className="assistant-input-bar" onSubmit={handleSubmitText}>
              <button
                type="button"
                className={`assistant-mic-btn ${assistantState === "LISTENING" ? "active" : ""}`}
                onClick={handleToggleMic}
                title={assistantState === "LISTENING" ? "Stop Listening" : "Tap to Speak or say 'Arise'"}
              >
                {assistantState === "LISTENING" ? "⏹" : "🎤"}
              </button>

              <input
                type="text"
                className="assistant-text-input"
                placeholder={
                  assistantState === "LISTENING"
                    ? "Listening for command..."
                    : assistantState === "PROCESSING"
                    ? "Understanding command..."
                    : "Command LEVELUP or ask question..."
                }
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />

              <button type="submit" className="assistant-send-btn" disabled={!inputText.trim()}>
                SEND
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
