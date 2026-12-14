"use client";

import React from "react";
import {
  AlertCircle,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  MapPin,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from "lucide-react";
import { cn, formatTimestampDisplay } from "@/utils/format";
import type { LiveWeatherData } from "@/types/monitoring";

interface LiveWeatherCardProps {
  liveWeather: LiveWeatherData;
  onOpenDetails: () => void;
}

function WeatherBadgeIcon({ code }: { code?: number }) {
  if (code === 0 || code === 1) {
    return <Sun className="h-6 w-6 text-[#EAB308]" />;
  }
  if (code === 2) {
    return <CloudSun className="h-6 w-6 text-[#1683E8]" />;
  }
  if (code !== undefined && ((code >= 51 && code <= 67) || (code >= 80 && code <= 99))) {
    return <CloudRain className="h-6 w-6 text-[#1683E8]" />;
  }
  return <Cloud className="h-6 w-6 text-[#64748B]" />;
}

export function LiveWeatherCard({
  liveWeather,
  onOpenDetails,
}: LiveWeatherCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpenDetails();
    }
  };

  return (
    <section
      role="button"
      tabIndex={0}
      onClick={onOpenDetails}
      onKeyDown={handleKeyDown}
      aria-label="Live Weather Information — click to view detailed weather forecast"
      className="group w-full rounded-2xl border border-[#E2EAF3] bg-white p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(20,33,61,0.06)] transition-all hover:border-[#35A9E8] hover:shadow-[0_10px_28px_-6px_rgba(22,131,232,0.16)] focus:outline-none focus:ring-2 focus:ring-[#1683E8]/40 cursor-pointer"
    >
      {/* FIRST ROW: Heading, Location, Updated, Large Temperature, Condition & Icon, Min/Max, View Details */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#EDF3FA] pb-3.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
            <CloudSun className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#14213D]">
                Live Weather
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FF] px-2.5 py-0.5 text-xs font-medium text-[#14213D]">
                <MapPin className="h-3.5 w-3.5 text-[#1683E8]" />
                {liveWeather.locationLabel}
              </span>
            </div>
            {liveWeather.available && liveWeather.lastUpdated && (
              <p className="mt-0.5 text-xs text-[#64748B]">
                Last updated: {formatTimestampDisplay(liveWeather.lastUpdated)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
          {liveWeather.available ? (
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FBFF]">
                  <WeatherBadgeIcon code={liveWeather.weatherCode} />
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D]">
                    {liveWeather.temperatureC !== undefined
                      ? `${liveWeather.temperatureC.toFixed(1)}°C`
                      : "N/A"}
                  </span>
                  <span className="rounded-lg bg-[#EAF5FF] px-2.5 py-0.5 text-xs font-semibold text-[#1683E8]">
                    {liveWeather.condition ?? "N/A"}
                  </span>
                </div>
              </div>

              <div className="border-l border-[#E2EAF3] pl-4">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Min / Max Temp
                </p>
                <p className="text-sm font-bold text-[#14213D]">
                  {liveWeather.tempMinC !== undefined &&
                  liveWeather.tempMaxC !== undefined
                    ? `${liveWeather.tempMinC.toFixed(1)}° / ${liveWeather.tempMaxC.toFixed(1)}°C`
                    : "N/A"}
                </p>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#CFE4FB] bg-[#EAF5FF] px-3.5 py-2 text-xs font-semibold text-[#1683E8] transition-colors group-hover:bg-[#1683E8] group-hover:text-white cursor-pointer"
          >
            <span>View Weather Details →</span>
          </button>
        </div>
      </div>

      {/* SECOND ROW: Humidity, Wind, Pressure, Rain Probability, Sunrise & Sunset */}
      {!liveWeather.available ? (
        <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-[#FEF08A] bg-[#FEFCE8] px-4 py-2.5 text-xs font-medium text-[#854D0E]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#CA8A04]" />
          <span>
            {liveWeather.error || "Weather data unavailable"} — live weather API did not return readings.
          </span>
        </div>
      ) : (
        <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#35A9E8]">
              <Droplets className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">Humidity</p>
              <p className="text-sm font-bold text-[#14213D]">
                {liveWeather.humidityPct !== undefined
                  ? `${liveWeather.humidityPct}%`
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
              <Wind className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">
                Wind Speed & Dir
              </p>
              <p className="flex flex-wrap items-center gap-x-1 text-sm font-bold text-[#14213D]">
                <span>
                  {liveWeather.windSpeedKmh !== undefined
                    ? `${liveWeather.windSpeedKmh.toFixed(1)} km/h ${liveWeather.windCompass ?? ""}`.trim()
                    : "N/A"}
                </span>
                {liveWeather.windDirectionDeg !== undefined && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#64748B]">
                    <Compass className="h-3 w-3" />
                    {liveWeather.windDirectionDeg}°
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
              <Gauge className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">
                Atmospheric Pressure
              </p>
              <p className="text-sm font-bold text-[#14213D]">
                {liveWeather.pressureHpa !== undefined
                  ? `${liveWeather.pressureHpa.toFixed(1)} hPa`
                  : "N/A"}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-2.5 min-w-0"
            title="Forecast probability is informational only; Rain Mode triggers solely from physical rain gauge readings."
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
              <CloudDrizzle className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">
                Rain Probability
              </p>
              <p className="text-sm font-bold text-[#14213D]">
                {liveWeather.rainProbabilityPct ?? 0}%
              </p>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEFCE8] text-[#EAB308]">
              <Sunrise className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B]">
                Sunrise / Sunset
              </p>
              <p className="flex items-center gap-2 text-sm font-bold text-[#14213D]">
                <span>{liveWeather.sunrise ?? "N/A"}</span>
                <span className="text-[#CBD5E1]">/</span>
                <span className={cn("inline-flex items-center gap-1")}>
                  <Sunset className="h-3.5 w-3.5 text-[#F97316]" />
                  {liveWeather.sunset ?? "N/A"}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
