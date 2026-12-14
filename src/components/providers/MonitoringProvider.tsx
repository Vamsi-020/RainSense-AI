"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

interface MonitoringContextValue {
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const MonitoringContext = createContext<MonitoringContextValue>({
  selectedLocation: "KIET Campus",
  setSelectedLocation: () => {},
  sidebarOpen: false,
  setSidebarOpen: () => {},
});

function LocationHydrator({
  onHydrate,
}: {
  onHydrate: (loc: string) => void;
}) {
  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.settings?.activeLocation) {
          onHydrate(data.settings.activeLocation);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [onHydrate]);

  return null;
}

export function MonitoringProvider({
  children,
  initialLocation = "KIET Campus",
}: {
  children: React.ReactNode;
  initialLocation?: string;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <LocationHydrator onHydrate={setSelectedLocation} />
      <MonitoringContext.Provider
        value={{
          selectedLocation,
          setSelectedLocation,
          sidebarOpen,
          setSidebarOpen,
        }}
      >
        {children}
      </MonitoringContext.Provider>
    </QueryClientProvider>
  );
}

export function useLocationContext() {
  return useContext(MonitoringContext);
}
