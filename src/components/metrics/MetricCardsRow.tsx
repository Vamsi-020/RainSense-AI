"use client";

import React from "react";
import { Container, Droplet, FlaskConical, Waves } from "lucide-react";
import { motion } from "framer-motion";
import { cn, formatNumber } from "@/utils/format";

interface MetricCardsRowProps {
  rainfallTodayMm: number;
  rainfallTodayDeltaPct: number;
  totalRainfallMm: number;
  totalRainfallDeltaPct: number;
  tankLevelPct: number;
  waterStoredL: number;
  tankCapacityL: number;
  flowRateLpm: number;
  phLevel: number;
  phStatus: "Normal" | "Acidic" | "Alkaline";
}

export function MetricCardsRow({
  rainfallTodayMm,
  rainfallTodayDeltaPct,
  totalRainfallMm,
  totalRainfallDeltaPct,
  tankLevelPct,
  waterStoredL,
  tankCapacityL,
  flowRateLpm,
  phLevel,
  phStatus,
}: MetricCardsRowProps) {
  const phBadgeClasses =
    phStatus === "Normal"
      ? "bg-[#ECFDF3] text-[#16A34A]"
      : "bg-[#FEF2F2] text-[#DC2626]";

  const cards = [
    {
      id: "rainfall-today",
      title: "Rainfall Today",
      icon: Droplet,
      value: rainfallTodayMm.toFixed(1),
      unit: "mm",
      highlighted: true,
      sub: (
        <span
          className={cn(
            "text-[11px] font-semibold",
            rainfallTodayDeltaPct >= 0 ? "text-[#16A34A]" : "text-[#EF4444]"
          )}
        >
          {rainfallTodayDeltaPct >= 0 ? "↑ +" : "↓ "}
          {rainfallTodayDeltaPct}% vs yesterday
        </span>
      ),
    },
    {
      id: "total-rainfall",
      title: "Total Rainfall",
      icon: Waves,
      value: totalRainfallMm.toFixed(1),
      unit: "mm",
      highlighted: false,
      sub: (
        <span
          className={cn(
            "text-[11px] font-semibold",
            totalRainfallDeltaPct >= 0 ? "text-[#16A34A]" : "text-[#EF4444]"
          )}
        >
          {totalRainfallDeltaPct >= 0 ? "↑ +" : "↓ "}
          {totalRainfallDeltaPct}% vs last week
        </span>
      ),
    },
    {
      id: "tank-level",
      title: "Tank Level",
      icon: Container,
      value: `${tankLevelPct}%`,
      unit: "",
      highlighted: false,
      sub: (
        <span className="text-[11px] font-medium text-[#64748B]">
          {formatNumber(waterStoredL)} / {formatNumber(tankCapacityL)} L
        </span>
      ),
    },
    {
      id: "flow-rate",
      title: "Flow Rate",
      icon: Waves,
      value: String(flowRateLpm),
      unit: "L/min",
      highlighted: false,
      sub: (
        <span className="text-[11px] font-medium text-[#64748B]">
          Active gutter inflow
        </span>
      ),
    },
    {
      id: "ph-level",
      title: "pH Level",
      icon: FlaskConical,
      value: phLevel.toFixed(1),
      unit: "",
      highlighted: false,
      sub: (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            phBadgeClasses
          )}
        >
          {phStatus}
        </span>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: index * 0.04 }}
            className={cn(
              "rounded-2xl border px-3 py-2.5 shadow-[0_4px_18px_-4px_rgba(20,33,61,0.05)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-6px_rgba(22,131,232,0.14)]",
              card.highlighted
                ? "border-[#CFE4FB] bg-gradient-to-br from-[#EAF5FF] to-[#F6FAFF]"
                : "border-[#E2EAF3] bg-white"
            )}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg",
                  card.highlighted
                    ? "bg-white text-[#1683E8] shadow-2xs"
                    : "bg-[#EAF5FF] text-[#1683E8]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-[11px] xl:text-xs font-semibold text-[#14213D]">
                {card.title}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-[19px] xl:text-[21px] font-bold tracking-tight text-[#14213D] leading-none">
                {card.value}
              </span>
              {card.unit && (
                <span className="text-[11px] font-medium text-[#64748B]">
                  {card.unit}
                </span>
              )}
            </div>

            <div className="mt-1 min-h-[16px] flex items-center">
              {card.sub}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
