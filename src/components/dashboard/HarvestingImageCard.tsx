"use client";

import React from "react";
import Image from "next/image";
import { Droplet } from "lucide-react";
import { formatNumber } from "@/utils/format";

interface HarvestingImageCardProps {
  tankLevelPct: number;
  waterStoredL: number;
  isRainMode?: boolean;
  onOpenRainStatus?: () => void;
}

export function HarvestingImageCard({
  tankLevelPct,
  waterStoredL,
  isRainMode = false,
  onOpenRainStatus,
}: HarvestingImageCardProps) {
  return (
    <div className="relative h-full min-h-[240px] sm:min-h-[300px] lg:min-h-[345px] overflow-hidden rounded-2xl border border-[#E2EAF3] bg-white shadow-[0_6px_24px_-6px_rgba(20,33,61,0.1)]">
      <Image
        src="/images/rainwater-harvesting.svg"
        alt="Rooftop rainwater harvesting system with gutter pipe pouring into blue storage tank"
        fill
        priority
        className="object-cover"
      />

      {/* Subtle top-edge vignette for floating card legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0F2942]/10 via-transparent to-white/15" />

      {/* Floating White Tank Level Info Card (Upper-Right) with Clickable Water-Drop Trigger */}
      <button
        type="button"
        onClick={onOpenRainStatus}
        aria-label="Open Rain Status popup"
        title="Click to open Rain Status & Live Weather"
        className="group absolute right-3 top-3 flex items-center gap-2.5 rounded-2xl border border-white/95 bg-white/95 px-3.5 py-2.5 text-left shadow-[0_10px_28px_rgba(20,33,61,0.14)] backdrop-blur-md transition-all hover:scale-[1.02] hover:border-[#93C5FD] focus:outline-none focus:ring-2 focus:ring-[#1683E8]/40 cursor-pointer"
      >
        <div
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
            isRainMode
              ? "bg-[#1683E8] text-white"
              : "bg-[#EAF5FF] text-[#1683E8] group-hover:bg-[#1683E8] group-hover:text-white"
          }`}
        >
          <Droplet className="h-5 w-5 fill-current opacity-85" />
          {isRainMode && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#22C55E] animate-pulse" />
          )}
        </div>
        <div>
          <p className="text-[11px] font-medium text-[#64748B]">Tank Level</p>
          <p className="text-xl font-bold tracking-tight text-[#14213D] leading-tight">
            {tankLevelPct}%
          </p>
          <p className="text-[11px] font-medium text-[#64748B]">
            ({formatNumber(waterStoredL)} L)
          </p>
        </div>
      </button>
    </div>
  );
}
