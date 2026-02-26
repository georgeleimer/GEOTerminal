"use client";

import { create } from "zustand";
import type { Quote } from "@/types/market";

type ConnectionStatus = "connected" | "reconnecting" | "disconnected";

interface MarketStore {
  quotes: Record<string, Quote>;
  connectionStatus: ConnectionStatus;
  lastUpdated: Record<string, number>;
  setQuote: (ticker: string, quote: Quote) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setLastUpdated: (ticker: string, timestamp: number) => void;
}

export const useMarketStore = create<MarketStore>()((set) => ({
  quotes: {},
  connectionStatus: "disconnected",
  lastUpdated: {},

  setQuote: (ticker, quote) =>
    set((state) => ({
      quotes: { ...state.quotes, [ticker.toUpperCase()]: quote },
    })),

  setConnectionStatus: (status) =>
    set({ connectionStatus: status }),

  setLastUpdated: (ticker, timestamp) =>
    set((state) => ({
      lastUpdated: { ...state.lastUpdated, [ticker.toUpperCase()]: timestamp },
    })),
}));
