import { NextRequest, NextResponse } from "next/server";
import { getTickerAggregates } from "@/lib/massive/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker");
  const multiplier = searchParams.get("multiplier") || "1";
  const timespan = searchParams.get("timespan") || "day";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!ticker || !from || !to) {
    return NextResponse.json(
      { error: "Missing required parameters: ticker, from, to" },
      { status: 400 }
    );
  }

  try {
    const data = await getTickerAggregates(
      ticker,
      parseInt(multiplier),
      timespan,
      from,
      to
    );
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch aggregates" },
      { status: 500 }
    );
  }
}
