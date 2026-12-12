"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Info, MapPin, RefreshCw } from "lucide-react";
import { cn, formatTimestampDisplay } from "@/utils/format";
import type { DataMode } from "@/types/monitoring";

interface DashboardHeaderProps {
  location: string;
  systemStatus: "System Active" | "Attention Needed" | "Degraded";
  mode: DataMode;
  requestedMode?: DataMode;
  modeNote?: string;
  lastUpdated: string;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function DashboardHeader({
  location,
  systemStatus,
  mode,
  requestedMode = "demo",
  modeNote,
  lastUpdated,
  isRefreshing,
  onRefresh,
}: DashboardHeaderProps) {
  const [showInfo, setShowInfo] = useState(false);

  const statusColors =
    systemStatus === "System Active"
      ? {
          bg: "bg-[#ECFDF3] border-[#BBF7D0] text-[#15803D]",
          dot: "bg-[#22C55E]",
        }
      : systemStatus === "Attention Needed"
        ? {
            bg: "bg-[#FEFCE8] border-[#FEF08A] text-[#A16207]",
            dot: "bg-[#EAB308]",
          }
        : {
            bg: "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]",
            dot: "bg-[#EF4444]",
          };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      {/* Left: Location, Title, Subtitle */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1683E8]">
            <MapPin className="h-3 w-3" />
            <span>{location}</span>
          </span>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h1 className="text-xl sm:text-[23px] font-bold tracking-tight text-[#14213D] leading-tight">
            Rainwater Monitoring
          </h1>
          <p className="text-xs text-[#64748B] leading-snug">
            Real-time monitoring of rainwater harvesting system
          </p>
        </div>
      </div>

      {/* Right: Mode indicator, System Active pill, Last Updated & Refresh */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Demo / Live Mode Pill */}
        <Link
          href="/settings"
          title={modeNote || "Click to configure Demo or Live ThingSpeak Mode"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
            mode === "live"
              ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]"
              : requestedMode === "live"
                ? "border-[#FEF08A] bg-[#FEFCE8] text-[#A16207] hover:bg-[#FEF9C3]"
                : "border-[#CFE4FB] bg-[#EAF5FF] text-[#1683E8] hover:bg-[#DCEEFF]"
          )}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              mode === "live"
                ? "bg-[#22C55E] animate-pulse"
                : requestedMode === "live"
                  ? "bg-[#EAB308]"
                  : "bg-[#1683E8]"
            )}
          />
          {mode === "live"
            ? "Live Mode (ThingSpeak)"
            : requestedMode === "live"
              ? "Demo Fallback (ThingSpeak Unconfigured)"
              : "Demo Mode (Sample Data)"}
        </Link>

        {/* System Active Badge + Info Icon */}
        <div className="relative">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-xs",
              statusColors.bg
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", statusColors.dot)} />
            <span>{systemStatus}</span>
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-label="System telemetry details"
              className="ml-0.5 rounded-full p-0.5 text-[#64748B] hover:bg-white/70 hover:text-[#14213D] cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>

          {showInfo && (
            <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E2EAF3] bg-white p-3.5 text-xs text-[#475569] shadow-xl z-30">
              <p className="font-semibold text-[#14213D]">
                Telemetry Pipeline Status
              </p>
              <p className="mt-1 leading-relaxed">
                {modeNote ||
                  (mode === "live"
                    ? "Receiving live IoT packets from ESP32 nodes via ThingSpeak Cloud API."
                    : "Running in interactive Demo Mode using simulated campus sensor telemetry. Configure ThingSpeak credentials in Settings to switch to Live Mode.")}
              </p>
            </div>
          )}
        </div>

        {/* Last Updated + Refresh Button */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2EAF3] bg-white pl-3 pr-1 py-0.5 text-[11px] text-[#475569] shadow-xs">
          <span>
            Last Updated:{" "}
            <strong className="font-semibold text-[#14213D]">
              {formatTimestampDisplay(lastUpdated)}
            </strong>
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh sensor readings"
            title="Fetch latest sensor readings"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4F8FF] text-[#1683E8] transition-colors hover:bg-[#EAF5FF] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={cn("h-3 w-3", isRefreshing && "animate-spin")}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
