import { NextRequest, NextResponse } from "next/server";
import { generateReportPayload } from "@/services/monitoring-service";
import { reportQuerySchema } from "@/lib/validation/schemas";
import { escapeCsvCell } from "@/utils/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const parsed = reportQuerySchema.safeParse({
      type: searchParams.get("type") || "daily_rainfall",
      location: searchParams.get("location") || undefined,
      format: searchParams.get("format") || "json",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const report = await generateReportPayload({
      type: parsed.data.type,
      location: parsed.data.location,
    });

    if (parsed.data.format === "csv") {
      const csvLines = [
        report.headers.map(escapeCsvCell).join(","),
        ...report.rows.map((row) => row.map(escapeCsvCell).join(",")),
      ];
      const csvBody = csvLines.join("\r\n");

      return new NextResponse(csvBody, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rainsense-${report.type}-${report.location.toLowerCase().replace(/\s+/g, "-")}.csv"`,
        },
      });
    }

    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    console.error("GET /api/reports error:", err);
    return NextResponse.json({ error: "Failed to generate report." }, { status: 500 });
  }
}
