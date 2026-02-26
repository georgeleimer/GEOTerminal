import { NextRequest, NextResponse } from "next/server";
import { getMarketMovers } from "@/lib/massive/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const direction = searchParams.get("direction") as "gainers" | "losers";

  if (!direction || !["gainers", "losers"].includes(direction)) {
    return NextResponse.json(
      { error: "Missing or invalid direction parameter (gainers or losers)" },
      { status: 400 }
    );
  }

  try {
    const data = await getMarketMovers(direction);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch movers" },
      { status: 500 }
    );
  }
}
