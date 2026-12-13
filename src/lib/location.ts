import { DEFAULT_SETTINGS, type Settings } from "@/lib/store";

export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
}

export function shouldAutoDetectLocation(settings: Pick<Settings, "lat" | "lon" | "locationMode">): boolean {
  if (settings.locationMode === "manual") return false;
  if (settings.locationMode === "device") return true;
  return settings.lat === DEFAULT_SETTINGS.lat && settings.lon === DEFAULT_SETTINGS.lon;
}

export function getDeviceCoordinates(): Promise<DeviceCoordinates> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.reject(new Error("Location is not available in this browser."));
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      () => reject(new Error("Location permission was denied or unavailable.")),
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 12000 },
    );
  });
}

export function replaceLocation(
  settings: Settings,
  location: { city: string; lat: number; lon: number; locationMode: "device" | "manual" },
): Settings {
  const next = { ...settings, ...location };
  delete next.timeZone;
  return next;
}