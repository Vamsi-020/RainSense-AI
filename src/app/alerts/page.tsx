"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  CloudRain,
  Container,
  FlaskConical,
  PowerOff,
  RotateCcw,
  WifiOff,
} from "lucide-react";
import { useAlertsQuery, usePatchAlertMutation } from "@/hooks/useMonitoring";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatTimestampDisplay } from "@/utils/format";
import type { AlertCategory, AlertDTO } from "@/types/monitoring";

const CATEGORY_META: Record<
  AlertCategory,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  heavy_rainfall: { label: "Heavy Rainfall", icon: CloudRain },
  tank_almost_full: { label: "Tank Almost Full", icon: Container },
  low_water_level: { label: "Low Water Level", icon: AlertTriangle },
  sensor_disconnected: { label: "Sensor Disconnected", icon: WifiOff },
  abnormal_ph: { label: "Abnormal pH", icon: FlaskConical },
  pump_malfunction: { label: "Pump Malfunction", icon: PowerOff },
};

export default function AlertsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { data, isLoading } = useAlertsQuery(statusFilter);
  const patchAlert = usePatchAlertMutation();

  const filteredAlerts = useMemo(() => {
    const list = data?.alerts ?? [];
    if (categoryFilter === "all") return list;
    return list.filter((a) => a.category === categoryFilter);
  }, [data?.alerts, categoryFilter]);

  const counts = useMemo(() => {
    const all = data?.alerts ?? [];
    return {
      total: all.length,
      active: all.filter((a) => a.status === "active").length,
      acknowledged: all.filter((a) => a.status === "acknowledged").length,
      resolved: all.filter((a) => a.status === "resolved").length,
    };
  }, [data?.alerts]);

  const severityTone = (sev: AlertDTO["severity"]) => {
    if (sev === "critical") return "red";
    if (sev === "warning") return "yellow";
    return "blue";
  };

  const statusTone = (st: AlertDTO["status"]) => {
    if (st === "resolved") return "green";
    if (st === "acknowledged") return "blue";
    return "red";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14213D]">
            System Alerts & Threshold Events
          </h1>
          <p className="text-sm text-[#64748B]">
            Real-time threshold notifications across rainfall, storage capacity, water quality, and hardware nodes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone="red">{counts.active} Active</Badge>
          <Badge tone="blue">{counts.acknowledged} Acknowledged</Badge>
          <Badge tone="green">{counts.resolved} Resolved</Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] p-1">
            {["all", "active", "acknowledged", "resolved"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#1683E8] text-white shadow-2xs"
                    : "text-[#64748B] hover:text-[#14213D]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by alert category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-xl border border-[#E2EAF3] bg-white px-3 text-xs font-medium text-[#14213D] focus:border-[#1683E8] focus:outline-none"
          >
            <option value="all">All Event Categories</option>
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Alert List */}
      <div className="space-y-3">
        {isLoading ? (
          <Card className="p-8 text-center text-sm text-[#64748B]">
            Loading alerts...
          </Card>
        ) : filteredAlerts.length === 0 ? (
          <Card className="p-8 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#94A3B8]" />
            <p className="mt-2 text-sm font-medium text-[#14213D]">
              No alerts match this filter
            </p>
            <p className="text-xs text-[#64748B]">
              All campus rainwater harvesting subsystems are operating normally.
            </p>
          </Card>
        ) : (
          filteredAlerts.map((alert) => {
            const cat = CATEGORY_META[alert.category] || {
              label: alert.category,
              icon: AlertTriangle,
            };
            const CatIcon = cat.icon;

            return (
              <Card
                key={alert.id}
                className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#1683E8]">
                    <CatIcon className="h-5 w-5" />
                  </span>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#14213D]">
                        {alert.title}
                      </h3>
                      <Badge tone={severityTone(alert.severity)}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <Badge tone={statusTone(alert.status)}>
                        {alert.status}
                      </Badge>
                      <span className="rounded-md bg-[#F8FAFC] border border-[#E2EAF3] px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
                        {cat.label}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {alert.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748B]">
                      <span>
                        Location:{" "}
                        <strong className="text-[#14213D]">{alert.location}</strong>
                      </span>
                      {alert.sensorName && (
                        <span>
                          Node:{" "}
                          <strong className="text-[#14213D]">{alert.sensorName}</strong>
                        </span>
                      )}
                      <span>Triggered: {formatTimestampDisplay(alert.triggeredAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                  {alert.status === "active" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={patchAlert.isPending}
                      onClick={() =>
                        patchAlert.mutate({ id: alert.id, action: "acknowledge" })
                      }
                    >
                      <Check className="h-3.5 w-3.5" />
                      Acknowledge
                    </Button>
                  )}
                  {alert.status !== "resolved" && (
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={patchAlert.isPending}
                      onClick={() =>
                        patchAlert.mutate({ id: alert.id, action: "resolve" })
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </Button>
                  )}
                  {alert.status === "resolved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={patchAlert.isPending}
                      onClick={() =>
                        patchAlert.mutate({ id: alert.id, action: "reopen" })
                      }
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reopen
                    </Button>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
