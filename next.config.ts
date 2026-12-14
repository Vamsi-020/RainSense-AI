import os from "node:os";
import type { NextConfig } from "next";

function getLocalNetworkOrigins(): string[] {
  const origins = new Set<string>(["127.0.0.1", "localhost"]);
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const iface of list ?? []) {
      if (iface.family === "IPv4" && iface.address) {
        origins.add(iface.address);
      }
    }
  }
  const extra = process.env.ALLOWED_DEV_ORIGINS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const host of extra ?? []) {
    origins.add(host);
  }
  return Array.from(origins);
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getLocalNetworkOrigins(),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
