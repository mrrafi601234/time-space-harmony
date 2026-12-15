export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function safeTimeZone(timeZone?: string): string | undefined {
  if (!timeZone) return undefined;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(0);
    return timeZone;
  } catch {
    return undefined;
  }
}

export function getZonedParts(date: Date, timeZone?: string): ZonedDateParts {
  const zone = safeTimeZone(timeZone);
  const parts = new Intl.DateTimeFormat("en-US", {
    ...(zone ? { timeZone: zone } : {}),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "0";
  return {
    year: Number(value("year")),
    month: Number(value("month")),
    day: Number(value("day")),
    hour: Number(value("hour")),
    minute: Number(value("minute")),
    second: Number(value("second")),
    weekday: WEEKDAYS[value("weekday")] ?? 0,
  };
}

export function dateKeyInTimeZone(date: Date, timeZone?: string): string {
  const { year, month, day } = getZonedParts(date, timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addCalendarDays(dateKey: string, days: number): string {
  const [year = 0, month = 1, day = 1] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function dateAtInTimeZone(dateKey: string, hhmm: string, timeZone?: string): Date {
  const [year = 0, month = 1, day = 1] = dateKey.split("-").map(Number);
  const [hour = 0, minute = 0] = hhmm.split(":").map(Number);
  if (!timeZone) return new Date(year, month - 1, day, hour, minute, 0, 0);

  const desired = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = desired;
  for (let attempt = 0; attempt < 4; attempt++) {
    const local = getZonedParts(new Date(timestamp), timeZone);
    const represented = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute);
    const adjustment = desired - represented;
    if (adjustment === 0) break;
    timestamp += adjustment;
  }
  return new Date(timestamp);
}

export function formatDateInTimeZone(date: Date, timeZone: string | undefined, options: Intl.DateTimeFormatOptions): string {
  const zone = safeTimeZone(timeZone);
  return date.toLocaleDateString(undefined, { ...options, ...(zone ? { timeZone: zone } : {}) });
}

export function formatTimeInTimeZone(date: Date, timeZone: string | undefined, options: Intl.DateTimeFormatOptions): string {
  const zone = safeTimeZone(timeZone);
  return date.toLocaleTimeString(undefined, { ...options, ...(zone ? { timeZone: zone } : {}) });
}