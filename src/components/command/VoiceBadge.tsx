"use client";

import { useEffect, useCallback } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

interface VoiceBadgeProps {
  onTranscript: (text: string) => void;
}

export default function VoiceBadge({ onTranscript }: VoiceBadgeProps) {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    finalTranscript,
  } = useSpeechRecognition();

  const toggle = useCallback(() => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: false });
    }
  }, [listening, resetTranscript]);

  // When we get a final transcript, send it up
  useEffect(() => {
    if (finalTranscript) {
      onTranscript(finalTranscript);
      resetTranscript();
    }
  }, [finalTranscript, onTranscript, resetTranscript]);

  if (!browserSupportsSpeechRecognition) {
    return null;
  }

  return (
    <button
      onClick={toggle}
      className="relative flex items-center justify-center w-8 h-8 rounded hover:bg-geo-bg-panel transition-colors"
      title={listening ? "Stop listening" : "Voice command"}
    >
      {/* Mic icon */}
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke={listening ? "var(--geo-accent-red)" : "var(--geo-text-muted)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>

      {/* Pulsing indicator when listening */}
      {listening && (
        <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-geo-accent-red animate-pulse" />
      )}

      {/* Live transcript tooltip */}
      {listening && transcript && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-geo-bg-secondary border border-geo-border rounded px-2 py-1 text-[10px] text-geo-text-secondary whitespace-nowrap max-w-48 truncate">
          {transcript}
        </div>
      )}
    </button>
  );
}
