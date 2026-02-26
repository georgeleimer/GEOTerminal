"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { useWatchlistStore } from "@/stores/useWatchlistStore";
import { usePanelStore } from "@/stores/usePanelStore";
import { useMarketStore } from "@/stores/useMarketStore";
import { formatPrice, formatPercent, formatVolume } from "@/lib/utils/format";
import { getPolygonWs } from "@/lib/websocket/polygonWs";
import Skeleton from "@/components/ui/Skeleton";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function WatchlistRow({ ticker }: { ticker: string }) {
  const [hovered, setHovered] = useState(false);
  const removeTicker = useWatchlistStore((s) => s.removeTicker);
  const addPanel = usePanelStore((s) => s.addPanel);
  const storeQuote = useMarketStore((s) => s.quotes[ticker]);

  // One-shot SWR fetch to seed initial data
  const { data } = useSWR(
    `/api/stocks/snapshot?ticker=${ticker}`,
    fetcher,
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );

  // Seed store from SWR
  useEffect(() => {
    if (!data?.ticker) return;
    const snap = data.ticker;
    const existing = useMarketStore.getState().quotes[ticker];
    if (existing) return; // Don't overwrite WS data
    useMarketStore.getState().setQuote(ticker, {
      ticker,
      name: snap.name || ticker,
      price: snap.day?.c || snap.prevDay?.c || 0,
      change: snap.todaysChange || 0,
      changePercent: snap.todaysChangePerc || 0,
      open: snap.day?.o || 0,
      high: snap.day?.h || 0,
      low: snap.day?.l || 0,
      close: snap.prevDay?.c || 0,
      volume: snap.day?.v || 0,
      timestamp: snap.updated || Date.now(),
    });
  }, [data, ticker]);

  // Subscribe to WS for this ticker
  useEffect(() => {
    const ws = getPolygonWs();
    ws.subscribe([ticker]);
    return () => ws.unsubscribe([ticker]);
  }, [ticker]);

  const price = storeQuote?.price;
  const changePerc = storeQuote?.changePercent || 0;
  const volume = storeQuote?.volume || 0;
  const hasData = !!storeQuote || !!data?.ticker;
  const isPositive = changePerc >= 0;
  const colorClass = isPositive ? "text-geo-accent-green" : "text-geo-accent-red";

  // Fall back to raw SWR data if store is empty
  const snap = data?.ticker;
  const displayPrice = price ?? (snap?.day?.c || snap?.prevDay?.c || 0);
  const displayChangePerc = storeQuote ? changePerc : (snap?.todaysChangePerc || 0);
  const displayVolume = storeQuote ? volume : (snap?.day?.v || 0);

  return (
    <tr
      className="border-b border-geo-border/50 hover:bg-geo-bg-secondary cursor-pointer transition-colors"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => addPanel("quote", ticker)}
    >
      <td className="py-1 px-1.5 text-geo-accent-blue font-medium">{ticker}</td>
      <td className="py-1 px-1.5 text-right tabular-nums text-geo-text-primary">
        {hasData ? formatPrice(displayPrice) : <Skeleton className="h-3 w-12 ml-auto" />}
      </td>
      <td className={`py-1 px-1.5 text-right tabular-nums ${colorClass}`}>
        {hasData ? formatPercent(displayChangePerc) : <Skeleton className="h-3 w-10 ml-auto" />}
      </td>
      <td className="py-1 px-1.5 text-right tabular-nums text-geo-text-secondary">
        {hovered ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeTicker(ticker);
            }}
            className="text-geo-text-muted hover:text-geo-accent-red text-[10px]"
          >
            &times;
          </button>
        ) : hasData ? (
          formatVolume(displayVolume)
        ) : (
          <Skeleton className="h-3 w-10 ml-auto" />
        )}
      </td>
    </tr>
  );
}

export default function WatchlistPanel() {
  const tickers = useWatchlistStore((s) => s.tickers);

  if (tickers.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-geo-text-muted text-xs">
        Watchlist empty. Use &quot;watch AAPL&quot; to add tickers.
      </div>
    );
  }

  return (
    <table className="w-full text-[11px]">
      <thead>
        <tr className="text-geo-text-muted text-[10px] uppercase tracking-wider">
          <th className="text-left py-1 px-1.5 font-normal">Ticker</th>
          <th className="text-right py-1 px-1.5 font-normal">Last</th>
          <th className="text-right py-1 px-1.5 font-normal">Chg%</th>
          <th className="text-right py-1 px-1.5 font-normal">Vol</th>
        </tr>
      </thead>
      <tbody>
        {tickers.map((ticker) => (
          <WatchlistRow key={ticker} ticker={ticker} />
        ))}
      </tbody>
    </table>
  );
}
