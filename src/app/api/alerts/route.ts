import { NextRequest, NextResponse } from "next/server";
import { listAlerts } from "@/services/monitoring-service";

export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get("status") || undefined;
    const alerts = await listAlerts(status);
    return NextResponse.json({ alerts }, { status: 200 });
  } catch (err) {
    console.error("GET /api/alerts error:", err);
    return NextResponse.json({ error: "Failed to load alerts." }, { status: 500 });
  }
}
