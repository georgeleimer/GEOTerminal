export type PanelType = "quote" | "chart" | "watchlist" | "news" | "market" | "movers";

export type ChartTimeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

export interface PanelConfig {
  id: string;
  type: PanelType;
  title: string;
  ticker?: string;
  timeframe?: ChartTimeframe;
  layout: {
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
  };
}
