import { z } from "zod";

export const timeRangeSchema = z.enum(["24h", "7d", "30d"]).default("24h");

export const sensorTypeSchema = z.enum([
  "rainfall",
  "water_level",
  "flow",
  "ph",
  "temperature",
  "pump",
]);

export const sensorStatusSchema = z.enum([
  "Online",
  "Warning",
  "Offline",
  "Idle",
  "Active",
]);

export const createSensorSchema = z.object({
  nodeId: z
    .string()
    .trim()
    .min(2, "Node ID must be at least 2 characters")
    .max(32),
  name: z.string().trim().min(2, "Sensor name is required").max(80),
  type: sensorTypeSchema,
  location: z.string().trim().min(2, "Location is required").max(80),
  currentReading: z.coerce.number().finite(),
  unit: z.string().trim().min(1, "Unit is required").max(16),
  status: sensorStatusSchema.default("Online"),
  thingSpeakField: z.coerce.number().int().min(1).max(8).nullable().optional(),
  minThreshold: z.coerce.number().finite().nullable().optional(),
  maxThreshold: z.coerce.number().finite().nullable().optional(),
});

export const updateSensorSchema = createSensorSchema.partial();

export const patchAlertSchema = z.object({
  action: z.enum(["acknowledge", "resolve", "reopen"]),
});

export const updateSettingsSchema = z.object({
  mode: z.enum(["demo", "live"]).optional(),
  activeLocation: z.string().trim().min(2).max(80).optional(),
  refreshIntervalSec: z.coerce.number().int().min(5).max(3600).optional(),
  staleThresholdSec: z.coerce.number().int().min(30).max(86400).optional(),
  tankCapacityLiters: z.coerce.number().min(100).max(1000000).optional(),
  rainDetectionThresholdMm: z.coerce.number().min(0.05).max(50).optional(),
  heavyRainThresholdMm: z.coerce.number().min(1).max(500).optional(),
  lowTankThresholdPct: z.coerce.number().min(1).max(50).optional(),
  highTankThresholdPct: z.coerce.number().min(50).max(100).optional(),
  minPhThreshold: z.coerce.number().min(0).max(14).optional(),
  maxPhThreshold: z.coerce.number().min(0).max(14).optional(),
  safeTankMinPct: z.coerce.number().min(10).max(95).optional(),
});

export const reportQuerySchema = z.object({
  type: z.enum([
    "daily_rainfall",
    "weekly_rainfall",
    "monthly_rainfall",
    "tank_level",
    "water_collection",
    "sensor_health",
  ]),
  location: z.string().optional(),
  format: z.enum(["json", "csv"]).default("json"),
});

export const createTelemetrySchema = z.object({
  location: z.string().trim().min(2).max(80).default("KIET Campus"),
  rainfallToday: z.coerce.number().min(0).max(500),
  totalRainfall: z.coerce.number().min(0).max(5000).optional(),
  tankLevelPct: z.coerce.number().min(0).max(100),
  tankCapacityL: z.coerce.number().min(100).max(1000000).optional(),
  flowRateLpm: z.coerce.number().min(0).max(1000),
  phLevel: z.coerce.number().min(0).max(14),
  temperatureC: z.coerce.number().min(-20).max(80).default(24.5),
  pumpStatus: z.enum(["Idle", "Running", "Warning", "Fault"]).default("Idle"),
  source: z.enum(["demo", "thingspeak"]).default("demo"),
});

export const simulateRainSchema = z.object({
  location: z.string().trim().min(2).max(80).default("KIET Campus"),
  action: z.enum([
    "start_light_rain",
    "start_heavy_rain",
    "stop_rain",
    "disconnect_sensor",
    "reconnect_sensor",
  ]),
});
