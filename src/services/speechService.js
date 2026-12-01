// ==========================================
// LEVELUP SPEECH SERVICES (STT & TTS)
// Web Speech API wrapper with Error Handling, Tanglish/Tamil/English
// ==========================================

import { getSettings } from "../core/settingsCore";

/**
 * Check browser support for Speech Recognition
 */
export function isSpeechRecognitionSupported() {
  return typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Check browser support for Speech Synthesis
 */
export function isSpeechSynthesisSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Create a Speech Recognition instance
 * @param {object} options
 * @param {function} options.onResult - callback(transcript, isFinal)
 * @param {function} options.onError - callback(errorMsg)
 * @param {function} options.onStart - callback()
 * @param {function} options.onEnd - callback()
 * @param {string} options.lang - default 'en-US' (or 'ta-IN')
 */
export function createSpeechRecognizer({
  onResult,
  onError,
  onStart,
  onEnd,
  lang = "en-US",
} = {}) {
  if (!isSpeechRecognitionSupported()) {
    return {
      start: () => onError?.("Speech recognition is not supported in this browser."),
      stop: () => {},
      abort: () => {},
      isSupported: false,
    };
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = lang; // 'en-US', 'en-IN', or 'ta-IN'
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    onStart?.();
  };

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    const transcript = finalTranscript || interimTranscript;
    const isFinal = Boolean(finalTranscript);
    onResult?.(transcript, isFinal);
  };

  recognition.onerror = (event) => {
    let message = "Speech recognition error.";
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      message = "Microphone access denied. Please grant permission in browser settings.";
    } else if (event.error === "no-speech") {
      message = "No speech detected. Please try speaking again.";
    } else if (event.error === "network") {
      message = "Speech network connection error.";
    } else if (event.error === "aborted") {
      message = "Speech input cancelled.";
    }
    onError?.(message);
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return {
    start: () => {
      try {
        recognition.start();
      } catch (err) {
        // Recognition already active or starting
        console.warn("Speech recognizer start error:", err);
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // Ignore
      }
    },
    setLang: (newLang) => {
      recognition.lang = newLang;
    },
    isSupported: true,
  };
}

/**
 * Text-to-Speech synthesizer
 * @param {string} text - text to speak
 * @param {object} options
 * @param {string} options.lang - language code (e.g. 'en-US' or 'ta-IN')
 * @param {number} options.rate - speed (default 1.05)
 * @param {number} options.pitch - pitch (default 1.0)
 * @param {function} options.onEnd - completion callback
 */
export function speakAssistantText(text, {
  lang = "en-US",
  rate = 1.05,
  pitch = 1.0,
  onEnd,
  onError,
} = {}) {
  const settings = getSettings();
  if (!settings.sound || !isSpeechSynthesisSupported() || !text) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel(); // Stop any pending speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onend = () => {
      onEnd?.();
    };

    utterance.onerror = (e) => {
      console.warn("TTS utterance error:", e);
      onError?.(e);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error("TTS execution error:", err);
    onEnd?.();
  }
}

/**
 * Stop any ongoing Text-to-Speech
 */
export function stopAssistantSpeech() {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
