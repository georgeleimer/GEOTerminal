"use client";

import { useEffect, useRef } from "react";
import { Command } from "cmdk";
import { useCommandStore } from "@/stores/useCommandStore";
import { executeCommand } from "@/lib/commands/registry";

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

  if (!isOpen) return null;

  function handleSubmit() {
    if (!query.trim()) return;
    executeCommand(query);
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
              placeholder="Type a ticker symbol (e.g. AAPL)"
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
                  Open quote panel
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
            <Command.Empty className="px-3 py-4 text-center text-geo-text-muted text-xs">
              Type a ticker symbol and press Enter
            </Command.Empty>
          </Command.List>
        </Command>
      </div>
    </>
  );
}
