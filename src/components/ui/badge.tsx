import * as React from "react";
import { cn } from "@/utils/format";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "blue" | "green" | "yellow" | "red" | "neutral";
}

export function Badge({
  className,
  tone = "blue",
  ...props
}: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    blue: "bg-[#EAF5FF] text-[#1683E8] border-[#CDE5FC]",
    green: "bg-[#ECFDF3] text-[#16A34A] border-[#BBF7D0]",
    yellow: "bg-[#FEFCE8] text-[#CA8A04] border-[#FEF08A]",
    red: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    neutral: "bg-[#F8FAFC] text-[#64748B] border-[#E2EAF3]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
