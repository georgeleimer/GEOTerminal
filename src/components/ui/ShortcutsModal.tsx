"use client";

import { useEffect } from "react";

interface ShortcutsModalProps {
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["/"], description: "Open command bar" },
  { keys: ["Cmd", "K"], description: "Open command bar" },
  { keys: ["Esc"], description: "Close command bar / modal" },
  { keys: ["?"], description: "Show this help" },
];

const COMMANDS = [
  { command: "AAPL", description: "Open stock quote" },
  { command: "CHART AAPL", description: "Open candlestick chart" },
  { command: "WATCH TSLA", description: "Add to watchlist" },
  { command: "MARKET", description: "Market overview (SPY, QQQ, DIA)" },
  { command: "MOVERS", description: "Top gainers & losers" },
  { command: "BTC", description: "Crypto quote" },
];

export default function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "?") {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed top-[15%] left-1/2 -translate-x-1/2 z-51 w-full max-w-md">
        <div className="bg-geo-bg-secondary border border-geo-border rounded-lg overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-4 h-10 border-b border-geo-border">
            <span className="text-geo-text-primary text-xs font-medium">
              KEYBOARD SHORTCUTS
            </span>
            <button
              onClick={onClose}
              className="text-geo-text-muted hover:text-geo-text-primary text-sm"
            >
              &times;
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <div className="text-[10px] text-geo-text-muted uppercase tracking-wider mb-2">
                Navigation
              </div>
              <div className="space-y-1.5">
                {SHORTCUTS.map((s) => (
                  <div
                    key={s.description + s.keys.join("")}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-geo-text-secondary">
                      {s.description}
                    </span>
                    <div className="flex gap-1">
                      {s.keys.map((key) => (
                        <kbd
                          key={key}
                          className="px-1.5 py-0.5 bg-geo-bg-panel border border-geo-border rounded text-[10px] text-geo-text-primary min-w-[20px] text-center"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] text-geo-text-muted uppercase tracking-wider mb-2">
                Commands
              </div>
              <div className="space-y-1.5">
                {COMMANDS.map((c) => (
                  <div
                    key={c.command}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-geo-text-secondary">
                      {c.description}
                    </span>
                    <code className="text-geo-accent-blue text-[10px]">
                      {c.command}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-geo-text-muted text-center pt-2 border-t border-geo-border">
              Voice commands also supported — click the mic icon in the command bar
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
