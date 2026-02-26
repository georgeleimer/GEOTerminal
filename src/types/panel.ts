export type PanelType = "quote" | "chart" | "watchlist" | "news";

export interface PanelConfig {
  id: string;
  type: PanelType;
  title: string;
  ticker?: string;
  layout: {
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
  };
}
