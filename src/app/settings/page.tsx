"use client";

import React, { useState } from "react";
import { CheckCircle2, Database, Radio, Save, Settings2 } from "lucide-react";
import { useSettingsQuery, useUpdateSettingsMutation } from "@/hooks/useMonitoring";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DataMode, SystemSettingsDTO } from "@/types/monitoring";

function SettingsForm({ initial }: { initial: SystemSettingsDTO }) {
  const { setSelectedLocation } = useLocationContext();
  const updateSettings = useUpdateSettingsMutation();

  const [mode, setMode] = useState<DataMode>(initial.mode);
  const [activeLocation, setActiveLocation] = useState(initial.activeLocation);
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(
    String(initial.refreshIntervalSec)
  );
  const [staleThresholdSec, setStaleThresholdSec] = useState(
    String(initial.staleThresholdSec)
  );
  const [tankCapacityLiters, setTankCapacityLiters] = useState(
    String(initial.tankCapacityLiters)
  );
  const [rainDetectionThresholdMm, setRainDetectionThresholdMm] = useState(
    String(initial.rainDetectionThresholdMm ?? 0.2)
  );
  const [heavyRainThresholdMm, setHeavyRainThresholdMm] = useState(
    String(initial.heavyRainThresholdMm)
  );
  const [lowTankThresholdPct, setLowTankThresholdPct] = useState(
    String(initial.lowTankThresholdPct)
  );
  const [highTankThresholdPct, setHighTankThresholdPct] = useState(
    String(initial.highTankThresholdPct)
  );
  const [safeTankMinPct, setSafeTankMinPct] = useState(
    String(initial.safeTankMinPct)
  );
  const [minPhThreshold, setMinPhThreshold] = useState(
    String(initial.minPhThreshold)
  );
  const [maxPhThreshold, setMaxPhThreshold] = useState(
    String(initial.maxPhThreshold)
  );
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings.mutateAsync({
      mode,
      activeLocation,
      refreshIntervalSec: Number(refreshIntervalSec),
      staleThresholdSec: Number(staleThresholdSec),
      tankCapacityLiters: Number(tankCapacityLiters),
      rainDetectionThresholdMm: Number(rainDetectionThresholdMm),
      heavyRainThresholdMm: Number(heavyRainThresholdMm),
      lowTankThresholdPct: Number(lowTankThresholdPct),
      highTankThresholdPct: Number(highTankThresholdPct),
      safeTankMinPct: Number(safeTankMinPct),
      minPhThreshold: Number(minPhThreshold),
      maxPhThreshold: Number(maxPhThreshold),
    });
    setSelectedLocation(activeLocation);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <form onSubmit={handleSave}>
      <Card>
        <CardHeader className="border-b border-[#E2EAF3] pb-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-[#1683E8]" />
            <CardTitle>Telemetry & Threshold Configuration</CardTitle>
          </div>
          {savedBanner && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-4 w-4" />
              Configuration saved
            </span>
          )}
        </CardHeader>

        <CardContent className="space-y-5 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Operating Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["demo", "live"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold uppercase transition-all cursor-pointer ${
                      mode === m
                        ? "border-[#1683E8] bg-[#EAF5FF] text-[#1683E8]"
                        : "border-[#E2EAF3] bg-white text-[#64748B] hover:border-[#35A9E8]"
                    }`}
                  >
                    {m === "demo" ? "Demo Mode" : "Live (ThingSpeak)"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Default Monitoring Location
              </label>
              <select
                value={activeLocation}
                onChange={(e) => setActiveLocation(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2EAF3] bg-white px-3 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              >
                <option value="KIET Campus">KIET Campus</option>
                <option value="Main Academic Block">Main Academic Block</option>
                <option value="Hostel Block A">Hostel Block A</option>
                <option value="Engineering Wing">Engineering Wing</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Refresh Interval (sec)
              </label>
              <input
                type="number"
                min={5}
                max={3600}
                value={refreshIntervalSec}
                onChange={(e) => setRefreshIntervalSec(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Stale Data Threshold (sec)
              </label>
              <input
                type="number"
                min={30}
                max={86400}
                value={staleThresholdSec}
                onChange={(e) => setStaleThresholdSec(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Tank Capacity (Liters)
              </label>
              <input
                type="number"
                min={100}
                value={tankCapacityLiters}
                onChange={(e) => setTankCapacityLiters(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Rain Trigger Threshold (mm)
              </label>
              <input
                type="number"
                step="0.05"
                min={0.05}
                max={50}
                value={rainDetectionThresholdMm}
                onChange={(e) => setRainDetectionThresholdMm(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Heavy Rainfall Alert (mm)
              </label>
              <input
                type="number"
                step="0.5"
                value={heavyRainThresholdMm}
                onChange={(e) => setHeavyRainThresholdMm(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Safe Tank Minimum (%)
              </label>
              <input
                type="number"
                min={10}
                max={95}
                value={safeTankMinPct}
                onChange={(e) => setSafeTankMinPct(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                High Tank Warning (%)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={highTankThresholdPct}
                onChange={(e) => setHighTankThresholdPct(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Low Tank Alert (%)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={lowTankThresholdPct}
                onChange={(e) => setLowTankThresholdPct(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Min Safe pH
              </label>
              <input
                type="number"
                step="0.1"
                value={minPhThreshold}
                onChange={(e) => setMinPhThreshold(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Max Safe pH
              </label>
              <input
                type="number"
                step="0.1"
                value={maxPhThreshold}
                onChange={(e) => setMaxPhThreshold(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[#E2EAF3]">
            <Button type="submit" disabled={updateSettings.isPending}>
              <Save className="h-4 w-4" />
              {updateSettings.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

export default function SettingsPage() {
  const { data, isLoading } = useSettingsQuery();

  if (isLoading || !data?.settings) {
    return (
      <div className="h-72 rounded-2xl border border-[#E2EAF3] bg-white/70 animate-pulse" />
    );
  }

  const settings = data.settings;

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#14213D]">
          System Settings & IoT Integration
        </h1>
        <p className="text-sm text-[#64748B]">
          Configure Demo/Live telemetry mode, ThingSpeak polling intervals, and alert thresholds.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
              <Radio className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#14213D]">ThingSpeak Cloud API</p>
              <p className="text-xs text-[#64748B]">
                Server-side credentials via env vars
              </p>
            </div>
          </div>
          <Badge tone={settings.thingSpeakConfigured ? "green" : "yellow"}>
            {settings.thingSpeakConfigured ? "Configured" : "Not Configured"}
          </Badge>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#14213D]">PostgreSQL + Prisma</p>
              <p className="text-xs text-[#64748B]">
                Historical telemetry & sensor registry
              </p>
            </div>
          </div>
          <Badge tone={settings.databaseConnected ? "green" : "blue"}>
            {settings.databaseConnected ? "Connected" : "Demo Store Active"}
          </Badge>
        </Card>
      </div>

      <SettingsForm key={settings.mode + settings.activeLocation} initial={settings} />
    </div>
  );
}
