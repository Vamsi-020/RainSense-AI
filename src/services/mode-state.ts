import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  OperationalMode,
  RainConditionLevel,
  WeatherRainContext,
} from "@/types/monitoring";

const COUNTDOWN_DURATION_MS = 10_000;
const RAIN_NOTICE_DURATION_MS = 3_500;
const STATE_FILE = path.join(os.tmpdir(), "rainsense-ai-mode-state.json");

export interface PersistedLocationModeState {
  operationalMode: OperationalMode;
  activeRainfallMm: number;
  rainfallIntensityMmH: number;
  eventAccumulationMm: number;
  rainSensorConnected: boolean;
  countdownStartedAtMs: number | null;
  lastRainDetectedAtMs: number | null;
  rainDetectedNoticeUntilMs: number | null;
  lastSimulatedTickMs: number | null;
  transitionReason: string;
}

type ModeStateMap = Record<string, PersistedLocationModeState>;

const globalForMode = globalThis as unknown as {
  rainSenseModeState: ModeStateMap | undefined;
};

function defaultLocationState(): PersistedLocationModeState {
  return {
    operationalMode: "weather",
    activeRainfallMm: 0,
    rainfallIntensityMmH: 0,
    eventAccumulationMm: 0,
    rainSensorConnected: true,
    countdownStartedAtMs: null,
    lastRainDetectedAtMs: null,
    rainDetectedNoticeUntilMs: null,
    lastSimulatedTickMs: null,
    transitionReason: "No active rainfall detected",
  };
}

function loadPersistedState(): ModeStateMap {
  if (globalForMode.rainSenseModeState) {
    return globalForMode.rainSenseModeState;
  }

  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as ModeStateMap;
      if (parsed && typeof parsed === "object") {
        globalForMode.rainSenseModeState = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to empty in-memory state
  }

  const fresh: ModeStateMap = {};
  globalForMode.rainSenseModeState = fresh;
  return fresh;
}

function savePersistedState(stateMap: ModeStateMap): void {
  globalForMode.rainSenseModeState = stateMap;
  try {
    const tmpPath = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(stateMap), "utf-8");
    fs.renameSync(tmpPath, STATE_FILE);
  } catch {
    // Non-fatal if temp storage is read-only
  }
}

export function getLocationModeState(location: string): PersistedLocationModeState {
  const map = loadPersistedState();
  if (!map[location]) {
    map[location] = defaultLocationState();
    savePersistedState(map);
  }
  return map[location];
}

export function classifyRainCondition(intensityMmH: number): RainConditionLevel {
  if (intensityMmH <= 0.2) return "None";
  if (intensityMmH < 10) return "Light";
  if (intensityMmH < 30) return "Moderate";
  return "Heavy";
}

/**
 * Evaluates and advances the Weather Mode <-> Rain Mode state machine using
 * server-side UTC timestamps so timers survive browser refreshes and backend restarts.
 */
export function evaluateModeTransition(params: {
  location: string;
  observedRainMm: number;
  rainThresholdMm: number;
  rainSensorConnected: boolean;
  nowMs?: number;
}): {
  context: WeatherRainContext;
  accumulatedDeltaMm: number;
} {
  const {
    location,
    observedRainMm,
    rainThresholdMm,
    rainSensorConnected,
    nowMs = Date.now(),
  } = params;

  const map = loadPersistedState();
  const state: PersistedLocationModeState = {
    ...(map[location] ?? defaultLocationState()),
  };
  state.rainSensorConnected = rainSensorConnected;

  let accumulatedDeltaMm = 0;

  if (!rainSensorConnected) {
    // Hold safe state without fabricating sensor readings or triggering transitions on missing data
    state.countdownStartedAtMs = null;
    state.rainDetectedNoticeUntilMs = null;
    state.transitionReason =
      "Rain gauge sensor disconnected — awaiting live telemetry";
  } else if (observedRainMm > rainThresholdMm) {
    // Step 2 / Step 3 / Step 4 / Step 5 Cancellation:
    // Rain detected above configured threshold -> enter/stay in Rain Mode and cancel any countdown
    const wasWeather = state.operationalMode === "weather";
    const wasCountingDown = state.countdownStartedAtMs !== null;

    state.operationalMode = "rain";
    state.countdownStartedAtMs = null;
    state.lastRainDetectedAtMs = nowMs;
    state.activeRainfallMm = Number(observedRainMm.toFixed(2));
    state.rainfallIntensityMmH = Number((observedRainMm * 8.5).toFixed(1));

    if (wasWeather) {
      state.rainDetectedNoticeUntilMs = nowMs + RAIN_NOTICE_DURATION_MS;
      state.eventAccumulationMm = Number(observedRainMm.toFixed(2));
      accumulatedDeltaMm = Number(observedRainMm.toFixed(2));
      state.lastSimulatedTickMs = nowMs;
      state.transitionReason = "Rainfall detected – switching to Rain Mode...";
    } else if (wasCountingDown) {
      state.rainDetectedNoticeUntilMs = nowMs + 2500;
      state.transitionReason =
        "Rainfall resumed – countdown cancelled, staying in Rain Mode";
      state.lastSimulatedTickMs = nowMs;
    } else {
      // Rain continues: gently accrue accumulation based on elapsed interval
      const lastTick = state.lastSimulatedTickMs ?? nowMs;
      const elapsedSec = Math.max(0, Math.min(30, (nowMs - lastTick) / 1000));
      if (elapsedSec >= 2) {
        const stepAcc = Number(
          ((state.rainfallIntensityMmH / 3600) * elapsedSec).toFixed(2)
        );
        if (stepAcc > 0) {
          state.eventAccumulationMm = Number(
            (state.eventAccumulationMm + stepAcc).toFixed(2)
          );
          accumulatedDeltaMm = stepAcc;
        }
        state.lastSimulatedTickMs = nowMs;
      }
      state.transitionReason = "Active rainfall detected by rain gauge";
    }
  } else {
    // No active rainfall detected (observedRainMm <= rainThresholdMm)
    state.activeRainfallMm = 0;
    state.rainfallIntensityMmH = 0;

    if (state.operationalMode === "rain") {
      // Step 5: Start or advance the 10-second continuous no-rain countdown
      if (state.countdownStartedAtMs === null) {
        state.countdownStartedAtMs = nowMs;
        state.rainDetectedNoticeUntilMs = null;
      }

      const elapsedMs = nowMs - state.countdownStartedAtMs;
      if (elapsedMs >= COUNTDOWN_DURATION_MS) {
        // Step 6: 10 continuous seconds with no rain -> return to Weather Mode
        state.operationalMode = "weather";
        state.countdownStartedAtMs = null;
        state.eventAccumulationMm = 0;
        state.rainDetectedNoticeUntilMs = null;
        state.lastSimulatedTickMs = null;
        state.transitionReason =
          "No rainfall for 10 continuous seconds — returned to Weather Mode";
      } else {
        const remaining = Math.max(
          1,
          Math.ceil((COUNTDOWN_DURATION_MS - elapsedMs) / 1000)
        );
        state.transitionReason = `Rain stopped – returning to Weather Mode in ${remaining} seconds`;
      }
    } else {
      state.countdownStartedAtMs = null;
      state.eventAccumulationMm = 0;
      state.transitionReason = "No active rainfall detected";
    }
  }

  map[location] = state;
  savePersistedState(map);

  const countdownActive =
    state.operationalMode === "rain" && state.countdownStartedAtMs !== null;
  const countdownRemainingSec =
    countdownActive && state.countdownStartedAtMs !== null
      ? Math.max(
          0,
          Math.ceil(
            (state.countdownStartedAtMs + COUNTDOWN_DURATION_MS - nowMs) / 1000
          )
        )
      : null;

  const rainCondition =
    state.operationalMode === "rain"
      ? classifyRainCondition(state.rainfallIntensityMmH)
      : "None";

  return {
    accumulatedDeltaMm,
    context: {
      operationalMode: state.operationalMode,
      rainDetectionThresholdMm: rainThresholdMm,
      activeRainfallMm: state.activeRainfallMm,
      rainfallIntensityMmH: state.rainfallIntensityMmH,
      eventAccumulationMm: state.eventAccumulationMm,
      rainCondition,
      rainSensorConnected: state.rainSensorConnected,
      countdownActive,
      countdownRemainingSec,
      countdownEndsAt:
        countdownActive && state.countdownStartedAtMs !== null
          ? new Date(state.countdownStartedAtMs + COUNTDOWN_DURATION_MS).toISOString()
          : null,
      rainDetectedNotice:
        state.rainDetectedNoticeUntilMs !== null &&
        nowMs < state.rainDetectedNoticeUntilMs,
      transitionReason: state.transitionReason,
    },
  };
}

export function setDemoRainInput(params: {
  location: string;
  activeRainfallMm?: number;
  rainSensorConnected?: boolean;
}): PersistedLocationModeState {
  const map = loadPersistedState();
  const prev = map[params.location] ?? defaultLocationState();
  const next: PersistedLocationModeState = {
    ...prev,
    ...(params.activeRainfallMm !== undefined
      ? { activeRainfallMm: params.activeRainfallMm }
      : {}),
    ...(params.rainSensorConnected !== undefined
      ? { rainSensorConnected: params.rainSensorConnected }
      : {}),
  };
  map[params.location] = next;
  savePersistedState(map);
  return next;
}
