"use client";

import { create } from "zustand";
import type { Quote } from "@/types/market";

interface MarketStore {
  quotes: Record<string, Quote>;
  setQuote: (ticker: string, quote: Quote) => void;
}

export const useMarketStore = create<MarketStore>()((set) => ({
  quotes: {},
  setQuote: (ticker, quote) =>
    set((state) => ({
      quotes: { ...state.quotes, [ticker.toUpperCase()]: quote },
    })),
}));
