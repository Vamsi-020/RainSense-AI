import { NextRequest, NextResponse } from "next/server";
import { getDashboardData } from "@/services/monitoring-service";
import { timeRangeSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const location = searchParams.get("location") || undefined;
    const rainRangeParsed = timeRangeSchema.safeParse(
      searchParams.get("rainRange") || "24h"
    );
    const tankRangeParsed = timeRangeSchema.safeParse(
      searchParams.get("tankRange") || "7d"
    );
    const refresh = searchParams.get("refresh") === "true";

    const data = await getDashboardData({
      location,
      rainRange: rainRangeParsed.success ? rainRangeParsed.data : "24h",
      tankRange: tankRangeParsed.success ? tankRangeParsed.data : "7d",
      refresh,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard telemetry." },
      { status: 500 }
    );
  }
}
