"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Calendar,
  CloudRain,
  Download,
  Droplets,
  FlaskConical,
  Waves,
} from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useAnalyticsQuery } from "@/hooks/useMonitoring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { escapeCsvCell, formatNumber } from "@/utils/format";

export default function AnalyticsPage() {
  const { selectedLocation } = useLocationContext();
  const [days, setDays] = useState(30);
  const { data, isLoading } = useAnalyticsQuery(selectedLocation, days);

  const handleExportCsv = () => {
    if (!data) return;
    const headers = [
      "Date",
      "Rainfall (mm)",
      "Water Collected (L)",
      "Tank Level (%)",
      "Flow Rate (L/min)",
      "pH Level",
    ];
    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...data.series.map((row) =>
        [
          row.date,
          row.rainfallMm,
          row.waterCollectedL,
          row.tankLevelPct,
          row.flowRateLpm,
          row.phLevel,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rainsense-analytics-${selectedLocation.toLowerCase().replace(/\s+/g, "-")}-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-16 rounded-2xl bg-white/80 border border-[#E2EAF3]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white/80 border border-[#E2EAF3]"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-72 rounded-2xl bg-white/80 border border-[#E2EAF3]" />
          <div className="h-72 rounded-2xl bg-white/80 border border-[#E2EAF3]" />
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: "Daily Rainfall",
      value: `${data.summary.dailyRainfallMm} mm`,
      icon: CloudRain,
      sub: "Latest 24h reading",
    },
    {
      label: "Weekly Rainfall",
      value: `${data.summary.weeklyRainfallMm} mm`,
      icon: CloudRain,
      sub: "7-day cumulative",
    },
    {
      label: "Monthly Rainfall",
      value: `${data.summary.monthlyRainfallMm} mm`,
      icon: Calendar,
      sub: `${days}-day window`,
    },
    {
      label: "Yearly Estimate",
      value: `${formatNumber(Math.round(data.summary.yearlyRainfallMm))} mm`,
      icon: Waves,
      sub: "Annualized projection",
    },
    {
      label: "Total Water Collected",
      value: `${formatNumber(data.summary.totalWaterCollectedL)} L`,
      icon: Droplets,
      sub: `Avg Tank ${data.summary.avgTankLevelPct}%`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#14213D]">
              Harvesting & Water Analytics
            </h1>
            <Badge tone={data.mode === "live" ? "green" : "blue"}>
              {data.mode === "live" ? "Live Data" : "Demo Mode"}
            </Badge>
          </div>
          <p className="text-sm text-[#64748B]">
            Historical rainfall accumulation, tank capacity, flow velocity, and pH trends for{" "}
            <strong className="text-[#14213D]">{data.location}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#E2EAF3] bg-white p-1">
            {[7, 14, 30, 60].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  days === d
                    ? "bg-[#1683E8] text-white"
                    : "text-[#64748B] hover:text-[#14213D]"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
          <Button onClick={handleExportCsv} variant="secondary" size="sm">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  {item.label}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-[#14213D]">
                {item.value}
              </p>
              <p className="mt-1 text-[11px] text-[#64748B]">{item.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Rainfall & Water Collection */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <CloudRain className="h-4 w-4" />
              </span>
              <CardTitle>Daily Rainfall & Water Collection</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#E2EAF3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2EAF3",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="rainfallMm"
                    name="Rainfall (mm)"
                    fill="#1683E8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Historical Tank Levels */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Droplets className="h-4 w-4" />
              </span>
              <CardTitle>Historical Tank Level (%)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="analyticsTankGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1683E8" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#35A9E8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2EAF3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2EAF3",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="tankLevelPct"
                    name="Tank Level (%)"
                    stroke="#1683E8"
                    strokeWidth={2.5}
                    fill="url(#analyticsTankGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Flow Rate Analytics */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Waves className="h-4 w-4" />
              </span>
              <CardTitle>Flow Rate Analytics (L/min)</CardTitle>
            </div>
            <span className="text-xs font-medium text-[#64748B]">
              Avg: {data.summary.avgFlowRateLpm} L/min
            </span>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="flowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#35A9E8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#35A9E8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2EAF3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2EAF3",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="flowRateLpm"
                    name="Flow Rate (L/min)"
                    stroke="#35A9E8"
                    strokeWidth={2.5}
                    fill="url(#flowGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* pH History */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <FlaskConical className="h-4 w-4" />
              </span>
              <CardTitle>Water Quality pH History</CardTitle>
            </div>
            <Badge tone="green">Avg pH {data.summary.avgPhLevel}</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#E2EAF3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[5.5, 8.5]}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2EAF3",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="phLevel"
                    name="pH Level"
                    stroke="#22C55E"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
