/**
 * Mock dates are written as fixed literals around DEMO_TODAY and moved so that DEMO_TODAY is always the real today.
 * This keeps "This Month" figures and charts filled whenever the demo is opened. Remove once there is a backend.
 */
const DEMO_TODAY = "2025-05-14";

const DAY_MS = 86_400_000;
const loadedAt = Date.now();
const shiftMs = (Math.floor(loadedAt / DAY_MS) - Date.parse(DEMO_TODAY) / DAY_MS) * DAY_MS;

/**
 * "YYYY-MM-DD" stays a date; "YYYY-MM-DD HH:mm" and ISO strings (both UTC) become ISO UTC.
 * A time later today is capped at now, so nothing happens in the future.
 */
export function demoDate(value: string): string {
  if (value.length === 10) return new Date(Date.parse(value) + shiftMs).toISOString().slice(0, 10);
  const utc = value.includes("T") ? value : `${value.replace(" ", "T")}:00Z`;
  return new Date(Math.min(Date.parse(utc) + shiftMs, loadedAt)).toISOString();
}
