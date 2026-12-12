import type {
  SensorNodeDTO,
  SensorStatus,
  SystemInsight,
  SystemOverviewData,
  SystemSettingsDTO,
} from "@/types/monitoring";

export function evaluatePhStatus(
  ph: number,
  minPh = 6.2,
  maxPh = 8.2
): "Normal" | "Acidic" | "Alkaline" {
  if (ph < minPh) return "Acidic";
  if (ph > maxPh) return "Alkaline";
  return "Normal";
}

export function isSensorStale(
  lastUpdatedIso: string,
  staleThresholdSec: number,
  nowMs = Date.now()
): boolean {
  const updatedMs = new Date(lastUpdatedIso).getTime();
  if (Number.isNaN(updatedMs)) return true;
  return nowMs - updatedMs > staleThresholdSec * 1000;
}

/**
 * Calculates overall system health percentage dynamically from configured
 * sensor statuses, stale-data checks, pH bounds, and pump operating state.
 */
export function calculateSystemOverview(
  sensors: SensorNodeDTO[],
  settings: Pick<
    SystemSettingsDTO,
    "staleThresholdSec" | "minPhThreshold" | "maxPhThreshold"
  >,
  metrics: { phLevel: number; tankLevelPct: number }
): SystemOverviewData {
  if (sensors.length === 0) {
    return {
      overallHealthPct: 0,
      rainfallSensorStatus: "Offline",
      tankSensorStatus: "Offline",
      pumpStatus: "Offline",
      activeSensors: 0,
      totalSensors: 0,
      staleSensors: 0,
    };
  }

  let totalScore = 0;
  let activeCount = 0;
  let staleCount = 0;

  for (const sensor of sensors) {
    const stale = isSensorStale(sensor.lastUpdated, settings.staleThresholdSec);
    if (stale) staleCount += 1;

    if (sensor.status === "Offline") {
      totalScore += 0;
    } else if (sensor.status === "Warning" || stale) {
      totalScore += 60;
      activeCount += 1;
    } else {
      // Online, Idle, or Active
      totalScore += 100;
      activeCount += 1;
    }
  }

  // Factor in water quality and tank safety margins
  let healthPct = totalScore / sensors.length;
  const phStatus = evaluatePhStatus(
    metrics.phLevel,
    settings.minPhThreshold,
    settings.maxPhThreshold
  );
  if (phStatus !== "Normal") {
    healthPct -= 10;
  }
  if (metrics.tankLevelPct < 15 || metrics.tankLevelPct > 96) {
    healthPct -= 5;
  }

  // Cap slightly below 100 when in normal operating reserve or reflect true average
  const clamped = Math.max(0, Math.min(100, Math.round(healthPct)));

  const rainfallSensor = sensors.find((s) => s.type === "rainfall");
  const tankSensor = sensors.find((s) => s.type === "water_level");
  const pumpSensor = sensors.find((s) => s.type === "pump");

  const normalizeStatus = (s?: SensorNodeDTO): SensorStatus => {
    if (!s) return "Offline";
    if (s.status !== "Offline" && isSensorStale(s.lastUpdated, settings.staleThresholdSec)) {
      return "Warning";
    }
    return s.status;
  };

  return {
    overallHealthPct: clamped,
    rainfallSensorStatus: normalizeStatus(rainfallSensor),
    tankSensorStatus: normalizeStatus(tankSensor),
    pumpStatus: normalizeStatus(pumpSensor),
    activeSensors: activeCount,
    totalSensors: sensors.length,
    staleSensors: staleCount,
  };
}

export function generateInsights(params: {
  rainfallTodayDeltaPct: number;
  rainfallTodayMm: number;
  tankLevelPct: number;
  phLevel: number;
  overview: SystemOverviewData;
  settings: Pick<
    SystemSettingsDTO,
    | "safeTankMinPct"
    | "highTankThresholdPct"
    | "heavyRainThresholdMm"
    | "minPhThreshold"
    | "maxPhThreshold"
  >;
}): SystemInsight[] {
  const { rainfallTodayDeltaPct, rainfallTodayMm, tankLevelPct, phLevel, overview, settings } =
    params;
  const insights: SystemInsight[] = [];

  // 1. Rainfall comparison insight
  if (rainfallTodayMm >= settings.heavyRainThresholdMm) {
    insights.push({
      id: "insight-rain-heavy",
      type: "warning",
      message: `Heavy rainfall detected (${rainfallTodayMm.toFixed(1)} mm), exceeding ${settings.heavyRainThresholdMm} mm threshold.`,
    });
  } else if (rainfallTodayDeltaPct > 0) {
    insights.push({
      id: "insight-rain-up",
      type: "rain",
      message: `Rainfall is ${Math.abs(rainfallTodayDeltaPct)}% higher than yesterday.`,
    });
  } else if (rainfallTodayDeltaPct < 0) {
    insights.push({
      id: "insight-rain-down",
      type: "rain",
      message: `Rainfall is ${Math.abs(rainfallTodayDeltaPct)}% lower than yesterday.`,
    });
  } else {
    insights.push({
      id: "insight-rain-steady",
      type: "rain",
      message: `Rainfall matches yesterday's 24-hour accumulation.`,
    });
  }

  // 2. Tank level safety insight
  if (tankLevelPct >= settings.highTankThresholdPct) {
    insights.push({
      id: "insight-tank-high",
      type: "warning",
      message: `Tank is nearly full (${tankLevelPct}%). Overflow diversion advised.`,
    });
  } else if (tankLevelPct >= settings.safeTankMinPct) {
    insights.push({
      id: "insight-tank-safe",
      type: "safe",
      message: `Tank level is within safe limits (≥ ${settings.safeTankMinPct}%).`,
    });
  } else {
    insights.push({
      id: "insight-tank-low",
      type: "warning",
      message: `Tank level (${tankLevelPct}%) is below the ${settings.safeTankMinPct}% reserve target.`,
    });
  }

  // 3. System & pH health insight
  const phStatus = evaluatePhStatus(phLevel, settings.minPhThreshold, settings.maxPhThreshold);
  if (overview.staleSensors > 0 || overview.activeSensors < overview.totalSensors) {
    insights.push({
      id: "insight-sys-warn",
      type: "warning",
      message: `${overview.totalSensors - overview.activeSensors + overview.staleSensors} node(s) require attention or refresh.`,
    });
  } else if (phStatus !== "Normal") {
    insights.push({
      id: "insight-ph-warn",
      type: "warning",
      message: `Harvested water pH (${phLevel.toFixed(1)}) is ${phStatus.toLowerCase()}.`,
    });
  } else {
    insights.push({
      id: "insight-sys-ok",
      type: "info",
      message: `System is operating normally.`,
    });
  }

  return insights;
}
