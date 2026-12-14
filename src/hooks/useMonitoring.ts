"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AlertDTO,
  AnalyticsPoint,
  DashboardPayload,
  SensorNodeDTO,
  SystemSettingsDTO,
  TimeRange,
} from "@/types/monitoring";

export function useDashboardQuery(params: {
  location: string;
  rainRange: TimeRange;
  tankRange: TimeRange;
  refetchIntervalMs?: number;
  initialData?: DashboardPayload;
}) {
  const matchesInitial =
    params.initialData &&
    params.initialData.location === params.location &&
    params.initialData.rainfallTrend.range === params.rainRange &&
    params.initialData.tankLevelTrend.range === params.tankRange;

  return useQuery<DashboardPayload>({
    queryKey: ["dashboard", params.location, params.rainRange, params.tankRange],
    queryFn: async () => {
      const qs = new URLSearchParams({
        location: params.location,
        rainRange: params.rainRange,
        tankRange: params.tankRange,
      });
      const res = await fetch(`/api/dashboard?${qs.toString()}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to load dashboard (${res.status})`);
      }
      return res.json();
    },
    initialData: matchesInitial ? params.initialData : undefined,
    placeholderData: (previousData) => previousData ?? params.initialData,
    retry: 1,
    refetchInterval: params.refetchIntervalMs ?? 30_000,
  });
}

export function useAnalyticsQuery(location: string, days = 30) {
  return useQuery<{
    location: string;
    mode: "demo" | "live";
    summary: {
      dailyRainfallMm: number;
      weeklyRainfallMm: number;
      monthlyRainfallMm: number;
      yearlyRainfallMm: number;
      totalWaterCollectedL: number;
      avgTankLevelPct: number;
      avgFlowRateLpm: number;
      avgPhLevel: number;
    };
    series: AnalyticsPoint[];
  }>({
    queryKey: ["analytics", location, days],
    queryFn: async () => {
      const qs = new URLSearchParams({
        location,
        days: String(days),
      });
      const res = await fetch(`/api/analytics/rainfall?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to load analytics");
      return res.json();
    },
  });
}

export function useSensorsQuery(location?: string) {
  return useQuery<{ sensors: SensorNodeDTO[] }>({
    queryKey: ["sensors", location || "All"],
    queryFn: async () => {
      const qs = location && location !== "All" ? `?location=${encodeURIComponent(location)}` : "";
      const res = await fetch(`/api/sensors${qs}`);
      if (!res.ok) throw new Error("Failed to load sensors");
      return res.json();
    },
  });
}

export function useCreateSensorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<SensorNodeDTO, "id" | "lastUpdated">) => {
      const res = await fetch("/api/sensors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create sensor");
      }
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sensors"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSensorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Omit<SensorNodeDTO, "id">>;
    }) => {
      const res = await fetch(`/api/sensors/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Failed to update sensor");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sensors"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteSensorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/sensors/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete sensor");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sensors"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useAlertsQuery(status?: string) {
  return useQuery<{ alerts: AlertDTO[] }>({
    queryKey: ["alerts", status || "all"],
    queryFn: async () => {
      const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
      const res = await fetch(`/api/alerts${qs}`);
      if (!res.ok) throw new Error("Failed to load alerts");
      return res.json();
    },
  });
}

export function usePatchAlertMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: "acknowledge" | "resolve" | "reopen";
    }) => {
      const res = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed to update alert");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useSettingsQuery() {
  return useQuery<{ settings: SystemSettingsDTO }>({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to load settings");
      return res.json();
    },
  });
}

export function useUpdateSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<SystemSettingsDTO>) => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
