import * as React from "react";
import { cn } from "@/utils/format";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#1683E8] text-white hover:bg-[#1170C9] shadow-sm border border-transparent",
    secondary:
      "bg-[#EAF5FF] text-[#1683E8] hover:bg-[#DCEEFF] border border-[#D2E6FA]",
    outline:
      "bg-white text-[#14213D] hover:bg-[#F4F8FF] border border-[#E2EAF3]",
    ghost: "bg-transparent text-[#64748B] hover:bg-[#EAF5FF] hover:text-[#1683E8]",
    danger: "bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA] border border-[#FCA5A5]",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "h-8 px-3 text-xs rounded-lg",
    md: "h-9 px-4 text-sm rounded-xl",
    icon: "h-9 w-9 rounded-xl",
  };

  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
