import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MonitoringProvider } from "@/components/providers/MonitoringProvider";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { getSystemSettings } from "@/services/monitoring-service";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RainSense AI | Rainwater Monitoring System",
  description:
    "Real-time IoT monitoring of rooftop rainwater harvesting, storage tank levels, flow rates, and water quality.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialLocation = "KIET Campus";
  try {
    const settings = await getSystemSettings();
    if (settings?.activeLocation) {
      initialLocation = settings.activeLocation;
    }
  } catch {
    initialLocation = "KIET Campus";
  }

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col">
        <MonitoringProvider initialLocation={initialLocation}>
          <TopNavbar />
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 pt-3.5 pb-28 sm:px-6 sm:pt-4 lg:px-7 lg:pb-16">
            {children}
          </main>
        </MonitoringProvider>
      </body>
    </html>
  );
}
