import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/store";
import { shouldAutoDetectLocation } from "@/lib/location";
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
    expect(shouldAutoDetectLocation({ ...DEFAULT_SETTINGS, city: "London", lat: 51.5072, lon: -0.1276, locationMode: "manual" })).toBe(false);
    expect(shouldAutoDetectLocation({ ...DEFAULT_SETTINGS, lat: 51.5072, lon: -0.1276 })).toBe(false);
  });
});