"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  MapPin,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Timer,
  Wind,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatTimestampDisplay } from "@/utils/format";
import type { LiveWeatherData, WeatherRainContext } from "@/types/monitoring";

interface DetailedWeatherViewProps {
  liveWeather: LiveWeatherData;
  weatherRain: WeatherRainContext;
  liveCountdownSec: number | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  onBack: () => void;
}

function WeatherConditionIcon({
  code,
  className,
}: {
  code: number;
  className?: string;
}) {
  if (code === 0 || code === 1) {
    return <Sun className={cn("text-[#EAB308]", className)} />;
  }
  if (code === 2) {
    return <CloudSun className={cn("text-[#1683E8]", className)} />;
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) {
    return <CloudRain className={cn("text-[#1683E8]", className)} />;
  }
  return <Cloud className={cn("text-[#64748B]", className)} />;
}

export function DetailedWeatherView({
  liveWeather,
  weatherRain,
  liveCountdownSec,
  isRefreshing,
  onRefresh,
  onBack,
}: DetailedWeatherViewProps) {
  const isRainMode = weatherRain.operationalMode === "rain";
  const displayCountdown =
    liveCountdownSec ?? weatherRain.countdownRemainingSec ?? null;

  const hourly = liveWeather.hourlyForecast ?? [];
  const daily = liveWeather.dailyForecast ?? [];

  const minWeekTemp =
    daily.length > 0 ? Math.min(...daily.map((d) => d.tempMinC)) : 0;
  const maxWeekTemp =
    daily.length > 0 ? Math.max(...daily.map((d) => d.tempMaxC)) : 40;
  const tempSpan = Math.max(1, maxWeekTemp - minWeekTemp);

  return (
    <section
      aria-label="Detailed Weather Dashboard"
      className="space-y-4 pb-4"
    >
      {/* Top Bar: Back Button + Weather Details Title + Live Mode Status + Refresh */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            className="rounded-xl border-[#CFE4FB] bg-white text-[#14213D] hover:bg-[#EAF5FF] hover:text-[#1683E8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#14213D]">
                Weather Details
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                  isRainMode
                    ? "border-[#93C5FD] bg-[#EAF5FF] text-[#1683E8]"
                    : "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                )}
              >
                {isRainMode ? (
                  <CloudRain className="h-3.5 w-3.5" />
                ) : (
                  <CloudSun className="h-3.5 w-3.5" />
                )}
                <span>
                  {isRainMode
                    ? "Rain Mode (Rain Detected)"
                    : "Weather Mode (No Rain)"}
                </span>
              </span>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1 font-medium text-[#1683E8]">
                <MapPin className="h-3.5 w-3.5" />
                {liveWeather.locationLabel}
              </span>
              {liveWeather.lastUpdated && (
                <span>
                  Last Updated:{" "}
                  <strong className="text-[#14213D]">
                    {formatTimestampDisplay(liveWeather.lastUpdated)}
                  </strong>
                </span>
              )}
              <span>Source: Open-Meteo Forecast API</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
            />
            <span>Refresh Weather</span>
          </Button>
        </div>
      </div>

      {/* Preserve Live Mode Transition & 10-Second Countdown Visibility */}
      {weatherRain.countdownActive && displayCountdown !== null && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FDE047] bg-[#FEFCE8] px-3.5 py-1.5 text-xs font-semibold text-[#854D0E]">
          <span className="flex items-center gap-2">
            <Timer className="h-3.5 w-3.5 animate-pulse text-[#CA8A04]" />
            <span>
              Rain stopped – returning to Weather Mode in {displayCountdown}{" "}
              {displayCountdown === 1 ? "second" : "seconds"} (physical rain gauge monitoring active)
            </span>
          </span>
          <span className="rounded-full bg-[#FEF08A] px-2 py-0.5 text-[11px] font-bold tabular-nums">
            {displayCountdown}s
          </span>
        </div>
      )}

      {/* Unavailable Weather API Fallback */}
      {!liveWeather.available ? (
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-[#CA8A04]" />
          <h2 className="mt-3 text-lg font-bold text-[#14213D]">
            Weather data unavailable
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            {liveWeather.error ||
              "Unable to retrieve live forecast readings from the weather API right now."}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="secondary" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button variant="outline" onClick={onBack}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Hero Summary + Detailed Meteorological Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Hero Temperature & Sun Card */}
            <Card className="lg:col-span-5 border-[#CFE4FB] bg-gradient-to-br from-[#EAF5FF] via-[#F4F9FF] to-white p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1683E8]">
                    Current Conditions
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-5xl font-bold tracking-tight text-[#14213D]">
                      {liveWeather.temperatureC?.toFixed(1)}°C
                    </span>
                  </div>
                  <p className="mt-1 text-base font-semibold text-[#1683E8]">
                    {liveWeather.condition}
                  </p>
                </div>

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 border border-[#CFE4FB] shadow-xs">
                  <WeatherConditionIcon
                    code={liveWeather.weatherCode ?? 0}
                    className="h-9 w-9"
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#D8E9FA] pt-3.5 text-xs">
                <div>
                  <p className="text-[#64748B]">Feels Like</p>
                  <p className="mt-0.5 text-sm font-bold text-[#14213D]">
                    {liveWeather.feelsLikeC !== undefined
                      ? `${liveWeather.feelsLikeC.toFixed(1)}°C`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Min / Max</p>
                  <p className="mt-0.5 text-sm font-bold text-[#14213D]">
                    {liveWeather.tempMinC !== undefined &&
                    liveWeather.tempMaxC !== undefined
                      ? `${liveWeather.tempMinC.toFixed(1)}° / ${liveWeather.tempMaxC.toFixed(1)}°`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B] inline-flex items-center gap-1">
                    <Sunrise className="h-3.5 w-3.5 text-[#EAB308]" />
                    Sunrise
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#14213D]">
                    {liveWeather.sunrise ?? "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B] inline-flex items-center gap-1">
                    <Sunset className="h-3.5 w-3.5 text-[#F97316]" />
                    Sunset
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#14213D]">
                    {liveWeather.sunset ?? "N/A"}
                  </p>
                </div>
              </div>
            </Card>

            {/* Right 4 Metric Cards: Humidity, Wind, Pressure, Rain Probability */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Card className="p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">
                    Relative Humidity
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                    <Droplets className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-3xl font-bold text-[#14213D]">
                  {liveWeather.humidityPct ?? "N/A"}%
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Surface atmospheric moisture
                </p>
              </Card>

              <Card className="p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">
                    Wind Speed & Direction
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                    <Wind className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-3xl font-bold text-[#14213D]">
                  {liveWeather.windSpeedKmh !== undefined
                    ? `${liveWeather.windSpeedKmh.toFixed(1)} km/h`
                    : "N/A"}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <Compass className="h-3.5 w-3.5 text-[#1683E8]" />
                  <span>
                    Direction: {liveWeather.windCompass ?? "N/A"} (
                    {liveWeather.windDirectionDeg ?? "--"}°)
                  </span>
                </p>
              </Card>

              <Card className="p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">
                    Atmospheric Pressure
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                    <Gauge className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-3xl font-bold text-[#14213D]">
                  {liveWeather.pressureHpa !== undefined
                    ? `${liveWeather.pressureHpa.toFixed(1)} hPa`
                    : "N/A"}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Surface barometric pressure
                </p>
              </Card>

              <Card className="p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">
                    Rain Probability (Forecast)
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                    <CloudDrizzle className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-3xl font-bold text-[#14213D]">
                  {liveWeather.rainProbabilityPct ?? 0}%
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Forecast only • Rain Mode uses physical rain gauge (&gt;{" "}
                  {weatherRain.rainDetectionThresholdMm} mm)
                </p>
              </Card>
            </div>
          </div>

          {/* Hourly Forecast - Next 24 Hours */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                  <Clock className="h-4 w-4" />
                </span>
                <CardTitle>Hourly Forecast – Next 24 Hours</CardTitle>
              </div>
              <span className="text-xs text-[#64748B]">
                Temperature & precipitation probability
              </span>
            </CardHeader>
            <CardContent>
              {hourly.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">
                  Hourly forecast data unavailable.
                </p>
              ) : (
                <div className="flex gap-2.5 overflow-x-auto pb-2">
                  {hourly.map((h) => (
                    <div
                      key={h.timeIso}
                      className={cn(
                        "flex min-w-[78px] shrink-0 flex-col items-center justify-between gap-1.5 rounded-2xl border px-2.5 py-2.5 text-center",
                        h.hourLabel === "Now"
                          ? "border-[#93C5FD] bg-[#EAF5FF]"
                          : "border-[#E2EAF3] bg-[#F8FBFF]"
                      )}
                    >
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        {h.hourLabel}
                      </span>
                      <WeatherConditionIcon
                        code={h.weatherCode}
                        className="h-5 w-5"
                      />
                      <span className="text-sm font-bold text-[#14213D]">
                        {h.temperatureC.toFixed(0)}°C
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#1683E8]">
                        <Droplets className="h-2.5 w-2.5" />
                        {h.rainProbabilityPct}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bottom 2-Column Row: 7-Day Weather Forecast + Daily Rainfall Forecast (Next 7 Days) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 7-Day Weather Forecast */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <CardTitle>7-Day Weather Forecast</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {daily.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">
                    7-day forecast unavailable.
                  </p>
                ) : (
                  daily.map((day) => {
                    const leftPct =
                      ((day.tempMinC - minWeekTemp) / tempSpan) * 100;
                    const widthPct = Math.max(
                      10,
                      ((day.tempMaxC - day.tempMinC) / tempSpan) * 100
                    );
                    return (
                      <div
                        key={day.date}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E2EAF3] bg-[#F8FBFF]/70 px-3 py-2 text-xs"
                      >
                        <div className="w-24 shrink-0 font-semibold text-[#14213D]">
                          {day.dayLabel}
                        </div>
                        <div className="flex items-center gap-1.5 w-28 shrink-0">
                          <WeatherConditionIcon
                            code={day.weatherCode}
                            className="h-4 w-4 shrink-0"
                          />
                          <span className="truncate text-[11px] text-[#475569]">
                            {day.condition}
                          </span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[150px]">
                          <span className="w-8 text-right text-[11px] font-medium text-[#64748B]">
                            {day.tempMinC.toFixed(0)}°
                          </span>
                          <div className="relative h-1.5 flex-1 rounded-full bg-[#E2EAF3]">
                            <div
                              className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#35A9E8] to-[#1683E8]"
                              style={{
                                left: `${leftPct}%`,
                                width: `${Math.min(100 - leftPct, widthPct)}%`,
                              }}
                            />
                          </div>
                          <span className="w-8 text-[11px] font-bold text-[#14213D]">
                            {day.tempMaxC.toFixed(0)}°
                          </span>
                        </div>
                        <div className="sm:hidden text-[11px] font-bold text-[#14213D]">
                          {day.tempMinC.toFixed(0)}° / {day.tempMaxC.toFixed(0)}°
                        </div>
                        <span className="w-12 text-right text-[11px] font-semibold text-[#1683E8]">
                          {day.rainProbabilityMaxPct}%
                        </span>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Daily Rainfall Forecast - Next 7 Days */}
            <Card className="flex flex-col">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
                    <Thermometer className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle>Daily Rainfall Forecast – Next 7 Days</CardTitle>
                    <p className="text-[11px] text-[#64748B]">
                      Meteorological forecast (separate from physical rain gauge)
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                {daily.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#64748B]">
                    Rainfall forecast unavailable.
                  </p>
                ) : (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={daily}
                        margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid
                          stroke="#E2EAF3"
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="dayLabel"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#64748B", fontSize: 11 }}
                          tickFormatter={(val: string) => val.split(",")[0]}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#64748B", fontSize: 11 }}
                          unit=" mm"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#E2EAF3",
                            borderRadius: "12px",
                            fontSize: "12px",
                          }}
                          formatter={(value: number) => [
                            `${value.toFixed(1)} mm`,
                            "Forecast Rain",
                          ]}
                        />
                        <Bar
                          dataKey="precipitationSumMm"
                          fill="#1683E8"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={42}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </section>
  );
}
