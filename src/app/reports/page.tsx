"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CloudRain,
  Container,
  Droplets,
  FileDown,
  FileSpreadsheet,
  FileText,
  Radio,
} from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatTimestampDisplay } from "@/utils/format";

type ReportType =
  | "daily_rainfall"
  | "weekly_rainfall"
  | "monthly_rainfall"
  | "tank_level"
  | "water_collection"
  | "sensor_health";

interface ReportPayload {
  title: string;
  type: ReportType;
  location: string;
  mode: "demo" | "live";
  generatedAt: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

const REPORT_CARDS: Array<{
  type: ReportType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    type: "daily_rainfall",
    title: "Daily Rainfall Report",
    description: "Day-by-day precipitation measurements and estimated harvested runoff.",
    icon: CloudRain,
  },
  {
    type: "weekly_rainfall",
    title: "Weekly Rainfall Report",
    description: "7-day aggregated catchment totals and daily precipitation averages.",
    icon: CloudRain,
  },
  {
    type: "monthly_rainfall",
    title: "Monthly Rainfall Report",
    description: "30-day rainfall, inflow rate, and water quality pH log.",
    icon: FileText,
  },
  {
    type: "tank_level",
    title: "Tank Level Report",
    description: "Historical storage utilization percentage and volume retained.",
    icon: Container,
  },
  {
    type: "water_collection",
    title: "Water Collection Report",
    description: "Cumulative liters harvested and pH compliance records.",
    icon: Droplets,
  },
  {
    type: "sensor_health",
    title: "Sensor Health Report",
    description: "Status, current readings, and sync timestamps of all IoT nodes.",
    icon: Radio,
  },
];

export default function ReportsPage() {
  const { selectedLocation } = useLocationContext();
  const [selectedType, setSelectedType] = useState<ReportType>("daily_rainfall");

  const { data: report, isLoading } = useQuery<ReportPayload>({
    queryKey: ["report", selectedType, selectedLocation],
    queryFn: async () => {
      const qs = new URLSearchParams({
        type: selectedType,
        location: selectedLocation,
        format: "json",
      });
      const res = await fetch(`/api/reports?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to generate report");
      return res.json();
    },
  });

  const handleDownloadCsv = () => {
    const qs = new URLSearchParams({
      type: selectedType,
      location: selectedLocation,
      format: "csv",
    });
    const link = document.createElement("a");
    link.href = `/api/reports?${qs.toString()}`;
    link.download = `rainsense-${selectedType}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

    doc.setFillColor(22, 131, 232);
    doc.rect(0, 0, 595, 76, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text("RainSense AI - Rainwater Monitoring Report", 40, 34);
    doc.setFontSize(10);
    doc.text(
      `${report.title}  |  Location: ${report.location}  |  Mode: ${report.mode.toUpperCase()}`,
      40,
      54
    );

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.text(
      `Generated at: ${formatTimestampDisplay(report.generatedAt)}`,
      40,
      96
    );

    autoTable(doc, {
      startY: 112,
      head: [report.headers],
      body: report.rows.map((r) => r.map((c) => String(c))),
      styles: {
        fontSize: 9,
        cellPadding: 6,
      },
      headStyles: {
        fillColor: [22, 131, 232],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [244, 248, 255],
      },
    });

    doc.save(
      `rainsense-${report.type}-${report.location.toLowerCase().replace(/\s+/g, "-")}.pdf`
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14213D]">
            System Reports & Exports
          </h1>
          <p className="text-sm text-[#64748B]">
            Generate formatted PDF and CSV reports for{" "}
            <strong className="text-[#14213D]">{selectedLocation}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={handleDownloadCsv}
            disabled={isLoading || !report}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            variant="primary"
            onClick={handleDownloadPdf}
            disabled={isLoading || !report}
          >
            <FileDown className="h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Report Type Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {REPORT_CARDS.map((card) => {
          const Icon = card.icon;
          const active = selectedType === card.type;
          return (
            <button
              key={card.type}
              type="button"
              onClick={() => setSelectedType(card.type)}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                active
                  ? "border-[#1683E8] bg-[#EAF5FF]/70 shadow-sm"
                  : "border-[#E2EAF3] bg-white hover:border-[#35A9E8]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                    active
                      ? "bg-[#1683E8] text-white"
                      : "bg-[#EAF5FF] text-[#1683E8]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold text-[#14213D]">
                  {card.title}
                </span>
              </div>
              <p className="mt-2 text-xs text-[#64748B] leading-relaxed">
                {card.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Preview Table */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-[#E2EAF3] pb-3">
          <div>
            <CardTitle>{report?.title || "Report Preview"}</CardTitle>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {report
                ? `Generated ${formatTimestampDisplay(report.generatedAt)} • ${report.rows.length} rows`
                : "Preparing report preview..."}
            </p>
          </div>
          {report && (
            <Badge tone={report.mode === "live" ? "green" : "blue"}>
              {report.mode === "live" ? "Live Data" : "Demo Data"}
            </Badge>
          )}
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2EAF3] bg-[#F8FBFF] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {report?.headers.map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EAF3] text-sm">
                {isLoading || !report ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-[#64748B]">
                      Loading report data...
                    </td>
                  </tr>
                ) : (
                  report.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F4F8FF]/60">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-2.5 text-xs sm:text-sm text-[#14213D]"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
