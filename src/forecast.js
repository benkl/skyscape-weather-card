// The information panel: summary insights, tabbed hourly forecast and
// expandable daily forecast. Every metric is optional: integrations differ
// in what they provide, so rows, tabs and charts appear only when there is
// data for them.

import { temperatureColor, uvBand } from "./colors.js";
import {
  cardinal,
  dayKey,
  esc,
  formatClock,
  formatHour,
  formatNumber,
  formatTemperature,
  formatWeekday,
  toCelsius,
  toKmh,
} from "./format.js";
import { GLYPHS, weatherIcon } from "./icons.js";
import { t } from "./i18n.js";
import { isDaylight, sunTimes } from "./sun.js";

export const HOUR_WIDTH = 54;
const HOUR = 3600000;

const has = (items, key) => items.some((i) => i[key] !== undefined && i[key] !== null);
const num = (v) => (v === undefined || v === null || Number.isNaN(Number(v)) ? null : Number(v));
const isSnow = (condition) => /snow/.test(condition ?? "");

/** Smooth path through points (Catmull–Rom converted to cubic Béziers). */
export function smoothPath(points) {
  if (points.length < 2) return "";
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/** Whether an hour counts as wet (probability ≥ 50 %, or measurable amount). */
export function isWet(hour) {
  const p = num(hour.precipitation_probability);
  const amount = num(hour.precipitation) ?? 0;
  if (p !== null) return p >= 50 || amount >= 0.5;
  return amount >= 0.2;
}

/** Upcoming hours, starting with the current one. */
export function upcomingHours(hourly, now, count) {
  return (hourly ?? []).filter((h) => new Date(h.datetime) > new Date(now.valueOf() - HOUR)).slice(0, count);
}

// ------------------------------------------------------------ summary

/**
 * Short, plain-language insights about the next hours and days.
 * Returns [{ glyph, text }].
 */
export function insights(ctx, hours, days) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const out = [];
  const at = (h) => formatHour(hass, new Date(h.datetime));

  if (hours.length) {
    const kind = (h) => t(hass, isSnow(h.condition) ? "kind_snow" : "kind_rain");
    if (isWet(hours[0])) {
      const end = hours.findIndex((h) => !isWet(h));
      out.push({
        glyph: "humidity",
        text: end > 0 ? t(hass, "rain_until", kind(hours[0]), at(hours[end])) : t(hass, "rain_all", kind(hours[0]), hours.length),
      });
    } else {
      const start = hours.findIndex(isWet);
      if (start > 0) {
        const p = num(hours[start].precipitation_probability);
        out.push({
          glyph: "humidity",
          text: t(hass, "rain_from", kind(hours[start]), at(hours[start])) + (p !== null ? ` (${formatNumber(hass, p)} %)` : ""),
        });
      } else {
        out.push({ glyph: "humidity", text: t(hass, "dry", hours.length) });
      }
    }

    const temps = hours.filter((h) => num(h.temperature) !== null);
    if (temps.length > 2) {
      const hi = temps.reduce((m, h) => (h.temperature > m.temperature ? h : m));
      const lo = temps.reduce((m, h) => (h.temperature < m.temperature ? h : m));
      out.push({
        glyph: "feels_like",
        text: t(hass, "temp_range", formatTemperature(hass, hi.temperature), at(hi), formatTemperature(hass, lo.temperature), at(lo)),
      });
    }

    const gusty = has(hours, "wind_gust_speed");
    const windKey = gusty ? "wind_gust_speed" : "wind_speed";
    if (has(hours, windKey)) {
      const peak = hours.reduce((m, h) => ((num(h[windKey]) ?? 0) > (num(m[windKey]) ?? 0) ? h : m));
      if (toKmh(peak[windKey], a.wind_speed_unit) >= 30) {
        const speed = `${formatNumber(hass, peak[windKey])} ${a.wind_speed_unit ?? ""}`.trim();
        out.push({ glyph: "wind", text: t(hass, gusty ? "gusts_peak" : "wind_peak", speed, at(peak)) });
      }
    }

    if (has(hours, "uv_index")) {
      const peak = hours.reduce((m, h) => ((num(h.uv_index) ?? 0) > (num(m.uv_index) ?? 0) ? h : m));
      if ((num(peak.uv_index) ?? 0) >= 6) {
        out.push({
          glyph: "uv",
          text: t(hass, "uv_peak", formatNumber(hass, peak.uv_index), t(hass, uvBand(peak.uv_index).key), at(peak)),
        });
      }
    }
  }

  if (days?.length > 1 && num(days[0].temperature) !== null && num(days[1].temperature) !== null) {
    const diff = days[1].temperature - days[0].temperature;
    if (Math.abs(diff) >= 3) {
      const delta = `${formatNumber(hass, Math.round(Math.abs(diff)))}°`;
      out.push({ glyph: "clouds", text: t(hass, diff > 0 ? "tomorrow_warmer" : "tomorrow_cooler", delta) });
    }
  }
  return out;
}

export function summaryHtml(ctx, hours, days) {
  const items = insights(ctx, hours, days);
  if (!items.length) return "";
  return `<ul class="summary clickable">${items
    .map((i) => `<li>${GLYPHS[i.glyph]}<span>${esc(i.text)}</span></li>`)
    .join("")}</ul>`;
}

// ------------------------------------------------------------ hourly

const METRICS = ["temperature", "precipitation", "wind", "details"];

/** Tabs that have data to show. */
export function availableMetrics(hours) {
  return METRICS.filter((m) => {
    if (m === "temperature") return has(hours, "temperature");
    if (m === "precipitation") return has(hours, "precipitation") || has(hours, "precipitation_probability");
    if (m === "wind") return has(hours, "wind_speed") || has(hours, "wind_gust_speed");
    return ["humidity", "cloud_coverage", "uv_index", "dew_point", "pressure", "apparent_temperature"].some((k) => has(hours, k));
  });
}

function pointsFor(values, height, top, bottom) {
  const valid = values.filter((v) => v !== null);
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const span = Math.max(1, max - min);
  return values.map((v, i) => [i * HOUR_WIDTH + HOUR_WIDTH / 2, v === null ? null : top + (1 - (v - min) / span) * (height - top - bottom)]);
}

function temperatureChart(ctx, hours) {
  const { hass, stateObj, uid } = ctx;
  const unit = stateObj.attributes.temperature_unit;
  const width = hours.length * HOUR_WIDTH;
  const temps = hours.map((h) => num(h.temperature));
  const feels = hours.map((h) => num(h.apparent_temperature));
  const showFeels = feels.some((v) => v !== null);
  const all = showFeels ? [...temps, ...feels] : temps;
  const valid = all.filter((v) => v !== null);
  const min = Math.min(...valid);
  const span = Math.max(1, Math.max(...valid) - min);
  const y = (v) => 22 + (1 - (v - min) / span) * 38;
  const pts = temps.map((v, i) => [i * HOUR_WIDTH + HOUR_WIDTH / 2, y(v ?? min)]);
  const gid = `${uid}-tgrad`;
  const stops = temps
    .map((v, i) => `<stop offset="${(pts[i][0] / width).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`)
    .join("");
  const line = smoothPath(pts);
  const feelsLine = showFeels
    ? `<path d="${smoothPath(feels.map((v, i) => [pts[i][0], y(v ?? temps[i] ?? min)]))}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.7"/>`
    : "";
  return `<svg class="h-chart" width="${width}" height="70" viewBox="0 0 ${width} 70" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" x2="${width}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
      <path d="${line} L${pts[pts.length - 1][0]} 70 L${pts[0][0]} 70Z" fill="url(#${gid})" opacity="0.1"/>
      ${feelsLine}
      <path d="${line}" fill="none" stroke="url(#${gid})" stroke-width="2" stroke-linecap="round"/>
      ${pts.map(([x, py], i) => `<circle cx="${x}" cy="${py.toFixed(1)}" r="2.4" fill="${temperatureColor(toCelsius(temps[i], unit))}"/><text x="${x}" y="${(py - 7).toFixed(1)}">${formatTemperature(hass, temps[i])}</text>`).join("")}
    </svg>${
      showFeels
        ? `<div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${feels
            .map((v) => `<span class="muted">${v === null ? "" : formatTemperature(hass, v)}</span>`)
            .join("")}</div><div class="h-legend"><i class="dash"></i>${esc(t(hass, "feels_like"))}</div>`
        : ""
    }`;
}

function precipitationChart(ctx, hours) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.precipitation_unit ?? "";
  const prob = has(hours, "precipitation_probability");
  const amounts = hours.map((h) => num(h.precipitation) ?? 0);
  const maxAmount = Math.max(1, ...amounts);
  const cols = hours
    .map((h, i) => {
      const p = num(h.precipitation_probability);
      const value = prob ? (p ?? 0) / 100 : amounts[i] / maxAmount;
      const snow = isSnow(h.condition);
      return `<div class="h-bar">
          <span class="top">${prob ? (p ? `${formatNumber(hass, p)}%` : "") : amounts[i] > 0 ? formatNumber(hass, amounts[i], amounts[i] < 10 ? 1 : 0) : ""}</span>
          <i class="${snow ? "snow" : ""}" style="height:${Math.max(value > 0 ? 3 : 0, value * 46).toFixed(0)}px"></i>
          <span class="bottom">${prob && amounts[i] > 0 ? formatNumber(hass, amounts[i], amounts[i] < 10 ? 1 : 0) : ""}</span>
        </div>`;
    })
    .join("");
  const legend = prob
    ? `${esc(t(hass, "probability"))}${has(hours, "precipitation") ? ` · ${esc(t(hass, "amount"))} (${esc(unit)})` : ""}`
    : `${esc(t(hass, "amount"))} (${esc(unit)})`;
  return `<div class="h-bars" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${cols}</div>
    <div class="h-legend">${legend}</div>`;
}

function windChart(ctx, hours) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.wind_speed_unit ?? "";
  const width = hours.length * HOUR_WIDTH;
  const speeds = hours.map((h) => num(h.wind_speed));
  const gusts = hours.map((h) => num(h.wind_gust_speed));
  const showGusts = gusts.some((v) => v !== null);
  const valid = [...speeds, ...gusts].filter((v) => v !== null);
  const max = Math.max(1, ...valid);
  const y = (v) => 18 + (1 - v / max) * 40;
  const pts = speeds.map((v, i) => [i * HOUR_WIDTH + HOUR_WIDTH / 2, y(v ?? 0)]);
  const gustLine = showGusts
    ? `<path d="${smoothPath(gusts.map((v, i) => [pts[i][0], y(v ?? speeds[i] ?? 0)]))}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.7"/>`
    : "";
  const arrows = hours
    .map((h) => {
      const bearing = num(h.wind_bearing);
      return `<span>${
        bearing === null ? "" : GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(bearing + 180) % 360}deg)"`)
      }<small>${esc(cardinal(hass, bearing))}</small></span>`;
    })
    .join("");
  return `<svg class="h-chart" width="${width}" height="64" viewBox="0 0 ${width} 64" aria-hidden="true">
      ${gustLine}
      <path d="${smoothPath(pts)}" fill="none" stroke="var(--primary-text-color)" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
      ${pts.map(([x, py], i) => `<circle cx="${x}" cy="${py.toFixed(1)}" r="2.2" fill="var(--primary-text-color)"/><text x="${x}" y="${(py - 7).toFixed(1)}">${speeds[i] === null ? "" : formatNumber(hass, speeds[i])}</text>`).join("")}
    </svg>
    ${showGusts ? `<div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${gusts.map((v) => `<span class="muted">${v === null ? "" : formatNumber(hass, v)}</span>`).join("")}</div>` : ""}
    <div class="h-row arrows" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${arrows}</div>
    <div class="h-legend">${esc(t(hass, "wind"))} (${esc(unit)})${showGusts ? ` · <i class="dash"></i>${esc(t(hass, "gust_label"))}` : ""}</div>`;
}

function detailsTable(ctx, hours) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const rows = [
    ["humidity", (h) => (num(h.humidity) === null ? "" : `${formatNumber(hass, h.humidity)}%`)],
    ["clouds", (h) => (num(h.cloud_coverage) === null ? "" : `${formatNumber(hass, h.cloud_coverage)}%`)],
    ["uv", (h) => (num(h.uv_index) === null ? "" : formatNumber(hass, h.uv_index))],
    ["feels_like", (h) => (num(h.apparent_temperature) === null ? "" : formatTemperature(hass, h.apparent_temperature))],
    ["dew_point", (h) => (num(h.dew_point) === null ? "" : formatTemperature(hass, h.dew_point))],
    ["pressure", (h) => (num(h.pressure) === null ? "" : formatNumber(hass, h.pressure))],
  ].filter(([, fn]) => hours.some((h) => fn(h) !== ""));
  return rows
    .map(
      ([key, fn]) => `<div class="h-label">${esc(t(hass, key))}${key === "pressure" ? ` (${esc(a.pressure_unit ?? "")})` : ""}</div>
        <div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${hours
          .map((h) => {
            const value = fn(h);
            const band = key === "uv" && value !== "" ? uvBand(h.uv_index) : null;
            return `<span>${band ? `<i class="band" style="background:${band.color}"></i>` : ""}${esc(value)}</span>`;
          })
          .join("")}</div>`,
    )
    .join("");
}

export function hourlyHtml(ctx, hours, metric) {
  const { hass } = ctx;
  if (!hours.length) return "";
  const metrics = availableMetrics(hours);
  const active = metrics.includes(metric) ? metric : metrics[0];
  const now = ctx.now;
  const tabs =
    metrics.length > 1
      ? `<div class="tabs" role="tablist">${metrics
          .map(
            (m) =>
              `<button type="button" role="tab" data-tab="${m}" aria-selected="${m === active}" class="${m === active ? "active" : ""}">${esc(t(hass, `tab_${m}`))}</button>`,
          )
          .join("")}</div>`
      : "";
  const cols = hours
    .map((h, i) => {
      const date = new Date(h.datetime);
      const label = i === 0 && date <= now ? t(hass, "now") : formatHour(hass, date);
      return `<div class="h-col ${i === 0 ? "now" : ""}"><div class="h-time">${esc(label)}</div>${weatherIcon(
        h.condition,
        !isDaylight(date, ctx.lat, ctx.lon),
      )}</div>`;
    })
    .join("");
  const body =
    active === "precipitation"
      ? precipitationChart(ctx, hours)
      : active === "wind"
        ? windChart(ctx, hours)
        : active === "details"
          ? detailsTable(ctx, hours)
          : temperatureChart(ctx, hours);
  return `<section class="hourly-panel">${tabs}
    <div class="hourly"><div class="h-track" style="width:${hours.length * HOUR_WIDTH}px">
      <div class="h-cols" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${cols}</div>
      ${body}
    </div></div></section>`;
}

// ------------------------------------------------------------ daily

function formatDuration(hass, ms) {
  const minutes = Math.round(ms / 60000);
  return t(hass, "duration", Math.floor(minutes / 60), String(minutes % 60).padStart(2, "0"));
}

function metaLine(ctx, d) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const parts = [];
  const p = num(d.precipitation_probability);
  const amount = num(d.precipitation);
  if (p !== null || (amount ?? 0) > 0) {
    const bits = [];
    if (p !== null) bits.push(`${formatNumber(hass, p)}%`);
    if ((amount ?? 0) > 0) bits.push(`${formatNumber(hass, amount, amount < 10 ? 1 : 0)} ${a.precipitation_unit ?? ""}`.trim());
    parts.push(`<span class="rain">${GLYPHS.humidity}${esc(bits.join(" · "))}</span>`);
  }
  if (num(d.wind_speed) !== null) {
    const arrow =
      num(d.wind_bearing) !== null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(d.wind_bearing + 180) % 360}deg)"`) : "";
    const gust = num(d.wind_gust_speed) !== null ? `–${formatNumber(hass, d.wind_gust_speed)}` : "";
    parts.push(`<span>${arrow}${esc(`${formatNumber(hass, d.wind_speed)}${gust} ${a.wind_speed_unit ?? ""}`.trim())}</span>`);
  }
  if (num(d.uv_index) !== null) {
    const band = uvBand(d.uv_index);
    parts.push(`<span><i class="band" style="background:${band.color}"></i>UV ${esc(formatNumber(hass, d.uv_index))}</span>`);
  }
  return parts.join("");
}

function dayDetail(ctx, d, hourly) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const date = new Date(d.datetime);
  const tiles = [];
  const tile = (glyph, label, value) =>
    `<div class="tile">${GLYPHS[glyph]}<div class="label">${esc(label)}</div><div class="value">${value}</div></div>`;
  const sun = sunTimes(new Date(date.valueOf()), ctx.lat, ctx.lon);
  if (sun.sunrise) {
    tiles.push(tile("uv", t(hass, "sunrise"), esc(formatClock(hass, sun.sunrise))));
    tiles.push(tile("uv", t(hass, "sunset"), esc(formatClock(hass, sun.sunset))));
    tiles.push(tile("clouds", t(hass, "day_length"), esc(formatDuration(hass, sun.sunset - sun.sunrise))));
  }
  if (num(d.precipitation_probability) !== null) tiles.push(tile("humidity", t(hass, "probability"), `${formatNumber(hass, d.precipitation_probability)}<small>%</small>`));
  if (num(d.precipitation) !== null) tiles.push(tile("humidity", t(hass, "precipitation"), `${formatNumber(hass, d.precipitation, d.precipitation < 10 ? 1 : 0)}<small>${esc(a.precipitation_unit ?? "")}</small>`));
  if (num(d.wind_speed) !== null) {
    const arrow = num(d.wind_bearing) !== null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(d.wind_bearing + 180) % 360}deg)"`) : "";
    tiles.push(tile("wind", t(hass, "wind"), `${arrow}${formatNumber(hass, d.wind_speed)}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, d.wind_bearing))}</small>`));
  }
  if (num(d.wind_gust_speed) !== null) tiles.push(tile("wind", t(hass, "gust_label"), `${formatNumber(hass, d.wind_gust_speed)}<small>${esc(a.wind_speed_unit ?? "")}</small>`));
  if (num(d.uv_index) !== null) {
    const band = uvBand(d.uv_index);
    tiles.push(tile("uv", t(hass, "uv"), `<i class="band" style="background:${band.color}"></i>${formatNumber(hass, d.uv_index)}<small>${esc(t(hass, band.key))}</small>`));
  }
  if (num(d.humidity) !== null) tiles.push(tile("humidity", t(hass, "humidity"), `${formatNumber(hass, d.humidity)}<small>%</small>`));
  if (num(d.cloud_coverage) !== null) tiles.push(tile("clouds", t(hass, "clouds"), `${formatNumber(hass, d.cloud_coverage)}<small>%</small>`));
  if (num(d.apparent_temperature) !== null) tiles.push(tile("feels_like", t(hass, "feels_like"), formatTemperature(hass, d.apparent_temperature)));
  if (num(d.dew_point) !== null) tiles.push(tile("dew_point", t(hass, "dew_point"), formatTemperature(hass, d.dew_point)));
  if (num(d.pressure) !== null) tiles.push(tile("pressure", t(hass, "pressure"), `${formatNumber(hass, d.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));

  // Hour-by-hour sparkline for this day, where hourly data reaches.
  const key = dayKey(hass, date);
  const hours = (hourly ?? []).filter((h) => dayKey(hass, new Date(h.datetime)) === key);
  let spark = "";
  if (hours.length >= 4) {
    const unit = a.temperature_unit;
    const w = 300;
    const temps = hours.map((h) => num(h.temperature) ?? 0);
    const pts = pointsFor(temps, 54, 14, 8).map(([, py], i) => [((i + 0.5) / hours.length) * w, py]);
    const amounts = hours.map((h) => num(h.precipitation_probability) ?? (num(h.precipitation) ? Math.min(100, h.precipitation * 40) : 0));
    const hi = temps.indexOf(Math.max(...temps));
    const lo = temps.indexOf(Math.min(...temps));
    spark = `<div class="spark"><svg viewBox="0 0 ${w} 64" preserveAspectRatio="none" aria-hidden="true">
        ${amounts.map((v, i) => (v > 0 ? `<rect x="${(((i + 0.2) / hours.length) * w).toFixed(1)}" y="${(64 - (v / 100) * 20).toFixed(1)}" width="${((0.6 / hours.length) * w).toFixed(1)}" height="${((v / 100) * 20).toFixed(1)}" fill="#5b9bd5" opacity="0.5"/>` : "")).join("")}
        <path d="${smoothPath(pts)}" fill="none" stroke="${temperatureColor(toCelsius(Math.max(...temps), unit))}" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="spark-labels"><span>${esc(formatHour(hass, new Date(hours[0].datetime)))}</span>
        <span>↑ ${formatTemperature(hass, temps[hi])} ${esc(formatHour(hass, new Date(hours[hi].datetime)))} · ↓ ${formatTemperature(hass, temps[lo])} ${esc(formatHour(hass, new Date(hours[lo].datetime)))}</span>
        <span>${esc(formatHour(hass, new Date(hours[hours.length - 1].datetime)))}</span></div></div>`;
  }
  return `<div class="d-detail">${spark}<div class="details">${tiles.join("")}</div></div>`;
}

export function dailyHtml(ctx, daily, hourly, openKey, count) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.temperature_unit;
  const todayKey = dayKey(hass, ctx.now);
  const days = daily.filter((d) => dayKey(hass, new Date(d.datetime)) >= todayKey).slice(0, count);
  if (!days.length) return "";
  const lows = days.map((d) => num(d.templow) ?? num(d.temperature));
  const highs = days.map((d) => num(d.temperature) ?? num(d.templow));
  const min = Math.min(...lows);
  const span = Math.max(1, Math.max(...highs) - min);
  const current = num(stateObj.attributes.temperature);

  const rows = days
    .map((d, i) => {
      const date = new Date(d.datetime);
      const key = dayKey(hass, date);
      const isToday = key === todayKey;
      const open = key === openKey;
      const left = ((lows[i] - min) / span) * 100;
      const right = ((highs[i] - min) / span) * 100;
      const gradient = `linear-gradient(90deg, ${temperatureColor(toCelsius(lows[i], unit))}, ${temperatureColor(toCelsius(highs[i], unit))})`;
      const dot =
        isToday && current !== null
          ? `<i class="dot" style="left:${Math.min(100, Math.max(0, ((current - min) / span) * 100)).toFixed(1)}%"></i>`
          : "";
      const label = hass.formatEntityState ? hass.formatEntityState(stateObj, d.condition) : d.condition;
      const meta = metaLine(ctx, d);
      return `<div class="d-item ${open ? "open" : ""}">
        <button type="button" class="d-row" data-day="${key}" aria-expanded="${open}">
          <span class="d-day">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</span>
          ${weatherIcon(d.condition, false)}
          <span class="d-cond">${esc(label)}</span>
          <span class="d-low">${num(d.templow) !== null ? formatTemperature(hass, lows[i]) : ""}</span>
          <span class="d-bar"><span class="seg" style="left:${left.toFixed(1)}%;width:${Math.max(0, right - left).toFixed(1)}%;background:${gradient}"></span>${dot}</span>
          <span class="d-high">${formatTemperature(hass, highs[i])}</span>
          <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        ${meta ? `<div class="d-meta">${meta}</div>` : ""}
        ${open ? dayDetail(ctx, d, hourly) : ""}
      </div>`;
    })
    .join("");
  return `<section class="daily">${rows}</section>`;
}
