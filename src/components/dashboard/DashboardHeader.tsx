"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronDown,
  CloudRain,
  Droplet,
  Info,
  LayoutGrid,
  MapPin,
  RefreshCw,
  Timer,
} from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useUpdateSettingsMutation } from "@/hooks/useMonitoring";
import { cn, formatTimestampDisplay } from "@/utils/format";
import type { DataMode, WeatherRainContext } from "@/types/monitoring";

const LOCATIONS = [
  "KIET Campus",
  "Main Academic Block",
  "Hostel Block A",
  "Engineering Wing",
];

interface DashboardHeaderProps {
  location: string;
  systemStatus: "System Active" | "Attention Needed" | "Degraded";
  mode: DataMode;
  requestedMode?: DataMode;
  modeNote?: string;
  lastUpdated: string;
  unreadAlertsCount?: number;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenRainStatus: () => void;
  weatherRain: WeatherRainContext;
  liveCountdownSec: number | null;
}

export function DashboardHeader({
  location,
  systemStatus,
  mode,
  requestedMode = "demo",
  modeNote,
  lastUpdated,
  unreadAlertsCount = 0,
  isRefreshing,
  onRefresh,
  onOpenRainStatus,
  weatherRain,
  liveCountdownSec,
}: DashboardHeaderProps) {
  const [showInfo, setShowInfo] = useState(false);
  const { setSelectedLocation, setSidebarOpen } = useLocationContext();
  const updateSettings = useUpdateSettingsMutation();

  const isRainMode = weatherRain.operationalMode === "rain";
  const displayCountdown =
    liveCountdownSec ?? weatherRain.countdownRemainingSec ?? null;

  const handleLocationChange = (nextLoc: string) => {
    setSelectedLocation(nextLoc);
    updateSettings.mutate({ activeLocation: nextLoc });
  };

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
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* LEFT: Location selector, Main Heading, Subtitle */}
        <div className="min-w-0">
          <div className="relative inline-flex items-center group">
            <MapPin className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#1683E8]" />
            <select
              aria-label="Select monitoring location"
              value={location}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="appearance-none bg-transparent pl-1 pr-5 text-xs sm:text-[13px] font-semibold text-[#1683E8] hover:text-[#0F65B8] focus:outline-none cursor-pointer"
            >
              {LOCATIONS.map((loc) => (
                <option
                  key={loc}
                  value={loc}
                  className="text-[#14213D] bg-white"
                >
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none -ml-4 h-3 w-3 text-[#1683E8]" />
          </div>

          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h1 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#14213D] leading-tight">
              Rainwater Monitoring
            </h1>
          </div>
          <p className="mt-0.5 text-xs sm:text-[13px] text-[#64748B] leading-snug">
            Real-time monitoring of rainwater harvesting system
          </p>
        </div>

        {/* RIGHT: Status & Refresh Row */}
        <div className="flex flex-wrap items-center gap-2">
            {/* Demo / Live Data Mode Indicator */}
            <Link
              href="/settings"
              title={
                modeNote || "Click to configure Demo or Live ThingSpeak Mode"
              }
              className={cn(
                "inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                mode === "live"
                  ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]"
                  : requestedMode === "live"
                    ? "border-[#FEF08A] bg-[#FEFCE8] text-[#A16207] hover:bg-[#FEF9C3]"
                    : "border-[#CFE4FB] bg-[#EAF5FF] text-[#1683E8] hover:bg-[#DCEEFF]"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  mode === "live"
                    ? "bg-[#22C55E] animate-pulse"
                    : requestedMode === "live"
                      ? "bg-[#EAB308]"
                      : "bg-[#1683E8]"
                )}
              />
              <span>
                {mode === "live"
                  ? "Live Mode (ThingSpeak)"
                  : requestedMode === "live"
                    ? "Demo Fallback"
                    : "Demo Mode (Sample Data)"}
              </span>
            </Link>

            {/* Clickable Water-Drop Rain Status Control -> Opens Rain Status & Live Weather Popup */}
            <button
              type="button"
              onClick={onOpenRainStatus}
              aria-label="Open Rain Status and Live Weather popup"
              title="Click to open Rain Status, Live Weather & Demo Gauge controls"
              className={cn(
                "inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer",
                isRainMode
                  ? "border-[#93C5FD] bg-[#1683E8] text-white hover:bg-[#1170C9]"
                  : "border-[#CFE4FB] bg-white text-[#14213D] hover:border-[#35A9E8] hover:bg-[#EAF5FF] hover:text-[#1683E8]"
              )}
            >
              {isRainMode ? (
                <CloudRain className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Droplet className="h-3.5 w-3.5 shrink-0 text-[#1683E8] fill-[#35A9E8]/30" />
              )}
              <span>
                {isRainMode
                  ? displayCountdown !== null && weatherRain.countdownActive
                    ? `Rain Mode (${displayCountdown}s)`
                    : "Rain Mode (Rain Detected)"
                  : "Rain Status · Weather Mode"}
              </span>
            </button>

            {/* System Active Badge + Info Icon */}
            <div className="relative">
              <div
                className={cn(
                  "inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-xs",
                  statusColors.bg
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    statusColors.dot
                  )}
                />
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
                  <p className="mt-1.5 text-[11px] text-[#64748B]">
                    Rain threshold:{" "}
                    <strong className="text-[#14213D]">
                      &gt; {weatherRain.rainDetectionThresholdMm} mm
                    </strong>
                  </p>
                </div>
              )}
            </div>

            {/* Last Updated + Circular Refresh Button */}
            <div className="inline-flex min-h-[30px] items-center gap-2 rounded-full border border-[#E2EAF3] bg-white pl-2.5 pr-1 py-0.5 text-[11px] text-[#475569] shadow-xs max-w-full">
              <span className="truncate">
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
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F4F8FF] text-[#1683E8] transition-colors hover:bg-[#EAF5FF] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={cn("h-3 w-3", isRefreshing && "animate-spin")}
                />
              </button>
            </div>

            {/* Sidebar Drawer Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              title="Open Navigation (Analytics, Nodes, Alerts, Reports, Settings)"
              className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-[#E2EAF3] bg-white text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] hover:text-[#1683E8] cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {unreadAlertsCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#EF4444]" />
              )}
            </button>
        </div>
      </div>

      {/* Mode Transition & Countdown Notifications (shown only during active alerts/countdown/rain detection) */}
      <AnimatePresence initial={false}>
        {!weatherRain.rainSensorConnected && (
          <motion.button
            type="button"
            key="notice-disconnected"
            onClick={onOpenRainStatus}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-left text-xs font-medium text-[#B91C1C] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Rain gauge sensor disconnected – holding safe state until
                hardware telemetry resumes.
              </span>
            </span>
            <span className="shrink-0 font-semibold underline">Details</span>
          </motion.button>
        )}

        {weatherRain.rainSensorConnected && weatherRain.rainDetectedNotice && (
          <motion.button
            type="button"
            key="notice-rain-detected"
            onClick={onOpenRainStatus}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#FDE047] bg-[#FEFCE8] px-3 py-1.5 text-left text-xs font-semibold text-[#854D0E] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <CloudRain className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" />
              <span>Rainfall detected – switching to Rain Mode...</span>
            </span>
            <span className="shrink-0 text-[#1683E8] underline">
              View Rain Status
            </span>
          </motion.button>
        )}

        {weatherRain.rainSensorConnected &&
          weatherRain.countdownActive &&
          displayCountdown !== null && (
            <motion.button
              type="button"
              key="notice-countdown"
              onClick={onOpenRainStatus}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#FDE047] bg-[#FEFCE8] px-3 py-1.5 text-left text-xs font-semibold text-[#854D0E] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Timer className="h-3.5 w-3.5 shrink-0 animate-pulse text-[#CA8A04]" />
                <span>
                  Rain stopped – returning to Weather Mode in {displayCountdown}{" "}
                  {displayCountdown === 1 ? "second" : "seconds"}
                </span>
              </span>
              <span className="rounded-full bg-[#FEF08A] px-2 py-0.5 text-[11px] font-bold text-[#854D0E] tabular-nums">
                {displayCountdown}s
              </span>
            </motion.button>
          )}
      </AnimatePresence>
    </div>
  );
}
