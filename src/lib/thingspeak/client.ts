export interface ThingSpeakFeed {
  created_at: string;
  entry_id: number;
  field1?: string | null;
  field2?: string | null;
  field3?: string | null;
  field4?: string | null;
  field5?: string | null;
  field6?: string | null;
  field7?: string | null;
  field8?: string | null;
}

export interface ThingSpeakChannelResponse {
  channel: {
    id: number;
    name: string;
    description?: string;
    field1?: string;
    field2?: string;
    field3?: string;
    field4?: string;
    field5?: string;
    field6?: string;
    updated_at?: string;
    last_entry_id?: number;
  };
  feeds: ThingSpeakFeed[];
}

export interface NormalizedThingSpeakReading {
  recordedAt: string;
  rainfallTodayMm: number;
  tankLevelPct: number;
  flowRateLpm: number;
  phLevel: number;
  temperatureC: number;
  pumpRunning: boolean;
}

export function isThingSpeakConfigured(): boolean {
  return Boolean(
    process.env.THINGSPEAK_CHANNEL_ID && process.env.THINGSPEAK_READ_API_KEY
  );
}

function parseField(val: string | null | undefined, fallback: number): number {
  if (val === null || val === undefined || val === "") return fallback;
  const parsed = Number.parseFloat(val);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Fetches latest feeds from ThingSpeak server-side.
 * Credentials are strictly read from server environment variables.
 * Field mapping:
 *   field1 -> Rainfall (mm)
 *   field2 -> Tank Level (%)
 *   field3 -> Flow Rate (L/min)
 *   field4 -> pH Level
 *   field5 -> Temperature (°C)
 *   field6 -> Pump State (0 = Idle, 1 = Running)
 */
export async function fetchThingSpeakFeeds(
  results = 48
): Promise<{
  ok: boolean;
  readings: NormalizedThingSpeakReading[];
  error?: string;
}> {
  const channelId = process.env.THINGSPEAK_CHANNEL_ID;
  const readKey = process.env.THINGSPEAK_READ_API_KEY;
  const baseUrl = process.env.THINGSPEAK_BASE_URL || "https://api.thingspeak.com";

  if (!channelId || !readKey) {
    return {
      ok: false,
      readings: [],
      error: "ThingSpeak credentials are not configured.",
    };
  }

  try {
    const url = `${baseUrl}/channels/${encodeURIComponent(channelId)}/feeds.json?api_key=${encodeURIComponent(readKey)}&results=${results}`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return {
        ok: false,
        readings: [],
        error: `ThingSpeak API responded with status ${res.status}`,
      };
    }

    const data = (await res.json()) as ThingSpeakChannelResponse;
    if (!Array.isArray(data.feeds)) {
      return {
        ok: false,
        readings: [],
        error: "Invalid ThingSpeak payload format.",
      };
    }

    const readings: NormalizedThingSpeakReading[] = data.feeds.map((feed) => {
      const rainfall = Math.max(0, Math.min(500, parseField(feed.field1, 0)));
      const tankPct = Math.max(0, Math.min(100, parseField(feed.field2, 0)));
      const flow = Math.max(0, Math.min(500, parseField(feed.field3, 0)));
      const ph = Math.max(0, Math.min(14, parseField(feed.field4, 7.0)));
      const temp = Math.max(-20, Math.min(80, parseField(feed.field5, 24.5)));
      const pumpVal = parseField(feed.field6, 0);

      return {
        recordedAt: feed.created_at || new Date().toISOString(),
        rainfallTodayMm: Number(rainfall.toFixed(1)),
        tankLevelPct: Math.round(tankPct),
        flowRateLpm: Number(flow.toFixed(1)),
        phLevel: Number(ph.toFixed(1)),
        temperatureC: Number(temp.toFixed(1)),
        pumpRunning: pumpVal >= 1,
      };
    });

    return { ok: true, readings };
  } catch (err) {
    return {
      ok: false,
      readings: [],
      error: err instanceof Error ? err.message : "Failed to reach ThingSpeak API",
    };
  }
}
