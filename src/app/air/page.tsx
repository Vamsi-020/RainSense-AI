"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  Droplets,
  Gauge,
  Info,
  Thermometer,
  Wind,
} from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useDashboardQuery } from "@/hooks/useMonitoring";
import { SectionPageHeader } from "@/components/dashboard/SectionPageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AirQualityPage() {
  const { selectedLocation } = useLocationContext();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, refetch } = useDashboardQuery({
    location: selectedLocation,
    rainRange: "24h",
    tankRange: "7d",
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const weather = data?.liveWeather;

  return (
    <div className="space-y-4">
      <SectionPageHeader
        title="Air Quality Monitoring"
        subtitle="Ambient air particulates (AQI, PM2.5, PM10) and atmospheric conditions"
        unreadAlertsCount={data?.unreadAlertsCount ?? 0}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {/* Explicit Integration Status Notice — No fabricated live AQI/PM sensor data */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#FEF08A] bg-[#FEFCE8] px-4 py-3 text-xs text-[#854D0E]">
        <div className="flex items-start sm:items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#CA8A04] mt-0.5 sm:mt-0" />
          <span>
            <strong>Particulate Sensors Not Connected:</strong> Physical AQI,
            PM2.5, and PM10 hardware nodes (e.g., SDS011 / PMS5003) are not
            paired with ThingSpeak yet. AQI metrics are shown as unavailable;
            temperature and humidity below reflect live Open-Meteo ambient
            readings.
          </span>
        </div>
        <Link
          href="/settings"
          className="shrink-0 rounded-xl border border-[#FDE047] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#854D0E] hover:bg-[#FEF9C3]"
        >
          Configure Sensors
        </Link>
      </div>

      {/* Top Air Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="border-[#CFE4FB] bg-gradient-to-br from-[#EAF5FF] to-white">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Air Quality Index (AQI)
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1683E8] shadow-2xs">
                <Gauge className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">N/A</p>
            <p className="text-[11px] font-medium text-[#CA8A04]">
              Sensor unavailable
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                PM2.5 Concentration
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Wind className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- µg/m³</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Awaiting PM2.5 probe
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                PM10 Concentration
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Activity className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">-- µg/m³</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Awaiting PM10 probe
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Ambient Temperature
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                <Thermometer className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">
              {weather?.available && weather.temperatureC !== undefined
                ? `${weather.temperatureC.toFixed(1)} °C`
                : "Unavailable"}
            </p>
            <p className="text-[11px] font-medium text-[#16A34A]">
              {weather?.available ? "Open-Meteo live feed" : "Weather offline"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Relative Humidity
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#35A9E8]">
                <Droplets className="h-4 w-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-[#14213D]">
              {weather?.available && weather.humidityPct !== undefined
                ? `${weather.humidityPct}%`
                : "Unavailable"}
            </p>
            <p className="text-[11px] font-medium text-[#16A34A]">
              {weather?.available ? "Open-Meteo live feed" : "Weather offline"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sensor Integration Readiness Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
              <Info className="h-4 w-4" />
            </span>
            <CardTitle className="text-sm">
              Air Quality Telemetry Integration Status
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#475569]">
          <div className="rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-3.5">
            <p className="font-semibold text-[#14213D]">1. Particulate Nodes</p>
            <p className="mt-1 leading-relaxed">
              No ESP32 air-quality node is mapped for{" "}
              <strong className="text-[#14213D]">{selectedLocation}</strong> yet.
              Register an air sensor node in the Nodes view once connected.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-3.5">
            <p className="font-semibold text-[#14213D]">
              2. Live Ambient Conditions
            </p>
            <p className="mt-1 leading-relaxed">
              Temperature ({weather?.temperatureC?.toFixed(1) ?? "--"} °C) and
              Humidity ({weather?.humidityPct ?? "--"}%) are synced from{" "}
              <strong className="text-[#14213D]">
                {weather?.locationLabel ?? selectedLocation}
              </strong>
              .
            </p>
          </div>
          <div className="rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-3.5">
            <p className="font-semibold text-[#14213D]">3. Next Setup Step</p>
            <p className="mt-1 leading-relaxed">
              Add AQI/PM2.5/PM10 fields to your ThingSpeak channel or dedicated
              environmental endpoint to enable historical air-quality charts.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
