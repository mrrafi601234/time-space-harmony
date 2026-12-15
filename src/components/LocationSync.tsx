import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSettings } from "@/lib/store";
import { getDeviceCoordinates, replaceLocation, shouldAutoDetectLocation } from "@/lib/location";
import { fetchWeather } from "@/services/weatherService";

export function LocationSync() {
  const [settings, setSettings] = useSettings();
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current || !shouldAutoDetectLocation(settings)) return;
    attempted.current = true;
    let active = true;
    void getDeviceCoordinates().then((coordinates) => {
      if (!active) return;
      setSettings((current) => replaceLocation(current, {
        city: "Current location",
        lat: coordinates.latitude,
        lon: coordinates.longitude,
        locationMode: "device",
      }));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [settings, setSettings]);

  const weather = useQuery({
    queryKey: ["weather", settings.lat, settings.lon, settings.unit],
    queryFn: () => fetchWeather(settings.lat, settings.lon, settings.unit),
    staleTime: 10 * 60000,
  });

  useEffect(() => {
    const timeZone = weather.data?.timezone;
    if (!timeZone || timeZone === settings.timeZone) return;
    const place = timeZone.split("/").at(-1)?.replaceAll("_", " ");
    setSettings((current) => ({
      ...current,
      timeZone,
      ...(current.locationMode === "device" && (current.city === "Current location" || current.city === "My location") && place ? { city: "Current location" } : {}),
    }));
  }, [weather.data?.timezone, settings.timeZone, settings.locationMode, settings.city, setSettings]);

  return null;
}