import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding RainSense AI PostgreSQL database...");

  await prisma.systemSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      mode: "demo",
      activeLocation: "KIET Campus",
      refreshIntervalSec: 30,
      staleThresholdSec: 180,
      tankCapacityLiters: 3000,
      rainDetectionThresholdMm: 0.2,
      heavyRainThresholdMm: 35,
      lowTankThresholdPct: 20,
      highTankThresholdPct: 90,
      minPhThreshold: 6.2,
      maxPhThreshold: 8.2,
      safeTankMinPct: 60,
    },
  });

  const locationsData = [
    {
      name: "KIET Campus",
      code: "KIET-MAIN",
      tankCapacity: 3000,
      description: "Primary rooftop rainwater harvesting catchment",
      baseRain: 18.6,
      baseTotalRain: 112.4,
      baseTankPct: 72,
      baseFlow: 45,
      basePh: 6.8,
    },
    {
      name: "Main Academic Block",
      code: "KIET-ACAD",
      tankCapacity: 5000,
      description: "Academic Block rooftop gutter and underground sump",
      baseRain: 21.2,
      baseTotalRain: 126.8,
      baseTankPct: 81,
      baseFlow: 52,
      basePh: 7.1,
    },
    {
      name: "Hostel Block A",
      code: "KIET-HSTL",
      tankCapacity: 4000,
      description: "Residential wing storage tank",
      baseRain: 16.4,
      baseTotalRain: 98.5,
      baseTankPct: 64,
      baseFlow: 38,
      basePh: 6.9,
    },
    {
      name: "Engineering Wing",
      code: "KIET-ENGG",
      tankCapacity: 3500,
      description: "Engineering block filtration and storage unit",
      baseRain: 19.8,
      baseTotalRain: 118.0,
      baseTankPct: 77,
      baseFlow: 49,
      basePh: 7.0,
    },
  ];

  const locationMap: Record<string, string> = {};
  for (const loc of locationsData) {
    const created = await prisma.location.upsert({
      where: { name: loc.name },
      update: { tankCapacity: loc.tankCapacity, description: loc.description },
      create: {
        name: loc.name,
        code: loc.code,
        tankCapacity: loc.tankCapacity,
        description: loc.description,
      },
    });
    locationMap[loc.name] = created.id;
  }

  const kietId = locationMap["KIET Campus"];
  const acadId = locationMap["Main Academic Block"];
  const hostelId = locationMap["Hostel Block A"];
  const enggId = locationMap["Engineering Wing"];

  const sensors = [
    {
      nodeId: "NODE-RF-01",
      name: "Rainfall Sensor",
      type: "rainfall",
      locationId: kietId,
      currentReading: 18.6,
      unit: "mm",
      status: "Online",
      thingSpeakField: 1,
      minThreshold: 0,
      maxThreshold: 35,
    },
    {
      nodeId: "NODE-TK-01",
      name: "Tank Sensor",
      type: "water_level",
      locationId: kietId,
      currentReading: 72,
      unit: "%",
      status: "Online",
      thingSpeakField: 2,
      minThreshold: 20,
      maxThreshold: 90,
    },
    {
      nodeId: "NODE-FL-01",
      name: "Gutter Flow Sensor",
      type: "flow",
      locationId: kietId,
      currentReading: 45,
      unit: "L/min",
      status: "Online",
      thingSpeakField: 3,
      minThreshold: 0,
      maxThreshold: 120,
    },
    {
      nodeId: "NODE-PH-01",
      name: "Water Quality pH Probe",
      type: "ph",
      locationId: kietId,
      currentReading: 6.8,
      unit: "pH",
      status: "Online",
      thingSpeakField: 4,
      minThreshold: 6.2,
      maxThreshold: 8.2,
    },
    {
      nodeId: "NODE-PM-01",
      name: "Pump Status",
      type: "pump",
      locationId: kietId,
      currentReading: 0,
      unit: "state",
      status: "Idle",
      thingSpeakField: 6,
      minThreshold: 0,
      maxThreshold: 1,
    },
    {
      nodeId: "NODE-TP-01",
      name: "Ambient Temp Sensor",
      type: "temperature",
      locationId: kietId,
      currentReading: 24.4,
      unit: "°C",
      status: "Warning",
      thingSpeakField: 5,
      minThreshold: 5,
      maxThreshold: 45,
    },
    {
      nodeId: "NODE-RF-02",
      name: "Academic Roof Rain Gauge",
      type: "rainfall",
      locationId: acadId,
      currentReading: 21.2,
      unit: "mm",
      status: "Online",
      thingSpeakField: 1,
      minThreshold: 0,
      maxThreshold: 35,
    },
    {
      nodeId: "NODE-TK-02",
      name: "Academic Sump Tank Sensor",
      type: "water_level",
      locationId: acadId,
      currentReading: 81,
      unit: "%",
      status: "Online",
      thingSpeakField: 2,
      minThreshold: 20,
      maxThreshold: 90,
    },
    {
      nodeId: "NODE-PM-02",
      name: "Academic Booster Pump",
      type: "pump",
      locationId: acadId,
      currentReading: 1,
      unit: "state",
      status: "Active",
      thingSpeakField: 6,
      minThreshold: 0,
      maxThreshold: 1,
    },
    {
      nodeId: "NODE-TK-03",
      name: "Hostel Tank Ultrasonic",
      type: "water_level",
      locationId: hostelId,
      currentReading: 64,
      unit: "%",
      status: "Online",
      thingSpeakField: 2,
      minThreshold: 20,
      maxThreshold: 90,
    },
    {
      nodeId: "NODE-RF-04",
      name: "Engineering Rain Gauge",
      type: "rainfall",
      locationId: enggId,
      currentReading: 19.8,
      unit: "mm",
      status: "Online",
      thingSpeakField: 1,
      minThreshold: 0,
      maxThreshold: 35,
    },
  ];

  const sensorIdByNode: Record<string, string> = {};
  for (const s of sensors) {
    const upserted = await prisma.sensorNode.upsert({
      where: { nodeId: s.nodeId },
      update: s,
      create: s,
    });
    sensorIdByNode[s.nodeId] = upserted.id;
  }

  // Seed 30 days of historical telemetry per location if empty
  for (const loc of locationsData) {
    const locId = locationMap[loc.name];
    const existingCount = await prisma.telemetryReading.count({
      where: { locationId: locId },
    });
    if (existingCount === 0) {
      const entries = [];
      for (let i = 29; i >= 0; i -= 1) {
        const recordedAt = new Date(Date.now() - i * 86_400_000);
        const rain = Number(
          (loc.baseRain * (0.55 + 0.65 * Math.abs(Math.sin(i * 0.42 + 0.5)))).toFixed(1)
        );
        const pct =
          i === 0
            ? loc.baseTankPct
            : Math.max(25, Math.min(95, Math.round(loc.baseTankPct + Math.sin(i * 0.35) * 10)));
        entries.push({
          locationId: locId,
          rainfallToday: i === 0 ? loc.baseRain : rain,
          totalRainfall: Number((loc.baseTotalRain - i * 0.6).toFixed(1)),
          tankLevelPct: pct,
          waterStoredL: Math.round((pct / 100) * loc.tankCapacity),
          tankCapacityL: loc.tankCapacity,
          flowRateLpm: i === 0 ? loc.baseFlow : Math.round(loc.baseFlow * 0.8 + Math.cos(i * 0.5) * 8),
          phLevel: i === 0 ? loc.basePh : Number((loc.basePh + Math.sin(i * 0.5) * 0.2).toFixed(1)),
          temperatureC: 24.4,
          pumpStatus: "Idle",
          source: "demo",
          recordedAt,
        });
      }
      await prisma.telemetryReading.createMany({ data: entries });
    }
  }

  // Seed initial alerts if Alert table is empty
  const alertCount = await prisma.alert.count();
  if (alertCount === 0) {
    await prisma.alert.createMany({
      data: [
        {
          locationId: kietId,
          sensorNodeId: sensorIdByNode["NODE-RF-01"],
          category: "heavy_rainfall",
          severity: "warning",
          title: "Moderate-to-Heavy Rainfall Surge",
          description:
            "Catchment inflow rate rose to 45 L/min following sustained roof runoff across KIET Campus.",
          status: "active",
          triggeredAt: new Date(Date.now() - 18 * 60_000),
        },
        {
          locationId: acadId,
          sensorNodeId: sensorIdByNode["NODE-TK-02"],
          category: "tank_almost_full",
          severity: "warning",
          title: "Tank Approaching High Capacity",
          description:
            "Main Academic Block storage reached 81% (4,050 / 5,000 L). Automated bypass valve on standby.",
          status: "active",
          triggeredAt: new Date(Date.now() - 60 * 60_000),
        },
        {
          locationId: kietId,
          sensorNodeId: sensorIdByNode["NODE-TP-01"],
          category: "sensor_disconnected",
          severity: "info",
          title: "Telemetry Delay Observed",
          description:
            "Ambient Temp Sensor (NODE-TP-01) experienced a minor packet delay before re-syncing.",
          status: "acknowledged",
          triggeredAt: new Date(Date.now() - 3 * 3_600_000),
          acknowledgedAt: new Date(Date.now() - 2 * 3_600_000),
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
