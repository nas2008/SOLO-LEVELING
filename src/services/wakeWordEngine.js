// ==========================================
// LEVELUP SYSTEM AI - WAKE WORD ENGINE ("ARISE")
// Hands-free continuous background listener
// Flow: Listen -> Detect "Arise" -> Prompt/Capture Command -> Dispatch to Action Manager
// ==========================================

import { isSpeechRecognitionSupported } from "./speechService";
import { playSystemSound } from "../core/settingsCore";

let continuousRecognizer = null;
let isHandsFreeActive = false;
let isAwaitingCommand = false;
let commandTimeoutTimer = null;

const wakeListeners = new Set();

/**
 * Register listener for wake word status changes and detected commands.
 * @param {Function} listener ({ type, state, transcript, command })
 * @returns {Function} unsubscribe
 */
export function subscribeWakeWord(listener) {
  if (typeof listener === "function") {
    wakeListeners.add(listener);
  }
  return () => {
    wakeListeners.delete(listener);
  };
}

function notifyListeners(event) {
  wakeListeners.forEach((listener) => {
    try {
      listener(event);
    } catch (e) {
      console.error("[WakeWordEngine] Listener error:", e);
    }
  });
}

/**
 * Normalizes text for robust wake word detection.
 * Handles "Arise", "arise,", "Hey arise", "Arise open status", etc.
 */
export function parseWakeCommand(rawTranscript) {
  if (!rawTranscript) return { hasWakeWord: false, command: "" };

  const cleaned = rawTranscript
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Check if wake word "arise" (or common STT phonetic variations like "a rise", "orise") is present
  const words = cleaned.split(" ");
  const ariseIndex = words.findIndex(
    (w, idx) => w === "arise" || (w === "a" && words[idx + 1] === "rise")
  );

  if (ariseIndex === -1) {
    return { hasWakeWord: false, command: cleaned };
  }

  // Extract command following "arise" or "a rise"
  let commandWords;
  if (words[ariseIndex] === "a" && words[ariseIndex + 1] === "rise") {
    commandWords = words.slice(ariseIndex + 2);
  } else {
    commandWords = words.slice(ariseIndex + 1);
  }

  return {
    hasWakeWord: true,
    command: commandWords.join(" ").trim(),
  };
}

/**
 * Start the hands-free continuous wake-word detector.
 * @param {object} options
 * @param {function} options.onCommand - callback(commandText) when a command is received
 * @param {function} options.onWake - callback() when "Arise" is triggered
 * @param {function} options.onError - callback(errorMsg)
 */
export function startHandsFreeWakeWord({
  onCommand,
  onWake,
  onError,
} = {}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.("Web Speech API is not supported in this browser.");
    return false;
  }

  if (isHandsFreeActive) {
    return true;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  continuousRecognizer = new SpeechRecognition();

  continuousRecognizer.continuous = true;
  continuousRecognizer.interimResults = true;
  continuousRecognizer.lang = "en-US";
  continuousRecognizer.maxAlternatives = 1;

  isHandsFreeActive = true;

  continuousRecognizer.onstart = () => {
    notifyListeners({ type: "STATUS", state: isAwaitingCommand ? "LISTENING_COMMAND" : "STANDBY_ARISE" });
  };

  continuousRecognizer.onresult = (event) => {
    let interim = "";
    let final = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        final += event.results[i][0].transcript;
      } else {
        interim += event.results[i][0].transcript;
      }
    }

    const transcript = (final || interim).trim();
    if (!transcript) return;

    notifyListeners({
      type: "TRANSCRIPT",
      transcript,
      isAwaitingCommand,
    });

    // Case 1: Currently awaiting command after "Arise" was already spoken
    if (isAwaitingCommand) {
      if (final) {
        clearTimeout(commandTimeoutTimer);
        isAwaitingCommand = false;
        notifyListeners({ type: "COMMAND_CAPTURED", command: final });
        onCommand?.(final);
      }
      return;
    }

    // Case 2: Detecting "Arise" in incoming speech stream
    const parsed = parseWakeCommand(transcript);
    if (parsed.hasWakeWord) {
      playSystemSound("click");
      onWake?.();
      notifyListeners({ type: "WAKE_TRIGGERED" });

      if (parsed.command && final) {
        // Compound utterance like "Arise open status"
        notifyListeners({ type: "COMMAND_CAPTURED", command: parsed.command });
        onCommand?.(parsed.command);
      } else {
        // Wake word recognized alone ("Arise"), listen for immediate next command
        isAwaitingCommand = true;
        notifyListeners({ type: "STATUS", state: "LISTENING_COMMAND" });

        // Auto-revert back to wake-word standby if no command is given within 6 seconds
        clearTimeout(commandTimeoutTimer);
        commandTimeoutTimer = setTimeout(() => {
          if (isAwaitingCommand) {
            isAwaitingCommand = false;
            notifyListeners({ type: "STATUS", state: "STANDBY_ARISE" });
          }
        }, 6000);
      }
    }
  };

  continuousRecognizer.onerror = (event) => {
    if (event.error === "no-speech") {
      // Natural silence, keep standby active
      return;
    }
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      isHandsFreeActive = false;
      const msg = "Microphone access denied for wake word. Please allow mic in browser settings.";
      onError?.(msg);
      notifyListeners({ type: "ERROR", error: msg });
      return;
    }
    console.warn("[WakeWordEngine] Recognizer notice:", event.error);
  };

  continuousRecognizer.onend = () => {
    // Automatically keep background listening alive while LEVELUP is open
    if (isHandsFreeActive) {
      try {
        continuousRecognizer.start();
      } catch {
        // Wait briefly if browser is throttling restarts
        setTimeout(() => {
          if (isHandsFreeActive) {
            try { continuousRecognizer.start(); } catch { /* noop */ }
          }
        }, 400);
      }
    } else {
      notifyListeners({ type: "STATUS", state: "OFF" });
    }
  };

  try {
    continuousRecognizer.start();
    return true;
  } catch (err) {
    console.warn("[WakeWordEngine] Initial start caught:", err);
    return false;
  }
}

/**
 * Stop hands-free wake word listening.
 */
export function stopHandsFreeWakeWord() {
  isHandsFreeActive = false;
  isAwaitingCommand = false;
  clearTimeout(commandTimeoutTimer);

  if (continuousRecognizer) {
    try {
      continuousRecognizer.stop();
      continuousRecognizer.abort();
    } catch {
      // Ignore
    }
    continuousRecognizer = null;
  }

  notifyListeners({ type: "STATUS", state: "OFF" });
}

export function isWakeWordActive() {
  return isHandsFreeActive;
}

export function isWakeWordAwaitingCommand() {
  return isAwaitingCommand;
}
