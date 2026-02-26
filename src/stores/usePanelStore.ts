"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PanelConfig, PanelType } from "@/types/panel";

interface PanelStore {
  panels: PanelConfig[];
  addPanel: (type: PanelType, ticker: string) => void;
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

export const usePanelStore = create<PanelStore>()(
  persist(
    (set, get) => ({
      panels: [],

      addPanel: (type, ticker) => {
        const existing = get().panels.find(
          (p) => p.type === type && p.ticker === ticker
        );
        if (existing) return;

        const pos = getNextPosition(get().panels);
        const panel: PanelConfig = {
          id: `${type}-${ticker}-${++panelCounter}`,
          type,
          title: `${ticker.toUpperCase()}`,
          ticker: ticker.toUpperCase(),
          layout: {
            ...pos,
            w: 3,
            h: 4,
            minW: 2,
            minH: 3,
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
