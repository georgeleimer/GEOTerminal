"use client";

import { useEffect } from "react";
import useSWR from "swr";
import { useMarketStore } from "@/stores/useMarketStore";
import { formatPrice, formatChange, formatPercent } from "@/lib/utils/format";
import { getPolygonWs } from "@/lib/websocket/polygonWs";
import Skeleton from "@/components/ui/Skeleton";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const INDICES = [
  { ticker: "SPY", label: "S&P 500" },
  { ticker: "QQQ", label: "NASDAQ" },
  { ticker: "DIA", label: "DOW" },
];

function IndexTile({ ticker, label }: { ticker: string; label: string }) {
  const storeQuote = useMarketStore((s) => s.quotes[ticker]);

  // One-shot SWR fetch to seed store
  const { data } = useSWR(
    `/api/stocks/snapshot?ticker=${ticker}`,
    fetcher,
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );

  // Seed store from SWR
  useEffect(() => {
    if (!data?.ticker) return;
    const existing = useMarketStore.getState().quotes[ticker];
    if (existing) return;
    const snap = data.ticker;
    useMarketStore.getState().setQuote(ticker, {
      ticker,
      name: label,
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
  }, [data, ticker, label]);

  // Subscribe to WS for this index
  useEffect(() => {
    const ws = getPolygonWs();
    ws.subscribe([ticker]);
    return () => ws.unsubscribe([ticker]);
  }, [ticker]);

  const price = storeQuote?.price;
  const change = storeQuote?.change || 0;
  const changePerc = storeQuote?.changePercent || 0;
  const hasData = !!storeQuote || !!data?.ticker;

  // Fall back to raw SWR data
  const snap = data?.ticker;
  const displayPrice = price ?? (snap?.day?.c || snap?.prevDay?.c || 0);
  const displayChange = storeQuote ? change : (snap?.todaysChange || 0);
  const displayChangePerc = storeQuote ? changePerc : (snap?.todaysChangePerc || 0);

  const isPositive = (storeQuote ? change : displayChange) >= 0;
  const colorClass = isPositive ? "text-geo-accent-green" : "text-geo-accent-red";
  const bgClass = isPositive ? "border-geo-accent-green/20" : "border-geo-accent-red/20";

  return (
    <div className={`border ${hasData ? bgClass : "border-geo-border"} rounded p-2.5 bg-geo-bg-secondary`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-geo-text-muted text-[10px] uppercase tracking-wider">
          {label}
        </span>
        <span className="text-geo-text-muted text-[10px]">{ticker}</span>
      </div>
      {hasData ? (
        <>
          <div className="text-lg font-bold text-geo-text-primary tabular-nums">
            {formatPrice(displayPrice)}
          </div>
          <div className={`text-xs font-medium ${colorClass} tabular-nums`}>
            {formatChange(displayChange)} ({formatPercent(displayChangePerc)})
          </div>
        </>
      ) : (
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>
      )}
    </div>
  );
}

export default function MarketOverviewPanel() {
  return (
    <div className="flex flex-col gap-2">
      {INDICES.map((idx) => (
        <IndexTile key={idx.ticker} ticker={idx.ticker} label={idx.label} />
      ))}
    </div>
  );
}
