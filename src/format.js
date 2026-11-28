// Locale-aware formatting and unit handling.

import { languageOf, t } from "./i18n.js";

function locale(hass) {
  return hass?.locale?.language || languageOf(hass);
}

/** Time zone to display: the server's or the browser's (HA profile setting). */
export function timeZone(hass) {
  const setting = hass?.locale?.time_zone;
  if (setting === "server" && hass?.config?.time_zone) return hass.config.time_zone;
  if (setting === "local" || setting === undefined) return undefined;
  return hass?.config?.time_zone;
}

function hour12(hass) {
  const fmt = hass?.locale?.time_format;
  if (fmt === "12") return true;
  if (fmt === "24") return false;
  return undefined; // language / system default
}

export function formatNumber(hass, value, digits = 0) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "–";
  return new Intl.NumberFormat(locale(hass), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(value));
}

export const formatTemperature = (hass, value) =>
  value === null || value === undefined ? "–" : `${formatNumber(hass, Math.round(Number(value)))}°`;

export function formatHour(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), {
    hour: "numeric",
    hour12: hour12(hass),
    timeZone: timeZone(hass),
  }).format(date);
}

export function formatClock(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), {
    hour: "numeric",
    minute: "2-digit",
    hour12: hour12(hass),
    timeZone: timeZone(hass),
  }).format(date);
}

export function formatWeekday(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), { weekday: "short", timeZone: timeZone(hass) }).format(date);
}

/** Calendar day key (YYYY-MM-DD) in the display time zone. */
export function dayKey(hass, date) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timeZone(hass),
  }).format(date);
}

/** Convert a temperature to °C for colour scales. */
export function toCelsius(value, unit) {
  if (value === null || value === undefined) return null;
  return unit && unit.includes("F") ? ((Number(value) - 32) * 5) / 9 : Number(value);
}

const WIND_TO_KMH = { "km/h": 1, "m/s": 3.6, mph: 1.609344, kn: 1.852, "ft/s": 1.09728 };

/** Convert a wind speed to km/h for animation intensity. */
export function toKmh(value, unit) {
  if (value === null || value === undefined) return 0;
  return Number(value) * (WIND_TO_KMH[unit] ?? 1);
}

/** 16-point compass direction for a bearing in degrees. */
export function cardinal(hass, bearing) {
  if (bearing === null || bearing === undefined || Number.isNaN(Number(bearing))) return "";
  const points = t(hass, "cardinals").split(",");
  const index = Math.round((((Number(bearing) % 360) + 360) % 360) / 22.5) % 16;
  return points[index];
}

/** Escape text for safe use inside HTML. */
export function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

/** Deterministic pseudo-random generator, so scenes don't reshuffle on re-render. */
export function seededRandom(seed) {
  let a = 0;
  for (const ch of String(seed)) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) + 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
