"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WatchlistStore {
  tickers: string[];
  addTicker: (ticker: string) => void;
  removeTicker: (ticker: string) => void;
}

export const useWatchlistStore = create<WatchlistStore>()(
  persist(
    (set, get) => ({
      tickers: ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA"],

      addTicker: (ticker) => {
        const upper = ticker.toUpperCase();
        if (get().tickers.includes(upper)) return;
        set((state) => ({ tickers: [...state.tickers, upper] }));
      },

      removeTicker: (ticker) =>
        set((state) => ({
          tickers: state.tickers.filter((t) => t !== ticker.toUpperCase()),
        })),
    }),
    { name: "geo-watchlist" }
  )
);
