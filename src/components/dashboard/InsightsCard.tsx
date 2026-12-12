"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudRain,
  Info,
  Lightbulb,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/utils/format";
import type { SystemInsight } from "@/types/monitoring";

interface InsightsCardProps {
  insights: SystemInsight[];
}

export function InsightsCard({ insights }: InsightsCardProps) {
  const getIcon = (type: SystemInsight["type"]) => {
    switch (type) {
      case "rain":
        return {
          Icon: CloudRain,
          wrapper: "bg-[#EAF5FF] text-[#1683E8]",
        };
      case "safe":
        return {
          Icon: CheckCircle2,
          wrapper: "bg-[#DCFCE7] text-[#22C55E]",
        };
      case "warning":
        return {
          Icon: AlertTriangle,
          wrapper: "bg-[#FEF9C3] text-[#CA8A04]",
        };
      default:
        return {
          Icon: Info,
          wrapper: "bg-[#EAF5FF] text-[#1683E8]",
        };
    }
  };

  return (
    <Card className="relative overflow-hidden flex flex-col justify-between">
      <CardHeader className="px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FEF9C3] text-[#EAB308]">
            <Lightbulb className="h-3.5 w-3.5" />
          </span>
          <CardTitle className="text-sm">Insights</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 flex flex-col gap-2 px-4 pt-1 pb-3">
        {insights.map((item) => {
          const { Icon, wrapper } = getIcon(item.type);
          return (
            <div key={item.id} className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                  wrapper
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <p className="text-xs font-medium text-[#14213D] leading-snug pr-8">
                {item.message}
              </p>
            </div>
          );
        })}
      </CardContent>

      {/* Subtle decorative water-wave and leaf illustration at bottom-right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 110"
        className="pointer-events-none absolute bottom-0 right-0 h-20 w-40 opacity-75 select-none"
      >
        <defs>
          <linearGradient id="waveDecor1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#35A9E8" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="leafDecor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {/* Leaves */}
        <path
          d="M 162 84 C 145 55, 162 28, 192 22 C 194 52, 180 74, 162 84 Z"
          fill="url(#leafDecor)"
        />
        <path
          d="M 164 84 C 175 62, 196 52, 212 54 C 204 74, 184 85, 164 84 Z"
          fill="#4ADE80"
          fillOpacity="0.4"
        />
        {/* Water waves */}
        <path
          d="M 10 110 C 65 82, 125 96, 220 72 L 220 110 Z"
          fill="url(#waveDecor1)"
        />
        <path
          d="M 60 110 C 115 92, 165 102, 220 88 L 220 110 Z"
          fill="#1683E8"
          fillOpacity="0.12"
        />
      </svg>
    </Card>
  );
}
