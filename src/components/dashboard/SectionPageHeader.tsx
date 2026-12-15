"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  LayoutGrid,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { useUpdateSettingsMutation } from "@/hooks/useMonitoring";
import { cn } from "@/utils/format";

const LOCATIONS = [
  "KIET Campus",
  "Main Academic Block",
  "Hostel Block A",
  "Engineering Wing",
];

interface SectionPageHeaderProps {
  title: string;
  subtitle: string;
  unreadAlertsCount?: number;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export function SectionPageHeader({
  title,
  subtitle,
  unreadAlertsCount = 0,
  isRefreshing = false,
  onRefresh,
}: SectionPageHeaderProps) {
  const { selectedLocation, setSelectedLocation, setSidebarOpen } =
    useLocationContext();
  const updateSettings = useUpdateSettingsMutation();

  const handleLocationChange = (nextLoc: string) => {
    setSelectedLocation(nextLoc);
    updateSettings.mutate({ activeLocation: nextLoc });
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="relative inline-flex items-center">
          <MapPin className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#1683E8]" />
          <select
            aria-label="Select monitoring location"
            value={selectedLocation}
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

        <h1 className="mt-0.5 text-[22px] sm:text-[26px] font-bold tracking-tight text-[#14213D] leading-tight">
          {title}
        </h1>
        <p className="mt-0.5 text-xs sm:text-[13px] text-[#64748B] leading-snug">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#CFE4FB] bg-white px-3 py-0.5 text-[11px] font-semibold text-[#1683E8] shadow-xs transition-colors hover:bg-[#EAF5FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Rainwater Monitoring</span>
        </Link>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh telemetry"
            className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#E2EAF3] bg-white px-3 py-0.5 text-[11px] font-semibold text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] hover:text-[#1683E8] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={cn(
                "h-3 w-3 text-[#1683E8]",
                isRefreshing && "animate-spin"
              )}
            />
            <span>Refresh</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation sidebar"
          className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-[#E2EAF3] bg-white text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] hover:text-[#1683E8] cursor-pointer"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#EF4444]" />
          )}
        </button>
      </div>
    </div>
  );
}
