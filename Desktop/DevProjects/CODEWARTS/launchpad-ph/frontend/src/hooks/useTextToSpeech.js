import { useCallback, useEffect, useMemo, useState } from "react";

const TONE_SETTINGS = {
  question: { rate: 0.95, pitch: 1.02, volume: 1 },
  feedback: { rate: 0.92, pitch: 1.08, volume: 1 },
  summary: { rate: 0.9, pitch: 1.05, volume: 1 },
  neutral: { rate: 0.95, pitch: 1, volume: 1 },
};

function readableJsonSummary(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    if (!cleaned.startsWith("{")) return text;
    const summary = JSON.parse(cleaned);
    return [
      summary.score !== undefined ? `Your interview score is ${summary.score} out of 100.` : "",
      summary.strengths?.length ? `Strengths: ${summary.strengths.join(", ")}.` : "",
      summary.improvements?.length ? `Improvements: ${summary.improvements.join(", ")}.` : "",
      summary.suggested_next_steps?.length
        ? `Suggested next steps: ${summary.suggested_next_steps.join(", ")}.`
        : "",
      summary.encouragement || "",
    ]
      .filter(Boolean)
      .join(" ");
  } catch {
    return text;
  }
}

export function sanitizeSpeechText(text) {
  const urlMatches = text.match(/https?:\/\/\S+|www\.\S+/gi) || [];
  const hasMultipleLinks = urlMatches.length > 1;
  const linkPhrase = hasMultipleLinks
    ? "You can refer to the links below."
    : "You can refer to the link below.";

  let spokenText = readableJsonSummary(text);
  spokenText = spokenText
    .replace(/https?:\/\/\S+|www\.\S+/gi, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[`*_~]/g, "")
    .replace(/[{}[\]"]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (urlMatches.length) {
    spokenText = `${spokenText.replace(/[,:;-]\s*$/, "")}. ${linkPhrase}`;
  }

  return spokenText;
}

function inferTone(text, fallbackTone) {
  const lowerText = text.toLowerCase();
  if (fallbackTone) return fallbackTone;
  if (/(summary|strengths|improvements|suggested next steps)/i.test(text)) return "summary";
  if (/(good job|nice|great|kaya mo|solid|okay lang|valid naman)/i.test(text)) return "feedback";
  if (
    text.trim().endsWith("?") ||
    /^(tell me about|can you explain|walk me through|how would you|why do you)/i.test(text.trim())
  ) {
    return "question";
  }
  if (lowerText.includes("next question") || lowerText.includes("question")) return "question";
  return "neutral";
}

function scoreVoice(voice) {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang.startsWith("en-ph")) score += 60;
  if (lang.startsWith("en-us")) score += 45;
  if (lang.startsWith("en-gb")) score += 35;
  if (lang.startsWith("en-au")) score += 30;
  if (lang.startsWith("en")) score += 15;
  if (/(google|microsoft|natural|neural|samantha|jenny|aria|guy)/i.test(name)) score += 25;

  return score;
}

export default function useTextToSpeech() {
  const [voices, setVoices] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [error, setError] = useState("");
  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!isSupported) return undefined;

    function loadVoices() {
      setVoices(window.speechSynthesis.getVoices());
    }

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);

  const selectedVoice = useMemo(() => {
    if (!voices.length) return null;
    return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
  }, [voices]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingMessageId(null);
  }, [isSupported]);

  const speak = useCallback(
    ({ text, messageId, tone }) => {
      if (!isSupported) {
        setError("Voice playback is not available in this browser.");
        return;
      }

      if (speakingMessageId === messageId && isSpeaking) {
        stop();
        return;
      }

      stop();
      const sanitizedText = sanitizeSpeechText(text);
      if (!sanitizedText) return;

      const utterance = new SpeechSynthesisUtterance(sanitizedText);
      const inferredTone = inferTone(text, tone);
      const toneSettings = TONE_SETTINGS[inferredTone] || TONE_SETTINGS.neutral;

      utterance.rate = toneSettings.rate;
      utterance.pitch = toneSettings.pitch;
      utterance.volume = toneSettings.volume;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = "en-US";
      }

      utterance.onstart = () => {
        setError("");
        setIsSpeaking(true);
        setSpeakingMessageId(messageId);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      };
      utterance.onerror = () => {
        setError("Voice playback is not available in this browser.");
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSpeaking, isSupported, selectedVoice, speakingMessageId, stop],
  );

  return {
    speak,
    stop,
    isSpeaking,
    speakingMessageId,
    isSupported,
    error,
  };
}
