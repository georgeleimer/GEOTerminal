"use client";

import { useEffect, useRef } from "react";
import { getPolygonWs } from "./polygonWs";
import { usePanelStore } from "@/stores/usePanelStore";
import { useMarketStore } from "@/stores/useMarketStore";

export function useWebSocket() {
  const status = useMarketStore((s) => s.connectionStatus);
  const panels = usePanelStore((s) => s.panels);
  const prevTickersRef = useRef<Set<string>>(new Set());

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    const ws = getPolygonWs();
    ws.connect();
    return () => ws.disconnect();
  }, []);

  // Auto-subscribe based on open panels
  useEffect(() => {
    const ws = getPolygonWs();
    const currentTickers = new Set<string>();

    for (const panel of panels) {
      if (panel.ticker) {
        currentTickers.add(panel.ticker);
      }
    }

    // Find new tickers to subscribe
    const toSubscribe = [...currentTickers].filter(
      (t) => !prevTickersRef.current.has(t)
    );
    // Find removed tickers to unsubscribe
    const toUnsubscribe = [...prevTickersRef.current].filter(
      (t) => !currentTickers.has(t)
    );

    if (toSubscribe.length > 0) ws.subscribe(toSubscribe);
    if (toUnsubscribe.length > 0) ws.unsubscribe(toUnsubscribe);

    prevTickersRef.current = currentTickers;
  }, [panels]);

  return {
    status,
    subscribe: (tickers: string[]) => getPolygonWs().subscribe(tickers),
    unsubscribe: (tickers: string[]) => getPolygonWs().unsubscribe(tickers),
  };
}
