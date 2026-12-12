import { NextRequest, NextResponse } from "next/server";
import { getSystemSettings, updateSystemSettings } from "@/services/monitoring-service";
import { updateSettingsSchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function GET() {
  try {
    const settings = await getSystemSettings();
    return NextResponse.json({ settings }, { status: 200 });
  } catch (err) {
    console.error("GET /api/settings error:", err);
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateSystemSettings(parsed.data);
    return NextResponse.json({ settings: updated }, { status: 200 });
  } catch (err) {
    console.error("PUT /api/settings error:", err);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
