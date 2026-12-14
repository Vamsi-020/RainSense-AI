"use client";

import React, { useEffect } from "react";
import {
  CloudRain,
  CloudSun,
  Radio,
  Timer,
  WifiOff,
  X,
} from "lucide-react";
import { LiveWeatherCard } from "@/components/dashboard/LiveWeatherCard";
import { LiveRainfallSection } from "@/components/dashboard/LiveRainfallSection";
import { DemoGaugeControls } from "@/components/dashboard/DemoGaugeControls";
import { cn } from "@/utils/format";
import type { LiveWeatherData, WeatherRainContext } from "@/types/monitoring";

interface RainStatusModalProps {
  open: boolean;
  onClose: () => void;
  dataMode: "demo" | "live";
  liveWeather: LiveWeatherData;
  weatherRain: WeatherRainContext;
  rainfallTodayMm: number;
  flowRateLpm: number;
  tankLevelPct: number;
  waterStoredL: number;
  liveCountdownSec: number | null;
  isSimulating: boolean;
  onSimulate: (
    action:
      | "start_light_rain"
      | "start_heavy_rain"
      | "stop_rain"
      | "disconnect_sensor"
      | "reconnect_sensor"
  ) => void;
  onOpenWeatherDetails: () => void;
}

export function RainStatusModal({
  open,
  onClose,
  dataMode,
  liveWeather,
  weatherRain,
  rainfallTodayMm,
  flowRateLpm,
  tankLevelPct,
  waterStoredL,
  liveCountdownSec,
  isSimulating,
  onSimulate,
  onOpenWeatherDetails,
}: RainStatusModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isRainMode = weatherRain.operationalMode === "rain";
  const displayCountdown =
    liveCountdownSec ?? weatherRain.countdownRemainingSec;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rain Status and Live Weather"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/35 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#DCE8F6] bg-[#F4F8FF] p-4 sm:p-6 shadow-2xl space-y-4"
      >
        {/* Popup Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EAF3] pb-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                isRainMode
                  ? "bg-[#1683E8] text-white"
                  : "bg-[#DCFCE7] text-[#15803D]"
              )}
            >
              {isRainMode ? (
                <CloudRain className="h-5 w-5" />
              ) : (
                <CloudSun className="h-5 w-5" />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#14213D]">
                  Rain Status &amp; Live Weather
                </h2>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    isRainMode
                      ? "border-[#93C5FD] bg-[#EAF5FF] text-[#1683E8]"
                      : "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                  )}
                >
                  {isRainMode
                    ? "Rain Mode (Rain Detected)"
                    : "Weather Mode (No Rain)"}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                Physical rain-gauge threshold:{" "}
                {weatherRain.rainDetectionThresholdMm.toFixed(1)} mm • Forecast
                does not trigger Rain Mode
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Rain Status popup"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2EAF3] bg-white text-[#64748B] hover:border-[#35A9E8] hover:text-[#14213D] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Countdown / Gauge Status Strip */}
        {weatherRain.countdownActive && displayCountdown !== null && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FDE047] bg-[#FEFCE8] px-3.5 py-2 text-xs font-semibold text-[#854D0E]">
            <span className="flex items-center gap-2">
              <Timer className="h-4 w-4 shrink-0 animate-pulse text-[#CA8A04]" />
              <span>
                Rain stopped – returning to Weather Mode in {displayCountdown}{" "}
                {displayCountdown === 1 ? "second" : "seconds"}
              </span>
            </span>
            <span className="rounded-full bg-[#FEF08A] px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
              {displayCountdown}s
            </span>
          </div>
        )}

        {!weatherRain.rainSensorConnected && (
          <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              Physical rain gauge disconnected – reconnect gauge or wait for
              hardware telemetry.
            </span>
          </div>
        )}

        {/* Live Weather Card */}
        <LiveWeatherCard
          liveWeather={liveWeather}
          onOpenDetails={() => {
            onClose();
            onOpenWeatherDetails();
          }}
        />

        {/* Physical Rain Gauge Telemetry (always visible when in Rain Mode, or concise standby card in Weather Mode) */}
        {isRainMode ? (
          <LiveRainfallSection
            weatherRain={weatherRain}
            rainfallTodayMm={rainfallTodayMm}
            flowRateLpm={flowRateLpm}
            tankLevelPct={tankLevelPct}
            waterStoredL={waterStoredL}
          />
        ) : (
          <div className="rounded-2xl border border-[#E2EAF3] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                <Radio className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#14213D]">
                  Physical Rain Gauge: Standby
                </p>
                <p className="text-xs text-[#64748B]">
                  No active precipitation above{" "}
                  {weatherRain.rainDetectionThresholdMm.toFixed(1)} mm threshold
                </p>
              </div>
            </div>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                weatherRain.rainSensorConnected
                  ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                  : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              )}
            >
              {weatherRain.rainSensorConnected
                ? "Rain Gauge Online"
                : "Rain Gauge Offline"}
            </span>
          </div>
        )}

        {/* Demo Mode Rain Simulation Controls */}
        {dataMode === "demo" && (
          <DemoGaugeControls
            rainSensorConnected={weatherRain.rainSensorConnected}
            isSimulating={isSimulating}
            onSimulate={onSimulate}
          />
        )}
      </div>
    </div>
  );
}
