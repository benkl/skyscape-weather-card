// Demo harness: runs the real card bundle against a mocked Home Assistant.
import "./skyscape-weather-card.js";

// Minimal stand-in for Home Assistant's <ha-card>.
if (!customElements.get("ha-card")) {
  customElements.define(
    "ha-card",
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = `<style>:host{display:block;overflow:hidden;
          background:var(--card-background-color);border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.08),0 6px 18px rgba(0,0,0,.06);
          color:var(--primary-text-color)}</style><slot></slot>`;
      }
    },
  );
}

const LOCATION = { latitude: 48.137, longitude: 11.575, location_name: "Munich", time_zone: "Europe/Berlin" };
const LABELS = {
  en: { "clear-night": "Clear, night", cloudy: "Cloudy", exceptional: "Exceptional", fog: "Fog", hail: "Hail", lightning: "Lightning",
    "lightning-rainy": "Lightning, rainy", partlycloudy: "Partly cloudy", pouring: "Pouring", rainy: "Rainy", snowy: "Snowy",
    "snowy-rainy": "Snowy, rainy", sunny: "Sunny", windy: "Windy", "windy-variant": "Windy, cloudy" },
  de: { "clear-night": "Klare Nacht", cloudy: "Bewölkt", exceptional: "Außergewöhnlich", fog: "Nebel", hail: "Hagel", lightning: "Gewitter",
    "lightning-rainy": "Gewitter, regnerisch", partlycloudy: "Teilweise bewölkt", pouring: "Starkregen", rainy: "Regnerisch", snowy: "Schnee",
    "snowy-rainy": "Schneeregen", sunny: "Sonnig", windy: "Windig", "windy-variant": "Windig, bewölkt" },
  fr: { "clear-night": "Nuit dégagée", cloudy: "Nuageux", exceptional: "Exceptionnel", fog: "Brouillard", hail: "Grêle", lightning: "Orage",
    "lightning-rainy": "Orage, pluvieux", partlycloudy: "Partiellement nuageux", pouring: "Averses", rainy: "Pluvieux", snowy: "Neigeux",
    "snowy-rainy": "Neige, pluie", sunny: "Ensoleillé", windy: "Venteux", "windy-variant": "Venteux, nuageux" },
};
const CONDITIONS = {
  sunny: 24, partlycloudy: 19, cloudy: 13, rainy: 11, pouring: 14, "lightning-rainy": 21, lightning: 23, snowy: -3,
  "snowy-rainy": 1, hail: 9, fog: 6, windy: 15, "windy-variant": 10, "clear-night": 8, exceptional: 30,
};
const FOLLOW = { sunny: "partlycloudy", partlycloudy: "sunny", cloudy: "rainy", rainy: "cloudy", pouring: "rainy",
  "lightning-rainy": "rainy", lightning: "cloudy", snowy: "cloudy", "snowy-rainy": "snowy", hail: "rainy", fog: "cloudy",
  windy: "partlycloudy", "windy-variant": "cloudy", "clear-night": "sunny", exceptional: "lightning-rainy" };
const WET = { rainy: 1.8, pouring: 9, "lightning-rainy": 6, "snowy-rainy": 2.5, snowy: 1.2, hail: 3 };

function phaseTime(phase) {
  // A date whose sky phase at the demo location is the requested one.
  const base = { day: "2026-06-21T10:30:00Z", dawn: "2026-06-21T03:20:00Z", dusk: "2026-06-21T19:15:00Z", night: "2026-06-21T23:00:00Z" };
  return new Date(base[phase]);
}

function forecast(condition, now, type) {
  const t0 = CONDITIONS[condition];
  if (type === "hourly") {
    const start = Math.floor(now.valueOf() / 3600000) * 3600000;
    return Array.from({ length: 24 }, (_, i) => {
      const date = new Date(start + i * 3600000);
      const hour = (date.getUTCHours() + 2) % 24;
      const temperature = Math.round((t0 + 4 * Math.sin(((hour - 9) / 24) * 2 * Math.PI)) * 10) / 10;
      const cond = i > 14 ? FOLLOW[condition] : condition;
      return { datetime: date.toISOString(), condition: cond, temperature,
        precipitation: WET[cond] ? Math.round(WET[cond] * (0.5 + ((i * 7) % 5) / 5) * 10) / 10 : 0 };
    });
  }
  const sequence = [condition, FOLLOW[condition], "partlycloudy", "sunny", "rainy", "cloudy", "sunny"];
  return sequence.map((cond, i) => ({
    datetime: new Date(now.valueOf() + i * 86400000).toISOString(),
    condition: cond === "clear-night" ? "sunny" : cond,
    temperature: t0 + 4 + ((i * 5) % 7) - 3,
    templow: t0 - 4 + ((i * 3) % 5) - 2,
    precipitation: WET[cond] ? WET[cond] * 2 : 0,
  }));
}

function hassFor(condition, lang, now) {
  const t0 = CONDITIONS[condition];
  const state = {
    entity_id: "weather.demo",
    state: condition,
    last_updated: now.toISOString(),
    attributes: {
      temperature: t0, apparent_temperature: t0 - 2, humidity: WET[condition] ? 91 : 58, pressure: 1013,
      wind_speed: condition.startsWith("windy") ? 48 : 12, wind_bearing: 230, uv_index: condition === "sunny" ? 7 : 2,
      dew_point: t0 - 6, cloud_coverage: condition === "sunny" ? 5 : 80, visibility: condition === "fog" ? 0.4 : 18,
      temperature_unit: "°C", pressure_unit: "hPa", wind_speed_unit: "km/h", visibility_unit: "km", precipitation_unit: "mm",
      supported_features: 3, friendly_name: "Demo",
    },
  };
  return {
    states: { "weather.demo": state },
    locale: { language: lang, time_format: "language", time_zone: "server" },
    language: lang,
    config: LOCATION,
    themes: { darkMode: document.documentElement.classList.contains("dark") },
    formatEntityState: (s, value) => LABELS[lang][value ?? s.state] ?? value,
    connection: {
      subscribeMessage: (callback, message) => {
        callback({ forecast: forecast(condition, now, message.forecast_type) });
        return Promise.resolve(() => {});
      },
    },
  };
}

async function render() {
  await customElements.whenDefined("skyscape-weather-card");
  const phase = document.getElementById("phase").value;
  const lang = document.getElementById("lang").value;
  const full = document.getElementById("layout").value === "full";
  const now = phaseTime(phase);
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  for (const condition of Object.keys(CONDITIONS)) {
    if (condition === "clear-night" && phase === "day") continue;
    const card = document.createElement("skyscape-weather-card");
    card._now = () => now;
    card.dataset.condition = condition;
    card.setConfig({ entity: "weather.demo", name: LABELS[lang][condition], show_details: full, show_hourly: full, show_daily: full });
    grid.appendChild(card);
    card.hass = hassFor(condition, lang, now);
  }
}

const params = new URLSearchParams(location.search);
for (const id of ["phase", "lang", "layout"]) {
  if (params.get(id)) document.getElementById(id).value = params.get(id);
  document.getElementById(id).addEventListener("change", render);
}
if (params.get("theme") === "dark") document.documentElement.classList.add("dark");
document.getElementById("theme").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  render();
});
render();
