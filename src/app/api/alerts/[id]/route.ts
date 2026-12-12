import { NextRequest, NextResponse } from "next/server";
import { updateAlertStatus } from "@/services/monitoring-service";
import { patchAlertSchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchAlertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid action", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateAlertStatus(id, parsed.data.action);
    if (!updated) {
      return NextResponse.json({ error: "Alert not found." }, { status: 404 });
    }

    return NextResponse.json({ alert: updated }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/alerts/[id] error:", err);
    return NextResponse.json({ error: "Failed to update alert." }, { status: 500 });
  }
}
