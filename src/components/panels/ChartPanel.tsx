"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";
import type { ChartTimeframe } from "@/types/panel";
import { getChartDateParams } from "@/lib/utils/chartDates";
import { isCryptoTicker, toApiTicker } from "@/lib/utils/crypto";
import type { CandlestickData, HistogramData, Time } from "lightweight-charts";
import Skeleton from "@/components/ui/Skeleton";

const LightweightChart = dynamic(
  () => import("@/components/charts/LightweightChart"),
  { ssr: false }
);

interface ChartPanelProps {
  ticker: string;
}

const TIMEFRAMES: ChartTimeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ChartPanel({ ticker }: ChartPanelProps) {
  const [timeframe, setTimeframe] = useState<ChartTimeframe>("3M");
  const params = getChartDateParams(timeframe);
  const isCrypto = isCryptoTicker(ticker);
  const apiTicker = isCrypto ? toApiTicker(ticker) : ticker;

  const { data, error, isLoading } = useSWR(
    `/api/stocks/aggregates?ticker=${apiTicker}&multiplier=${params.multiplier}&timespan=${params.timespan}&from=${params.from}&to=${params.to}`,
    fetcher,
    { refreshInterval: 60000 }
  );

  const { candleData, volumeData } = useMemo(() => {
    if (!data?.results) return { candleData: [], volumeData: [] };

    const candles: CandlestickData<Time>[] = [];
    const volumes: HistogramData<Time>[] = [];

    for (const bar of data.results) {
      const time = (bar.t / 1000) as Time;
      candles.push({
        time,
        open: bar.o,
        high: bar.h,
        low: bar.l,
        close: bar.c,
      });
      volumes.push({
        time,
        value: bar.v,
        color: bar.c >= bar.o ? "rgba(0, 214, 114, 0.3)" : "rgba(255, 74, 74, 0.3)",
      });
    }

    return { candleData: candles, volumeData: volumes };
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex flex-col h-full gap-1">
        <div className="flex gap-1 shrink-0">
          {TIMEFRAMES.map((tf) => (
            <Skeleton key={tf} className="h-5 w-8 rounded" />
          ))}
        </div>
        <Skeleton className="flex-1 min-h-0 rounded" />
      </div>
    );
  }

  if (error || data?.error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-geo-accent-red text-xs">
          {data?.error || "Failed to load chart data"}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-1">
      <div className="flex gap-1 shrink-0">
        {TIMEFRAMES.map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
              timeframe === tf
                ? "bg-geo-accent-blue text-white"
                : "text-geo-text-muted hover:text-geo-text-secondary hover:bg-geo-bg-secondary"
            }`}
          >
            {tf}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        <LightweightChart candleData={candleData} volumeData={volumeData} />
      </div>
    </div>
  );
}
