import { NextRequest, NextResponse } from "next/server";
import {
  createTelemetryReading,
  listTelemetryReadings,
} from "@/services/monitoring-service";
import { createTelemetrySchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function GET(req: NextRequest) {
  try {
    const location = req.nextUrl.searchParams.get("location") || undefined;
    const limitParam = Number(req.nextUrl.searchParams.get("limit") || 30);
    const limit = Number.isFinite(limitParam)
      ? Math.min(200, Math.max(1, limitParam))
      : 30;

    const result = await listTelemetryReadings(location, limit);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("GET /api/telemetry error:", err);
    return NextResponse.json(
      { error: "Failed to retrieve telemetry readings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createTelemetrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await createTelemetryReading(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/telemetry error:", err);
    return NextResponse.json(
      { error: "Failed to record telemetry reading." },
      { status: 500 }
    );
  }
}
