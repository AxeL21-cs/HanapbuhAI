import { useCallback, useEffect, useRef, useState } from "react";

function getSpeechRecognition() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function useSpeech() {
  const recognitionRef = useRef(null);
  const shouldKeepListeningRef = useRef(false);
  const isStartingRef = useRef(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState("");
  const [isSupported] = useState(() => Boolean(getSpeechRecognition()));

  const stopListening = useCallback(() => {
    shouldKeepListeningRef.current = false;
    isStartingRef.current = false;
    setIsListening(false);
    setInterimTranscript("");

    try {
      recognitionRef.current?.stop();
    } catch {
      recognitionRef.current?.abort?.();
    }
  }, []);

  const createRecognition = useCallback(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = "en-PH";

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const spokenText = event.results[index][0]?.transcript || "";
        if (event.results[index].isFinal) {
          finalText += spokenText;
        } else {
          interimText += spokenText;
        }
      }

      if (finalText.trim()) {
        setTranscript((current) => `${current}${current ? " " : ""}${finalText.trim()}`);
      }
      setInterimTranscript(interimText.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return;

      if (event.error === "language-not-supported") {
        recognition.lang = "en-US";
        return;
      }

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Mic permission was blocked. You can still type your answer.");
      } else {
        setError("Voice input stopped. You can still type your answer.");
      }

      shouldKeepListeningRef.current = false;
      setIsListening(false);
    };

    recognition.onend = () => {
      isStartingRef.current = false;
      if (!shouldKeepListeningRef.current) {
        setIsListening(false);
        setInterimTranscript("");
        return;
      }

      try {
        isStartingRef.current = true;
        recognition.start();
        setIsListening(true);
      } catch {
        isStartingRef.current = false;
      }
    };

    return recognition;
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError("Voice input is not supported in this browser. Please type your answer.");
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = createRecognition();
    }

    shouldKeepListeningRef.current = true;
    setError("");
    setIsListening(true);

    if (isStartingRef.current) return;

    try {
      isStartingRef.current = true;
      recognitionRef.current?.start();
    } catch {
      isStartingRef.current = false;
    }
  }, [createRecognition, isSupported]);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
  }, []);

  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        recognitionRef.current?.abort?.();
      }
    };
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  };
}
