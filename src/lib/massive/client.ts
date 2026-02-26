const API_KEY = process.env.MASSIVE_API_KEY || "";
const BASE_URL = "https://api.polygon.io";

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
