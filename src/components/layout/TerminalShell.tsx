"use client";

import { useState, useEffect } from "react";
import Header from "./Header";
import StatusBar from "./StatusBar";
import PanelGrid from "./PanelGrid";
import CommandBar from "@/components/command/CommandBar";
import ShortcutsModal from "@/components/ui/ShortcutsModal";
import { useWebSocket } from "@/lib/websocket/useWebSocket";

export default function TerminalShell() {
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Persistent WebSocket connection
  useWebSocket();

  // `?` key toggles shortcuts modal
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === "?" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
      }
      if (e.key === "Escape" && showShortcuts) {
        setShowShortcuts(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showShortcuts]);

  return (
    <div className="flex flex-col h-screen bg-geo-bg-primary">
      <Header />
      <PanelGrid />
      <StatusBar />
      <CommandBar />
      {showShortcuts && (
        <ShortcutsModal onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  );
}
