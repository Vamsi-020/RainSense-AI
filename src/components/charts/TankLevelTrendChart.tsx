"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChevronDown, Waves } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TankLevelPoint, TimeRange } from "@/types/monitoring";

interface TankLevelTrendChartProps {
  points: TankLevelPoint[];
  range: TimeRange;
  onRangeChange: (next: TimeRange) => void;
}

export function TankLevelTrendChart({
  points,
  range,
  onRangeChange,
}: TankLevelTrendChartProps) {
  const latest = points[points.length - 1]?.levelPct ?? 0;

  return (
    <Card className="flex h-full min-h-0 flex-col">
      <CardHeader className="flex-wrap px-3 sm:px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
            <Waves className="h-3.5 w-3.5" />
          </span>
          <CardTitle className="text-sm">Tank Level Trend</CardTitle>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-[#1683E8] px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
            {latest}%
          </span>
          <div className="relative">
            <select
              aria-label="Tank level trend range"
              value={range}
              onChange={(e) => onRangeChange(e.target.value as TimeRange)}
              className="h-7 appearance-none rounded-lg border border-[#E2EAF3] bg-[#F8FBFF] pl-2 pr-6 text-[11px] font-medium text-[#14213D] hover:border-[#35A9E8] focus:border-[#1683E8] focus:outline-none cursor-pointer"
            >
              <option value="24h">Last 24h</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5 text-[#64748B]" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative flex-1 min-h-0 px-3 pb-2.5 pt-1">
        <div className="h-[195px] lg:h-full lg:min-h-[205px] w-full">
          {points.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
              No tank level readings available for this range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={points}
              margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="tankGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1683E8" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#35A9E8" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="#E2EAF3"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: "#64748B", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2EAF3",
                  borderRadius: "12px",
                  boxShadow: "0 8px 24px rgba(20, 33, 61, 0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number, _name, item) => [
                  `${value}% (${item?.payload?.waterStoredL?.toLocaleString() ?? 0} L)`,
                  "Tank Level",
                ]}
              />
              <Area
                type="monotone"
                dataKey="levelPct"
                stroke="#1683E8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#tankGradient)"
                activeDot={{ r: 5, fill: "#1683E8", stroke: "#FFFFFF", strokeWidth: 2 }}
                dot={(props) => {
                  if (props.index === points.length - 1) {
                    return (
                      <circle
                        key={`dot-tank-${props.index}`}
                        cx={props.cx}
                        cy={props.cy}
                        r={4.5}
                        fill="#1683E8"
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    );
                  }
                  return <g key={`dot-tank-${props.index}`} />;
                }}
              />
            </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
