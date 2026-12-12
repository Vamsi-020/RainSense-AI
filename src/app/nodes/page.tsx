"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Plus, Radio, Search, Trash2 } from "lucide-react";
import { useLocationContext } from "@/components/providers/MonitoringProvider";
import {
  useCreateSensorMutation,
  useDeleteSensorMutation,
  useSensorsQuery,
  useUpdateSensorMutation,
} from "@/hooks/useMonitoring";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SensorModal } from "@/components/sensors/SensorModal";
import { formatTimestampDisplay } from "@/utils/format";
import type { SensorNodeDTO } from "@/types/monitoring";

export default function NodesPage() {
  const { selectedLocation } = useLocationContext();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAllLocations, setShowAllLocations] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSensor, setEditingSensor] = useState<SensorNodeDTO | null>(null);

  const { data, isLoading } = useSensorsQuery(
    showAllLocations ? "All" : selectedLocation
  );
  const createSensor = useCreateSensorMutation();
  const updateSensor = useUpdateSensorMutation();
  const deleteSensor = useDeleteSensorMutation();

  const filteredSensors = useMemo(() => {
    const list = data?.sensors ?? [];
    return list.filter((s) => {
      const matchesSearch =
        !search.trim() ||
        s.nodeId.toLowerCase().includes(search.toLowerCase()) ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.location.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || s.type === typeFilter;
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [data?.sensors, search, typeFilter, statusFilter]);

  const handleSaveSensor = async (
    payload: Omit<SensorNodeDTO, "id" | "lastUpdated">
  ) => {
    if (editingSensor) {
      await updateSensor.mutateAsync({ id: editingSensor.id, patch: payload });
    } else {
      await createSensor.mutateAsync(payload);
    }
    setModalOpen(false);
    setEditingSensor(null);
  };

  const handleDelete = async (sensor: SensorNodeDTO) => {
    if (window.confirm(`Delete sensor ${sensor.name} (${sensor.nodeId})?`)) {
      await deleteSensor.mutateAsync(sensor.id);
    }
  };

  const getStatusTone = (status: SensorNodeDTO["status"]) => {
    if (status === "Offline") return "red";
    if (status === "Warning") return "yellow";
    return "green";
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14213D]">
            IoT Sensor Nodes
          </h1>
          <p className="text-sm text-[#64748B]">
            Manage ESP32 catchment nodes, ThingSpeak field mappings, and live node health.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingSensor(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Sensor
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Node ID, sensor name, or location..."
              className="h-9 w-full rounded-xl border border-[#E2EAF3] bg-[#F8FBFF] pl-9 pr-3 text-sm text-[#14213D] focus:border-[#1683E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by sensor type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 rounded-xl border border-[#E2EAF3] bg-white px-3 text-xs font-medium text-[#14213D] focus:border-[#1683E8] focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="rainfall">Rainfall</option>
              <option value="water_level">Water Level</option>
              <option value="flow">Flow Rate</option>
              <option value="ph">pH Level</option>
              <option value="temperature">Temperature</option>
              <option value="pump">Pump</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-xl border border-[#E2EAF3] bg-white px-3 text-xs font-medium text-[#14213D] focus:border-[#1683E8] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Online">Online</option>
              <option value="Idle">Idle</option>
              <option value="Active">Active</option>
              <option value="Warning">Warning</option>
              <option value="Offline">Offline</option>
            </select>

            <Button
              variant={showAllLocations ? "secondary" : "outline"}
              size="sm"
              onClick={() => setShowAllLocations((v) => !v)}
            >
              {showAllLocations ? "Showing All Locations" : `Only ${selectedLocation}`}
            </Button>
          </div>
        </div>
      </Card>

      {/* Nodes Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2EAF3] bg-[#F8FBFF] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-3">Node ID</th>
                <th className="px-4 py-3">Sensor Name</th>
                <th className="px-4 py-3">Sensor Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Current Reading</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EAF3] text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#64748B]">
                    Loading sensor nodes...
                  </td>
                </tr>
              ) : filteredSensors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#64748B]">
                    No sensor nodes match your current filters.
                  </td>
                </tr>
              ) : (
                filteredSensors.map((sensor) => (
                  <tr
                    key={sensor.id}
                    className="transition-colors hover:bg-[#F4F8FF]/70"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1683E8]">
                      {sensor.nodeId}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#14213D]">
                      <div className="flex items-center gap-2">
                        <Radio className="h-3.5 w-3.5 text-[#35A9E8]" />
                        <span>{sensor.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-xs text-[#475569]">
                      {sensor.type.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569]">
                      {sensor.location}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#14213D]">
                      {sensor.currentReading} {sensor.unit}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={getStatusTone(sensor.status)}>
                        {sensor.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {formatTimestampDisplay(sensor.lastUpdated)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSensor(sensor);
                            setModalOpen(true);
                          }}
                          aria-label={`Edit ${sensor.name}`}
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#EAF5FF] hover:text-[#1683E8] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sensor)}
                          aria-label={`Delete ${sensor.name}`}
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <SensorModal
        key={editingSensor?.id ?? (modalOpen ? "new-sensor" : "closed")}
        open={modalOpen}
        initialSensor={editingSensor}
        defaultLocation={selectedLocation}
        isSubmitting={createSensor.isPending || updateSensor.isPending}
        onClose={() => {
          setModalOpen(false);
          setEditingSensor(null);
        }}
        onSubmit={handleSaveSensor}
      />
    </div>
  );
}
