"use client";

import { usePanelStore } from "@/stores/usePanelStore";
import { useMarketStore } from "@/stores/useMarketStore";

const STATUS_CONFIG = {
  connected: {
    color: "bg-geo-accent-green",
    label: "LIVE",
    textColor: "text-geo-accent-green",
  },
  reconnecting: {
    color: "bg-geo-accent-yellow",
    label: "RECONNECTING",
    textColor: "text-geo-accent-yellow",
  },
  disconnected: {
    color: "bg-geo-accent-red",
    label: "DISCONNECTED",
    textColor: "text-geo-text-muted",
  },
} as const;

export default function StatusBar() {
  const panelCount = usePanelStore((s) => s.panels.length);
  const connectionStatus = useMarketStore((s) => s.connectionStatus);
  const config = STATUS_CONFIG[connectionStatus];

  return (
    <footer className="flex items-center justify-between px-4 h-7 border-t border-geo-border bg-geo-bg-secondary shrink-0 text-[10px]">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${config.color} ${
              connectionStatus === "reconnecting" ? "animate-pulse" : ""
            }`}
          />
          <span className={config.textColor}>{config.label}</span>
        </span>
        <span className="text-geo-text-muted">
          {panelCount} panel{panelCount !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="flex items-center gap-3 text-geo-text-muted">
        <span>
          <kbd className="text-geo-text-secondary">/</kbd> Command
        </span>
        <span>
          <kbd className="text-geo-text-secondary">?</kbd> Help
        </span>
        <span>
          <kbd className="text-geo-text-secondary">Esc</kbd> Close
        </span>
      </div>
    </footer>
  );
}
