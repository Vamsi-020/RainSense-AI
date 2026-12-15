"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useDashboardQuery, useSettingsQuery } from "@/hooks/useMonitoring";
import { DetailedWeatherView } from "@/components/dashboard/DetailedWeatherView";

export default function WeatherPage() {
  const router = useRouter();
  const { selectedLocation } = useLocationContext();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveCountdownSec, setLiveCountdownSec] = useState<number | null>(null);

  const { data: settingsRes } = useSettingsQuery();
  const baseRefreshMs =
    (settingsRes?.settings.refreshIntervalSec ?? 30) * 1000;

  const { data, isLoading, isError, error, refetch } = useDashboardQuery({
    location: selectedLocation,
    rainRange: "24h",
    tankRange: "7d",
    refetchIntervalMs: baseRefreshMs,
  });

  const countdownActive = data?.weatherRain.countdownActive ?? false;
  const countdownEndsAt = data?.weatherRain.countdownEndsAt ?? null;
  const operationalMode = data?.weatherRain.operationalMode ?? "weather";

  useEffect(() => {
    if (!countdownActive || !countdownEndsAt) return;
    const endMs = new Date(countdownEndsAt).getTime();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endMs - Date.now()) / 1000));
      setLiveCountdownSec(remaining);
      if (remaining === 0) refetch();
    }, 500);
    return () => window.clearInterval(timer);
  }, [countdownActive, countdownEndsAt, refetch]);

  useEffect(() => {
    if (operationalMode !== "rain" || countdownActive) return;
    const poll = window.setInterval(() => {
      refetch();
    }, 3000);
    return () => window.clearInterval(poll);
  }, [operationalMode, countdownActive, refetch]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isError && !data) {
    return (
      <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-sm text-[#B91C1C]">
        {error instanceof Error
          ? error.message
          : "Unable to load live weather telemetry."}
      </div>
    );
  }

  if (isLoading && !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-20 rounded-2xl border border-[#E2EAF3] bg-white/70" />
        <div className="h-44 rounded-2xl border border-[#E2EAF3] bg-white/70" />
        <div className="h-64 rounded-2xl border border-[#E2EAF3] bg-white/70" />
      </div>
    );
  }

  if (!data) return null;

  const displayedCountdown = countdownActive
    ? (liveCountdownSec ?? data.weatherRain.countdownRemainingSec)
    : null;

  return (
    <DetailedWeatherView
      liveWeather={data.liveWeather}
      weatherRain={data.weatherRain}
      liveCountdownSec={displayedCountdown}
      isRefreshing={isRefreshing}
      onRefresh={handleRefresh}
      onBack={() => router.push("/dashboard")}
    />
  );
}
