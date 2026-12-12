import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsData } from "@/services/monitoring-service";
import { buildDemoRainfallTrend, getDemoStore } from "@/services/demo-store";
import { timeRangeSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const location = searchParams.get("location") || undefined;
    const rangeParsed = timeRangeSchema.safeParse(searchParams.get("range") || "7d");
    const daysParam = Number(searchParams.get("days") || 30);
    const days = Number.isFinite(daysParam) ? Math.min(90, Math.max(7, daysParam)) : 30;

    const analytics = await getAnalyticsData(location, days);
    const store = getDemoStore();
    const snap =
      store.locations[analytics.location] ?? store.locations["KIET Campus"];
    const trend = buildDemoRainfallTrend(
      rangeParsed.success ? rangeParsed.data : "7d",
      snap.rainfallTodayMm
    );

    return NextResponse.json({
      ...analytics,
      range: rangeParsed.success ? rangeParsed.data : "7d",
      trend,
    });
  } catch (err) {
    console.error("GET /api/analytics/rainfall error:", err);
    return NextResponse.json(
      { error: "Failed to load rainfall analytics." },
      { status: 500 }
    );
  }
}
