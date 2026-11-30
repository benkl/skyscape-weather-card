// Ultra-compact layout: maximum information per pixel.
//
//   summary line        "Rain likely from 15:00 (80 %) · Gusts up to 55 km/h around 20:00"
//   metric strip        humidity · wind · UV · pressure · sunrise–sunset
//   24 h micro-chart    temperature curve + precipitation bars, fits the width (no scrolling);
//                       its labels sit on the day columns below (7 days → every 4 h), high/low are dots
//   day columns         day · icon · high/low · rain chance or amount
//
// Everything is plain HTML/SVG without animation; it adapts to the data the
// weather integration provides.

import { temperatureColor, uvBand } from "./colors.js";
import { cardinal, dayKey, esc, formatClock, formatHour, formatNumber, formatTemperature, formatWeekday, toCelsius } from "./format.js";
import { insights, isWet, smoothPath } from "./forecast.js";
import { GLYPHS, weatherIcon } from "./icons.js";
import { t } from "./i18n.js";
import { isDaylight, sunTimes } from "./sun.js";

const num = (v) => (v === undefined || v === null || Number.isNaN(Number(v)) ? null : Number(v));
const arrow = (bearing) =>
  bearing === null ? "" : GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(bearing + 180) % 360}deg)"`);

/** Inline metric strip with the current conditions. */
export function metricStrip(ctx) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const items = [];
  const item = (glyph, label, value) =>
    `<span class="m" title="${esc(label)}">${GLYPHS[glyph]}${value}</span>`;
  if (num(a.humidity) !== null) items.push(item("humidity", t(hass, "humidity"), `${formatNumber(hass, a.humidity)}%`));
  if (num(a.wind_speed) !== null) {
    const gust = num(a.wind_gust_speed) !== null ? `–${formatNumber(hass, a.wind_gust_speed)}` : "";
    items.push(
      item(
        "wind",
        t(hass, "wind"),
        `${arrow(num(a.wind_bearing))}${formatNumber(hass, a.wind_speed)}${gust}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, a.wind_bearing))}</small>`,
      ),
    );
  }
  if (num(a.uv_index) !== null) {
    const band = uvBand(a.uv_index);
    items.push(item("uv", t(hass, "uv"), `<i class="band" style="background:${band.color}"></i>${formatNumber(hass, a.uv_index)}`));
  }
  if (num(a.pressure) !== null) items.push(item("pressure", t(hass, "pressure"), `${formatNumber(hass, a.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));
  const sun = sunTimes(ctx.now, ctx.lat, ctx.lon);
  if (sun.sunrise) {
    items.push(
      `<span class="m" title="${esc(`${t(hass, "sunrise")} – ${t(hass, "sunset")}`)}"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 6v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8"/></svg>${esc(formatClock(hass, sun.sunrise))}–${esc(formatClock(hass, sun.sunset))}</span>`,
    );
  }
  return items.length ? `<div class="c-metrics">${items.join("")}</div>` : "";
}

/** Horizontal centre of grid column k, as CSS, matching .c-days (gap 2px). */
const colCenter = (k, cols) => `calc((100% - ${(cols - 1) * 2}px) / ${cols} * ${k + 0.5} + ${k * 2}px)`;

/**
 * 24-hour micro-chart that fits the card width. Its labels sit on the same
 * columns as the day forecast underneath: `columns` ticks, one per day column,
 * evenly spaced in hours, from now (first column) to ~24 h ahead (last column).
 */
export function microChart(ctx, allHours, columns = 7) {
  const { hass, stateObj, uid } = ctx;
  const cols = columns >= 4 ? columns : 7;
  // ideally a whole number of hours per column (7 days → 4 h, 5 → 6 h …)
  const hours = allHours.slice(0, Math.max(1, Math.round(24 / (cols - 1))) * (cols - 1) + 1);
  const n = hours.length;
  if (n < 3) return "";
  const step = (n - 1) / (cols - 1); // hours per column; fractional only if the forecast is short
  const unit = stateObj.attributes.temperature_unit;
  const W = 240;
  const H = 38;
  const temps = hours.map((h) => num(h.temperature));
  const valid = temps.filter((v) => v !== null);
  const tMax = Math.max(...valid);
  const tMin = Math.min(...valid);
  // At least 4 degrees of vertical range so a flat day stays calm, centred in the band.
  const span = Math.max(4, tMax - tMin);
  const base = (tMax + tMin) / 2 - span / 2;
  const TOP = 15; // room above for the labels
  const BAND = 17; // curve height; rain bars sit underneath
  // hour i sits i/step columns to the right of the first column's centre
  const x = (i) => ((0.5 + i / step) / cols) * W;
  const slot = W / cols / step; // width of one hour
  const y = (v) => TOP + (1 - (v - base) / span) * BAND;
  const pts = temps.map((v, i) => [x(i), y(v ?? tMin)]);

  const prob = hours.some((h) => num(h.precipitation_probability) !== null);
  const amounts = hours.map((h) => num(h.precipitation) ?? 0);
  const maxAmount = Math.max(1, ...amounts);
  const rain = hours
    .map((h, i) => {
      const v = prob ? (num(h.precipitation_probability) ?? 0) / 100 : amounts[i] / maxAmount;
      if (v <= 0) return "";
      const bh = Math.max(1.5, v * 10);
      const snow = /snow/.test(h.condition ?? "");
      return `<rect x="${(x(i) - slot * 0.3).toFixed(2)}" y="${(H - bh).toFixed(2)}" width="${(slot * 0.6).toFixed(2)}" height="${bh.toFixed(2)}" rx="0.6" fill="${snow ? "#8fb3d1" : "#5b9bd5"}" opacity="${isWet(h) ? 0.85 : 0.45}"/>`;
    })
    .join("");

  const gid = `${uid}-mgrad`;
  const stops = temps
    .map((v, i) => `<stop offset="${(x(i) / W).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`)
    .join("");

  // One regular grid for icons, temperatures and times; each label rides just above the curve.
  // one tick per column, pinned to the column centre
  const ticks = Array.from({ length: cols }, (_, k) => Math.round(k * step));
  const at = (i) => {
    const k = ticks.indexOf(i);
    return k >= 0 ? colCenter(k, cols) : `${((x(i) / W) * 100).toFixed(2)}%`;
  };
  const tempLabels = ticks
    .filter((i) => temps[i] !== null)
    .map(
      (i) =>
        `<span style="left:${at(i)};top:${(((y(temps[i]) - 8) / H) * 100).toFixed(1)}%">${formatTemperature(hass, temps[i])}</span>`,
    )
    .join("");
  // The day's high and low are marked on the curve itself instead of shifting a label.
  const hi = temps.indexOf(tMax);
  const lo = temps.indexOf(tMin);
  const marks = (tMax - tMin >= 1 ? [hi, lo] : [])
    .map((i) => `<i class="${i === hi ? "hi" : "lo"}" style="left:${at(i)};top:${((y(temps[i]) / H) * 100).toFixed(1)}%" title="${esc(formatTemperature(hass, temps[i]))}"></i>`)
    .join("");
  const times = ticks
    .map(
      (i) =>
        `<span style="left:${at(i)}">${esc(i === 0 ? t(hass, "now") : formatHour(hass, new Date(hours[i].datetime)))}</span>`,
    )
    .join("");
  const icons = ticks
    .map((i) => `<span style="left:${at(i)}">${weatherIcon(hours[i].condition, !isDaylight(new Date(hours[i].datetime), ctx.lat, ctx.lon))}</span>`)
    .join("");

  return `<div class="c-chart">
      <div class="c-icons">${icons}</div>
      <div class="c-plot">
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="${gid}" x1="0" x2="${W}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
          ${rain}
          <path d="${smoothPath(pts)}" fill="none" stroke="url(#${gid})" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        </svg>
        <div class="c-temps">${marks}${tempLabels}</div>
      </div>
      <div class="c-times">${times}</div>
    </div>`;
}

/** Days as compact columns. */
/** The days shown as columns: today onwards. */
function visibleDays(ctx, daily, count) {
  const todayKey = dayKey(ctx.hass, ctx.now);
  return (daily ?? []).filter((d) => dayKey(ctx.hass, new Date(d.datetime)) >= todayKey).slice(0, count);
}

export function dayColumns(ctx, daily, count) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.temperature_unit;
  const todayKey = dayKey(hass, ctx.now);
  const days = visibleDays(ctx, daily, count);
  if (!days.length) return "";
  const cols = days
    .map((d) => {
      const date = new Date(d.datetime);
      const isToday = dayKey(hass, date) === todayKey;
      const p = num(d.precipitation_probability);
      const amount = num(d.precipitation) ?? 0;
      const rain = p !== null ? (p >= 10 ? `${formatNumber(hass, p)}%` : "") : amount > 0 ? formatNumber(hass, amount, amount < 10 ? 1 : 0) : "";
      const high = num(d.temperature);
      const low = num(d.templow);
      return `<div class="c-day ${isToday ? "today" : ""}">
          <span class="c-dname">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</span>
          ${weatherIcon(d.condition, false)}
          <span class="c-t"><b style="--c:${temperatureColor(toCelsius(high, unit))}">${formatTemperature(hass, high)}</b>${
            low !== null ? `<span>${formatTemperature(hass, low)}</span>` : ""
          }</span>
          <span class="c-rain">${esc(rain)}</span>
        </div>`;
    })
    .join("");
  return `<div class="c-days" style="grid-template-columns:repeat(${days.length}, minmax(0, 1fr))">${cols}</div>`;
}

/** The whole compact body under the header band. */
export function compactBodyHtml(ctx, hours, daily, config) {
  const parts = [];
  if (config.show_summary) {
    const items = insights(ctx, hours.slice(0, 24), daily).slice(0, 2);
    if (items.length) parts.push(`<div class="c-summary">${items.map((i) => esc(i.text)).join(" · ")}</div>`);
  }
  if (config.show_details) parts.push(metricStrip(ctx));
  const count = Math.min(config.days, 7);
  const columns = config.show_daily ? visibleDays(ctx, daily, count).length : 7;
  if (config.show_hourly && hours.length) parts.push(microChart(ctx, hours, columns));
  if (config.show_daily && daily?.length) parts.push(dayColumns(ctx, daily, count));
  return parts.join("");
}
