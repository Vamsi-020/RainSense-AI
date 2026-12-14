import type {
  AlertDTO,
  AnalyticsPoint,
  RainfallPoint,
  SensorNodeDTO,
  SystemSettingsDTO,
  TankLevelPoint,
  TimeRange,
} from "@/types/monitoring";
import { isThingSpeakConfigured } from "@/lib/thingspeak/client";
import { isDatabaseConfigured } from "@/lib/database/prisma";

interface LocationSnapshot {
  rainfallTodayMm: number;
  rainfallTodayDeltaPct: number;
  totalRainfallMm: number;
  totalRainfallDeltaPct: number;
  tankLevelPct: number;
  tankCapacityL: number;
  flowRateLpm: number;
  phLevel: number;
  temperatureC: number;
}

interface DemoStoreState {
  settings: SystemSettingsDTO;
  locations: Record<string, LocationSnapshot>;
  sensors: SensorNodeDTO[];
  alerts: AlertDTO[];
  lastUpdated: string;
  refreshCounter: number;
}

const nowIso = () => new Date().toISOString();
const minsAgoIso = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const hoursAgoIso = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

function createInitialState(): DemoStoreState {
  return {
    settings: {
      mode: (process.env.RAINSENSE_MODE === "live" ? "live" : "demo") as "demo" | "live",
      activeLocation: process.env.DEFAULT_LOCATION || "KIET Campus",
      refreshIntervalSec: Number(process.env.RAINSENSE_POLL_INTERVAL_SECONDS || 30),
      staleThresholdSec: Number(process.env.RAINSENSE_STALE_THRESHOLD_SECONDS || 180),
      tankCapacityLiters: Number(process.env.TANK_TOTAL_CAPACITY_LITERS || 3000),
      rainDetectionThresholdMm: 0.2,
      heavyRainThresholdMm: 35,
      lowTankThresholdPct: 20,
      highTankThresholdPct: 90,
      minPhThreshold: 6.2,
      maxPhThreshold: 8.2,
      safeTankMinPct: 60,
      thingSpeakConfigured: isThingSpeakConfigured(),
      databaseConnected: isDatabaseConfigured(),
    },
    locations: {
      "KIET Campus": {
        rainfallTodayMm: 18.6,
        rainfallTodayDeltaPct: 8,
        totalRainfallMm: 112.4,
        totalRainfallDeltaPct: 12,
        tankLevelPct: 72,
        tankCapacityL: 3000,
        flowRateLpm: 45,
        phLevel: 6.8,
        temperatureC: 24.4,
      },
      "Main Academic Block": {
        rainfallTodayMm: 21.2,
        rainfallTodayDeltaPct: 11,
        totalRainfallMm: 126.8,
        totalRainfallDeltaPct: 14,
        tankLevelPct: 81,
        tankCapacityL: 5000,
        flowRateLpm: 52,
        phLevel: 7.1,
        temperatureC: 23.9,
      },
      "Hostel Block A": {
        rainfallTodayMm: 16.4,
        rainfallTodayDeltaPct: 4,
        totalRainfallMm: 98.5,
        totalRainfallDeltaPct: 6,
        tankLevelPct: 64,
        tankCapacityL: 4000,
        flowRateLpm: 38,
        phLevel: 6.9,
        temperatureC: 24.8,
      },
      "Engineering Wing": {
        rainfallTodayMm: 19.8,
        rainfallTodayDeltaPct: 9,
        totalRainfallMm: 118.0,
        totalRainfallDeltaPct: 10,
        tankLevelPct: 77,
        tankCapacityL: 3500,
        flowRateLpm: 49,
        phLevel: 7.0,
        temperatureC: 24.1,
      },
    },
    sensors: [
      {
        id: "sns-1",
        nodeId: "NODE-RF-01",
        name: "Rainfall Sensor",
        type: "rainfall",
        location: "KIET Campus",
        currentReading: 18.6,
        unit: "mm",
        status: "Online",
        thingSpeakField: 1,
        minThreshold: 0,
        maxThreshold: 35,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-2",
        nodeId: "NODE-TK-01",
        name: "Tank Sensor",
        type: "water_level",
        location: "KIET Campus",
        currentReading: 72,
        unit: "%",
        status: "Online",
        thingSpeakField: 2,
        minThreshold: 20,
        maxThreshold: 90,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-3",
        nodeId: "NODE-FL-01",
        name: "Gutter Flow Sensor",
        type: "flow",
        location: "KIET Campus",
        currentReading: 45,
        unit: "L/min",
        status: "Online",
        thingSpeakField: 3,
        minThreshold: 0,
        maxThreshold: 120,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-4",
        nodeId: "NODE-PH-01",
        name: "Water Quality pH Probe",
        type: "ph",
        location: "KIET Campus",
        currentReading: 6.8,
        unit: "pH",
        status: "Online",
        thingSpeakField: 4,
        minThreshold: 6.2,
        maxThreshold: 8.2,
        lastUpdated: minsAgoIso(2),
      },
      {
        id: "sns-5",
        nodeId: "NODE-PM-01",
        name: "Pump Status",
        type: "pump",
        location: "KIET Campus",
        currentReading: 0,
        unit: "state",
        status: "Idle",
        thingSpeakField: 6,
        minThreshold: 0,
        maxThreshold: 1,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-6",
        nodeId: "NODE-TP-01",
        name: "Ambient Temp Sensor",
        type: "temperature",
        location: "KIET Campus",
        currentReading: 24.4,
        unit: "°C",
        status: "Warning",
        thingSpeakField: 5,
        minThreshold: 5,
        maxThreshold: 45,
        lastUpdated: minsAgoIso(4),
      },
      {
        id: "sns-7",
        nodeId: "NODE-RF-02",
        name: "Academic Roof Rain Gauge",
        type: "rainfall",
        location: "Main Academic Block",
        currentReading: 21.2,
        unit: "mm",
        status: "Online",
        thingSpeakField: 1,
        minThreshold: 0,
        maxThreshold: 35,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-8",
        nodeId: "NODE-TK-02",
        name: "Academic Sump Tank Sensor",
        type: "water_level",
        location: "Main Academic Block",
        currentReading: 81,
        unit: "%",
        status: "Online",
        thingSpeakField: 2,
        minThreshold: 20,
        maxThreshold: 90,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-9",
        nodeId: "NODE-PM-02",
        name: "Academic Booster Pump",
        type: "pump",
        location: "Main Academic Block",
        currentReading: 1,
        unit: "state",
        status: "Active",
        thingSpeakField: 6,
        minThreshold: 0,
        maxThreshold: 1,
        lastUpdated: minsAgoIso(1),
      },
      {
        id: "sns-10",
        nodeId: "NODE-TK-03",
        name: "Hostel Tank Ultrasonic",
        type: "water_level",
        location: "Hostel Block A",
        currentReading: 64,
        unit: "%",
        status: "Online",
        thingSpeakField: 2,
        minThreshold: 20,
        maxThreshold: 90,
        lastUpdated: minsAgoIso(2),
      },
      {
        id: "sns-11",
        nodeId: "NODE-RF-04",
        name: "Engineering Rain Gauge",
        type: "rainfall",
        location: "Engineering Wing",
        currentReading: 19.8,
        unit: "mm",
        status: "Online",
        thingSpeakField: 1,
        minThreshold: 0,
        maxThreshold: 35,
        lastUpdated: minsAgoIso(1),
      },
    ],
    alerts: [
      {
        id: "alt-1",
        location: "KIET Campus",
        sensorNodeId: "sns-1",
        sensorName: "Rainfall Sensor",
        category: "heavy_rainfall",
        severity: "warning",
        title: "Moderate-to-Heavy Rainfall Surge",
        description:
          "Catchment inflow rate rose to 45 L/min following sustained roof runoff across KIET Campus.",
        status: "active",
        triggeredAt: minsAgoIso(18),
      },
      {
        id: "alt-2",
        location: "Main Academic Block",
        sensorNodeId: "sns-8",
        sensorName: "Academic Sump Tank Sensor",
        category: "tank_almost_full",
        severity: "warning",
        title: "Tank Approaching High Capacity",
        description:
          "Main Academic Block storage reached 81% (4,050 / 5,000 L). Automated bypass valve on standby.",
        status: "active",
        triggeredAt: hoursAgoIso(1),
      },
      {
        id: "alt-3",
        location: "KIET Campus",
        sensorNodeId: "sns-6",
        sensorName: "Ambient Temp Sensor",
        category: "sensor_disconnected",
        severity: "info",
        title: "Telemetry Delay Observed",
        description:
          "Ambient Temp Sensor (NODE-TP-01) experienced a minor packet delay before re-syncing.",
        status: "acknowledged",
        triggeredAt: hoursAgoIso(3),
        acknowledgedAt: hoursAgoIso(2),
      },
      {
        id: "alt-4",
        location: "Hostel Block A",
        sensorNodeId: "sns-10",
        sensorName: "Hostel Tank Ultrasonic",
        category: "low_water_level",
        severity: "info",
        title: "Reserve Level Restored",
        description:
          "Hostel Block A tank recovered from 42% to 64% after afternoon rainfall harvest.",
        status: "resolved",
        triggeredAt: hoursAgoIso(12),
        acknowledgedAt: hoursAgoIso(10),
        resolvedAt: hoursAgoIso(6),
      },
      {
        id: "alt-5",
        location: "KIET Campus",
        sensorNodeId: "sns-4",
        sensorName: "Water Quality pH Probe",
        category: "abnormal_ph",
        severity: "critical",
        title: "First-Flush Acidity Spike Cleared",
        description:
          "Initial roof runoff briefly dipped to pH 5.9; first-flush diverter isolated sample and pH stabilized at 6.8.",
        status: "resolved",
        triggeredAt: hoursAgoIso(22),
        acknowledgedAt: hoursAgoIso(21),
        resolvedAt: hoursAgoIso(19),
      },
    ],
    lastUpdated: nowIso(),
    refreshCounter: 0,
  };
}

const globalForDemo = globalThis as unknown as {
  rainSenseDemoStore: DemoStoreState | undefined;
};

export function getDemoStore(): DemoStoreState {
  if (!globalForDemo.rainSenseDemoStore) {
    globalForDemo.rainSenseDemoStore = createInitialState();
  }
  return globalForDemo.rainSenseDemoStore;
}

export function simulateDemoRefresh(locationName?: string): void {
  const store = getDemoStore();
  store.refreshCounter += 1;
  const now = new Date().toISOString();
  store.lastUpdated = now;

  const targetLoc = locationName || store.settings.activeLocation;
  const snap = store.locations[targetLoc];
  if (snap) {
    // Gentle deterministic-feeling oscillation around realistic demo baseline
    const delta = Math.sin(store.refreshCounter * 1.1) * 0.4;
    snap.rainfallTodayMm = Number(
      Math.max(12.0, Math.min(28.0, snap.rainfallTodayMm + delta)).toFixed(1)
    );
    snap.flowRateLpm = Math.round(
      Math.max(28, Math.min(64, snap.flowRateLpm + Math.cos(store.refreshCounter) * 2))
    );
    snap.phLevel = Number(
      Math.max(6.5, Math.min(7.3, snap.phLevel + Math.sin(store.refreshCounter * 0.7) * 0.1)).toFixed(1)
    );
  }

  // Refresh sensor timestamps for active location
  store.sensors = store.sensors.map((sensor) => {
    if (sensor.location !== targetLoc) return sensor;
    if (sensor.status === "Offline") return sensor;

    let updatedReading = sensor.currentReading;
    if (snap) {
      if (sensor.type === "rainfall") updatedReading = snap.rainfallTodayMm;
      if (sensor.type === "water_level") updatedReading = snap.tankLevelPct;
      if (sensor.type === "flow") updatedReading = snap.flowRateLpm;
      if (sensor.type === "ph") updatedReading = snap.phLevel;
      if (sensor.type === "temperature") updatedReading = snap.temperatureC;
    }

    return {
      ...sensor,
      currentReading: updatedReading,
      lastUpdated: now,
    };
  });
}

export function buildDemoRainfallTrend(
  range: TimeRange,
  currentRainfallMm: number
): RainfallPoint[] {
  if (range === "24h") {
    const basePoints = [
      { label: "12AM", factor: 0.37 },
      { label: "3AM", factor: 0.48 },
      { label: "6AM", factor: 0.54 },
      { label: "9AM", factor: 0.51 },
      { label: "12PM", factor: 0.89 },
      { label: "3PM", factor: 0.74 },
      { label: "6PM", factor: 0.82 },
      { label: "9PM", factor: 0.65 },
      { label: "12AM ", factor: 1.0 },
    ];
    return basePoints.map((pt, idx) => ({
      label: pt.label.trim(),
      timestamp: new Date(Date.now() - (8 - idx) * 3 * 3_600_000).toISOString(),
      rainfallMm:
        idx === basePoints.length - 1
          ? currentRainfallMm
          : Number((currentRainfallMm * pt.factor).toFixed(1)),
    }));
  }

  if (range === "7d") {
    const factors = [0.62, 0.85, 0.71, 1.15, 0.94, 0.78, 1.0];
    return factors.map((f, i) => {
      const d = new Date(Date.now() - (6 - i) * 86_400_000);
      return {
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        timestamp: d.toISOString(),
        rainfallMm:
          i === factors.length - 1
            ? currentRainfallMm
            : Number((currentRainfallMm * f).toFixed(1)),
      };
    });
  }

  // 30d
  const points: RainfallPoint[] = [];
  for (let i = 29; i >= 0; i -= 2) {
    const d = new Date(Date.now() - i * 86_400_000);
    const wave = 0.65 + 0.45 * Math.sin(i * 0.45) + 0.15 * Math.cos(i * 0.9);
    points.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      timestamp: d.toISOString(),
      rainfallMm:
        i <= 1
          ? currentRainfallMm
          : Number(Math.max(2.4, currentRainfallMm * wave).toFixed(1)),
    });
  }
  return points;
}

export function buildDemoTankTrend(
  range: TimeRange,
  currentPct: number,
  capacityL: number
): TankLevelPoint[] {
  if (range === "24h") {
    const offsets = [-6, -5, -4, -3, -2, -1, 0, -1, 0];
    const labels = ["12AM", "3AM", "6AM", "9AM", "12PM", "3PM", "6PM", "9PM", "Now"];
    return offsets.map((off, idx) => {
      const pct = Math.max(5, Math.min(100, currentPct + off));
      return {
        label: labels[idx],
        timestamp: new Date(Date.now() - (8 - idx) * 3 * 3_600_000).toISOString(),
        levelPct: pct,
        waterStoredL: Math.round((pct / 100) * capacityL),
      };
    });
  }

  if (range === "7d") {
    const offsets = [-4, 1, -2, 5, 3, 9, 2, 0];
    return offsets.map((off, idx) => {
      const d = new Date(Date.now() - (offsets.length - 1 - idx) * 86_400_000);
      const pct = Math.max(5, Math.min(100, currentPct + off));
      return {
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        timestamp: d.toISOString(),
        levelPct: idx === offsets.length - 1 ? currentPct : pct,
        waterStoredL: Math.round(((idx === offsets.length - 1 ? currentPct : pct) / 100) * capacityL),
      };
    });
  }

  // 30d
  const points: TankLevelPoint[] = [];
  for (let i = 28; i >= 0; i -= 2) {
    const d = new Date(Date.now() - i * 86_400_000);
    const pct =
      i === 0
        ? currentPct
        : Math.max(
            20,
            Math.min(95, Math.round(currentPct - 6 + Math.sin(i * 0.35) * 11))
          );
    points.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      timestamp: d.toISOString(),
      levelPct: pct,
      waterStoredL: Math.round((pct / 100) * capacityL),
    });
  }
  return points;
}

export function buildDemoAnalyticsSeries(
  days = 30,
  snapshot: LocationSnapshot
): AnalyticsPoint[] {
  const points: AnalyticsPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86_400_000);
    const rainFactor = 0.55 + 0.65 * Math.abs(Math.sin(i * 0.42 + 0.5));
    const rainfallMm =
      i === 0 ? snapshot.rainfallTodayMm : Number((snapshot.rainfallTodayMm * rainFactor).toFixed(1));
    const waterCollectedL = Math.round(rainfallMm * 145);
    const tankLevelPct =
      i === 0
        ? snapshot.tankLevelPct
        : Math.max(32, Math.min(94, Math.round(snapshot.tankLevelPct + Math.sin(i * 0.38) * 14)));
    const flowRateLpm =
      i === 0
        ? snapshot.flowRateLpm
        : Math.max(12, Math.round(snapshot.flowRateLpm * (0.65 + 0.45 * Math.cos(i * 0.5))));
    const phLevel =
      i === 0
        ? snapshot.phLevel
        : Number((snapshot.phLevel + Math.sin(i * 0.6) * 0.25).toFixed(1));

    points.push({
      date: d.toISOString().slice(0, 10),
      rainfallMm,
      waterCollectedL,
      tankLevelPct,
      flowRateLpm,
      phLevel,
    });
  }
  return points;
}
