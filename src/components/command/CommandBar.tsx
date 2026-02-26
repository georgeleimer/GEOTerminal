"use client";

import { useEffect, useRef, useCallback } from "react";
import { Command } from "cmdk";
import { useCommandStore } from "@/stores/useCommandStore";
import { executeCommand } from "@/lib/commands/registry";
import { parseCommand } from "@/lib/commands/parser";
import VoiceBadge from "./VoiceBadge";

export default function CommandBar() {
  const isOpen = useCommandStore((s) => s.isOpen);
  const query = useCommandStore((s) => s.query);
  const toggle = useCommandStore((s) => s.toggle);
  const close = useCommandStore((s) => s.close);
  const setQuery = useCommandStore((s) => s.setQuery);
  const history = useCommandStore((s) => s.history);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "/" && !isOpen && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        toggle();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, toggle]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const handleVoiceTranscript = useCallback(
    (text: string) => {
      setQuery(text);
      // Auto-execute voice commands
      setTimeout(() => executeCommand(text), 100);
    },
    [setQuery]
  );

  if (!isOpen) return null;

  function handleSubmit() {
    if (!query.trim()) return;
    executeCommand(query);
  }

  function getCommandHint(q: string): string {
    const cmd = parseCommand(q);
    switch (cmd.type) {
      case "ticker": return "Open quote panel";
      case "chart": return "Open chart";
      case "watch": return cmd.value ? "Add to watchlist" : "Open watchlist";
      case "market": return "Market overview";
      case "movers": return "Market movers";
      case "crypto": return "Open crypto quote";
      default: return "Run command";
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 z-50"
        onClick={close}
      />
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 z-51 w-full max-w-lg">
        <Command
          className="bg-geo-bg-secondary border border-geo-border rounded-lg overflow-hidden shadow-2xl"
          shouldFilter={false}
        >
          <div className="flex items-center px-4 h-12 border-b border-geo-border">
            <span className="text-geo-accent-blue text-sm mr-2">/</span>
            <Command.Input
              ref={inputRef}
              value={query}
              onValueChange={setQuery}
              placeholder="AAPL, CHART MSFT, WATCH TSLA, MARKET, MOVERS, BTC"
              className="flex-1 bg-transparent text-geo-text-primary text-sm outline-none placeholder:text-geo-text-muted"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
                if (e.key === "Escape") {
                  close();
                }
              }}
            />
            <VoiceBadge onTranscript={handleVoiceTranscript} />
          </div>
          <Command.List className="max-h-64 overflow-y-auto p-2">
            {query.trim() && (
              <Command.Item
                className="flex items-center gap-2 px-3 py-2 rounded text-sm cursor-pointer text-geo-text-primary hover:bg-geo-bg-panel data-[selected=true]:bg-geo-bg-panel"
                onSelect={handleSubmit}
              >
                <span className="text-geo-accent-blue font-medium">
                  {query.toUpperCase()}
                </span>
                <span className="text-geo-text-muted text-xs">
                  {getCommandHint(query)}
                </span>
              </Command.Item>
            )}
            {history.length > 0 && (
              <Command.Group
                heading={
                  <span className="text-geo-text-muted text-[10px] uppercase tracking-wider">
                    Recent
                  </span>
                }
              >
                {history.slice(0, 5).map((item, i) => (
                  <Command.Item
                    key={`${item}-${i}`}
                    className="flex items-center gap-2 px-3 py-1.5 rounded text-xs cursor-pointer text-geo-text-secondary hover:bg-geo-bg-panel data-[selected=true]:bg-geo-bg-panel"
                    onSelect={() => {
                      setQuery(item);
                      executeCommand(item);
                    }}
                  >
                    {item.toUpperCase()}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {!query.trim() && history.length === 0 && (
              <div className="px-3 py-3 text-[10px] text-geo-text-muted space-y-1">
                <div><span className="text-geo-text-secondary">AAPL</span> — stock quote</div>
                <div><span className="text-geo-text-secondary">CHART AAPL</span> — candlestick chart</div>
                <div><span className="text-geo-text-secondary">WATCH TSLA</span> — add to watchlist</div>
                <div><span className="text-geo-text-secondary">MARKET</span> — index overview</div>
                <div><span className="text-geo-text-secondary">MOVERS</span> — top gainers/losers</div>
                <div><span className="text-geo-text-secondary">BTC</span> — crypto quote</div>
              </div>
            )}
            <Command.Empty className="px-3 py-4 text-center text-geo-text-muted text-xs">
              Press Enter to run command
            </Command.Empty>
          </Command.List>
        </Command>
      </div>
    </>
  );
}
