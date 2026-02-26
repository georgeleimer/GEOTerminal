import type { ChartTimeframe } from "@/types/panel";

interface ChartDateParams {
  multiplier: number;
  timespan: string;
  from: string;
  to: string;
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function getChartDateParams(timeframe: ChartTimeframe): ChartDateParams {
  const now = new Date();
  const to = formatDate(now);
  const from = new Date(now);

  switch (timeframe) {
    case "1D":
      from.setDate(from.getDate() - 1);
      return { multiplier: 5, timespan: "minute", from: formatDate(from), to };
    case "1W":
      from.setDate(from.getDate() - 7);
      return { multiplier: 30, timespan: "minute", from: formatDate(from), to };
    case "1M":
      from.setMonth(from.getMonth() - 1);
      return { multiplier: 1, timespan: "hour", from: formatDate(from), to };
    case "3M":
      from.setMonth(from.getMonth() - 3);
      return { multiplier: 1, timespan: "day", from: formatDate(from), to };
    case "1Y":
      from.setFullYear(from.getFullYear() - 1);
      return { multiplier: 1, timespan: "day", from: formatDate(from), to };
  }
}
