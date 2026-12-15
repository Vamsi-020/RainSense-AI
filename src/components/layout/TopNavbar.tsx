"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  Bell,
  ChevronDown,
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  Radio,
  Settings,
  X,
} from "lucide-react";
import { QuickAccessMenu } from "@/components/dashboard/QuickAccessMenu";
import { cn } from "@/utils/format";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import {
  useDashboardQuery,
  useSettingsQuery,
  useUpdateSettingsMutation,
} from "@/hooks/useMonitoring";

const SIDEBAR_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/nodes", label: "Nodes", icon: Radio },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

const LOCATIONS = [
  "KIET Campus",
  "Main Academic Block",
  "Hostel Block A",
  "Engineering Wing",
];

export function TopNavbar() {
  const pathname = usePathname();
  const {
    selectedLocation,
    setSelectedLocation,
    sidebarOpen,
    setSidebarOpen,
  } = useLocationContext();

  const { data: dashboard } = useDashboardQuery({
    location: selectedLocation,
    rainRange: "24h",
    tankRange: "7d",
  });
  const { data: settingsRes } = useSettingsQuery();
  const updateSettings = useUpdateSettingsMutation();

  const unreadAlerts = dashboard?.unreadAlertsCount ?? 0;
  const requestedMode = settingsRes?.settings.mode ?? "demo";
  const effectiveMode = dashboard?.mode ?? "demo";
  const thingSpeakConfigured =
    settingsRes?.settings.thingSpeakConfigured ?? false;

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, setSidebarOpen]);

  const handleLocationChange = (loc: string) => {
    setSelectedLocation(loc);
    updateSettings.mutate({ activeLocation: loc });
  };

  const handleModeToggle = () => {
    const nextMode = requestedMode === "demo" ? "live" : "demo";
    updateSettings.mutate({ mode: nextMode });
  };

  const isHeaderFreeMonitorRoute =
    pathname === "/" ||
    pathname === "/dashboard" ||
    pathname === "/air" ||
    pathname === "/solar" ||
    pathname === "/weather";

  return (
    <>
      {/* Admin sub-pages only: lightweight navigation strip (Dashboard/Air/Solar/Weather stay header-free) */}
      {!isHeaderFreeMonitorRoute && (
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 pt-3 sm:px-6 lg:px-7">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#E2EAF3] bg-white px-3 text-xs font-semibold text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] hover:text-[#1683E8] cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-[#1683E8]" />
              <span>Pages</span>
              {unreadAlerts > 0 && (
                <span className="rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                  {unreadAlerts}
                </span>
              )}
            </button>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#CFE4FB] bg-[#EAF5FF] px-3 text-xs font-semibold text-[#1683E8] transition-colors hover:bg-[#1683E8] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#1683E8]" />
            <select
              aria-label="Select monitoring location"
              value={selectedLocation}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="h-9 appearance-none rounded-full border border-[#E2EAF3] bg-white pl-8 pr-8 text-xs font-medium text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] focus:border-[#1683E8] focus:outline-none cursor-pointer"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#64748B]" />
          </div>
        </div>
      )}

      {/* Collapsible Left Vertical Full-Glassmorphism Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-[#14213D]/25 md:bg-[#14213D]/10"
            />

            <motion.aside
              id="rainsense-left-sidebar"
              key="sidebar-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              aria-label="Sidebar Navigation"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.28)",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
              }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 sm:w-72 flex-col justify-between border-r border-[rgba(255,255,255,0.55)] shadow-[8px_0_32px_rgba(20,33,61,0.14)]"
            >
              <div className="flex flex-col gap-1.5 p-4 overflow-y-auto bg-transparent">
                <div className="flex items-center justify-between px-2 pb-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#334155]">
                    Navigation
                  </p>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation sidebar"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-[rgba(255,255,255,0.6)] bg-white/40 text-[#334155] hover:bg-white/70 hover:text-[#14213D] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5 bg-transparent">
                  {SIDEBAR_ITEMS.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href === "/dashboard" && pathname === "/");
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-all",
                          isActive
                            ? "bg-[rgba(22,131,232,0.16)] text-[#0D65C2] border border-[rgba(22,131,232,0.3)] font-semibold shadow-[0_4px_14px_rgba(22,131,232,0.12)]"
                            : "text-[#14213D] hover:bg-[rgba(255,255,255,0.4)] hover:border-[rgba(255,255,255,0.6)] hover:text-[#1683E8] border border-transparent font-medium"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isActive
                                ? "text-[#1683E8]"
                                : "text-[#334155] group-hover:text-[#1683E8]"
                            )}
                          />
                          <span>{item.label}</span>
                        </span>

                        {item.href === "/alerts" && unreadAlerts > 0 && (
                          <span className="rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                            {unreadAlerts}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Glass Footer: Location + Mode Switch */}
              <div className="border-t border-[rgba(255,255,255,0.45)] bg-transparent p-4 space-y-2.5">
                <div>
                  <p className="text-[11px] font-semibold text-[#14213D]">
                    {selectedLocation}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#334155]">
                    Telemetry:{" "}
                    <span className="font-semibold text-[#1683E8]">
                      {effectiveMode === "live"
                        ? "Live (ThingSpeak)"
                        : "Demo Mode"}
                    </span>
                  </p>
                  {requestedMode === "live" && !thingSpeakConfigured && (
                    <p className="mt-0.5 text-[10px] text-[#A16207]">
                      ThingSpeak unconfigured (Demo fallback)
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleModeToggle}
                  className="flex w-full items-center justify-between rounded-xl border border-white/60 bg-white/45 px-3 py-2 text-xs font-medium text-[#14213D] hover:bg-white/75 cursor-pointer"
                >
                  <span>
                    Switch to {requestedMode === "demo" ? "Live" : "Demo"} Mode
                  </span>
                  <span className="rounded-full bg-[#EAF5FF] px-2 py-0.5 text-[10px] font-semibold text-[#1683E8]">
                    {requestedMode === "demo" ? "DEMO" : "LIVE"}
                  </span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Quick Access Menu (persists state via localStorage) */}
      <QuickAccessMenu />
    </>
  );
}
