"use client";

import React from "react";
import Image from "next/image";
import { Droplet } from "lucide-react";
import { motion } from "framer-motion";
import { formatNumber } from "@/utils/format";

interface HarvestingImageCardProps {
  tankLevelPct: number;
  waterStoredL: number;
}

export function HarvestingImageCard({
  tankLevelPct,
  waterStoredL,
}: HarvestingImageCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative h-full min-h-[240px] sm:min-h-[280px] lg:min-h-0 overflow-hidden rounded-2xl border border-[#E2EAF3] bg-white shadow-[0_6px_24px_-6px_rgba(20,33,61,0.1)]"
    >
      <Image
        src="/images/rainwater-harvesting.svg"
        alt="Rooftop rainwater harvesting system with gutter pipe pouring into blue storage tank"
        fill
        priority
        className="object-cover"
      />

      {/* Subtle top-edge vignette for floating card legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0F2942]/10 via-transparent to-white/15" />

      {/* Floating White Tank Level Info Card (Upper-Right) */}
      <motion.div
        key={`${tankLevelPct}-${waterStoredL}`}
        initial={{ scale: 0.96, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="absolute right-3 top-3 flex items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-3.5 py-2.5 shadow-[0_10px_28px_rgba(20,33,61,0.14)] backdrop-blur-md"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF5FF] text-[#1683E8]">
          <Droplet className="h-5 w-5 fill-[#35A9E8]/35 text-[#1683E8]" />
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
      </motion.div>
    </motion.div>
  );
}
