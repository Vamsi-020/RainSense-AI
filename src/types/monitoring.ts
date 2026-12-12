export type DataMode = "demo" | "live";

export type SensorType =
  | "rainfall"
  | "water_level"
  | "flow"
  | "ph"
  | "temperature"
  | "pump";

export type SensorStatus = "Online" | "Warning" | "Offline" | "Idle" | "Active";

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertStatus = "active" | "acknowledged" | "resolved";
export type AlertCategory =
  | "heavy_rainfall"
  | "tank_almost_full"
  | "low_water_level"
  | "sensor_disconnected"
  | "abnormal_ph"
  | "pump_malfunction";

export type TimeRange = "24h" | "7d" | "30d";

export interface SensorNodeDTO {
  id: string;
  nodeId: string;
  name: string;
  type: SensorType;
  location: string;
  currentReading: number;
  unit: string;
  status: SensorStatus;
  thingSpeakField?: number | null;
  minThreshold?: number | null;
  maxThreshold?: number | null;
  lastUpdated: string;
}

export interface RainfallPoint {
  label: string;
  timestamp: string;
  rainfallMm: number;
}

export interface TankLevelPoint {
  label: string;
  timestamp: string;
  levelPct: number;
  waterStoredL: number;
}

export interface AnalyticsPoint {
  date: string;
  rainfallMm: number;
  waterCollectedL: number;
  tankLevelPct: number;
  flowRateLpm: number;
  phLevel: number;
}

export interface AlertDTO {
  id: string;
  location: string;
  sensorNodeId?: string | null;
  sensorName?: string | null;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  description: string;
  status: AlertStatus;
  triggeredAt: string;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
}

export interface SystemInsight {
  id: string;
  type: "rain" | "safe" | "info" | "warning";
  message: string;
}

export interface SystemOverviewData {
  overallHealthPct: number;
  rainfallSensorStatus: SensorStatus;
  tankSensorStatus: SensorStatus;
  pumpStatus: SensorStatus;
  activeSensors: number;
  totalSensors: number;
  staleSensors: number;
}

export interface SystemSettingsDTO {
  mode: DataMode;
  activeLocation: string;
  refreshIntervalSec: number;
  staleThresholdSec: number;
  tankCapacityLiters: number;
  heavyRainThresholdMm: number;
  lowTankThresholdPct: number;
  highTankThresholdPct: number;
  minPhThreshold: number;
  maxPhThreshold: number;
  safeTankMinPct: number;
  thingSpeakConfigured: boolean;
  databaseConnected: boolean;
}

export interface DashboardPayload {
  location: string;
  availableLocations: string[];
  mode: DataMode;
  requestedMode: DataMode;
  modeNote?: string;
  systemStatus: "System Active" | "Attention Needed" | "Degraded";
  lastUpdated: string;
  isStale: boolean;
  metrics: {
    rainfallTodayMm: number;
    rainfallTodayDeltaPct: number;
    totalRainfallMm: number;
    totalRainfallDeltaPct: number;
    tankLevelPct: number;
    waterStoredL: number;
    tankCapacityL: number;
    availableCapacityL: number;
    flowRateLpm: number;
    phLevel: number;
    phStatus: "Normal" | "Acidic" | "Alkaline";
    temperatureC: number;
  };
  rainfallTrend: {
    range: TimeRange;
    points: RainfallPoint[];
  };
  tankLevelTrend: {
    range: TimeRange;
    points: TankLevelPoint[];
  };
  systemOverview: SystemOverviewData;
  insights: SystemInsight[];
  unreadAlertsCount: number;
}
