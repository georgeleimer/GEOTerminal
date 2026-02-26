"use client";

import { useCallback } from "react";
import {
  ResponsiveGridLayout,
  useContainerWidth,
  verticalCompactor,
} from "react-grid-layout";
import type { Layout } from "react-grid-layout";
import { usePanelStore } from "@/stores/usePanelStore";
import PanelWrapper from "@/components/panels/PanelWrapper";
import QuotePanel from "@/components/panels/QuotePanel";
import ChartPanel from "@/components/panels/ChartPanel";
import WatchlistPanel from "@/components/panels/WatchlistPanel";
import MoversPanel from "@/components/panels/MoversPanel";
import MarketOverviewPanel from "@/components/panels/MarketOverviewPanel";
import type { PanelConfig } from "@/types/panel";

export default function PanelGrid() {
  const panels = usePanelStore((s) => s.panels);
  const updateLayout = usePanelStore((s) => s.updateLayout);
  const removePanel = usePanelStore((s) => s.removePanel);
  const { containerRef, width, mounted } = useContainerWidth();

  const layouts = {
    lg: panels.map((p) => ({
      i: p.id,
      x: p.layout.x,
      y: p.layout.y,
      w: p.layout.w,
      h: p.layout.h,
      minW: p.layout.minW ?? 2,
      minH: p.layout.minH ?? 3,
    })),
  };

  const onLayoutChange = useCallback(
    (layout: Layout) => {
      layout.forEach((item) => {
        updateLayout(item.i, {
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
        });
      });
    },
    [updateLayout]
  );

  function renderPanel(panel: PanelConfig) {
    switch (panel.type) {
      case "quote":
        return <QuotePanel ticker={panel.ticker!} />;
      case "chart":
        return <ChartPanel ticker={panel.ticker!} />;
      case "watchlist":
        return <WatchlistPanel />;
      case "movers":
        return <MoversPanel />;
      case "market":
        return <MarketOverviewPanel />;
      default:
        return (
          <div className="p-2 text-geo-text-muted">Unknown panel type</div>
        );
    }
  }

  if (!mounted) return null;

  return (
    <div ref={containerRef} className="flex-1 overflow-auto p-2">
      {panels.length === 0 ? (
        <div className="flex items-center justify-center h-full text-geo-text-muted text-sm">
          <div className="text-center">
            <p className="mb-2">No panels open</p>
            <p className="text-xs">
              Press{" "}
              <kbd className="text-geo-text-secondary px-1 py-0.5 border border-geo-border rounded text-[10px]">
                /
              </kbd>{" "}
              and type a ticker to get started
            </p>
          </div>
        </div>
      ) : (
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 0 }}
          cols={{ lg: 12 }}
          rowHeight={60}
          width={width}
          dragConfig={{ enabled: true, handle: ".drag-handle", bounded: false, threshold: 3 }}
          resizeConfig={{ enabled: true, handles: ["se"] }}
          compactor={verticalCompactor}
          onLayoutChange={onLayoutChange}
        >
          {panels.map((panel) => (
            <div key={panel.id}>
              <PanelWrapper
                title={panel.title}
                onClose={() => removePanel(panel.id)}
              >
                {renderPanel(panel)}
              </PanelWrapper>
            </div>
          ))}
        </ResponsiveGridLayout>
      )}
    </div>
  );
}
