import { NextRequest, NextResponse } from "next/server";
import { deleteSensor, updateSensor } from "@/services/monitoring-service";
import { updateSensorSchema } from "@/lib/validation/schemas";
import { getAuthContext } from "@/lib/validation/auth";

export async function PUT(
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
    const parsed = updateSensorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateSensor(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Sensor not found." }, { status: 404 });
    }

    return NextResponse.json({ sensor: updated }, { status: 200 });
  } catch (err) {
    console.error("PUT /api/sensors/[id] error:", err);
    return NextResponse.json({ error: "Failed to update sensor." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthContext(req);
    if (!auth.authenticated || auth.role === "viewer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    const deleted = await deleteSensor(id);
    if (!deleted) {
      return NextResponse.json({ error: "Sensor not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (err) {
    console.error("DELETE /api/sensors/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete sensor." }, { status: 500 });
  }
}
