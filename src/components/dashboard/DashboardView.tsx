"use client";

import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useDashboardQuery, useSettingsQuery } from "@/hooks/useMonitoring";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { HarvestingImageCard } from "@/components/dashboard/HarvestingImageCard";
import { MetricCardsRow } from "@/components/metrics/MetricCardsRow";
import { RainfallTrendChart } from "@/components/charts/RainfallTrendChart";
import { TankLevelTrendChart } from "@/components/charts/TankLevelTrendChart";
import { SystemOverviewCard } from "@/components/dashboard/SystemOverviewCard";
import { TankDetailsCard } from "@/components/tanks/TankDetailsCard";
import { InsightsCard } from "@/components/dashboard/InsightsCard";
import type { DashboardPayload, TimeRange } from "@/types/monitoring";

export function DashboardView() {
  const { selectedLocation } = useLocationContext();
  const queryClient = useQueryClient();
  const [rainRange, setRainRange] = useState<TimeRange>("24h");
  const [tankRange, setTankRange] = useState<TimeRange>("7d");
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const { data: settingsRes } = useSettingsQuery();
  const refreshIntervalMs =
    (settingsRes?.settings.refreshIntervalSec ?? 30) * 1000;

  const { data, isLoading, isError } = useDashboardQuery({
    location: selectedLocation,
    rainRange,
    tankRange,
    refetchIntervalMs: refreshIntervalMs,
  });

  const handleManualRefresh = async () => {
    setIsManualRefreshing(true);
    try {
      const qs = new URLSearchParams({
        location: selectedLocation,
        rainRange,
        tankRange,
        refresh: "true",
      });
      const res = await fetch(`/api/dashboard?${qs.toString()}`);
      if (res.ok) {
        const fresh = (await res.json()) as DashboardPayload;
        queryClient.setQueryData(
          ["dashboard", selectedLocation, rainRange, tankRange],
          fresh
        );
      }
    } finally {
      setIsManualRefreshing(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-16 rounded-2xl bg-white/70 border border-[#E2EAF3]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 h-[400px] rounded-2xl bg-white/70 border border-[#E2EAF3]" />
          <div className="lg:col-span-8 space-y-4">
            <div className="h-28 rounded-2xl bg-white/70 border border-[#E2EAF3]" />
            <div className="h-[260px] rounded-2xl bg-white/70 border border-[#E2EAF3]" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="h-44 rounded-2xl bg-white/70 border border-[#E2EAF3]" />
          <div className="h-44 rounded-2xl bg-white/70 border border-[#E2EAF3]" />
          <div className="h-44 rounded-2xl bg-white/70 border border-[#E2EAF3]" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-sm text-[#B91C1C]">
        Unable to load rainwater monitoring telemetry. Please click refresh or check API status.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 lg:h-[calc(100dvh-82px)] lg:min-h-[610px] lg:grid lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-3">
      {/* Header Row */}
      <DashboardHeader
        location={data.location}
        systemStatus={data.systemStatus}
        mode={data.mode}
        requestedMode={data.requestedMode}
        modeNote={data.modeNote}
        lastUpdated={data.lastUpdated}
        isRefreshing={isManualRefreshing}
        onRefresh={handleManualRefresh}
      />

      {/* Primary Upper Grid: Left Image Card + Right (5 Metric Cards + 2 Trend Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch min-h-0">
        <div className="lg:col-span-4 min-h-0">
          <HarvestingImageCard
            tankLevelPct={data.metrics.tankLevelPct}
            waterStoredL={data.metrics.waterStoredL}
          />
        </div>

        <div className="lg:col-span-8 flex flex-col gap-2.5 lg:gap-3 min-h-0">
          <MetricCardsRow
            rainfallTodayMm={data.metrics.rainfallTodayMm}
            rainfallTodayDeltaPct={data.metrics.rainfallTodayDeltaPct}
            totalRainfallMm={data.metrics.totalRainfallMm}
            totalRainfallDeltaPct={data.metrics.totalRainfallDeltaPct}
            tankLevelPct={data.metrics.tankLevelPct}
            waterStoredL={data.metrics.waterStoredL}
            tankCapacityL={data.metrics.tankCapacityL}
            flowRateLpm={data.metrics.flowRateLpm}
            phLevel={data.metrics.phLevel}
            phStatus={data.metrics.phStatus}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
            <RainfallTrendChart
              points={data.rainfallTrend.points}
              range={rainRange}
              onRangeChange={setRainRange}
            />
            <TankLevelTrendChart
              points={data.tankLevelTrend.points}
              range={tankRange}
              onRangeChange={setTankRange}
            />
          </div>
        </div>
      </div>

      {/* Bottom Grid: System Overview + Tank Details + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.4fr_1.4fr] gap-3">
        <SystemOverviewCard overview={data.systemOverview} />
        <TankDetailsCard
          tankLevelPct={data.metrics.tankLevelPct}
          waterStoredL={data.metrics.waterStoredL}
          tankCapacityL={data.metrics.tankCapacityL}
          availableCapacityL={data.metrics.availableCapacityL}
        />
        <InsightsCard insights={data.insights} />
      </div>
    </div>
  );
}
