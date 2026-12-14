import { NextRequest, NextResponse } from "next/server";
import {
  getSystemSettings,
  simulateDemoRainAction,
} from "@/services/monitoring-service";
import { simulateRainSchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const settings = await getSystemSettings();
    if (settings.mode === "live" && settings.thingSpeakConfigured) {
      return NextResponse.json(
        {
          error:
            "Rain simulation is disabled while Live Mode (ThingSpeak) is active.",
        },
        { status: 409 }
      );
    }

    const body = await req.json();
    const parsed = simulateRainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = await simulateDemoRainAction(parsed.data);
    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    console.error("POST /api/mode/simulate error:", err);
    return NextResponse.json(
      { error: "Failed to run rain simulation action." },
      { status: 500 }
    );
  }
}
