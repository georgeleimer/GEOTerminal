"use client";

import { useState } from "react";
import useSWR from "swr";
import { usePanelStore } from "@/stores/usePanelStore";
import { formatPrice, formatPercent, formatVolume } from "@/lib/utils/format";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type Direction = "gainers" | "losers";

export default function MoversPanel() {
  const [direction, setDirection] = useState<Direction>("gainers");
  const addPanel = usePanelStore((s) => s.addPanel);

  const { data, isLoading, error } = useSWR(
    `/api/market/movers?direction=${direction}`,
    fetcher,
    { refreshInterval: 30000 }
  );

  const tickers = data?.tickers?.slice(0, 10) || [];

  return (
    <div className="flex flex-col h-full gap-1">
      <div className="flex gap-1 shrink-0">
        {(["gainers", "losers"] as Direction[]).map((d) => (
          <button
            key={d}
            onClick={() => setDirection(d)}
            className={`px-2 py-0.5 text-[10px] rounded capitalize transition-colors ${
              direction === d
                ? d === "gainers"
                  ? "bg-geo-accent-green/20 text-geo-accent-green"
                  : "bg-geo-accent-red/20 text-geo-accent-red"
                : "text-geo-text-muted hover:text-geo-text-secondary hover:bg-geo-bg-secondary"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-geo-text-muted text-xs animate-pulse">Loading...</div>
          </div>
        ) : error || data?.error ? (
          <div className="text-geo-accent-red text-xs text-center py-4">
            {data?.error || "Failed to load movers"}
          </div>
        ) : (
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-geo-text-muted text-[10px] uppercase tracking-wider">
                <th className="text-left py-1 px-1.5 font-normal">Ticker</th>
                <th className="text-right py-1 px-1.5 font-normal">Price</th>
                <th className="text-right py-1 px-1.5 font-normal">Chg%</th>
                <th className="text-right py-1 px-1.5 font-normal">Vol</th>
              </tr>
            </thead>
            <tbody>
              {tickers.map((t: { ticker: string; todaysChangePerc: number; day: { c: number; v: number } }) => {
                const isPositive = t.todaysChangePerc >= 0;
                return (
                  <tr
                    key={t.ticker}
                    className="border-b border-geo-border/50 hover:bg-geo-bg-secondary cursor-pointer transition-colors"
                    onClick={() => addPanel("quote", t.ticker)}
                  >
                    <td className="py-1 px-1.5 text-geo-accent-blue font-medium">
                      {t.ticker}
                    </td>
                    <td className="py-1 px-1.5 text-right tabular-nums text-geo-text-primary">
                      {formatPrice(t.day?.c || 0)}
                    </td>
                    <td
                      className={`py-1 px-1.5 text-right tabular-nums ${
                        isPositive ? "text-geo-accent-green" : "text-geo-accent-red"
                      }`}
                    >
                      {formatPercent(t.todaysChangePerc)}
                    </td>
                    <td className="py-1 px-1.5 text-right tabular-nums text-geo-text-secondary">
                      {formatVolume(t.day?.v || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
