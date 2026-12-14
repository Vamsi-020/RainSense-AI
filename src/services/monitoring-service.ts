import { checkDatabaseHealth, prisma } from "@/lib/database/prisma";
import {
  fetchThingSpeakFeeds,
  isThingSpeakConfigured,
} from "@/lib/thingspeak/client";
import { fetchLiveWeather } from "@/lib/weather/client";
import {
  calculateSystemOverview,
  evaluatePhStatus,
  generateInsights,
  isSensorStale,
} from "@/lib/calculations/health";
import {
  buildDemoAnalyticsSeries,
  buildDemoRainfallTrend,
  buildDemoTankTrend,
  getDemoStore,
  simulateDemoRefresh,
} from "@/services/demo-store";
import {
  evaluateModeTransition,
  getLocationModeState,
  setDemoRainInput,
} from "@/services/mode-state";
import type {
  AlertDTO,
  AnalyticsPoint,
  DashboardPayload,
  SensorNodeDTO,
  SystemSettingsDTO,
  TimeRange,
} from "@/types/monitoring";

/**
 * Helper to execute a Prisma query safely; returns null if DB is unreachable or not configured.
 */
async function withDb<T>(fn: () => Promise<T>): Promise<T | null> {
  if (!prisma) return null;
  try {
    return await fn();
  } catch (err) {
    console.warn("[RainSense DB Fallback]", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function getSystemSettings(): Promise<SystemSettingsDTO> {
  const store = getDemoStore();
  const dbHealthy = await checkDatabaseHealth();
  const dbSettings = dbHealthy
    ? await withDb(async () => {
        if (!prisma) return null;
        return prisma.systemSetting.findUnique({ where: { id: "default" } });
      })
    : null;

  if (dbSettings) {
    return {
      mode: dbSettings.mode === "live" ? "live" : "demo",
      activeLocation: dbSettings.activeLocation,
      refreshIntervalSec: dbSettings.refreshIntervalSec,
      staleThresholdSec: dbSettings.staleThresholdSec,
      tankCapacityLiters: dbSettings.tankCapacityLiters,
      rainDetectionThresholdMm: dbSettings.rainDetectionThresholdMm,
      heavyRainThresholdMm: dbSettings.heavyRainThresholdMm,
      lowTankThresholdPct: dbSettings.lowTankThresholdPct,
      highTankThresholdPct: dbSettings.highTankThresholdPct,
      minPhThreshold: dbSettings.minPhThreshold,
      maxPhThreshold: dbSettings.maxPhThreshold,
      safeTankMinPct: dbSettings.safeTankMinPct,
      thingSpeakConfigured: isThingSpeakConfigured(),
      databaseConnected: true,
    };
  }

  return {
    ...store.settings,
    thingSpeakConfigured: isThingSpeakConfigured(),
    databaseConnected: dbHealthy,
  };
}

export async function updateSystemSettings(
  patch: Partial<SystemSettingsDTO>
): Promise<SystemSettingsDTO> {
  const store = getDemoStore();
  store.settings = {
    ...store.settings,
    ...patch,
    thingSpeakConfigured: isThingSpeakConfigured(),
  };

  // Sync updated tank capacity to the active location snapshot in Demo Store
  if (patch.tankCapacityLiters !== undefined) {
    const loc = store.locations[store.settings.activeLocation];
    if (loc) {
      loc.tankCapacityL = patch.tankCapacityLiters;
    }
  }

  await withDb(async () => {
    if (!prisma) return null;
    return prisma.systemSetting.upsert({
      where: { id: "default" },
      update: {
        mode: store.settings.mode,
        activeLocation: store.settings.activeLocation,
        refreshIntervalSec: store.settings.refreshIntervalSec,
        staleThresholdSec: store.settings.staleThresholdSec,
        tankCapacityLiters: store.settings.tankCapacityLiters,
        rainDetectionThresholdMm: store.settings.rainDetectionThresholdMm,
        heavyRainThresholdMm: store.settings.heavyRainThresholdMm,
        lowTankThresholdPct: store.settings.lowTankThresholdPct,
        highTankThresholdPct: store.settings.highTankThresholdPct,
        minPhThreshold: store.settings.minPhThreshold,
        maxPhThreshold: store.settings.maxPhThreshold,
        safeTankMinPct: store.settings.safeTankMinPct,
      },
      create: {
        id: "default",
        mode: store.settings.mode,
        activeLocation: store.settings.activeLocation,
        refreshIntervalSec: store.settings.refreshIntervalSec,
        staleThresholdSec: store.settings.staleThresholdSec,
        tankCapacityLiters: store.settings.tankCapacityLiters,
        rainDetectionThresholdMm: store.settings.rainDetectionThresholdMm,
        heavyRainThresholdMm: store.settings.heavyRainThresholdMm,
        lowTankThresholdPct: store.settings.lowTankThresholdPct,
        highTankThresholdPct: store.settings.highTankThresholdPct,
        minPhThreshold: store.settings.minPhThreshold,
        maxPhThreshold: store.settings.maxPhThreshold,
        safeTankMinPct: store.settings.safeTankMinPct,
      },
    });
  });

  return getSystemSettings();
}

export async function listSensors(locationFilter?: string): Promise<SensorNodeDTO[]> {
  const store = getDemoStore();
  const dbSensors = await withDb(async () => {
    if (!prisma) return null;
    const rows = await prisma.sensorNode.findMany({
      include: { location: true },
      orderBy: { nodeId: "asc" },
    });
    if (rows.length === 0) return null;
    return rows.map((r) => ({
      id: r.id,
      nodeId: r.nodeId,
      name: r.name,
      type: r.type as SensorNodeDTO["type"],
      location: r.location.name,
      currentReading: r.currentReading,
      unit: r.unit,
      status: r.status as SensorNodeDTO["status"],
      thingSpeakField: r.thingSpeakField,
      minThreshold: r.minThreshold,
      maxThreshold: r.maxThreshold,
      lastUpdated: r.lastUpdated.toISOString(),
    }));
  });

  const allSensors = dbSensors ?? store.sensors;
  if (!locationFilter || locationFilter === "All") return allSensors;
  return allSensors.filter((s) => s.location === locationFilter);
}

export async function createSensor(
  input: Omit<SensorNodeDTO, "id" | "lastUpdated">
): Promise<SensorNodeDTO> {
  const store = getDemoStore();
  const now = new Date().toISOString();

  const dbCreated = await withDb(async () => {
    if (!prisma) return null;
    const loc = await prisma.location.upsert({
      where: { name: input.location },
      update: {},
      create: {
        name: input.location,
        code: input.location.toUpperCase().replace(/[^A-Z0-9]/g, "-").slice(0, 12),
        tankCapacity: store.settings.tankCapacityLiters,
      },
    });
    const row = await prisma.sensorNode.create({
      data: {
        nodeId: input.nodeId,
        name: input.name,
        type: input.type,
        locationId: loc.id,
        currentReading: input.currentReading,
        unit: input.unit,
        status: input.status,
        thingSpeakField: input.thingSpeakField ?? null,
        minThreshold: input.minThreshold ?? null,
        maxThreshold: input.maxThreshold ?? null,
      },
      include: { location: true },
    });
    return {
      id: row.id,
      nodeId: row.nodeId,
      name: row.name,
      type: row.type as SensorNodeDTO["type"],
      location: row.location.name,
      currentReading: row.currentReading,
      unit: row.unit,
      status: row.status as SensorNodeDTO["status"],
      thingSpeakField: row.thingSpeakField,
      minThreshold: row.minThreshold,
      maxThreshold: row.maxThreshold,
      lastUpdated: row.lastUpdated.toISOString(),
    };
  });

  if (dbCreated) return dbCreated;

  const created: SensorNodeDTO = {
    ...input,
    id: `sns-${Date.now()}`,
    lastUpdated: now,
  };
  store.sensors.push(created);
  return created;
}

export async function updateSensor(
  id: string,
  patch: Partial<Omit<SensorNodeDTO, "id">>
): Promise<SensorNodeDTO | null> {
  const store = getDemoStore();
  const now = new Date().toISOString();

  const dbUpdated = await withDb(async () => {
    if (!prisma) return null;
    let locationId: string | undefined;
    if (patch.location) {
      const loc = await prisma.location.upsert({
        where: { name: patch.location },
        update: {},
        create: {
          name: patch.location,
          code: patch.location.toUpperCase().replace(/[^A-Z0-9]/g, "-").slice(0, 12),
          tankCapacity: store.settings.tankCapacityLiters,
        },
      });
      locationId = loc.id;
    }

    const row = await prisma.sensorNode.update({
      where: { id },
      data: {
        ...(patch.nodeId !== undefined ? { nodeId: patch.nodeId } : {}),
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.type !== undefined ? { type: patch.type } : {}),
        ...(locationId !== undefined ? { locationId } : {}),
        ...(patch.currentReading !== undefined
          ? { currentReading: patch.currentReading }
          : {}),
        ...(patch.unit !== undefined ? { unit: patch.unit } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.thingSpeakField !== undefined
          ? { thingSpeakField: patch.thingSpeakField }
          : {}),
        ...(patch.minThreshold !== undefined
          ? { minThreshold: patch.minThreshold }
          : {}),
        ...(patch.maxThreshold !== undefined
          ? { maxThreshold: patch.maxThreshold }
          : {}),
        lastUpdated: new Date(),
      },
      include: { location: true },
    });

    return {
      id: row.id,
      nodeId: row.nodeId,
      name: row.name,
      type: row.type as SensorNodeDTO["type"],
      location: row.location.name,
      currentReading: row.currentReading,
      unit: row.unit,
      status: row.status as SensorNodeDTO["status"],
      thingSpeakField: row.thingSpeakField,
      minThreshold: row.minThreshold,
      maxThreshold: row.maxThreshold,
      lastUpdated: row.lastUpdated.toISOString(),
    };
  });

  if (dbUpdated) {
    // Sync sensor edits into a persisted telemetry snapshot if relevant
    if (patch.currentReading !== undefined) {
      await withDb(async () => {
        if (!prisma) return null;
        const loc = await prisma.location.findUnique({
          where: { name: dbUpdated.location },
        });
        if (!loc) return null;
        const latest = await prisma.telemetryReading.findFirst({
          where: { locationId: loc.id },
          orderBy: { recordedAt: "desc" },
        });
        if (!latest) return null;
        return prisma.telemetryReading.create({
          data: {
            locationId: loc.id,
            rainfallToday:
              dbUpdated.type === "rainfall"
                ? dbUpdated.currentReading
                : latest.rainfallToday,
            totalRainfall: latest.totalRainfall,
            tankLevelPct:
              dbUpdated.type === "water_level"
                ? Math.max(0, Math.min(100, Math.round(dbUpdated.currentReading)))
                : latest.tankLevelPct,
            waterStoredL:
              dbUpdated.type === "water_level"
                ? Math.round(
                    (Math.max(0, Math.min(100, dbUpdated.currentReading)) / 100) *
                      loc.tankCapacity
                  )
                : latest.waterStoredL,
            tankCapacityL: loc.tankCapacity,
            flowRateLpm:
              dbUpdated.type === "flow"
                ? dbUpdated.currentReading
                : latest.flowRateLpm,
            phLevel:
              dbUpdated.type === "ph" ? dbUpdated.currentReading : latest.phLevel,
            temperatureC:
              dbUpdated.type === "temperature"
                ? dbUpdated.currentReading
                : latest.temperatureC,
            pumpStatus:
              dbUpdated.type === "pump"
                ? dbUpdated.status === "Active"
                  ? "Running"
                  : dbUpdated.status
                : latest.pumpStatus,
            source: "demo",
          },
        });
      });
    }
    return dbUpdated;
  }

  const idx = store.sensors.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const updatedSensor = {
    ...store.sensors[idx],
    ...patch,
    lastUpdated: now,
  };
  store.sensors[idx] = updatedSensor;

  // Keep demo location snapshot synchronized when a sensor reading is edited
  const snap = store.locations[updatedSensor.location];
  if (snap && patch.currentReading !== undefined) {
    if (updatedSensor.type === "rainfall") snap.rainfallTodayMm = updatedSensor.currentReading;
    if (updatedSensor.type === "water_level") {
      snap.tankLevelPct = Math.max(0, Math.min(100, Math.round(updatedSensor.currentReading)));
    }
    if (updatedSensor.type === "flow") snap.flowRateLpm = updatedSensor.currentReading;
    if (updatedSensor.type === "ph") snap.phLevel = updatedSensor.currentReading;
    if (updatedSensor.type === "temperature") snap.temperatureC = updatedSensor.currentReading;
  }

  return updatedSensor;
}

export async function deleteSensor(id: string): Promise<boolean> {
  const store = getDemoStore();

  const dbDeleted = await withDb(async () => {
    if (!prisma) return null;
    await prisma.sensorNode.delete({ where: { id } });
    return true;
  });

  if (dbDeleted) return true;

  const prevLen = store.sensors.length;
  store.sensors = store.sensors.filter((s) => s.id !== id);
  return store.sensors.length < prevLen;
}

export async function listAlerts(statusFilter?: string): Promise<AlertDTO[]> {
  const store = getDemoStore();
  const dbAlerts = await withDb(async () => {
    if (!prisma) return null;
    const rows = await prisma.alert.findMany({
      include: { location: true, sensorNode: true },
      orderBy: { triggeredAt: "desc" },
    });
    if (rows.length === 0) return null;
    return rows.map((r) => ({
      id: r.id,
      location: r.location.name,
      sensorNodeId: r.sensorNodeId,
      sensorName: r.sensorNode?.name ?? null,
      category: r.category as AlertDTO["category"],
      severity: r.severity as AlertDTO["severity"],
      title: r.title,
      description: r.description,
      status: r.status as AlertDTO["status"],
      triggeredAt: r.triggeredAt.toISOString(),
      acknowledgedAt: r.acknowledgedAt?.toISOString() ?? null,
      resolvedAt: r.resolvedAt?.toISOString() ?? null,
    }));
  });

  const alerts = dbAlerts ?? store.alerts;
  if (!statusFilter || statusFilter === "all") return alerts;
  return alerts.filter((a) => a.status === statusFilter);
}

export async function updateAlertStatus(
  id: string,
  action: "acknowledge" | "resolve" | "reopen"
): Promise<AlertDTO | null> {
  const store = getDemoStore();
  const now = new Date();
  const nextStatus =
    action === "acknowledge"
      ? "acknowledged"
      : action === "resolve"
        ? "resolved"
        : "active";

  const dbUpdated = await withDb(async () => {
    if (!prisma) return null;
    const row = await prisma.alert.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(action === "acknowledge" ? { acknowledgedAt: now } : {}),
        ...(action === "resolve" ? { resolvedAt: now } : {}),
        ...(action === "reopen" ? { acknowledgedAt: null, resolvedAt: null } : {}),
      },
      include: { location: true, sensorNode: true },
    });
    return {
      id: row.id,
      location: row.location.name,
      sensorNodeId: row.sensorNodeId,
      sensorName: row.sensorNode?.name ?? null,
      category: row.category as AlertDTO["category"],
      severity: row.severity as AlertDTO["severity"],
      title: row.title,
      description: row.description,
      status: row.status as AlertDTO["status"],
      triggeredAt: row.triggeredAt.toISOString(),
      acknowledgedAt: row.acknowledgedAt?.toISOString() ?? null,
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
    };
  });

  if (dbUpdated) return dbUpdated;

  const idx = store.alerts.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  const iso = now.toISOString();
  store.alerts[idx] = {
    ...store.alerts[idx],
    status: nextStatus,
    ...(action === "acknowledge" ? { acknowledgedAt: iso } : {}),
    ...(action === "resolve" ? { resolvedAt: iso } : {}),
    ...(action === "reopen" ? { acknowledgedAt: null, resolvedAt: null } : {}),
  };
  return store.alerts[idx];
}

export async function getDashboardData(options: {
  location?: string;
  rainRange?: TimeRange;
  tankRange?: TimeRange;
  refresh?: boolean;
}): Promise<DashboardPayload> {
  const store = getDemoStore();
  const settings = await getSystemSettings();
  const location = options.location || settings.activeLocation || "KIET Campus";
  const rainRange = options.rainRange || "24h";
  const tankRange = options.tankRange || "7d";

  const availableLocations = Object.keys(store.locations);
  const snap = store.locations[location] ?? store.locations["KIET Campus"];

  // Live Mode via ThingSpeak when configured and active
  let liveModeSucceeded = false;
  let modeNote =
    settings.mode === "demo"
      ? "Running in Demo Mode with simulated sample sensor telemetry."
      : undefined;
  let rainfallTodayMm = snap.rainfallTodayMm;
  let totalRainfallMm = snap.totalRainfallMm;
  let tankLevelPct = snap.tankLevelPct;
  const tankCapacityL =
    location === settings.activeLocation && settings.tankCapacityLiters > 0
      ? settings.tankCapacityLiters
      : snap.tankCapacityL || settings.tankCapacityLiters;
  let flowRateLpm = snap.flowRateLpm;
  let phLevel = snap.phLevel;
  let temperatureC = snap.temperatureC;
  let lastUpdated = store.lastUpdated;
  let liveReadings: Awaited<ReturnType<typeof fetchThingSpeakFeeds>>["readings"] = [];

  if (settings.mode === "live" && !isThingSpeakConfigured()) {
    modeNote =
      "Live Mode requested, but ThingSpeak API credentials are not configured. Displaying Demo Mode sample data.";
  } else if (settings.mode === "live" && isThingSpeakConfigured()) {
    const ts = await fetchThingSpeakFeeds(48);
    if (ts.ok && ts.readings.length > 0) {
      liveModeSucceeded = true;
      liveReadings = ts.readings;
      modeNote = "Receiving live telemetry from ThingSpeak Cloud API.";
      const latest = ts.readings[ts.readings.length - 1];
      rainfallTodayMm = latest.rainfallTodayMm;
      totalRainfallMm = Number(
        ts.readings.reduce((acc, r) => acc + r.rainfallTodayMm, 0).toFixed(1)
      );
      tankLevelPct = latest.tankLevelPct;
      flowRateLpm = latest.flowRateLpm;
      phLevel = latest.phLevel;
      temperatureC = latest.temperatureC;
      lastUpdated = latest.recordedAt;

      // Persist live reading in PostgreSQL when connected
      await withDb(async () => {
        if (!prisma) return null;
        const loc = await prisma.location.findUnique({ where: { name: location } });
        if (!loc) return null;
        return prisma.telemetryReading.create({
          data: {
            locationId: loc.id,
            rainfallToday: rainfallTodayMm,
            totalRainfall: totalRainfallMm,
            tankLevelPct,
            waterStoredL: Math.round((tankLevelPct / 100) * tankCapacityL),
            tankCapacityL,
            flowRateLpm,
            phLevel,
            temperatureC,
            pumpStatus: latest.pumpRunning ? "Running" : "Idle",
            source: "thingspeak",
          },
        });
      });
    } else {
      modeNote = `ThingSpeak unavailable (${ts.error || "no feeds"}). Falling back to Demo Mode sample data.`;
    }
  } else if (options.refresh) {
    simulateDemoRefresh(location);
    const updatedSnap = store.locations[location] ?? snap;
    rainfallTodayMm = updatedSnap.rainfallTodayMm;
    totalRainfallMm = updatedSnap.totalRainfallMm;
    tankLevelPct = updatedSnap.tankLevelPct;
    flowRateLpm = updatedSnap.flowRateLpm;
    phLevel = updatedSnap.phLevel;
    temperatureC = updatedSnap.temperatureC;
    lastUpdated = store.lastUpdated;

    await withDb(async () => {
      if (!prisma) return null;
      const loc = await prisma.location.findUnique({ where: { name: location } });
      if (!loc) return null;
      return prisma.telemetryReading.create({
        data: {
          locationId: loc.id,
          rainfallToday: rainfallTodayMm,
          totalRainfall: totalRainfallMm,
          tankLevelPct,
          waterStoredL: Math.round((tankLevelPct / 100) * tankCapacityL),
          tankCapacityL,
          flowRateLpm,
          phLevel,
          temperatureC,
          pumpStatus: "Idle",
          source: "demo",
        },
      });
    });
  } else {
    // When PostgreSQL is connected, load the latest persisted telemetry reading for the location
    const latestDb = await withDb(async () => {
      if (!prisma) return null;
      const loc = await prisma.location.findUnique({ where: { name: location } });
      if (!loc) return null;
      return prisma.telemetryReading.findFirst({
        where: { locationId: loc.id },
        orderBy: { recordedAt: "desc" },
      });
    });

    if (latestDb) {
      rainfallTodayMm = latestDb.rainfallToday;
      totalRainfallMm = latestDb.totalRainfall;
      tankLevelPct = latestDb.tankLevelPct;
      flowRateLpm = latestDb.flowRateLpm;
      phLevel = latestDb.phLevel;
      temperatureC = latestDb.temperatureC;
      lastUpdated = latestDb.recordedAt.toISOString();
    }
  }

  const waterStoredL = Math.round((tankLevelPct / 100) * tankCapacityL);
  const availableCapacityL = Math.max(0, Math.round(tankCapacityL - waterStoredL));

  let sensors = await listSensors(location);
  if (liveModeSucceeded && liveReadings.length > 0) {
    const latest = liveReadings[liveReadings.length - 1];
    sensors = sensors.map((s) => {
      if (s.type === "rainfall") {
        return { ...s, currentReading: latest.rainfallTodayMm, status: "Online", lastUpdated };
      }
      if (s.type === "water_level") {
        return { ...s, currentReading: latest.tankLevelPct, status: "Online", lastUpdated };
      }
      if (s.type === "flow") {
        return { ...s, currentReading: latest.flowRateLpm, status: "Online", lastUpdated };
      }
      if (s.type === "ph") {
        return { ...s, currentReading: latest.phLevel, status: "Online", lastUpdated };
      }
      if (s.type === "temperature") {
        return { ...s, currentReading: latest.temperatureC, status: "Online", lastUpdated };
      }
      if (s.type === "pump") {
        return {
          ...s,
          currentReading: latest.pumpRunning ? 1 : 0,
          status: latest.pumpRunning ? "Active" : "Idle",
          lastUpdated,
        };
      }
      return s;
    });
  }

  // Evaluate Automatic Weather Mode <-> Rain Mode state machine
  const rainfallNode = sensors.find((s) => s.type === "rainfall");
  const modeState = getLocationModeState(location);
  const rainSensorConnected = liveModeSucceeded
    ? !isSensorStale(lastUpdated, settings.staleThresholdSec) &&
      rainfallNode?.status !== "Offline"
    : rainfallNode?.status !== "Offline" && modeState.rainSensorConnected;

  const observedRainMm = liveModeSucceeded
    ? rainSensorConnected
      ? rainfallTodayMm
      : 0
    : rainSensorConnected
      ? modeState.activeRainfallMm
      : 0;

  const modeEval = evaluateModeTransition({
    location,
    observedRainMm,
    rainThresholdMm: settings.rainDetectionThresholdMm ?? 0.2,
    rainSensorConnected,
  });

  if (!liveModeSucceeded && modeEval.accumulatedDeltaMm > 0) {
    snap.rainfallTodayMm = Number(
      (snap.rainfallTodayMm + modeEval.accumulatedDeltaMm).toFixed(1)
    );
    snap.totalRainfallMm = Number(
      (snap.totalRainfallMm + modeEval.accumulatedDeltaMm).toFixed(1)
    );
    rainfallTodayMm = snap.rainfallTodayMm;
    totalRainfallMm = snap.totalRainfallMm;
  }

  if (!liveModeSucceeded) {
    const nowIso = new Date().toISOString();
    lastUpdated = nowIso;
    if (modeEval.context.activeRainfallMm > 0) {
      flowRateLpm = Math.max(
        flowRateLpm,
        Math.round(36 + modeEval.context.rainfallIntensityMmH * 0.9)
      );
    }
    sensors = sensors.map((s) => {
      if (s.type === "rainfall" && !rainSensorConnected) {
        return { ...s, status: "Offline" };
      }
      if (s.status === "Offline") {
        return s;
      }
      return { ...s, lastUpdated: nowIso };
    });
  }

  const overview = calculateSystemOverview(sensors, settings, {
    phLevel,
    tankLevelPct,
  });

  const insights = generateInsights({
    rainfallTodayDeltaPct: snap.rainfallTodayDeltaPct,
    rainfallTodayMm,
    tankLevelPct,
    phLevel,
    overview,
    settings,
  });

  const [alerts, liveWeather] = await Promise.all([
    listAlerts("active"),
    fetchLiveWeather(location, { forceRefresh: options.refresh }),
  ]);
  const isStale = isSensorStale(lastUpdated, settings.staleThresholdSec);
  const effectiveMode = liveModeSucceeded ? "live" : "demo";

  const systemStatus =
    overview.overallHealthPct >= 80 && !isStale
      ? "System Active"
      : overview.overallHealthPct >= 55
        ? "Attention Needed"
        : "Degraded";

  const formatTrendLabel = (iso: string, range: TimeRange) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    if (range === "24h") {
      return d.toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const rainfallPoints = liveModeSucceeded
    ? liveReadings.map((r) => ({
        label: formatTrendLabel(r.recordedAt, rainRange),
        timestamp: r.recordedAt,
        rainfallMm: r.rainfallTodayMm,
      }))
    : buildDemoRainfallTrend(rainRange, rainfallTodayMm);

  const tankPoints = liveModeSucceeded
    ? liveReadings.map((r) => ({
        label: formatTrendLabel(r.recordedAt, tankRange),
        timestamp: r.recordedAt,
        levelPct: r.tankLevelPct,
        waterStoredL: Math.round((r.tankLevelPct / 100) * tankCapacityL),
      }))
    : buildDemoTankTrend(tankRange, tankLevelPct, tankCapacityL);

  return {
    location,
    availableLocations,
    mode: effectiveMode,
    requestedMode: settings.mode,
    modeNote,
    systemStatus,
    lastUpdated,
    isStale,
    metrics: {
      rainfallTodayMm,
      rainfallTodayDeltaPct: snap.rainfallTodayDeltaPct,
      totalRainfallMm,
      totalRainfallDeltaPct: snap.totalRainfallDeltaPct,
      tankLevelPct,
      waterStoredL,
      tankCapacityL,
      availableCapacityL,
      flowRateLpm,
      phLevel,
      phStatus: evaluatePhStatus(
        phLevel,
        settings.minPhThreshold,
        settings.maxPhThreshold
      ),
      temperatureC,
    },
    rainfallTrend: {
      range: rainRange,
      points: rainfallPoints,
    },
    tankLevelTrend: {
      range: tankRange,
      points: tankPoints,
    },
    systemOverview: overview,
    insights,
    unreadAlertsCount: alerts.length,
    liveWeather,
    weatherRain: modeEval.context,
  };
}

export async function simulateDemoRainAction(params: {
  location: string;
  action:
    | "start_light_rain"
    | "start_heavy_rain"
    | "stop_rain"
    | "disconnect_sensor"
    | "reconnect_sensor";
}): Promise<DashboardPayload> {
  const store = getDemoStore();
  const now = new Date().toISOString();
  store.lastUpdated = now;

  switch (params.action) {
    case "start_light_rain":
      setDemoRainInput({
        location: params.location,
        activeRainfallMm: 1.4,
        rainSensorConnected: true,
      });
      break;
    case "start_heavy_rain":
      setDemoRainInput({
        location: params.location,
        activeRainfallMm: 4.8,
        rainSensorConnected: true,
      });
      break;
    case "stop_rain":
      setDemoRainInput({
        location: params.location,
        activeRainfallMm: 0,
        rainSensorConnected: true,
      });
      break;
    case "disconnect_sensor":
      setDemoRainInput({
        location: params.location,
        rainSensorConnected: false,
      });
      store.sensors = store.sensors.map((s) =>
        s.location === params.location && s.type === "rainfall"
          ? { ...s, status: "Offline" }
          : s
      );
      break;
    case "reconnect_sensor":
      setDemoRainInput({
        location: params.location,
        rainSensorConnected: true,
      });
      store.sensors = store.sensors.map((s) =>
        s.location === params.location && s.type === "rainfall"
          ? { ...s, status: "Online", lastUpdated: now }
          : s
      );
      break;
  }

  return getDashboardData({ location: params.location });
}

export async function getAnalyticsData(
  location?: string,
  days = 30
): Promise<{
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
}> {
  const store = getDemoStore();
  const settings = await getSystemSettings();
  const targetLocation = location || settings.activeLocation || "KIET Campus";
  const snap = store.locations[targetLocation] ?? store.locations["KIET Campus"];

  // Prefer persisted PostgreSQL telemetry when database is connected and populated
  const dbSeries = await withDb(async () => {
    if (!prisma) return null;
    const loc = await prisma.location.findUnique({ where: { name: targetLocation } });
    if (!loc) return null;
    const rows = await prisma.telemetryReading.findMany({
      where: { locationId: loc.id },
      orderBy: { recordedAt: "desc" },
      take: days,
    });
    if (rows.length === 0) return null;
    return rows
      .reverse()
      .map((r) => ({
        date: r.recordedAt.toISOString().slice(0, 10),
        rainfallMm: r.rainfallToday,
        waterCollectedL: Math.round(r.rainfallToday * 145),
        tankLevelPct: r.tankLevelPct,
        flowRateLpm: r.flowRateLpm,
        phLevel: r.phLevel,
      }));
  });

  const series = dbSeries ?? buildDemoAnalyticsSeries(days, snap);

  const dailyRainfallMm = series[series.length - 1]?.rainfallMm ?? snap.rainfallTodayMm;
  const weeklyRainfallMm = Number(
    series
      .slice(-7)
      .reduce((sum, p) => sum + p.rainfallMm, 0)
      .toFixed(1)
  );
  const monthlyRainfallMm = Number(
    series.reduce((sum, p) => sum + p.rainfallMm, 0).toFixed(1)
  );
  const yearlyRainfallMm = Number((monthlyRainfallMm * 9.4).toFixed(1));
  const totalWaterCollectedL = series.reduce((sum, p) => sum + p.waterCollectedL, 0);
  const avgTankLevelPct = Math.round(
    series.reduce((sum, p) => sum + p.tankLevelPct, 0) / series.length
  );
  const avgFlowRateLpm = Number(
    (series.reduce((sum, p) => sum + p.flowRateLpm, 0) / series.length).toFixed(1)
  );
  const avgPhLevel = Number(
    (series.reduce((sum, p) => sum + p.phLevel, 0) / series.length).toFixed(2)
  );

  return {
    location: targetLocation,
    mode: settings.mode === "live" && isThingSpeakConfigured() ? "live" : "demo",
    summary: {
      dailyRainfallMm,
      weeklyRainfallMm,
      monthlyRainfallMm,
      yearlyRainfallMm,
      totalWaterCollectedL,
      avgTankLevelPct,
      avgFlowRateLpm,
      avgPhLevel,
    },
    series,
  };
}

export async function generateReportPayload(params: {
  type:
    | "daily_rainfall"
    | "weekly_rainfall"
    | "monthly_rainfall"
    | "tank_level"
    | "water_collection"
    | "sensor_health";
  location?: string;
}) {
  const analytics = await getAnalyticsData(params.location, 30);
  const sensors = await listSensors(params.location);

  let title = "Rainwater Monitoring Report";
  let headers: string[] = [];
  let rows: Array<Array<string | number>> = [];

  switch (params.type) {
    case "daily_rainfall":
      title = "Daily Rainfall Report (Last 14 Days)";
      headers = ["Date", "Rainfall (mm)", "Water Collected (L)", "Location"];
      rows = analytics.series.slice(-14).map((p) => [
        p.date,
        p.rainfallMm,
        p.waterCollectedL,
        analytics.location,
      ]);
      break;
    case "weekly_rainfall":
      title = "Weekly Rainfall Summary Report";
      headers = ["Week Ending", "Avg Daily Rain (mm)", "Weekly Total (mm)", "Collected (L)"];
      for (let i = 0; i < analytics.series.length; i += 7) {
        const chunk = analytics.series.slice(i, i + 7);
        const total = Number(chunk.reduce((s, c) => s + c.rainfallMm, 0).toFixed(1));
        const avg = Number((total / chunk.length).toFixed(1));
        const liters = chunk.reduce((s, c) => s + c.waterCollectedL, 0);
        rows.push([chunk[chunk.length - 1].date, avg, total, liters]);
      }
      break;
    case "monthly_rainfall":
      title = "Monthly Rainfall & pH Report";
      headers = ["Date", "Rainfall (mm)", "Flow Rate (L/min)", "pH Level"];
      rows = analytics.series.map((p) => [
        p.date,
        p.rainfallMm,
        p.flowRateLpm,
        p.phLevel,
      ]);
      break;
    case "tank_level": {
      const store = getDemoStore();
      const settings = await getSystemSettings();
      const locCap =
        store.locations[analytics.location]?.tankCapacityL ||
        settings.tankCapacityLiters ||
        3000;
      title = "Tank Level & Storage Capacity Report";
      headers = ["Date", "Tank Level (%)", "Estimated Stored (L)", "Flow Rate (L/min)"];
      rows = analytics.series.slice(-15).map((p) => [
        p.date,
        `${p.tankLevelPct}%`,
        Math.round((p.tankLevelPct / 100) * locCap),
        p.flowRateLpm,
      ]);
      break;
    }
    case "water_collection":
      title = "Total Water Collection & Quality Report";
      headers = ["Date", "Collected Volume (L)", "Rainfall (mm)", "pH Level"];
      rows = analytics.series.slice(-20).map((p) => [
        p.date,
        p.waterCollectedL,
        p.rainfallMm,
        p.phLevel,
      ]);
      break;
    case "sensor_health":
      title = "IoT Sensor Nodes Health Report";
      headers = ["Node ID", "Sensor Name", "Type", "Location", "Reading", "Status", "Last Updated"];
      rows = sensors.map((s) => [
        s.nodeId,
        s.name,
        s.type,
        s.location,
        `${s.currentReading} ${s.unit}`,
        s.status,
        s.lastUpdated,
      ]);
      break;
  }

  await withDb(async () => {
    if (!prisma) return null;
    return prisma.reportLog.create({
      data: {
        reportType: params.type,
        format: "json",
        location: analytics.location,
        recordCount: rows.length,
      },
    });
  });

  return {
    title,
    type: params.type,
    location: analytics.location,
    mode: analytics.mode,
    generatedAt: new Date().toISOString(),
    headers,
    rows,
  };
}

export async function listTelemetryReadings(
  location?: string,
  limit = 30
) {
  const settings = await getSystemSettings();
  const targetLocation = location || settings.activeLocation || "KIET Campus";

  const dbRows = await withDb(async () => {
    if (!prisma) return null;
    const loc = await prisma.location.findUnique({ where: { name: targetLocation } });
    if (!loc) return null;
    const rows = await prisma.telemetryReading.findMany({
      where: { locationId: loc.id },
      orderBy: { recordedAt: "desc" },
      take: limit,
    });
    return rows.map((r) => ({
      id: r.id,
      location: targetLocation,
      rainfallToday: r.rainfallToday,
      totalRainfall: r.totalRainfall,
      tankLevelPct: r.tankLevelPct,
      waterStoredL: r.waterStoredL,
      tankCapacityL: r.tankCapacityL,
      flowRateLpm: r.flowRateLpm,
      phLevel: r.phLevel,
      temperatureC: r.temperatureC,
      pumpStatus: r.pumpStatus,
      source: r.source,
      recordedAt: r.recordedAt.toISOString(),
    }));
  });

  if (dbRows) {
    return { location: targetLocation, source: "postgresql" as const, readings: dbRows };
  }

  const analytics = await getAnalyticsData(targetLocation, Math.min(limit, 30));
  const store = getDemoStore();
  const cap = store.locations[targetLocation]?.tankCapacityL ?? settings.tankCapacityLiters;

  return {
    location: targetLocation,
    source: "demo" as const,
    readings: analytics.series
      .slice(-limit)
      .reverse()
      .map((p, idx) => ({
        id: `demo-tr-${idx}`,
        location: targetLocation,
        rainfallToday: p.rainfallMm,
        totalRainfall: analytics.summary.monthlyRainfallMm,
        tankLevelPct: p.tankLevelPct,
        waterStoredL: Math.round((p.tankLevelPct / 100) * cap),
        tankCapacityL: cap,
        flowRateLpm: p.flowRateLpm,
        phLevel: p.phLevel,
        temperatureC: 24.4,
        pumpStatus: "Idle",
        source: "demo",
        recordedAt: `${p.date}T12:00:00.000Z`,
      })),
  };
}

export async function createTelemetryReading(input: {
  location: string;
  rainfallToday: number;
  totalRainfall?: number;
  tankLevelPct: number;
  tankCapacityL?: number;
  flowRateLpm: number;
  phLevel: number;
  temperatureC: number;
  pumpStatus: string;
  source: "demo" | "thingspeak";
}) {
  const store = getDemoStore();
  const settings = await getSystemSettings();
  const capacity =
    input.tankCapacityL ||
    store.locations[input.location]?.tankCapacityL ||
    settings.tankCapacityLiters;
  const waterStoredL = Math.round((input.tankLevelPct / 100) * capacity);
  const totalRainfall =
    input.totalRainfall ??
    (store.locations[input.location]?.totalRainfallMm || input.rainfallToday);

  const dbCreated = await withDb(async () => {
    if (!prisma) return null;
    const loc = await prisma.location.upsert({
      where: { name: input.location },
      update: {},
      create: {
        name: input.location,
        code: input.location.toUpperCase().replace(/[^A-Z0-9]/g, "-").slice(0, 12),
        tankCapacity: capacity,
      },
    });
    const row = await prisma.telemetryReading.create({
      data: {
        locationId: loc.id,
        rainfallToday: input.rainfallToday,
        totalRainfall,
        tankLevelPct: input.tankLevelPct,
        waterStoredL,
        tankCapacityL: capacity,
        flowRateLpm: input.flowRateLpm,
        phLevel: input.phLevel,
        temperatureC: input.temperatureC,
        pumpStatus: input.pumpStatus,
        source: input.source,
      },
    });
    return {
      id: row.id,
      location: input.location,
      rainfallToday: row.rainfallToday,
      totalRainfall: row.totalRainfall,
      tankLevelPct: row.tankLevelPct,
      waterStoredL: row.waterStoredL,
      tankCapacityL: row.tankCapacityL,
      flowRateLpm: row.flowRateLpm,
      phLevel: row.phLevel,
      temperatureC: row.temperatureC,
      pumpStatus: row.pumpStatus,
      source: row.source,
      recordedAt: row.recordedAt.toISOString(),
    };
  });

  if (dbCreated) {
    return { storage: "postgresql" as const, reading: dbCreated };
  }

  // Demo Store fallback update
  if (store.locations[input.location]) {
    store.locations[input.location].rainfallTodayMm = input.rainfallToday;
    store.locations[input.location].totalRainfallMm = totalRainfall;
    store.locations[input.location].tankLevelPct = input.tankLevelPct;
    store.locations[input.location].flowRateLpm = input.flowRateLpm;
    store.locations[input.location].phLevel = input.phLevel;
    store.locations[input.location].temperatureC = input.temperatureC;
  }
  store.lastUpdated = new Date().toISOString();

  return {
    storage: "demo" as const,
    reading: {
      id: `demo-tr-${Date.now()}`,
      location: input.location,
      rainfallToday: input.rainfallToday,
      totalRainfall,
      tankLevelPct: input.tankLevelPct,
      waterStoredL,
      tankCapacityL: capacity,
      flowRateLpm: input.flowRateLpm,
      phLevel: input.phLevel,
      temperatureC: input.temperatureC,
      pumpStatus: input.pumpStatus,
      source: input.source,
      recordedAt: store.lastUpdated,
    },
  };
}
