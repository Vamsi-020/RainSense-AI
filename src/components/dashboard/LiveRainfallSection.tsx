"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CloudRain,
  Container,
  Droplets,
  Gauge,
  Waves,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn, formatNumber } from "@/utils/format";
import type { WeatherRainContext } from "@/types/monitoring";

interface LiveRainfallSectionProps {
  weatherRain: WeatherRainContext;
  rainfallTodayMm: number;
  flowRateLpm: number;
  tankLevelPct: number;
  waterStoredL: number;
}

export function LiveRainfallSection({
  weatherRain,
  rainfallTodayMm,
  flowRateLpm,
  tankLevelPct,
  waterStoredL,
}: LiveRainfallSectionProps) {
  const isRain = weatherRain.operationalMode === "rain";

  return (
    <AnimatePresence>
      {isRain && (
        <motion.section
          key="live-rainfall-section"
          aria-label="Live Rainfall Telemetry"
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden w-full rounded-2xl border border-[#93C5FD] bg-gradient-to-r from-[#EAF5FF] via-[#F2F8FF] to-[#E0F2FE] p-4 sm:p-5 shadow-[0_4px_18px_-4px_rgba(22,131,232,0.16)]"
        >
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#CFE4FB] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1683E8] shadow-2xs">
                <CloudRain className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#14213D]">
                  Live Rainfall
                </h2>
                <p className="text-xs text-[#475569]">
                  Active physical rain-gauge telemetry & catchment inflow
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  weatherRain.rainCondition === "Heavy"
                    ? "bg-[#DBEAFE] text-[#1D4ED8]"
                    : weatherRain.rainCondition === "Moderate"
                      ? "bg-white text-[#1683E8]"
                      : "bg-white text-[#0369A1]"
                )}
              >
                {weatherRain.rainCondition === "None"
                  ? "Clearing (Countdown)"
                  : `${weatherRain.rainCondition} Rain`}
              </span>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold bg-white",
                  weatherRain.rainSensorConnected
                    ? "border-[#BBF7D0] text-[#15803D]"
                    : "border-[#FECACA] text-[#DC2626]"
                )}
              >
                {weatherRain.rainSensorConnected ? (
                  <Wifi className="h-3.5 w-3.5" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" />
                )}
                <span>
                  {weatherRain.rainSensorConnected
                    ? "Rain Gauge Online"
                    : "Rain Gauge Offline"}
                </span>
              </span>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1683E8]">
                <Gauge className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#475569]">
                  Rainfall Intensity
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {weatherRain.rainfallIntensityMmH.toFixed(1)} mm/h
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1683E8]">
                <Droplets className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#475569]">
                  Event Accumulation
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {weatherRain.eventAccumulationMm.toFixed(1)} mm
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1683E8]">
                <CloudRain className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#475569]">
                  Daily Accumulation
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {rainfallTodayMm.toFixed(1)} mm
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1683E8]">
                <Container className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#475569]">
                  Tank Level
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {tankLevelPct}% ({formatNumber(waterStoredL)} L)
                </p>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1683E8]">
                <Waves className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#475569]">
                  Water Collection / Flow
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {flowRateLpm} L/min
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
