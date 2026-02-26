"use client";

import { useEffect, useState } from "react";

export default function Header() {
  const [time, setTime] = useState("");

  useEffect(() => {
    function tick() {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const isMarketOpen = () => {
    const now = new Date();
    const day = now.getDay();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const totalMin = hours * 60 + minutes;
    return day >= 1 && day <= 5 && totalMin >= 570 && totalMin < 960;
  };

  return (
    <header className="flex items-center justify-between px-4 h-10 border-b border-geo-border bg-geo-bg-secondary shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-geo-accent-blue font-bold text-sm tracking-wider">
          GEO
        </span>
        <span className="text-geo-text-muted text-xs">TERMINAL</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isMarketOpen() ? "bg-geo-accent-green" : "bg-geo-accent-red"
            }`}
          />
          <span className="text-geo-text-secondary">
            {isMarketOpen() ? "MARKET OPEN" : "MARKET CLOSED"}
          </span>
        </div>
        <span className="text-geo-text-secondary text-xs font-mono tabular-nums">
          {time}
        </span>
      </div>
    </header>
  );
}
