import { useLocalStorage } from "@/hooks/useLocalStorage";
import { addCalendarDays, dateKeyInTimeZone } from "@/lib/timezone";

export type WidgetKey = "clock" | "weather" | "forecast" | "prayer" | "tasks" | "classes";
export interface Settings {
  city: string;
  lat: number;
  lon: number;
  unit: "C" | "F";
  method: number;
  prayerVolume?: number;
  prayerAlarm?: boolean;
  ambient?: boolean;
  backgroundMode?: "images" | "particles";
  timeZone?: string;
  locationMode?: "device" | "manual";
  widgets: Record<WidgetKey, boolean>;
}
export const DEFAULT_SETTINGS: Settings = {
  city: "Brockton, MA",
  lat: 42.0834,
  lon: -71.0184,
  unit: "F",
  method: 2,
  backgroundMode: "images",
  locationMode: "device",
  widgets: { clock: true, weather: true, forecast: true, prayer: true, tasks: true, classes: true },
};
export const useSettings = () => useLocalStorage<Settings>("settings", DEFAULT_SETTINGS);

export type Category = "Work" | "Study" | "Personal";
export type Priority = "High" | "Medium" | "Low";
export interface Task { id: string; title: string; category: Category; priority: Priority; due: string; done: boolean }
const NO_TASKS: Task[] = [];
export const useTasks = () => useLocalStorage<Task[]>("tasks", NO_TASKS);

export interface Note { id: string; text: string; color: number }
const NO_NOTES: Note[] = [];
export const useNotes = () => useLocalStorage<Note[]>("notes", NO_NOTES);

export interface Habit { id: string; name: string; checks: string[] }
const NO_HABITS: Habit[] = [];
export const useHabits = () => useLocalStorage<Habit[]>("habits", NO_HABITS);

export type EventType = "Event" | "Exam" | "Class" | "Deadline";
export interface CalEvent { id: string; date: string; title: string; type: EventType }
const NO_EVENTS: CalEvent[] = [];
export const useEvents = () => useLocalStorage<CalEvent[]>("events", NO_EVENTS);

export type SoundKey = "beep" | "chime" | "digital";
export interface Alarm { id: string; label: string; time: string; days: number[]; enabled: boolean; sound: SoundKey }
const NO_ALARMS: Alarm[] = [];
export const useAlarms = () => useLocalStorage<Alarm[]>("alarms", NO_ALARMS);

export const uid = () => Math.random().toString(36).slice(2, 10);
export const ymd = (d: Date, timeZone?: string) => {
  if (timeZone) return dateKeyInTimeZone(d, timeZone);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const daysUntil = (date: string, today = new Date(), timeZone?: string) => {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const [todayYear = 0, todayMonth = 1, todayDay = 1] = ymd(today, timeZone).split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(todayYear, todayMonth - 1, todayDay)) / 86400000);
};

export interface ClassItem { id: string; subject: string; instructor: string; room: string; days: number[]; start: string; end: string }
const NO_CLASSES: ClassItem[] = [];
export const useClasses = () => useLocalStorage<ClassItem[]>("classes", NO_CLASSES);

const NO_POMO: Record<string, number> = {};
/** Completed Pomodoro work sessions per day (YYYY-MM-DD → count). */
export const usePomoLog = () => useLocalStorage<Record<string, number>>("pomoLog", NO_POMO);

/** Consecutive days with activity, ending today (or yesterday if today has none yet). */
export function streak(days: Iterable<string>, today = new Date(), timeZone?: string) {
  const set = new Set(days);
  let date = ymd(today, timeZone);
  if (!set.has(date)) date = addCalendarDays(date, -1);
  let n = 0;
  while (set.has(date)) { n++; date = addCalendarDays(date, -1); }
  return n;
}
