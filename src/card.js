import { temperatureColor, uvBand } from "./colors.js";
import { sceneRecipe } from "./conditions.js";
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
import { languageOf, t } from "./i18n.js";
import { arcPosition, inkText, renderScene, sceneKey } from "./scene.js";
import { STYLES } from "./styles.js";
import { celestialProgress, isDaylight, moonPhase, skyPhase, sunTimes } from "./sun.js";

export const VERSION = "1.1.0";

const FEATURE_DAILY = 1;
const FEATURE_HOURLY = 2;
const FEATURE_TWICE_DAILY = 4;
const HOUR_WIDTH = 54;

export const DEFAULTS = {
  show_scene: true,
  show_details: true,
  show_hourly: true,
  show_daily: true,
  animations: true,
  hours: 24,
  days: 7,
};

/** Collapse twice-daily forecasts (day + night entries) into one entry per day. */
export function mergeTwiceDaily(entries, keyOf) {
  const days = new Map();
  for (const entry of entries) {
    const key = keyOf(new Date(entry.datetime));
    const day = days.get(key) ?? { datetime: entry.datetime, temperature: null, templow: null };
    if (entry.is_daytime !== false) {
      day.condition = entry.condition;
      day.temperature = Math.max(day.temperature ?? -Infinity, entry.temperature ?? -Infinity);
      day.precipitation_probability = entry.precipitation_probability;
      day.precipitation = entry.precipitation;
    }
    const low = entry.templow ?? (entry.is_daytime === false ? entry.temperature : null);
    if (low !== null && low !== undefined) day.templow = Math.min(day.templow ?? Infinity, low);
    day.condition ??= entry.condition;
    days.set(key, day);
  }
  return [...days.values()].map((d) => ({
    ...d,
    temperature: Number.isFinite(d.temperature) ? d.temperature : d.templow,
  }));
}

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

export class SkyscapeWeatherCard extends HTMLElement {
  constructor() {
    super();
    this._uid = `sk${Math.random().toString(36).slice(2, 8)}`;
    this._forecast = {};
    this._unsubs = [];
    this.attachShadow({ mode: "open" });
    this.shadowRoot.addEventListener("click", (ev) => {
      if (ev.composedPath().some((el) => el.classList?.contains("clickable"))) this._moreInfo();
    });
  }

  static getConfigElement() {
    return document.createElement("skyscape-weather-card-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith("weather."));
    return { entity: entity ?? "" };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const previous = this._config?.entity;
    this._config = { ...DEFAULTS, ...config };
    if (previous !== this._config.entity) this._resubscribe();
    this._sceneKey = undefined;
    this._render();
  }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    const id = this._config?.entity;
    if (!id) {
      if (!previous) this._render();
      return;
    }
    const changed =
      !previous ||
      previous.states[id] !== hass.states[id] ||
      languageOf(previous) !== languageOf(hass) ||
      previous.themes?.darkMode !== hass.themes?.darkMode;
    if (!this._subscribed) this._subscribe();
    if (changed) this._render();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    this._subscribe();
    this._timer = setInterval(() => this._tick(), 60000);
    this._observer = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      this.shadowRoot.querySelector("ha-card, .card")?.classList.toggle("paused", !visible);
      this._visible = visible;
    });
    this._observer.observe(this);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._observer?.disconnect();
    this._unsubscribe();
  }

  getCardSize() {
    const c = this._config ?? DEFAULTS;
    return (c.show_scene ? 4 : 2) + (c.show_details ? 2 : 0) + (c.show_hourly ? 3 : 0) + (c.show_daily ? c.days : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  // ---------------------------------------------------------------- data

  /** Overridable clock (the demo page pins it). */
  _now() {
    return new Date();
  }

  _stateObj() {
    return this._hass?.states?.[this._config?.entity];
  }

  _location() {
    const c = this._hass?.config ?? {};
    return { lat: Number(c.latitude ?? 0), lon: Number(c.longitude ?? 0) };
  }

  _resubscribe() {
    this._unsubscribe();
    this._forecast = {};
    this._subscribe();
  }

  _unsubscribe() {
    for (const unsub of this._unsubs) {
      Promise.resolve(unsub).then((fn) => typeof fn === "function" && fn()).catch(() => {});
    }
    this._unsubs = [];
    this._subscribed = false;
  }

  _subscribe() {
    if (this._subscribed || !this.isConnected || !this._hass?.connection) return;
    const stateObj = this._stateObj();
    if (!stateObj) return;
    const features = stateObj.attributes.supported_features ?? 0;
    const wanted = [];
    if (features & FEATURE_DAILY) wanted.push("daily");
    else if (features & FEATURE_TWICE_DAILY) wanted.push("twice_daily");
    if (features & FEATURE_HOURLY) wanted.push("hourly");
    this._subscribed = true;
    this._supports = new Set(wanted);
    for (const type of wanted) {
      const promise = this._hass.connection
        .subscribeMessage(
          (event) => {
            this._forecast[type] = event.forecast ?? [];
            this._render();
          },
          { type: "weather/subscribe_forecast", forecast_type: type, entity_id: this._config.entity },
        )
        .catch(() => {
          this._forecast[type] = [];
        });
      this._unsubs.push(promise);
    }
  }

  _daily() {
    if (this._forecast.daily) return this._forecast.daily;
    if (this._forecast.twice_daily) return mergeTwiceDaily(this._forecast.twice_daily, (d) => dayKey(this._hass, d));
    return undefined;
  }

  _moreInfo() {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId: this._config.entity }, bubbles: true, composed: true }),
    );
  }

  _conditionLabel(stateObj, condition) {
    if (this._hass.formatEntityState) return this._hass.formatEntityState(stateObj, condition);
    return condition.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }

  // ---------------------------------------------------------------- render

  _tick() {
    // Sun and moon drift along their arc every minute. Everything else is
    // rebuilt only when the lighting phase or the current hour changes, so the
    // hourly strip keeps its scroll position and icons keep animating.
    const stateObj = this._stateObj();
    if (!this._hass || !this._config || !stateObj) return;
    const hour = Math.floor(this._now().valueOf() / 3600000);
    const sceneChanged = this._config.show_scene && sceneKey(this._sceneModel(stateObj)) !== this._sceneKey;
    if (sceneChanged || hour !== this._renderedHour) this._render();
    else this._placeCelestial();
  }

  _sceneModel(stateObj) {
    const now = this._now();
    const { lat, lon } = this._location();
    const condition = stateObj.state;
    const unit = stateObj.attributes.temperature_unit;
    const temperatureC = toCelsius(stateObj.attributes.temperature, unit);
    const windKmh = toKmh(stateObj.attributes.wind_speed, stateObj.attributes.wind_speed_unit);
    let phase = skyPhase(now, lat, lon);
    if (condition === "clear-night" && phase === "day") phase = "night";
    const { body, progress } = celestialProgress(now, lat, lon);
    return {
      uid: this._uid,
      condition,
      recipe: sceneRecipe(condition, { windKmh, temperatureC }),
      phase,
      body: phase === "night" ? "moon" : body,
      progress,
      moonPhase: moonPhase(now),
      southern: lat < 0,
      windKmh,
      // Meteorological bearing is where wind comes from; 180–360° blows east.
      windFromWest: Number(stateObj.attributes.wind_bearing ?? 0) % 360 > 180,
      label: esc(`${this._conditionLabel(stateObj, condition)}, ${formatTemperature(this._hass, stateObj.attributes.temperature)}`),
    };
  }

  _placeCelestial() {
    const stateObj = this._stateObj();
    const el = this.shadowRoot.getElementById(`${this._uid}-celestial`);
    if (!stateObj || !el) return;
    const { lat, lon } = this._location();
    const { progress } = celestialProgress(this._now(), lat, lon);
    const pos = arcPosition(progress);
    el.setAttribute("transform", `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})`);
  }

  _render() {
    if (!this._config) return;
    const root = this.shadowRoot;
    if (!root.querySelector("style")) {
      root.innerHTML = `<style>${STYLES}</style><ha-card><div class="content"></div></ha-card>`;
      this._sceneKey = undefined;
    }
    const card = root.querySelector("ha-card");
    const content = root.querySelector(".content");
    card.classList.toggle("still", !this._config.animations);
    if (this._visible === false) card.classList.add("paused");

    const hass = this._hass;
    if (!hass) return;
    if (!this._config.entity) {
      content.innerHTML = `<div class="empty">${esc(t(hass, "no_entity"))}</div>`;
      this._sceneKey = undefined;
      return;
    }
    const stateObj = this._stateObj();
    if (!stateObj || stateObj.state === "unavailable" || stateObj.state === "unknown") {
      content.innerHTML = `<div class="empty">${esc(t(hass, "unavailable", this._config.entity))}</div>`;
      this._sceneKey = undefined;
      return;
    }

    if (!content.querySelector(".top")) {
      content.innerHTML = `<div class="top"></div><div class="body"></div>`;
      this._sceneKey = undefined;
    }
    this._renderTop(content.querySelector(".top"), stateObj);
    const body = content.querySelector(".body");
    const scroll = body.querySelector(".hourly")?.scrollLeft ?? 0;
    body.innerHTML = this._bodyHtml(stateObj);
    body.hidden = !body.innerHTML;
    const hourly = body.querySelector(".hourly");
    if (hourly && scroll) hourly.scrollLeft = scroll;
    this._renderedHour = Math.floor(this._now().valueOf() / 3600000);
  }

  _renderTop(top, stateObj) {
    const hass = this._hass;
    const a = stateObj.attributes;
    const daily = this._daily();
    const today = daily?.find((d) => dayKey(hass, new Date(d.datetime)) === dayKey(hass, this._now()));
    const name = this._config.name || hass.config?.location_name || a.friendly_name || "";
    const label = this._conditionLabel(stateObj, stateObj.state);

    if (!this._config.show_scene) {
      const { lat, lon } = this._location();
      top.innerHTML = `<div class="header clickable">
          ${weatherIcon(stateObj.state, !isDaylight(this._now(), lat, lon))}
          <div><div class="temp">${formatTemperature(hass, a.temperature)}</div></div>
          <div><div class="cond">${esc(label)}</div><div class="sub">${esc(name)}${
            today ? ` · ${esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow)))}` : ""
          }</div></div></div>`;
      this._sceneKey = undefined;
      return;
    }

    const model = this._sceneModel(stateObj);
    const key = sceneKey(model);
    if (key !== this._sceneKey || !top.querySelector(".scene")) {
      top.innerHTML = `<div class="scene clickable ${inkText(model) ? "ink" : ""}">${renderScene(model)}
          <div class="overlay"></div></div>`;
      this._sceneKey = key;
    } else {
      this._placeCelestial();
    }
    const feels = a.apparent_temperature;
    top.querySelector(".overlay").innerHTML = `
      <div class="ov-left">
        <div class="place">${esc(name)}</div>
        <div class="temp">${formatTemperature(hass, a.temperature)}</div>
        <div class="cond">${esc(label)}</div>
      </div>
      <div class="ov-right">
        ${today ? `<div>${esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow)))}</div>` : ""}
        ${feels !== undefined && feels !== null ? `<div><span class="muted">${esc(t(hass, "feels_like"))}</span> ${formatTemperature(hass, feels)}</div>` : ""}
      </div>`;
  }

  _bodyHtml(stateObj) {
    const c = this._config;
    const hass = this._hass;
    const parts = [];
    if (c.show_details) parts.push(this._detailsHtml(stateObj));
    const waiting = this._supports?.size && !Object.keys(this._forecast).length;
    if ((c.show_hourly || c.show_daily) && waiting) {
      parts.push(`<div class="notice">${esc(t(hass, "loading_forecast"))}</div>`);
    }
    if (c.show_hourly && this._forecast.hourly?.length) parts.push(this._hourlyHtml(stateObj));
    const daily = this._daily();
    if (c.show_daily && daily?.length) parts.push(this._dailyHtml(stateObj, daily));
    return parts.join("");
  }

  _tile(key, value, extra = "") {
    return `<div class="tile clickable">${GLYPHS[key]}<div class="label">${esc(t(this._hass, key))}</div>
      <div class="value">${value}${extra}</div></div>`;
  }

  _detailsHtml(stateObj) {
    const hass = this._hass;
    const a = stateObj.attributes;
    const num = (v, d = 0) => formatNumber(hass, v, d);
    const tiles = [];
    if (!this._config.show_scene && a.apparent_temperature != null) {
      tiles.push(this._tile("feels_like", formatTemperature(hass, a.apparent_temperature)));
    }
    if (a.humidity != null) tiles.push(this._tile("humidity", `${num(a.humidity)}<small>%</small>`));
    if (a.wind_speed != null) {
      const arrow =
        a.wind_bearing != null
          ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(Number(a.wind_bearing) + 180) % 360}deg)"`)
          : "";
      tiles.push(
        this._tile(
          "wind",
          `${arrow}${num(a.wind_speed)}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, a.wind_bearing))}</small>`,
        ),
      );
    }
    if (a.uv_index != null) {
      const band = uvBand(a.uv_index);
      tiles.push(
        this._tile("uv", `<i class="band" style="background:${band.color}"></i>${num(a.uv_index)}<small>${esc(t(hass, band.key))}</small>`),
      );
    }
    if (a.pressure != null) tiles.push(this._tile("pressure", `${num(a.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));
    if (a.visibility != null) tiles.push(this._tile("visibility", `${num(a.visibility, 0)}<small>${esc(a.visibility_unit ?? "")}</small>`));
    if (a.dew_point != null) tiles.push(this._tile("dew_point", formatTemperature(hass, a.dew_point)));
    if (a.cloud_coverage != null) tiles.push(this._tile("clouds", `${num(a.cloud_coverage)}<small>%</small>`));
    return `<div class="details">${tiles.join("")}${this._sunHtml()}</div>`;
  }

  _sunHtml() {
    const hass = this._hass;
    const now = this._now();
    const { lat, lon } = this._location();
    const times = sunTimes(now, lat, lon);
    if (!times.sunrise) {
      return `<div class="sunrow"><div class="time">${esc(t(hass, times.polar === "day" ? "polar_day" : "polar_night"))}</div></div>`;
    }
    const total = times.sunset - times.sunrise;
    const p = Math.min(1, Math.max(0, (now - times.sunrise) / total));
    const up = now >= times.sunrise && now <= times.sunset;
    // Quadratic Bézier from (6,36) via (80,-10) to (154,36).
    const bx = (1 - p) ** 2 * 6 + 2 * (1 - p) * p * 80 + p ** 2 * 154;
    const by = (1 - p) ** 2 * 36 + 2 * (1 - p) * p * -10 + p ** 2 * 36;
    return `<div class="sunrow">
      <div class="time">${esc(formatClock(hass, times.sunrise))}<small>${esc(t(hass, "sunrise"))}</small></div>
      <svg viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="36" x2="160" y2="36" stroke="var(--divider-color, rgba(127,127,127,0.3))" stroke-width="1"/>
        <path d="M6 36Q80 -10 154 36" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.6" vector-effect="non-scaling-stroke"/>
        ${up ? `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#f0b94a"/>` : ""}
      </svg>
      <div class="time right">${esc(formatClock(hass, times.sunset))}<small>${esc(t(hass, "sunset"))}</small></div></div>`;
  }

  _hourlyHtml(stateObj) {
    const hass = this._hass;
    const now = this._now();
    const { lat, lon } = this._location();
    const unit = stateObj.attributes.temperature_unit;
    const hours = this._forecast.hourly
      .filter((h) => new Date(h.datetime) > new Date(now.valueOf() - 3600000))
      .slice(0, this._config.hours);
    if (!hours.length) return "";
    const n = hours.length;
    const width = n * HOUR_WIDTH;
    const temps = hours.map((h) => Number(h.temperature));
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const span = Math.max(1, max - min);
    const points = temps.map((v, i) => [i * HOUR_WIDTH + HOUR_WIDTH / 2, 40 - ((v - min) / span) * 26]);
    const gid = `${this._uid}-hgrad`;
    const stops = temps
      .map((v, i) => `<stop offset="${(points[i][0] / width).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`)
      .join("");
    const path = smoothPath(points);
    const area = `${path} L${points[n - 1][0]} 52 L${points[0][0]} 52 Z`;

    const cols = hours
      .map((h, i) => {
        const date = new Date(h.datetime);
        const label = i === 0 && date <= now ? t(hass, "now") : formatHour(hass, date);
        return `<div class="h-col ${i === 0 ? "now" : ""}"><div class="h-time">${esc(label)}</div>${weatherIcon(
          h.condition,
          !isDaylight(date, lat, lon),
        )}</div>`;
      })
      .join("");

    const prob = hours.some((h) => h.precipitation_probability != null);
    const values = hours.map((h) => Number(prob ? (h.precipitation_probability ?? 0) : (h.precipitation ?? 0)));
    const rainMax = prob ? 100 : Math.max(1, ...values);
    const rain = values.some((v) => v > 0)
      ? `<div class="h-rain" style="grid-template-columns:repeat(${n}, ${HOUR_WIDTH}px)">${values
          .map((v) =>
            v > 0
              ? `<div><i style="height:${Math.max(2, (v / rainMax) * 16).toFixed(0)}px"></i><span>${
                  prob ? `${formatNumber(hass, v)}%` : formatNumber(hass, v, v < 10 ? 1 : 0)
                }</span></div>`
              : "<div></div>",
          )
          .join("")}</div>`
      : "";

    return `<div class="clickable"><div class="hourly"><div class="h-track" style="width:${width}px">
        <div class="h-cols" style="grid-template-columns:repeat(${n}, ${HOUR_WIDTH}px)">${cols}</div>
        <svg class="h-curve" width="${width}" height="54" viewBox="0 0 ${width} 54" aria-hidden="true">
          <defs><linearGradient id="${gid}" x1="0" x2="${width}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
          <path d="${area}" fill="url(#${gid})" opacity="0.1"/>
          <path d="${path}" fill="none" stroke="url(#${gid})" stroke-width="2" stroke-linecap="round"/>
          ${points.map(([x, y], i) => `<circle cx="${x}" cy="${y.toFixed(1)}" r="2.4" fill="${temperatureColor(toCelsius(temps[i], unit))}"/><text x="${x}" y="${(y - 7).toFixed(1)}">${formatTemperature(hass, temps[i])}</text>`).join("")}
        </svg>${rain}</div></div></div>`;
  }

  _dailyHtml(stateObj, daily) {
    const hass = this._hass;
    const unit = stateObj.attributes.temperature_unit;
    const todayKey = dayKey(hass, this._now());
    const days = daily.filter((d) => dayKey(hass, new Date(d.datetime)) >= todayKey).slice(0, this._config.days);
    if (!days.length) return "";
    const lows = days.map((d) => d.templow ?? d.temperature);
    const highs = days.map((d) => d.temperature ?? d.templow);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const span = Math.max(1, max - min);
    const current = stateObj.attributes.temperature;

    const rows = days
      .map((d, i) => {
        const date = new Date(d.datetime);
        const isToday = dayKey(hass, date) === todayKey;
        const low = lows[i];
        const high = highs[i];
        const left = ((low - min) / span) * 100;
        const right = ((high - min) / span) * 100;
        const gradient = `linear-gradient(90deg, ${temperatureColor(toCelsius(low, unit))}, ${temperatureColor(toCelsius(high, unit))})`;
        const dot =
          isToday && current != null
            ? `<i class="dot" style="left:${Math.min(100, Math.max(0, ((current - min) / span) * 100)).toFixed(1)}%"></i>`
            : "";
        const rainValue = d.precipitation_probability ?? d.precipitation;
        const rain =
          rainValue > 0
            ? d.precipitation_probability != null
              ? `${formatNumber(hass, rainValue)}%`
              : `${formatNumber(hass, rainValue, rainValue < 10 ? 1 : 0)}<small>${esc(stateObj.attributes.precipitation_unit ?? "")}</small>`
            : "";
        return `<div class="d-row">
          <div class="d-day">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</div>
          ${weatherIcon(d.condition, false)}
          <div class="d-rain">${rain}</div>
          <div class="d-low">${d.templow != null ? formatTemperature(hass, low) : ""}</div>
          <div class="d-bar"><div class="seg" style="left:${left.toFixed(1)}%;width:${Math.max(0, right - left).toFixed(1)}%;background:${gradient}"></div>${dot}</div>
          <div class="d-high">${formatTemperature(hass, high)}</div></div>`;
      })
      .join("");
    return `<div class="daily clickable">${rows}</div>`;
  }
}
