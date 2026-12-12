"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SensorNodeDTO, SensorStatus, SensorType } from "@/types/monitoring";

interface SensorModalProps {
  open: boolean;
  initialSensor?: SensorNodeDTO | null;
  defaultLocation: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<SensorNodeDTO, "id" | "lastUpdated">) => void;
}

const SENSOR_TYPES: Array<{ value: SensorType; label: string; defaultUnit: string }> = [
  { value: "rainfall", label: "Rainfall Sensor", defaultUnit: "mm" },
  { value: "water_level", label: "Water Level Sensor", defaultUnit: "%" },
  { value: "flow", label: "Flow Sensor", defaultUnit: "L/min" },
  { value: "ph", label: "pH Sensor", defaultUnit: "pH" },
  { value: "temperature", label: "Temperature Sensor", defaultUnit: "°C" },
  { value: "pump", label: "Pump Controller", defaultUnit: "state" },
];

const LOCATIONS = [
  "KIET Campus",
  "Main Academic Block",
  "Hostel Block A",
  "Engineering Wing",
];

const STATUSES: SensorStatus[] = ["Online", "Idle", "Active", "Warning", "Offline"];

export function SensorModal({
  open,
  initialSensor,
  defaultLocation,
  isSubmitting,
  onClose,
  onSubmit,
}: SensorModalProps) {
  const [nodeId, setNodeId] = useState(
    () => initialSensor?.nodeId ?? "NODE-RF-05"
  );
  const [name, setName] = useState(() => initialSensor?.name ?? "");
  const [type, setType] = useState<SensorType>(
    () => initialSensor?.type ?? "rainfall"
  );
  const [location, setLocation] = useState(
    () => initialSensor?.location ?? defaultLocation
  );
  const [currentReading, setCurrentReading] = useState(() =>
    initialSensor ? String(initialSensor.currentReading) : "0"
  );
  const [unit, setUnit] = useState(() => initialSensor?.unit ?? "mm");
  const [status, setStatus] = useState<SensorStatus>(
    () => initialSensor?.status ?? "Online"
  );
  const [thingSpeakField, setThingSpeakField] = useState(() =>
    initialSensor?.thingSpeakField ? String(initialSensor.thingSpeakField) : "1"
  );

  if (!open) return null;

  const handleTypeChange = (nextType: SensorType) => {
    setType(nextType);
    const meta = SENSOR_TYPES.find((t) => t.value === nextType);
    if (meta && !initialSensor) {
      setUnit(meta.defaultUnit);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      nodeId: nodeId.trim(),
      name: name.trim(),
      type,
      location,
      currentReading: Number(currentReading) || 0,
      unit: unit.trim() || "unit",
      status,
      thingSpeakField: thingSpeakField ? Number(thingSpeakField) : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/35 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2EAF3] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2EAF3] pb-3">
          <h2 className="text-lg font-bold text-[#14213D]">
            {initialSensor ? "Edit Sensor Node" : "Add New Sensor Node"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#EAF5FF] hover:text-[#1683E8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Node ID
              </label>
              <input
                required
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                placeholder="NODE-RF-05"
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Sensor Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rooftop Rain Gauge"
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Sensor Type
              </label>
              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value as SensorType)}
                className="w-full rounded-xl border border-[#E2EAF3] bg-white px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              >
                {SENSOR_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] bg-white px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Current Reading
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={currentReading}
                onChange={(e) => setCurrentReading(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Unit
              </label>
              <input
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SensorStatus)}
                className="w-full rounded-xl border border-[#E2EAF3] bg-white px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1">
              ThingSpeak Field Mapping (1-8, optional)
            </label>
            <input
              type="number"
              min={1}
              max={8}
              value={thingSpeakField}
              onChange={(e) => setThingSpeakField(e.target.value)}
              placeholder="1"
              className="w-full rounded-xl border border-[#E2EAF3] px-3 py-2 text-sm text-[#14213D] focus:border-[#1683E8] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E2EAF3]">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : initialSensor
                  ? "Save Changes"
                  : "Add Sensor"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
