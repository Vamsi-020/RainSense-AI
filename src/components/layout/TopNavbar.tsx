"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BarChart3,
  ChevronDown,
  Droplet,
  FileText,
  Home,
  MapPin,
  Menu,
  Radio,
  Settings,
  User,
} from "lucide-react";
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
  const { selectedLocation, setSelectedLocation } = useLocationContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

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
  const thingSpeakConfigured = settingsRes?.settings.thingSpeakConfigured ?? false;

  // Close sidebar on Escape key
  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  const handleLocationChange = (loc: string) => {
    setSelectedLocation(loc);
    updateSettings.mutate({ activeLocation: loc });
  };

  const handleModeToggle = () => {
    const nextMode = requestedMode === "demo" ? "live" : "demo";
    updateSettings.mutate({ mode: nextMode });
    setProfileMenuOpen(false);
  };

  return (
    <>
      <header
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.70)",
          backdropFilter: "blur(14px) saturate(180%)",
          WebkitBackdropFilter: "blur(14px) saturate(180%)",
        }}
        className="sticky top-0 z-50 h-[60px] border-b border-[rgba(226,234,243,0.75)]"
      >
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-2.5 px-3 sm:px-5 lg:px-6">
          {/* FAR LEFT: Hamburger Menu Button (40x40) + Brand Logo (40x40) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? "Close navigation sidebar" : "Open navigation sidebar"}
              aria-expanded={sidebarOpen}
              aria-controls="rainsense-left-sidebar"
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer",
                sidebarOpen
                  ? "border-[#CFE4FB] bg-[#EAF5FF]/85 text-[#1683E8]"
                  : "border-[rgba(226,234,243,0.85)] bg-white/60 text-[#14213D] hover:border-[#35A9E8] hover:bg-[#EAF5FF]/70 hover:text-[#1683E8]"
              )}
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/dashboard"
              onClick={() => setSidebarOpen(false)}
              className="flex shrink-0 items-center gap-2.5 group min-w-0"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#35A9E8] to-[#1683E8] text-white shadow-sm transition-transform group-hover:scale-105">
                <Droplet className="h-5 w-5 fill-white/25" />
              </span>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="truncate max-w-[135px] sm:max-w-none text-sm sm:text-[16px] font-bold tracking-tight text-[#14213D] leading-none">
                  Rainwater Monitoring
                </span>
                <span className="hidden sm:inline text-[11px] font-medium text-[#64748B] tracking-wide leading-none">
                  RainSense AI
                </span>
              </div>
            </Link>
          </div>

          {/* RIGHT: Location Selector + Profile/Settings */}
          <div className="flex items-center gap-2.5">
            {/* Location Selector */}
            <div className="relative flex items-center">
              <MapPin className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#64748B]" />
              <select
                aria-label="Select monitoring location"
                value={selectedLocation}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="h-9 max-w-[125px] sm:max-w-none truncate appearance-none rounded-full border border-[#E2EAF3] bg-white pl-8 pr-7 sm:pr-8 text-xs sm:text-sm font-medium text-[#14213D] shadow-xs transition-colors hover:border-[#35A9E8] focus:border-[#1683E8] focus:outline-none cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#64748B]" />
            </div>

            {/* Profile / Settings Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-label="Account and system settings"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CFE4FB] bg-[#EAF5FF] text-[#1683E8] transition-colors hover:bg-[#D8ECFF] cursor-pointer"
              >
                <User className="h-4 w-4" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E2EAF3] bg-white p-2 shadow-xl z-50">
                  <div className="border-b border-[#E2EAF3] px-3 py-2">
                    <p className="text-xs font-semibold text-[#14213D]">
                      KIET Campus Admin
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      Active Source:{" "}
                      <span className="font-semibold text-[#1683E8] uppercase">
                        {effectiveMode}
                      </span>
                      {requestedMode === "live" && !thingSpeakConfigured && (
                        <span className="block text-[10px] text-[#CA8A04] mt-0.5">
                          Live requested (ThingSpeak not configured)
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="pt-1.5 flex flex-col gap-1">
                    <Link
                      href="/settings"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setSidebarOpen(false);
                      }}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#14213D] hover:bg-[#EAF5FF] hover:text-[#1683E8]"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      System Settings & ThingSpeak
                    </Link>
                    <button
                      type="button"
                      onClick={handleModeToggle}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#14213D] hover:bg-[#EAF5FF] hover:text-[#1683E8] cursor-pointer text-left"
                    >
                      <span>
                        Switch to {requestedMode === "demo" ? "Live" : "Demo"} Mode
                      </span>
                      <span className="rounded-full bg-[#EAF5FF] px-2 py-0.5 text-[10px] font-semibold text-[#1683E8]">
                        {requestedMode === "demo" ? "DEMO" : "LIVE"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Collapsible Left Vertical Sidebar + Overlay Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop Overlay (light mobile overlay; transparent click-away on desktop/tablet so dashboard shines through glass) */}
            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
              className="fixed inset-x-0 top-[60px] bottom-0 z-30 bg-[#14213D]/25 md:bg-transparent"
            />

            {/* Left Slide-In Full Glassmorphism Sidebar */}
            <motion.aside
              id="rainsense-left-sidebar"
              key="sidebar-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              aria-label="Sidebar Navigation"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.25)",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
              }}
              className="fixed top-[60px] bottom-0 left-0 z-40 flex w-64 sm:w-72 flex-col justify-between border-r border-[rgba(255,255,255,0.5)] shadow-[8px_0_32px_rgba(20,33,61,0.12)]"
            >
              <div className="flex flex-col gap-1.5 p-4 overflow-y-auto bg-transparent">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#334155]">
                  Navigation
                </p>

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
                            : "text-[#14213D] hover:bg-[rgba(255,255,255,0.35)] hover:border-[rgba(255,255,255,0.55)] hover:text-[#1683E8] border border-transparent font-medium"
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

              {/* Transparent Glass Footer: Active Site & Mode */}
              <div className="border-t border-[rgba(255,255,255,0.45)] bg-transparent p-4">
                <p className="text-[11px] font-semibold text-[#14213D]">
                  {selectedLocation}
                </p>
                <p className="mt-0.5 text-[11px] text-[#334155]">
                  Telemetry:{" "}
                  <span className="font-semibold text-[#1683E8]">
                    {effectiveMode === "live" ? "Live (ThingSpeak)" : "Demo Mode"}
                  </span>
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
