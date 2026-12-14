"use client";

import React from "react";
import { CloudRain, Power, Radio, Square } from "lucide-react";
import { cn } from "@/utils/format";

interface DemoGaugeControlsProps {
  rainSensorConnected: boolean;
  isSimulating: boolean;
  onSimulate: (
    action:
      | "start_light_rain"
      | "start_heavy_rain"
      | "stop_rain"
      | "disconnect_sensor"
      | "reconnect_sensor"
  ) => void;
}

export function DemoGaugeControls({
  rainSensorConnected,
  isSimulating,
  onSimulate,
}: DemoGaugeControlsProps) {
  return (
    <section
      aria-label="Demo Rain Gauge Controls"
      className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#E2EAF3] bg-[#F8FBFF] px-4 py-3 shadow-[0_2px_10px_-4px_rgba(20,33,61,0.04)]"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
          <Radio className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-[#14213D]">
            Demo Rain Gauge Controls
          </p>
          <p className="text-[11px] text-[#64748B]">
            Simulate physical ESP32 rain gauge readings in Demo Mode
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isSimulating}
          onClick={() => onSimulate("start_light_rain")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE4FB] bg-[#EAF5FF] px-3 py-1.5 text-xs font-semibold text-[#1683E8] transition-colors hover:bg-[#DCEEFF] disabled:opacity-50 cursor-pointer"
        >
          <CloudRain className="h-3.5 w-3.5" />
          Simulate Rain
        </button>

        <button
          type="button"
          disabled={isSimulating}
          onClick={() => onSimulate("start_heavy_rain")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-transparent bg-[#1683E8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1170C9] disabled:opacity-50 cursor-pointer"
        >
          <CloudRain className="h-3.5 w-3.5" />
          Heavy Rain
        </button>

        <button
          type="button"
          disabled={isSimulating}
          onClick={() => onSimulate("stop_rain")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2EAF3] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9] disabled:opacity-50 cursor-pointer"
        >
          <Square className="h-3 w-3" />
          Stop Rain
        </button>

        <button
          type="button"
          disabled={isSimulating}
          onClick={() =>
            onSimulate(
              rainSensorConnected ? "disconnect_sensor" : "reconnect_sensor"
            )
          }
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer",
            rainSensorConnected
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]"
              : "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]"
          )}
        >
          <Power className="h-3.5 w-3.5" />
          {rainSensorConnected ? "Disconnect Gauge" : "Reconnect Gauge"}
        </button>
      </div>
    </section>
  );
}
