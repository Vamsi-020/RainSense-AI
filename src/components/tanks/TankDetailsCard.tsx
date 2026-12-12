"use client";

import React from "react";
import { Container } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/utils/format";

interface TankDetailsCardProps {
  tankLevelPct: number;
  waterStoredL: number;
  tankCapacityL: number;
  availableCapacityL: number;
}

export function TankDetailsCard({
  tankLevelPct,
  waterStoredL,
  tankCapacityL,
  availableCapacityL,
}: TankDetailsCardProps) {
  const clampedPct = Math.max(0, Math.min(100, tankLevelPct));
  // Tank interior y goes from 28 (top) to 108 (bottom), height = 80
  const waterHeight = (clampedPct / 100) * 76;
  const waterY = 108 - waterHeight;

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#1683E8]">
            <Container className="h-3.5 w-3.5" />
          </span>
          <CardTitle className="text-sm">Tank Details</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 px-4 pb-3 pt-1">
        {/* LEFT: 2D Water Tank SVG Illustration */}
        <div className="shrink-0">
          <svg
            width="90"
            height="106"
            viewBox="0 0 108 128"
            role="img"
            aria-label={`Water tank filled to ${clampedPct}%`}
          >
            <defs>
              <linearGradient id="tankShell" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#CBD5E1" />
                <stop offset="30%" stopColor="#F8FAFC" />
                <stop offset="70%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="tankWaterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="45%" stopColor="#1683E8" />
                <stop offset="100%" stopColor="#0E5DB0" />
              </linearGradient>
              <clipPath id="tankClip">
                <rect x="16" y="28" width="68" height="82" rx="10" />
              </clipPath>
            </defs>

            {/* Right-side external level pipe */}
            <path
              d="M 84 36 L 94 36 L 94 102 L 84 102"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <rect
              x="91"
              y={Math.max(38, waterY)}
              width="6"
              height={Math.max(6, 102 - Math.max(38, waterY))}
              rx="2"
              fill="#35A9E8"
            />

            {/* Tank Cap & Neck */}
            <rect x="37" y="12" width="26" height="8" rx="3" fill="#475569" />
            <ellipse cx="50" cy="24" rx="22" ry="6" fill="#CBD5E1" />

            {/* Translucent Tank Outer Shell */}
            <rect
              x="16"
              y="28"
              width="68"
              height="82"
              rx="10"
              fill="url(#tankShell)"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />

            {/* Dynamic Water Fill */}
            <g clipPath="url(#tankClip)">
              <rect
                x="16"
                y={waterY}
                width="68"
                height={waterHeight + 6}
                fill="url(#tankWaterGrad)"
                className="transition-all duration-700 ease-out"
              />
              {clampedPct > 0 && (
                <ellipse
                  cx="50"
                  cy={waterY}
                  rx="34"
                  ry="5"
                  fill="#7DD3FC"
                  opacity="0.85"
                />
              )}
              {/* Gloss reflection */}
              <rect
                x="24"
                y="32"
                width="8"
                height="72"
                rx="4"
                fill="#FFFFFF"
                opacity="0.28"
              />
            </g>

            {/* Tank Corrugation Lines */}
            <line
              x1="18"
              y1="56"
              x2="82"
              y2="56"
              stroke="#94A3B8"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <line
              x1="18"
              y1="82"
              x2="82"
              y2="82"
              stroke="#94A3B8"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />

            {/* Base shadow */}
            <ellipse cx="50" cy="116" rx="36" ry="5" fill="#CBD5E1" opacity="0.6" />
          </svg>
        </div>

        {/* RIGHT: Level Percentage, Progress Bar, Storage Metrics */}
        <div className="flex flex-1 flex-col gap-2 min-w-0 w-full">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-[#64748B]">Current Level</p>
            <p className="text-xl font-bold tracking-tight text-[#14213D]">
              {clampedPct}%
            </p>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF5FF]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#35A9E8] to-[#1683E8] transition-all duration-700 ease-out"
              style={{ width: `${clampedPct}%` }}
            />
          </div>

          {/* Capacity Breakdown */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <div>
              <p className="text-[10px] font-medium text-[#64748B]">
                Water Stored
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#14213D]">
                {formatNumber(waterStoredL)} L
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium text-[#64748B]">
                Total Capacity
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#14213D]">
                {formatNumber(tankCapacityL)} L
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium text-[#64748B]">
                Available
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1683E8]">
                {formatNumber(availableCapacityL)} L
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
