import { NextRequest, NextResponse } from "next/server";
import { getDashboardData, getSystemSettings } from "@/services/monitoring-service";

export async function GET(req: NextRequest) {
  try {
    const location = req.nextUrl.searchParams.get("location") || undefined;
    const [dashboard, settings] = await Promise.all([
      getDashboardData({ location }),
      getSystemSettings(),
    ]);

    return NextResponse.json(
      {
        status: dashboard.systemStatus,
        mode: dashboard.mode,
        location: dashboard.location,
        lastUpdated: dashboard.lastUpdated,
        isStale: dashboard.isStale,
        overview: dashboard.systemOverview,
        integrations: {
          databaseConnected: settings.databaseConnected,
          thingSpeakConfigured: settings.thingSpeakConfigured,
          refreshIntervalSec: settings.refreshIntervalSec,
          staleThresholdSec: settings.staleThresholdSec,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/system-health error:", err);
    return NextResponse.json(
      { error: "Failed to inspect system health." },
      { status: 500 }
    );
  }
}
