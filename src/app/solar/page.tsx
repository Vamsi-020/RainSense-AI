"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  BatteryCharging,
  Cpu,
  Gauge,
  Sun,
  Zap,
} from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useDashboardQuery } from "@/hooks/useMonitoring";
import { SectionPageHeader } from "@/components/dashboard/SectionPageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SolarEnergyPage() {
  const { selectedLocation } = useLocationContext();
  const { data } = useDashboardQuery({
    location: selectedLocation,
    rainRange: "24h",
    tankRange: "7d",
  });

  return (
    <div className="space-y-4">
      <SectionPageHeader
        title="Solar Energy Monitoring"
        subtitle="Rooftop photovoltaic generation, voltage, current, and cumulative energy telemetry"
        unreadAlertsCount={data?.unreadAlertsCount ?? 0}
      />

      {/* Explicit Hardware Unavailable Notice — Zero fabricated live solar numbers */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#FEF08A] bg-[#FEFCE8] px-4 py-3 text-xs text-[#854D0E]">
        <div className="flex items-start sm:items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#CA8A04] mt-0.5 sm:mt-0" />
          <span>
            <strong>Solar Inverter / MPPT Not Connected:</strong> Live solar
            telemetry integration is not configured for{" "}
            <strong>{selectedLocation}</strong>. Readings remain unavailable
            until inverter or INA219/PZEM hardware telemetry is connected.
          </span>
        </div>
        <Link
          href="/settings"
          className="shrink-0 rounded-xl border border-[#FDE047] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#854D0E] hover:bg-[#FEF9C3]"
        >
          Hardware Settings
        </Link>
      </div>

      {/* 4 Solar Metric Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border-[#FEF08A] bg-gradient-to-br from-[#FEFCE8] to-white">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Power Generation
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF9C3] text-[#CA8A04]">
                <Sun className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- W</p>
            <p className="text-[11px] font-medium text-[#CA8A04]">
              Inverter telemetry unavailable
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Array Voltage
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF9C3] text-[#CA8A04]">
                <Zap className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- V</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Awaiting voltage sensor
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Array Current
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Gauge className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- A</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Awaiting current sensor
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Energy Production Today
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#16A34A]">
                <BatteryCharging className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- kWh</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              No generation logs recorded
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Integration Placeholder Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF9C3] text-[#CA8A04]">
              <Cpu className="h-4 w-4" />
            </span>
            <CardTitle className="text-sm">
              Solar Pump &amp; Photovoltaic Telemetry Readiness
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#475569]">
          <div className="rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-4 space-y-1.5">
            <p className="font-semibold text-[#14213D]">
              Integration Placeholder
            </p>
            <p className="leading-relaxed">
              This Solar section is wired to{" "}
              <strong className="text-[#14213D]">{selectedLocation}</strong> and
              ready to receive live DC/AC voltage, current, power (W), and
              cumulative energy (kWh) telemetry without modifying existing
              rainwater harvesting APIs.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-4 space-y-1.5">
            <p className="font-semibold text-[#14213D]">
              Connect Hardware Telemetry
            </p>
            <p className="leading-relaxed">
              Configure your solar charge controller or ESP32 power sensor fields
              in ThingSpeak or connect a dedicated inverter API endpoint, then
              enable Live Mode in{" "}
              <Link
                href="/settings"
                className="font-semibold text-[#1683E8] hover:underline"
              >
                Settings
              </Link>
              .
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
