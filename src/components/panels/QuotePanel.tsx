"use client";

import useSWR from "swr";
import {
  formatPrice,
  formatChange,
  formatPercent,
  formatVolume,
} from "@/lib/utils/format";

interface QuotePanelProps {
  ticker: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function QuotePanel({ ticker }: QuotePanelProps) {
  const { data, error, isLoading } = useSWR(
    `/api/stocks/snapshot?ticker=${ticker}`,
    fetcher,
    { refreshInterval: 15000 }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-geo-text-muted text-xs animate-pulse">
          Loading {ticker}...
        </div>
      </div>
    );
  }

  if (error || data?.error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-geo-accent-red text-xs mb-1">Error</div>
          <div className="text-geo-text-muted text-[10px]">
            {data?.error || "Failed to fetch data"}
          </div>
          <div className="text-geo-text-muted text-[10px] mt-2">
            Set MASSIVE_API_KEY in .env.local
          </div>
        </div>
      </div>
    );
  }

  const snap = data?.ticker;
  if (!snap) {
    return (
      <div className="text-geo-text-muted text-xs text-center">
        No data available
      </div>
    );
  }

  const price = snap.day?.c || snap.prevDay?.c || 0;
  const change = snap.todaysChange || 0;
  const changePerc = snap.todaysChangePerc || 0;
  const isPositive = change >= 0;
  const colorClass = isPositive ? "text-geo-accent-green" : "text-geo-accent-red";

  return (
    <div className="flex flex-col gap-3 text-xs">
      <div>
        <div className="text-2xl font-bold text-geo-text-primary tabular-nums">
          {formatPrice(price)}
        </div>
        <div className={`text-sm font-medium ${colorClass} tabular-nums`}>
          {formatChange(change)} ({formatPercent(changePerc)})
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        <Row label="Open" value={formatPrice(snap.day?.o || 0)} />
        <Row label="High" value={formatPrice(snap.day?.h || 0)} />
        <Row label="Low" value={formatPrice(snap.day?.l || 0)} />
        <Row label="Prev Close" value={formatPrice(snap.prevDay?.c || 0)} />
        <Row label="Volume" value={formatVolume(snap.day?.v || 0)} />
        <Row label="VWAP" value={formatPrice(snap.day?.vw || 0)} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-geo-text-muted">{label}</span>
      <span className="text-geo-text-primary tabular-nums">{value}</span>
    </div>
  );
}
