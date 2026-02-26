"use client";

import Header from "./Header";
import StatusBar from "./StatusBar";
import PanelGrid from "./PanelGrid";
import CommandBar from "@/components/command/CommandBar";

export default function TerminalShell() {
  return (
    <div className="flex flex-col h-screen bg-geo-bg-primary">
      <Header />
      <PanelGrid />
      <StatusBar />
      <CommandBar />
    </div>
  );
}
