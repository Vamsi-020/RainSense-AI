"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  CloudRain,
  CloudSun,
  LayoutGrid,
  Sun,
  Wind,
} from "lucide-react";
import { cn } from "@/utils/format";

export type QuickAccessSection = "air" | "rain" | "solar" | "weather";

const STORAGE_KEY = "rainsense-quick-access-collapsed";
const STORAGE_EVENT = "rainsense-qa-storage";

function subscribeCollapsed(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getServerCollapsedSnapshot(): boolean {
  return false;
}

interface QuickAccessMenuProps {
  activeSection?: QuickAccessSection | null;
  onSelectSection?: (section: QuickAccessSection) => void;
}

const ITEMS: Array<{
  id: QuickAccessSection;
  label: string;
  href: string;
  icon: typeof Wind;
  idleIcon: string;
  idleBg: string;
  activeCard: string;
  activeBadge: string;
}> = [
  {
    id: "air",
    label: "Air",
    href: "/air",
    icon: Wind,
    idleIcon: "text-[#1683E8]",
    idleBg: "bg-[#EAF5FF]",
    activeCard:
      "border-[#1683E8] bg-[#EAF5FF] text-[#0F5FB3] ring-1 ring-[#1683E8]/30 shadow-xs",
    activeBadge: "bg-[#1683E8] text-white",
  },
  {
    id: "rain",
    label: "Rain",
    href: "/dashboard",
    icon: CloudRain,
    idleIcon: "text-[#0284C7]",
    idleBg: "bg-[#E0F2FE]",
    activeCard:
      "border-[#35A9E8] bg-[#E0F2FE] text-[#0369A1] ring-1 ring-[#35A9E8]/35 shadow-xs",
    activeBadge: "bg-[#35A9E8] text-white",
  },
  {
    id: "solar",
    label: "Solar",
    href: "/solar",
    icon: Sun,
    idleIcon: "text-[#CA8A04]",
    idleBg: "bg-[#FEF9C3]",
    activeCard:
      "border-[#EAB308] bg-[#FEF9C3] text-[#854D0E] ring-1 ring-[#EAB308]/35 shadow-xs",
    activeBadge: "bg-[#EAB308] text-white",
  },
  {
    id: "weather",
    label: "Weather",
    href: "/weather",
    icon: CloudSun,
    idleIcon: "text-[#16A34A]",
    idleBg: "bg-[#DCFCE7]",
    activeCard:
      "border-[#22C55E] bg-[#DCFCE7] text-[#15803D] ring-1 ring-[#22C55E]/30 shadow-xs",
    activeBadge: "bg-[#22C55E] text-white",
  },
];

function resolveActiveSection(pathname: string): QuickAccessSection | null {
  if (pathname === "/air") return "air";
  if (pathname === "/solar") return "solar";
  if (pathname === "/weather") return "weather";
  if (pathname === "/" || pathname === "/dashboard") return "rain";
  return null;
}

export function QuickAccessMenu({
  activeSection,
  onSelectSection,
}: QuickAccessMenuProps) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    getCollapsedSnapshot,
    getServerCollapsedSnapshot
  );

  const toggleCollapsed = (next: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const currentSection =
    activeSection !== undefined ? activeSection : resolveActiveSection(pathname);

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-[20px] sm:right-[20px] z-40 max-w-[calc(100vw-24px)]">
      <AnimatePresence mode="wait" initial={false}>
        {collapsed ? (
          <motion.button
            key="quick-access-collapsed"
            type="button"
            onClick={() => toggleCollapsed(false)}
            aria-label="Open Quick Access menu"
            title="Open Quick Access menu"
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCE8F6] bg-white/95 text-[#1683E8] shadow-[0_8px_24px_rgba(20,33,61,0.14)] backdrop-blur-md transition-colors hover:border-[#35A9E8] hover:bg-[#EAF5FF] cursor-pointer"
          >
            <LayoutGrid className="h-5 w-5" />
          </motion.button>
        ) : (
          <motion.nav
            key="quick-access-expanded"
            aria-label="Quick Access Menu"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-[240px] sm:w-[246px] rounded-2xl border border-[#E2EAF3] bg-white/95 p-2.5 shadow-[0_12px_32px_rgba(20,33,61,0.14)] backdrop-blur-md"
          >
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Quick Access
              </span>
              <button
                type="button"
                onClick={() => toggleCollapsed(true)}
                aria-label="Hide Quick Access menu"
                title="Collapse Quick Access menu"
                className="flex h-5 w-5 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#EAF5FF] hover:text-[#1683E8] cursor-pointer"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onSelectSection?.(item.id)}
                    className={cn(
                      "group flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-all duration-200",
                      isActive
                        ? item.activeCard
                        : "border-[#E2EAF3] bg-[#F8FBFF] text-[#14213D] hover:-translate-y-0.5 hover:border-[#BAE6FD] hover:bg-white hover:shadow-xs"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors",
                        isActive
                          ? item.activeBadge
                          : `${item.idleBg} ${item.idleIcon}`
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
