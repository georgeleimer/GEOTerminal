"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PanelConfig, PanelType } from "@/types/panel";

interface PanelStore {
  panels: PanelConfig[];
  addPanel: (type: PanelType, ticker?: string) => void;
  removePanel: (id: string) => void;
  updateLayout: (
    id: string,
    layout: Partial<PanelConfig["layout"]>
  ) => void;
}

let panelCounter = 0;

function getNextPosition(panels: PanelConfig[]): { x: number; y: number } {
  if (panels.length === 0) return { x: 0, y: 0 };
  const maxY = Math.max(...panels.map((p) => p.layout.y + p.layout.h));
  const lastRow = panels.filter((p) => p.layout.y + p.layout.h === maxY);
  const maxX = Math.max(...lastRow.map((p) => p.layout.x + p.layout.w));
  if (maxX + 3 <= 12) return { x: maxX, y: lastRow[0].layout.y };
  return { x: 0, y: maxY };
}

function getDefaultSize(type: PanelType): { w: number; h: number; minW: number; minH: number } {
  switch (type) {
    case "chart":
      return { w: 4, h: 5, minW: 3, minH: 4 };
    case "watchlist":
      return { w: 3, h: 5, minW: 2, minH: 3 };
    case "market":
      return { w: 3, h: 5, minW: 2, minH: 4 };
    case "movers":
      return { w: 3, h: 5, minW: 2, minH: 4 };
    default:
      return { w: 3, h: 4, minW: 2, minH: 3 };
  }
}

function getTitleForPanel(type: PanelType, ticker?: string): string {
  switch (type) {
    case "quote":
      return ticker?.toUpperCase() || "QUOTE";
    case "chart":
      return `${ticker?.toUpperCase() || ""} CHART`;
    case "watchlist":
      return "WATCHLIST";
    case "market":
      return "MARKET OVERVIEW";
    case "movers":
      return "MARKET MOVERS";
    case "news":
      return "NEWS";
    default:
      return String(type).toUpperCase();
  }
}

export const usePanelStore = create<PanelStore>()(
  persist(
    (set, get) => ({
      panels: [],

      addPanel: (type, ticker) => {
        const existing = get().panels.find(
          (p) => p.type === type && p.ticker === (ticker?.toUpperCase() || undefined)
        );
        if (existing) return;

        // For singleton panels (no ticker), check if one already exists
        if (!ticker && get().panels.find((p) => p.type === type)) return;

        const pos = getNextPosition(get().panels);
        const size = getDefaultSize(type);
        const panel: PanelConfig = {
          id: `${type}-${ticker || "panel"}-${++panelCounter}`,
          type,
          title: getTitleForPanel(type, ticker),
          ticker: ticker?.toUpperCase(),
          layout: {
            ...pos,
            ...size,
          },
        };
        set((state) => ({ panels: [...state.panels, panel] }));
      },

      removePanel: (id) =>
        set((state) => ({
          panels: state.panels.filter((p) => p.id !== id),
        })),

      updateLayout: (id, layout) =>
        set((state) => ({
          panels: state.panels.map((p) =>
            p.id === id ? { ...p, layout: { ...p.layout, ...layout } } : p
          ),
        })),
    }),
    {
      name: "geo-panels",
    }
  )
);
