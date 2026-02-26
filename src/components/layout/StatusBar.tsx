"use client";

import { usePanelStore } from "@/stores/usePanelStore";

export default function StatusBar() {
  const panelCount = usePanelStore((s) => s.panels.length);

  return (
    <footer className="flex items-center justify-between px-4 h-7 border-t border-geo-border bg-geo-bg-secondary shrink-0 text-[10px]">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-geo-accent-green" />
          <span className="text-geo-text-muted">CONNECTED</span>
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
          <kbd className="text-geo-text-secondary">Esc</kbd> Close
        </span>
      </div>
    </footer>
  );
}
