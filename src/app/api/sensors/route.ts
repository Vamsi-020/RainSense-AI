import { NextRequest, NextResponse } from "next/server";
import { createSensor, listSensors } from "@/services/monitoring-service";
import { createSensorSchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function GET(req: NextRequest) {
  try {
    const location = req.nextUrl.searchParams.get("location") || undefined;
    const sensors = await listSensors(location);
    return NextResponse.json({ sensors }, { status: 200 });
  } catch (err) {
    console.error("GET /api/sensors error:", err);
    return NextResponse.json({ error: "Failed to fetch sensors." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createSensorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const sensor = await createSensor(parsed.data);
    return NextResponse.json({ sensor }, { status: 201 });
  } catch (err) {
    console.error("POST /api/sensors error:", err);
    return NextResponse.json({ error: "Failed to create sensor." }, { status: 500 });
  }
}
