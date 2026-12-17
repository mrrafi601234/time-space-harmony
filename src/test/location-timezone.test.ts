import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/store";
import { replaceLocation, shouldAutoDetectLocation } from "@/lib/location";
import { dateAtInTimeZone, dateKeyInTimeZone, formatTimeInTimeZone } from "@/lib/timezone";

describe("location time zones", () => {
  it("moves from 1:59 AM to 3:00 AM when New York daylight saving time begins", () => {
    const before = formatTimeInTimeZone(new Date("2026-03-08T06:59:00Z"), "America/New_York", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const after = formatTimeInTimeZone(new Date("2026-03-08T07:00:00Z"), "America/New_York", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    expect(before).toBe("01:59");
    expect(after).toBe("03:00");
  });

  it("uses the location's calendar day at midnight boundaries", () => {
    expect(dateKeyInTimeZone(new Date("2026-01-01T04:30:00Z"), "America/New_York")).toBe("2025-12-31");
  });

  it("converts a local wall-clock time using the date's daylight-saving offset", () => {
    expect(dateAtInTimeZone("2026-07-01", "12:00", "America/New_York").toISOString()).toBe("2026-07-01T16:00:00.000Z");
  });

  it("auto-detects the starter location but respects saved manual locations", () => {
    expect(shouldAutoDetectLocation(DEFAULT_SETTINGS)).toBe(true);
    expect(shouldAutoDetectLocation({ lat: 51.5072, lon: -0.1276, locationMode: "manual" })).toBe(false);
    expect(shouldAutoDetectLocation({ lat: 51.5072, lon: -0.1276 })).toBe(false);
  });

  it("clears the old time zone when switching locations but preserves manual choices", () => {
    const updated = replaceLocation({ ...DEFAULT_SETTINGS, timeZone: "America/New_York" }, {
      city: "London",
      lat: 51.5072,
      lon: -0.1276,
      locationMode: "manual",
    });
    expect(updated.city).toBe("London");
    expect(updated.timeZone).toBeUndefined();
    expect(shouldAutoDetectLocation(updated)).toBe(false);
  });

  it("keeps prayer boundaries tied to local wall time after the spring clock change", async () => {
    const { getPrayerWindow } = await import("@/services/prayerService");
    const times = { Fajr: "05:30", Sunrise: "07:00", Dhuhr: "12:00", Asr: "15:00", Maghrib: "18:00", Isha: "20:00" };
    const window = getPrayerWindow(times, new Date("2026-03-08T16:30:00Z"), "America/New_York");
    expect(window?.name).toBe("Dhuhr");
    expect(window?.start.toISOString()).toBe("2026-03-08T16:00:00.000Z");
  });
});