"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, LayoutGrid, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/utils/format";
import type { SensorStatus, SystemOverviewData } from "@/types/monitoring";

interface SystemOverviewCardProps {
  overview: SystemOverviewData;
}

function getStatusDisplay(status: SensorStatus) {
  if (status === "Offline") {
    return {
      icon: XCircle,
      iconBg: "bg-[#FEE2E2] text-[#EF4444]",
      textColor: "text-[#EF4444]",
    };
  }
  if (status === "Warning") {
    return {
      icon: AlertTriangle,
      iconBg: "bg-[#FEF9C3] text-[#CA8A04]",
      textColor: "text-[#CA8A04]",
    };
  }
  return {
    icon: CheckCircle2,
    iconBg: "bg-[#DCFCE7] text-[#22C55E]",
    textColor: "text-[#16A34A]",
  };
}

export function SystemOverviewCard({ overview }: SystemOverviewCardProps) {
  const pct = Math.max(0, Math.min(100, overview.overallHealthPct));
  const radius = 40;
  const strokeWidth = 11;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const rows: Array<{ label: string; status: SensorStatus }> = [
    { label: "Rainfall Sensor", status: overview.rainfallSensorStatus },
    { label: "Tank Sensor", status: overview.tankSensorStatus },
    { label: "Pump Status", status: overview.pumpStatus },
  ];

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
            <LayoutGrid className="h-3.5 w-3.5" />
          </span>
          <CardTitle className="text-sm">System Overview</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3.5 px-4 pb-3 pt-1">
        {/* Donut Circular Progress Chart */}
        <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center">
          <svg
            width="104"
            height="104"
            viewBox="0 0 104 104"
            className="-rotate-90"
            role="img"
            aria-label={`Overall Health ${pct}%`}
          >
            <defs>
              <linearGradient id="healthArc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#35A9E8" />
                <stop offset="100%" stopColor="#1683E8" />
              </linearGradient>
            </defs>
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="#EAF5FF"
              strokeWidth={strokeWidth}
            />
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="url(#healthArc)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-bold tracking-tight text-[#14213D] leading-none">
              {pct}%
            </span>
            <span className="mt-0.5 text-[9px] font-medium leading-tight text-[#64748B]">
              Overall
              <br />
              Health
            </span>
          </div>
        </div>

        {/* Right Side: Sensor & Pump Status List */}
        <div className="flex flex-1 flex-col gap-2">
          {rows.map((row) => {
            const st = getStatusDisplay(row.status);
            const StatusIcon = st.icon;
            return (
              <div key={row.label} className="flex items-start gap-2.5">
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    st.iconBg
                  )}
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#14213D]">
                    {row.label}
                  </p>
                  <p className={cn("text-[11px] font-medium", st.textColor)}>
                    {row.status}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
