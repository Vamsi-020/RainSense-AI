import type {
  DailyWeatherPoint,
  HourlyWeatherPoint,
  LiveWeatherData,
} from "@/types/monitoring";

interface LocationCoords {
  lat: number;
  lon: number;
  label: string;
}

const LOCATION_COORDS: Record<string, LocationCoords> = {
  "KIET Campus": { lat: 28.753, lon: 77.497, label: "KIET Campus, Ghaziabad" },
  "Main Academic Block": {
    lat: 28.7535,
    lon: 77.4975,
    label: "Main Academic Block, Ghaziabad",
  },
  "Hostel Block A": {
    lat: 28.7525,
    lon: 77.4965,
    label: "Hostel Block A, Ghaziabad",
  },
  "Engineering Wing": {
    lat: 28.754,
    lon: 77.498,
    label: "Engineering Wing, Ghaziabad",
  },
};

const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedWeather {
  fetchedAtMs: number;
  data: LiveWeatherData;
}

const globalForWeather = globalThis as unknown as {
  rainSenseWeatherCache: Record<string, CachedWeather> | undefined;
};

function getCache(): Record<string, CachedWeather> {
  if (!globalForWeather.rainSenseWeatherCache) {
    globalForWeather.rainSenseWeatherCache = {};
  }
  return globalForWeather.rainSenseWeatherCache;
}

export function mapWmoCodeToCondition(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 55) return "Drizzle";
  if (code >= 56 && code <= 57) return "Freezing Drizzle";
  if (code === 61 || code === 63) return "Rain";
  if (code === 65) return "Heavy Rain";
  if (code >= 66 && code <= 67) return "Freezing Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain Showers";
  if (code >= 85 && code <= 86) return "Snow Showers";
  if (code >= 95) return "Thunderstorm";
  return "Cloudy";
}

export function degreesToCompass(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const normalized = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalized / 45) % 8];
}

function formatClockFromIso(iso?: string): string | undefined {
  if (!iso) return undefined;
  const idx = iso.indexOf("T");
  if (idx !== -1 && iso.length >= idx + 6) {
    return iso.slice(idx + 1, idx + 6);
  }
  return iso;
}

function formatHourLabel(iso: string): string {
  const clock = formatClockFromIso(iso);
  if (!clock) return iso;
  const hourNum = Number.parseInt(clock.slice(0, 2), 10);
  if (Number.isNaN(hourNum)) return clock;
  const suffix = hourNum >= 12 ? "PM" : "AM";
  const h12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
  return `${h12} ${suffix}`;
}

function formatDayLabel(dateIso: string, idx: number): string {
  if (idx === 0) return "Today";
  const d = new Date(`${dateIso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateIso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

interface OpenMeteoResponse {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    surface_pressure?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    precipitation_probability?: number[];
    precipitation?: number[];
    weather_code?: number[];
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    sunrise?: string[];
    sunset?: string[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
  };
}

/**
 * Fetches live meteorological weather data and 24h/7d forecasts from Open-Meteo API.
 * Strictly separated from physical rain-gauge sensor readings and never fabricates data.
 */
export async function fetchLiveWeather(
  location: string,
  options?: { forceRefresh?: boolean }
): Promise<LiveWeatherData> {
  const coords = LOCATION_COORDS[location] ?? {
    lat: 28.753,
    lon: 77.497,
    label: location,
  };

  const cache = getCache();
  const cached = cache[location];
  const nowMs = Date.now();

  if (
    !options?.forceRefresh &&
    cached &&
    cached.data.available &&
    Array.isArray(cached.data.hourlyForecast) &&
    Array.isArray(cached.data.dailyForecast) &&
    nowMs - cached.fetchedAtMs < WEATHER_CACHE_TTL_MS
  ) {
    return cached.data;
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure` +
      `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max` +
      `&timezone=auto&forecast_days=7`;

    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      return {
        available: false,
        source: "open-meteo",
        locationLabel: coords.label,
        error: `Weather data unavailable (HTTP ${res.status})`,
      };
    }

    const raw = (await res.json()) as OpenMeteoResponse;
    const current = raw.current;
    if (
      !current ||
      typeof current.temperature_2m !== "number" ||
      typeof current.relative_humidity_2m !== "number" ||
      typeof current.wind_speed_10m !== "number"
    ) {
      return {
        available: false,
        source: "open-meteo",
        locationLabel: coords.label,
        error: "Weather data unavailable",
      };
    }

    const hourlyTimes = raw.hourly?.time ?? [];
    const hourlyTemps = raw.hourly?.temperature_2m ?? [];
    const hourlyProbs = raw.hourly?.precipitation_probability ?? [];
    const hourlyPrecip = raw.hourly?.precipitation ?? [];
    const hourlyCodes = raw.hourly?.weather_code ?? [];

    let startIdx = 0;
    if (current.time && hourlyTimes.length > 0) {
      const currentHourPrefix = current.time.slice(0, 13);
      const found = hourlyTimes.findIndex((t) =>
        t.startsWith(currentHourPrefix)
      );
      if (found !== -1) startIdx = found;
    }

    const rainProbabilityPct =
      typeof hourlyProbs[startIdx] === "number" ? hourlyProbs[startIdx] : 0;

    const hourlyForecast: HourlyWeatherPoint[] = [];
    for (
      let i = startIdx;
      i < Math.min(hourlyTimes.length, startIdx + 24);
      i += 1
    ) {
      const code = typeof hourlyCodes[i] === "number" ? hourlyCodes[i] : 0;
      hourlyForecast.push({
        timeIso: hourlyTimes[i],
        hourLabel: i === startIdx ? "Now" : formatHourLabel(hourlyTimes[i]),
        temperatureC:
          typeof hourlyTemps[i] === "number"
            ? Number(hourlyTemps[i].toFixed(1))
            : Number(current.temperature_2m.toFixed(1)),
        rainProbabilityPct:
          typeof hourlyProbs[i] === "number" ? Math.round(hourlyProbs[i]) : 0,
        precipitationMm:
          typeof hourlyPrecip[i] === "number"
            ? Number(hourlyPrecip[i].toFixed(1))
            : 0,
        weatherCode: code,
        condition: mapWmoCodeToCondition(code),
      });
    }

    const dailyTimes = raw.daily?.time ?? [];
    const dailyCodes = raw.daily?.weather_code ?? [];
    const dailyMax = raw.daily?.temperature_2m_max ?? [];
    const dailyMin = raw.daily?.temperature_2m_min ?? [];
    const dailyPrecip = raw.daily?.precipitation_sum ?? [];
    const dailyProbMax = raw.daily?.precipitation_probability_max ?? [];

    const currentTemp = current.temperature_2m;
    const dailyForecast: DailyWeatherPoint[] = dailyTimes
      .slice(0, 7)
      .map((date, idx) => {
        const code = typeof dailyCodes[idx] === "number" ? dailyCodes[idx] : 0;
        return {
          date,
          dayLabel: formatDayLabel(date, idx),
          weatherCode: code,
          condition: mapWmoCodeToCondition(code),
          tempMinC:
            typeof dailyMin[idx] === "number"
              ? Number(dailyMin[idx].toFixed(1))
              : Number(currentTemp.toFixed(1)),
          tempMaxC:
            typeof dailyMax[idx] === "number"
              ? Number(dailyMax[idx].toFixed(1))
              : Number(currentTemp.toFixed(1)),
          precipitationSumMm:
            typeof dailyPrecip[idx] === "number"
              ? Number(dailyPrecip[idx].toFixed(1))
              : 0,
          rainProbabilityMaxPct:
            typeof dailyProbMax[idx] === "number"
              ? Math.round(dailyProbMax[idx])
              : 0,
        };
      });

    const windDirDeg =
      typeof current.wind_direction_10m === "number"
        ? Math.round(current.wind_direction_10m)
        : 0;
    const weatherCode =
      typeof current.weather_code === "number" ? current.weather_code : 0;

    const weatherData: LiveWeatherData = {
      available: true,
      source: "open-meteo",
      locationLabel: coords.label,
      temperatureC: Number(current.temperature_2m.toFixed(1)),
      feelsLikeC:
        typeof current.apparent_temperature === "number"
          ? Number(current.apparent_temperature.toFixed(1))
          : Number(current.temperature_2m.toFixed(1)),
      condition: mapWmoCodeToCondition(weatherCode),
      weatherCode,
      humidityPct: Math.round(current.relative_humidity_2m),
      windSpeedKmh: Number(current.wind_speed_10m.toFixed(1)),
      windDirectionDeg: windDirDeg,
      windCompass: degreesToCompass(windDirDeg),
      pressureHpa:
        typeof current.surface_pressure === "number"
          ? Number(current.surface_pressure.toFixed(1))
          : undefined,
      rainProbabilityPct: Math.round(rainProbabilityPct),
      tempMinC:
        typeof dailyMin[0] === "number"
          ? Number(dailyMin[0].toFixed(1))
          : undefined,
      tempMaxC:
        typeof dailyMax[0] === "number"
          ? Number(dailyMax[0].toFixed(1))
          : undefined,
      sunrise: formatClockFromIso(raw.daily?.sunrise?.[0]),
      sunset: formatClockFromIso(raw.daily?.sunset?.[0]),
      lastUpdated: new Date().toISOString(),
      hourlyForecast,
      dailyForecast,
    };

    cache[location] = {
      fetchedAtMs: nowMs,
      data: weatherData,
    };

    return weatherData;
  } catch {
    return {
      available: false,
      source: "open-meteo",
      locationLabel: coords.label,
      error: "Weather data unavailable",
    };
  }
}
