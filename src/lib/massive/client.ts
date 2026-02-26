const API_KEY = process.env.MASSIVE_API_KEY || "";
const BASE_URL = "https://api.massive.com";

interface FetchOptions {
  endpoint: string;
  params?: Record<string, string>;
}

async function massiveFetch<T>({ endpoint, params = {} }: FetchOptions): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set("apiKey", API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    next: { revalidate: 15 },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function getTickerSnapshot(ticker: string) {
  return massiveFetch<{
    status: string;
    ticker: {
      ticker: string;
      todaysChange: number;
      todaysChangePerc: number;
      day: { o: number; h: number; l: number; c: number; v: number; vw: number };
      prevDay: { o: number; h: number; l: number; c: number; v: number; vw: number };
      min: { o: number; h: number; l: number; c: number; v: number };
      updated: number;
    };
  }>({
    endpoint: `/v2/snapshot/locale/us/markets/stocks/tickers/${ticker.toUpperCase()}`,
  });
}

export async function searchTickers(query: string) {
  return massiveFetch<{
    results: Array<{
      ticker: string;
      name: string;
      market: string;
      type: string;
    }>;
    count: number;
  }>({
    endpoint: "/v3/reference/tickers",
    params: { search: query, active: "true", limit: "10" },
  });
}

export async function getTickerAggregates(
  ticker: string,
  multiplier: number,
  timespan: string,
  from: string,
  to: string
) {
  return massiveFetch<{
    ticker: string;
    queryCount: number;
    resultsCount: number;
    adjusted: boolean;
    results: Array<{
      o: number;
      h: number;
      l: number;
      c: number;
      v: number;
      vw: number;
      t: number;
      n: number;
    }>;
    status: string;
  }>({
    endpoint: `/v2/aggs/ticker/${ticker.toUpperCase()}/range/${multiplier}/${timespan}/${from}/${to}`,
    params: { adjusted: "true", sort: "asc" },
  });
}

export async function getMarketMovers(direction: "gainers" | "losers") {
  return massiveFetch<{
    status: string;
    tickers: Array<{
      ticker: string;
      todaysChange: number;
      todaysChangePerc: number;
      day: { o: number; h: number; l: number; c: number; v: number; vw: number };
    }>;
  }>({
    endpoint: `/v2/snapshot/locale/us/markets/stocks/${direction}`,
  });
}

export async function getCryptoSnapshot(ticker: string) {
  // Use aggregates (last 2 days) to build a snapshot-like response,
  // since the crypto snapshot endpoint requires a higher-tier plan.
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 3); // grab 3 days to ensure we get 2 trading days

  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const aggs = await getTickerAggregates(ticker, 1, "day", fmt(from), fmt(to));

  const bars = aggs.results || [];
  if (bars.length === 0) {
    throw new Error("No data available for this crypto ticker");
  }

  const today = bars[bars.length - 1];
  const prev = bars.length >= 2 ? bars[bars.length - 2] : today;
  const change = today.c - prev.c;
  const changePerc = prev.c !== 0 ? (change / prev.c) * 100 : 0;

  return {
    status: "OK",
    ticker: {
      ticker: ticker.toUpperCase(),
      todaysChange: change,
      todaysChangePerc: changePerc,
      day: { o: today.o, h: today.h, l: today.l, c: today.c, v: today.v, vw: today.vw },
      prevDay: { o: prev.o, h: prev.h, l: prev.l, c: prev.c, v: prev.v, vw: prev.vw },
      min: { o: today.o, h: today.h, l: today.l, c: today.c, v: today.v },
      updated: today.t,
    },
  };
}
