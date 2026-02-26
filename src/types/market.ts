export interface Quote {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  marketCap?: number;
  timestamp: number;
}

export interface Snapshot {
  ticker: string;
  todaysChange: number;
  todaysChangePerc: number;
  day: {
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
    vw: number;
  };
  prevDay: {
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
    vw: number;
  };
  min: {
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
  };
  updated: number;
}

export interface TickerSearchResult {
  ticker: string;
  name: string;
  market: string;
  type: string;
}

export interface AggregateBar {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  vw: number;
  t: number;
  n: number;
}

export interface AggregatesResponse {
  ticker: string;
  queryCount: number;
  resultsCount: number;
  adjusted: boolean;
  results: AggregateBar[];
  status: string;
}

export interface MoverSnapshot {
  ticker: string;
  todaysChange: number;
  todaysChangePerc: number;
  day: {
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
    vw: number;
  };
}
