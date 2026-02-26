import { NextRequest, NextResponse } from "next/server";
import { getCryptoSnapshot } from "@/lib/massive/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json(
      { error: "Missing ticker parameter" },
      { status: 400 }
    );
  }

  try {
    const data = await getCryptoSnapshot(ticker);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch crypto snapshot" },
      { status: 500 }
    );
  }
}
