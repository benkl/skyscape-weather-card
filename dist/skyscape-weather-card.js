// src/colors.js
var hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
var rgbToHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
function mix(a, b, t2) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(ca.map((v, i) => v + (cb[i] - v) * t2));
}
var TEMPERATURE_STOPS = [
  [-20, "#7b5cd6"],
  [-8, "#4f6bed"],
  [2, "#3fa7e6"],
  [10, "#45c4b0"],
  [17, "#8cc84b"],
  [23, "#f4c542"],
  [29, "#f58b2e"],
  [36, "#e8483b"]
];
function temperatureColor(celsius) {
  if (celsius === null || celsius === void 0 || Number.isNaN(celsius)) return "#9e9e9e";
  if (celsius <= TEMPERATURE_STOPS[0][0]) return TEMPERATURE_STOPS[0][1];
  for (let i = 1; i < TEMPERATURE_STOPS.length; i++) {
    const [t1, c1] = TEMPERATURE_STOPS[i];
    if (celsius <= t1) {
      const [t0, c0] = TEMPERATURE_STOPS[i - 1];
      return mix(c0, c1, (celsius - t0) / (t1 - t0));
    }
  }
  return TEMPERATURE_STOPS[TEMPERATURE_STOPS.length - 1][1];
}
function uvBand(uv) {
  if (uv === null || uv === void 0) return null;
  if (uv < 3) return { key: "uv_low", color: "#43a047" };
  if (uv < 6) return { key: "uv_moderate", color: "#f2c500" };
  if (uv < 8) return { key: "uv_high", color: "#f18b00" };
  if (uv < 11) return { key: "uv_very_high", color: "#e53210" };
  return { key: "uv_extreme", color: "#9c4dcc" };
}
var SKY = {
  day: ["#2f7fd0", "#62b1f2", "#c2e4ff"],
  dawn: ["#46549b", "#e58b8b", "#ffd39e"],
  dusk: ["#272f6a", "#ad529c", "#ff9f7b"],
  night: ["#060a1d", "#121a3c", "#27315b"]
};
var SKY_GREY = {
  day: ["#6d7b8a", "#97a3af", "#c6ced6"],
  dawn: ["#4a4e66", "#8a7d8d", "#b8a39f"],
  dusk: ["#3c3d58", "#6f6580", "#9c8a90"],
  night: ["#0f141f", "#1b2231", "#2a3242"]
};
var SKY_STORM = {
  day: ["#2a313d", "#454f5d", "#6b7482"],
  dawn: ["#2b2c3d", "#4d4655", "#6f6266"],
  dusk: ["#22222f", "#3e3949", "#5d5260"],
  night: ["#05070c", "#0d1119", "#1a1f2a"]
};
function skyGradient(phase, gloom = 0, storm = false, fog2 = false) {
  const clear = SKY[phase] ?? SKY.day;
  const grey = (storm ? SKY_STORM : SKY_GREY)[phase] ?? SKY_GREY.day;
  let stops = clear.map((c, i) => mix(c, grey[i], Math.min(1, gloom)));
  if (fog2) stops = stops.map((c, i) => mix(c, phase === "night" ? "#3a4150" : "#dfe4e8", 0.35 + i * 0.15));
  return stops;
}
var LAND = {
  day: { back: "#9cc6a3", mid: "#5f9b6c", front: "#3f7d52", tree: "#2c5c3b" },
  dawn: { back: "#a68aa7", mid: "#7a6593", front: "#4e4475", tree: "#383160" },
  dusk: { back: "#7c6a9b", mid: "#594a7e", front: "#3b3463", tree: "#28234d" },
  night: { back: "#222e4d", mid: "#192240", front: "#111931", tree: "#0b1124" }
};
var LAND_SNOW = {
  day: { back: "#dfe8f1", mid: "#cad7e4", front: "#f4f8fb", tree: "#57768f" },
  dawn: { back: "#c9b8d0", mid: "#b4a5c8", front: "#ddd3e8", tree: "#4d4470" },
  dusk: { back: "#a99cc0", mid: "#9488b3", front: "#bdb3d6", tree: "#3b3561" },
  night: { back: "#3c4a6b", mid: "#4a5979", front: "#5c6b8e", tree: "#253250" }
};
function landPalette(phase, snow2 = false, gloom = 0) {
  const base = (snow2 ? LAND_SNOW : LAND)[phase] ?? LAND.day;
  const target = phase === "night" ? "#141821" : "#6c7a78";
  const amount = snow2 ? gloom * 0.2 : gloom * 0.35;
  const night = phase === "night";
  return {
    back: mix(base.back, target, amount),
    mid: mix(base.mid, target, amount),
    front: mix(base.front, target, amount),
    tree: mix(base.tree, target, amount * 0.5),
    wall: night ? "#3b3046" : phase === "day" ? "#c47c4c" : "#8a5a58",
    roof: snow2 ? night ? "#c9d3e6" : "#f7fafc" : night ? "#2a2236" : "#83402f",
    window: night || phase === "dusk" ? "#ffd27a" : "#a9d8f3",
    lit: night || phase === "dusk"
  };
}
var CLOUDS = {
  light: ["#ffffff", "#e3ebf3"],
  grey: ["#e6eaef", "#b9c2cc"],
  dark: ["#a7b0ba", "#727c88"],
  storm: ["#5c6470", "#363c46"]
};
function cloudColors(tone, phase) {
  const [top, bottom] = CLOUDS[tone] ?? CLOUDS.light;
  if (phase === "night") return [mix(top, "#1a2238", 0.62), mix(bottom, "#0d1222", 0.66)];
  if (phase === "dawn") return [mix(top, "#f7b2a0", 0.25), mix(bottom, "#8d6f8e", 0.3)];
  if (phase === "dusk") return [mix(top, "#f29a9a", 0.3), mix(bottom, "#5b4a79", 0.35)];
  return [top, bottom];
}

// src/conditions.js
function sceneRecipe(condition, { windKmh = 0, temperatureC = null } = {}) {
  const r = {
    clouds: 0,
    overcast: false,
    tone: "light",
    celestial: 1,
    gloom: 0,
    storm: false,
    rain: 0,
    snow: 0,
    hail: 0,
    lightning: false,
    fog: false,
    wind: false,
    snowCover: false,
    exceptional: false,
    birds: false
  };
  switch (condition) {
    case "sunny":
      r.birds = true;
      break;
    case "clear-night":
      break;
    case "partlycloudy":
      r.clouds = 4;
      r.celestial = 0.95;
      r.gloom = 0.08;
      r.birds = true;
      break;
    case "cloudy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "grey", celestial: 0, gloom: 0.55 });
      break;
    case "fog":
      Object.assign(r, { clouds: 2, tone: "grey", celestial: 0.25, gloom: 0.45, fog: true });
      break;
    case "rainy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "dark", celestial: 0, gloom: 0.7, rain: 45 });
      break;
    case "pouring":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.85, storm: true, rain: 95 });
      break;
    case "lightning":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.85, storm: true, lightning: true });
      break;
    case "lightning-rainy":
      Object.assign(r, {
        clouds: 6,
        overcast: true,
        tone: "storm",
        celestial: 0,
        gloom: 0.9,
        storm: true,
        lightning: true,
        rain: 70
      });
      break;
    case "snowy":
      Object.assign(r, { clouds: 4, overcast: true, tone: "grey", celestial: 0, gloom: 0.45, snow: 55, snowCover: true });
      break;
    case "snowy-rainy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "dark", celestial: 0, gloom: 0.6, snow: 25, rain: 25, snowCover: true });
      break;
    case "hail":
      Object.assign(r, { clouds: 6, overcast: true, tone: "dark", celestial: 0, gloom: 0.75, hail: 40 });
      break;
    case "windy":
      Object.assign(r, { clouds: 4, wind: true, gloom: 0.1 });
      break;
    case "windy-variant":
      Object.assign(r, { clouds: 5, overcast: true, tone: "grey", celestial: 0.2, gloom: 0.45, wind: true });
      break;
    case "exceptional":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.9, storm: true, exceptional: true });
      break;
    default:
      r.clouds = 2;
  }
  if (windKmh >= 35) r.wind = true;
  if (temperatureC !== null && temperatureC <= -2 && ["cloudy", "fog", "snowy", "snowy-rainy"].includes(condition)) {
    r.snowCover = true;
  }
  return r;
}

// src/i18n.js
var STRINGS = {
  en: {
    now: "Now",
    today: "Today",
    feels_like: "Feels like",
    humidity: "Humidity",
    wind: "Wind",
    gusts: "gusts {0}",
    pressure: "Pressure",
    uv: "UV index",
    visibility: "Visibility",
    dew_point: "Dew point",
    clouds: "Cloud cover",
    sunrise: "Sunrise",
    sunset: "Sunset",
    polar_day: "Midnight sun",
    polar_night: "Polar night",
    uv_low: "Low",
    uv_moderate: "Moderate",
    uv_high: "High",
    uv_very_high: "Very high",
    uv_extreme: "Extreme",
    high_low: "H {0} \xB7 L {1}",
    no_entity: "Choose a weather entity in the card editor.",
    unavailable: "{0} is unavailable.",
    loading_forecast: "Loading forecast\u2026",
    cfg_entity: "Weather entity",
    cfg_name: "Name (optional)",
    cfg_show_scene: "Illustrated scene",
    cfg_show_details: "Details",
    cfg_show_hourly: "Hourly forecast",
    cfg_show_daily: "Daily forecast",
    cfg_animations: "Animations",
    cfg_hours: "Hours",
    cfg_days: "Days",
    card_name: "Skyscape weather",
    card_description: "Animated, illustrated weather with details, hourly and daily forecast.",
    cardinals: "N,NNE,NE,ENE,E,ESE,SE,SSE,S,SSW,SW,WSW,W,WNW,NW,NNW"
  },
  de: {
    now: "Jetzt",
    today: "Heute",
    feels_like: "Gef\xFChlt",
    humidity: "Luftfeuchte",
    wind: "Wind",
    gusts: "B\xF6en {0}",
    pressure: "Luftdruck",
    uv: "UV-Index",
    visibility: "Sichtweite",
    dew_point: "Taupunkt",
    clouds: "Bew\xF6lkung",
    sunrise: "Sonnenaufgang",
    sunset: "Sonnenuntergang",
    polar_day: "Mitternachtssonne",
    polar_night: "Polarnacht",
    uv_low: "Gering",
    uv_moderate: "M\xE4\xDFig",
    uv_high: "Hoch",
    uv_very_high: "Sehr hoch",
    uv_extreme: "Extrem",
    high_low: "H {0} \xB7 T {1}",
    no_entity: "W\xE4hle im Karteneditor eine Wetter-Entit\xE4t.",
    unavailable: "{0} ist nicht verf\xFCgbar.",
    loading_forecast: "Vorhersage wird geladen\u2026",
    cfg_entity: "Wetter-Entit\xE4t",
    cfg_name: "Name (optional)",
    cfg_show_scene: "Illustrierte Szene",
    cfg_show_details: "Details",
    cfg_show_hourly: "St\xFCndliche Vorhersage",
    cfg_show_daily: "T\xE4gliche Vorhersage",
    cfg_animations: "Animationen",
    cfg_hours: "Stunden",
    cfg_days: "Tage",
    card_name: "Skyscape-Wetter",
    card_description: "Animiertes, illustriertes Wetter mit Details, st\xFCndlicher und t\xE4glicher Vorhersage.",
    cardinals: "N,NNO,NO,ONO,O,OSO,SO,SSO,S,SSW,SW,WSW,W,WNW,NW,NNW"
  },
  fr: {
    now: "Maint.",
    today: "Auj.",
    feels_like: "Ressenti",
    humidity: "Humidit\xE9",
    wind: "Vent",
    gusts: "rafales {0}",
    pressure: "Pression",
    uv: "Indice UV",
    visibility: "Visibilit\xE9",
    dew_point: "Point de ros\xE9e",
    clouds: "N\xE9bulosit\xE9",
    sunrise: "Lever du soleil",
    sunset: "Coucher du soleil",
    polar_day: "Soleil de minuit",
    polar_night: "Nuit polaire",
    uv_low: "Faible",
    uv_moderate: "Mod\xE9r\xE9",
    uv_high: "\xC9lev\xE9",
    uv_very_high: "Tr\xE8s \xE9lev\xE9",
    uv_extreme: "Extr\xEAme",
    high_low: "Max {0} \xB7 Min {1}",
    no_entity: "Choisissez une entit\xE9 m\xE9t\xE9o dans l'\xE9diteur de carte.",
    unavailable: "{0} est indisponible.",
    loading_forecast: "Chargement de la pr\xE9vision\u2026",
    cfg_entity: "Entit\xE9 m\xE9t\xE9o",
    cfg_name: "Nom (facultatif)",
    cfg_show_scene: "Sc\xE8ne illustr\xE9e",
    cfg_show_details: "D\xE9tails",
    cfg_show_hourly: "Pr\xE9vision horaire",
    cfg_show_daily: "Pr\xE9vision quotidienne",
    cfg_animations: "Animations",
    cfg_hours: "Heures",
    cfg_days: "Jours",
    card_name: "M\xE9t\xE9o Skyscape",
    card_description: "M\xE9t\xE9o anim\xE9e et illustr\xE9e avec d\xE9tails, pr\xE9visions horaires et quotidiennes.",
    cardinals: "N,NNE,NE,ENE,E,ESE,SE,SSE,S,SSO,SO,OSO,O,ONO,NO,NNO"
  }
};
function languageOf(hass) {
  const language = hass?.locale?.language || hass?.language || globalThis.navigator?.language || "en";
  return String(language).split("-")[0];
}
function t(hass, key, ...args) {
  const table = STRINGS[languageOf(hass)] ?? STRINGS.en;
  let text = table[key] ?? STRINGS.en[key] ?? key;
  args.forEach((arg, i) => {
    text = text.replace(`{${i}}`, arg);
  });
  return text;
}

// src/format.js
function locale(hass) {
  return hass?.locale?.language || languageOf(hass);
}
function timeZone(hass) {
  const setting = hass?.locale?.time_zone;
  if (setting === "server" && hass?.config?.time_zone) return hass.config.time_zone;
  if (setting === "local" || setting === void 0) return void 0;
  return hass?.config?.time_zone;
}
function hour12(hass) {
  const fmt = hass?.locale?.time_format;
  if (fmt === "12") return true;
  if (fmt === "24") return false;
  return void 0;
}
function formatNumber(hass, value, digits = 0) {
  if (value === null || value === void 0 || Number.isNaN(Number(value))) return "\u2013";
  return new Intl.NumberFormat(locale(hass), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(Number(value));
}
var formatTemperature = (hass, value) => value === null || value === void 0 ? "\u2013" : `${formatNumber(hass, Math.round(Number(value)))}\xB0`;
function formatHour(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), {
    hour: "numeric",
    hour12: hour12(hass),
    timeZone: timeZone(hass)
  }).format(date);
}
function formatClock(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), {
    hour: "numeric",
    minute: "2-digit",
    hour12: hour12(hass),
    timeZone: timeZone(hass)
  }).format(date);
}
function formatWeekday(hass, date) {
  return new Intl.DateTimeFormat(locale(hass), { weekday: "short", timeZone: timeZone(hass) }).format(date);
}
function dayKey(hass, date) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timeZone(hass)
  }).format(date);
}
function toCelsius(value, unit) {
  if (value === null || value === void 0) return null;
  return unit && unit.includes("F") ? (Number(value) - 32) * 5 / 9 : Number(value);
}
var WIND_TO_KMH = { "km/h": 1, "m/s": 3.6, mph: 1.609344, kn: 1.852, "ft/s": 1.09728 };
function toKmh(value, unit) {
  if (value === null || value === void 0) return 0;
  return Number(value) * (WIND_TO_KMH[unit] ?? 1);
}
function cardinal(hass, bearing) {
  if (bearing === null || bearing === void 0 || Number.isNaN(Number(bearing))) return "";
  const points = t(hass, "cardinals").split(",");
  const index = Math.round((Number(bearing) % 360 + 360) % 360 / 22.5) % 16;
  return points[index];
}
function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}
function seededRandom(seed) {
  let a = 0;
  for (const ch of String(seed)) a = Math.imul(a ^ ch.charCodeAt(0), 2654435761) + 1 >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let x = a;
    x = Math.imul(x ^ x >>> 15, x | 1);
    x ^= x + Math.imul(x ^ x >>> 7, x | 61);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}

// src/icons.js
var SUN = "#ffc83d";
var RAYS = "#ffb020";
var MOON = "#f5e6a8";
var CLOUD = { light: "#eef3f8", grey: "#cfd8e2", back: "#aebbc8", dark: "#97a3b0", storm: "#6f7a87" };
var RAIN = "#4aa3f0";
var SNOW = "#9fc9f2";
function sun(cx, cy, r, rays = true) {
  let ray = "";
  if (rays) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const x1 = cx + Math.cos(a) * (r + 3.5);
      const y1 = cy + Math.sin(a) * (r + 3.5);
      const x2 = cx + Math.cos(a) * (r + 8);
      const y2 = cy + Math.sin(a) * (r + 8);
      ray += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }
  }
  return `<g class="i-rays" style="transform-origin:${cx}px ${cy}px" stroke="${RAYS}" stroke-width="3" stroke-linecap="round">${ray}</g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${SUN}"/>`;
}
function moon(cx, cy, r) {
  const px = cx + 0.3 * r;
  const top = cy - 0.95 * r;
  const bottom = cy + 0.95 * r;
  return `<path d="M${px.toFixed(1)} ${top.toFixed(1)} A${r} ${r} 0 1 0 ${px.toFixed(1)} ${bottom.toFixed(1)} A${(1.1 * r).toFixed(1)} ${(1.1 * r).toFixed(1)} 0 0 1 ${px.toFixed(1)} ${top.toFixed(1)}Z" fill="${MOON}"/>`;
}
function cloud(x, y, s, fill, float = true) {
  return `<g class="${float ? "i-float" : ""}"><g transform="translate(${x} ${y}) scale(${s})" fill="${fill}">
    <circle cx="14" cy="22" r="10"/><circle cx="26" cy="15" r="13"/><circle cx="38" cy="22" r="10"/>
    <rect x="5" y="20" width="42" height="12" rx="6"/></g></g>`;
}
var drop = (x, y, delay, heavy = false) => `<line class="i-drop" style="animation-delay:${delay}s" x1="${x}" y1="${y}" x2="${x - 2}" y2="${y + (heavy ? 9 : 7)}" stroke="${RAIN}" stroke-width="${heavy ? 3 : 2.5}" stroke-linecap="round"/>`;
var flake = (x, y, delay) => `<circle class="i-flake" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="2.6" fill="${SNOW}"/>`;
var hailstone = (x, y, delay) => `<circle class="i-hail" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="2.4" fill="#e6f1fb" stroke="#9cbbd8" stroke-width="1"/>`;
var bolt = (x, y) => `<path class="i-bolt" d="M${x} ${y}l-6 12h6l-4 11 12-15h-6l4-8z" fill="#ffd43b" stroke="#f59f00" stroke-width="1" stroke-linejoin="round"/>`;
var windLine = (y, w, delay) => `<path class="i-wind" style="animation-delay:${delay}s" d="M6 ${y}h${w}c6 0 8-7 3-8-3-.6-5 1.5-5 3" fill="none" stroke="#9fb3c8" stroke-width="3" stroke-linecap="round"/>`;
var star = (x, y, delay) => `<circle class="i-twinkle" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="1.6" fill="#fff7cf"/>`;
function weatherIcon(condition, night = false) {
  let body;
  const lightCloud = CLOUD.grey;
  switch (condition) {
    case "sunny":
      body = night ? moon(32, 32, 15) + star(50, 16, 0.4) + star(14, 46, 1.2) : sun(32, 32, 13);
      break;
    case "clear-night":
      body = moon(32, 32, 15) + star(50, 16, 0.4) + star(14, 46, 1.2);
      break;
    case "partlycloudy":
      body = (night ? moon(24, 22, 12) : sun(24, 23, 10)) + cloud(13, 24, 0.95, CLOUD.light);
      break;
    case "cloudy":
      body = cloud(4, 10, 0.8, CLOUD.back, false) + cloud(13, 22, 0.95, lightCloud);
      break;
    case "fog":
      body = cloud(8, 6, 0.95, lightCloud) + [44, 51, 58].map(
        (y, i) => `<line class="i-fog" style="animation-delay:${i * 0.5}s" x1="${12 + i * 3}" y1="${y}" x2="${50 - i * 2}" y2="${y}" stroke="#b5c1cd" stroke-width="3.2" stroke-linecap="round"/>`
      ).join("");
      break;
    case "rainy":
      body = cloud(8, 4, 0.95, lightCloud) + drop(22, 42, 0) + drop(33, 44, 0.3) + drop(44, 42, 0.6);
      break;
    case "pouring":
      body = cloud(8, 4, 0.95, CLOUD.dark) + drop(18, 40, 0, true) + drop(27, 44, 0.2, true) + drop(36, 40, 0.4, true) + drop(45, 44, 0.6, true);
      break;
    case "lightning":
      body = cloud(8, 4, 0.95, CLOUD.storm) + bolt(34, 38);
      break;
    case "lightning-rainy":
      body = cloud(8, 4, 0.95, CLOUD.storm) + bolt(34, 38) + drop(20, 42, 0.2) + drop(46, 42, 0.5);
      break;
    case "snowy":
      body = cloud(8, 4, 0.95, lightCloud) + flake(22, 44, 0) + flake(33, 46, 0.8) + flake(44, 44, 1.6);
      break;
    case "snowy-rainy":
      body = cloud(8, 4, 0.95, lightCloud) + drop(22, 42, 0) + flake(33, 46, 0.6) + drop(44, 42, 0.4);
      break;
    case "hail":
      body = cloud(8, 4, 0.95, CLOUD.dark) + hailstone(22, 44, 0) + hailstone(33, 46, 0.25) + hailstone(44, 44, 0.5);
      break;
    case "windy":
      body = windLine(22, 32, 0) + windLine(34, 42, 0.4) + windLine(46, 26, 0.8);
      break;
    case "windy-variant":
      body = cloud(10, 2, 0.85, lightCloud) + windLine(44, 34, 0) + windLine(54, 24, 0.5);
      break;
    case "exceptional":
      body = `<path d="M32 10 56 52H8z" fill="#ffcc4d" stroke="#e8a000" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="30" y="24" width="4" height="15" rx="2" fill="#5c4300"/><circle cx="32" cy="45" r="2.6" fill="#5c4300"/>`;
      break;
    default:
      body = cloud(10, 14, 0.95, lightCloud);
  }
  return `<svg class="wicon" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
var glyph = (body) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
var GLYPHS = {
  feels_like: glyph('<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>'),
  humidity: glyph('<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 15.5a2.6 2.6 0 0 0 2.5 2"/>'),
  wind: glyph('<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>'),
  pressure: glyph('<path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.2"/>'),
  uv: glyph(
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  ),
  visibility: glyph('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  dew_point: glyph('<path d="M9 4s4 4.3 4 7.4a4 4 0 0 1-8 0C5 8.3 9 4 9 4z"/><path d="M18 13.5V7a1.5 1.5 0 1 0-3 0v6.5a2.6 2.6 0 1 0 3 0z"/>'),
  clouds: glyph('<path d="M7 18h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7 18z"/>'),
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l5 16-5-3.5L7 19z" fill="currentColor"/></svg>'
};

// src/scene.js
var W = 400;
var H = 200;
var f = (n) => Number(n).toFixed(1);
function arcPosition(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return { x: 34 + p * 332, y: 128 - Math.sin(p * Math.PI) * 92 };
}
function sceneKey(model) {
  const r = model.recipe;
  return [
    model.condition,
    model.phase,
    model.body,
    r.snowCover,
    r.wind,
    model.cold,
    Math.round(model.moonPhase * 28),
    model.southern
  ].join("|");
}
function cloudSymbol(id, fill) {
  return `<symbol id="${id}" viewBox="0 0 120 60"><g fill="${fill}">
      <circle cx="30" cy="38" r="20"/><circle cx="56" cy="25" r="26"/><circle cx="84" cy="33" r="21"/>
      <circle cx="103" cy="42" r="13"/><rect x="12" y="38" width="102" height="21" rx="10.5"/>
    </g></symbol>`;
}
function stars(rand, count, opacity) {
  let out = `<g opacity="${opacity}">`;
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * 110;
    const r = 0.5 + rand() * 1.1;
    out += `<circle class="s-twinkle" style="animation-duration:${f(2 + rand() * 4)}s;animation-delay:-${f(rand() * 5)}s" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fffbe8"/>`;
  }
  return `${out}</g>`;
}
function sunBody(uid, phase, visibility) {
  const low = phase !== "day";
  const disc = low ? "#ffb86b" : "#ffd75e";
  const ray = low ? "#ffc58f" : "#ffe58f";
  let rays = "";
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    rays += `<line x1="${f(Math.cos(a) * 25)}" y1="${f(Math.sin(a) * 25)}" x2="${f(Math.cos(a) * (i % 2 ? 31 : 35))}" y2="${f(Math.sin(a) * (i % 2 ? 31 : 35))}"/>`;
  }
  return `<g opacity="${visibility}">
      <g class="s-pulse"><circle r="${low ? 58 : 48}" fill="url(#${uid}-sunglow)"/></g>
      <g class="s-spin"><g stroke="${ray}" stroke-width="2.2" stroke-linecap="round" opacity="0.75">${rays}</g></g>
      <circle r="${low ? 19 : 17}" fill="${disc}"/>
      <circle r="${low ? 19 : 17}" fill="url(#${uid}-sunshine)"/>
    </g>`;
}
function moonBody(uid, phase, southern, visibility) {
  const r = 13;
  let offset = phase <= 0.5 ? -4 * r * phase : 4 * r * (1 - phase);
  if (southern) offset = -offset;
  return `<g opacity="${visibility}">
      <g class="s-pulse"><circle r="38" fill="url(#${uid}-moonglow)"/></g>
      <mask id="${uid}-moonmask"><circle r="${r}" fill="#fff"/><circle cx="${f(offset)}" r="${r + 0.6}" fill="#000"/></mask>
      <circle r="${r}" fill="#f3eed8" opacity="0.13"/>
      <g mask="url(#${uid}-moonmask)">
        <circle r="${r}" fill="#f6f1dc"/>
        <circle cx="-4" cy="-3" r="3" fill="#ddd5b8" opacity="0.7"/>
        <circle cx="4" cy="4" r="2.2" fill="#ddd5b8" opacity="0.6"/>
        <circle cx="5" cy="-5" r="1.4" fill="#ddd5b8" opacity="0.6"/>
      </g>
    </g>`;
}
function clouds(uid, rand, count, { back, fast }) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const width = back ? 70 + rand() * 45 : 110 + rand() * 70;
    const y = back ? 8 + rand() * 46 : 18 + rand() * 56;
    const base = back ? 100 + rand() * 50 : 60 + rand() * 30;
    const duration = fast ? base / 3.2 : base;
    const delay = (i + rand() * 0.6) / count * duration;
    out += `<g class="s-drift" style="animation-duration:${f(duration)}s;animation-delay:-${f(delay)}s">
        <use href="#${uid}-cloud" x="0" y="${f(y)}" width="${f(width)}" height="${f(width / 2)}" opacity="${back ? 0.78 : 0.97}"/></g>`;
  }
  return out;
}
function ceiling(uid) {
  const parts = [
    [-60, -42, 190],
    [70, -50, 210],
    [210, -44, 200],
    [330, -48, 190],
    [10, -20, 150],
    [150, -26, 170],
    [280, -22, 160]
  ];
  return `<g class="s-breathe">
      <rect x="-40" y="-10" width="${W + 80}" height="22" fill="url(#${uid}-cloudfill)"/>
      ${parts.map(([x, y, w]) => `<use href="#${uid}-cloud" x="${x}" y="${y}" width="${w}" height="${w / 2}"/>`).join("")}
    </g>`;
}
function rain(rand, count, { heavy, night, tilt }) {
  const color = night ? "rgba(170,190,235,0.55)" : "rgba(225,238,255,0.7)";
  let out = `<g transform="rotate(${f(tilt)} 200 100)" stroke="${color}" stroke-width="${heavy ? 1.6 : 1.2}" stroke-linecap="round">`;
  for (let i = 0; i < count; i++) {
    const x = -40 + rand() * (W + 80);
    const len = heavy ? 12 + rand() * 8 : 8 + rand() * 6;
    const duration = heavy ? 0.42 + rand() * 0.2 : 0.55 + rand() * 0.3;
    out += `<line class="s-fall" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s" x1="${f(x)}" y1="-20" x2="${f(x)}" y2="${f(-20 + len)}"/>`;
  }
  return `${out}</g>`;
}
function snow(rand, count, night) {
  let out = `<g fill="${night ? "#d9e2f5" : "#ffffff"}">`;
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const duration = 6 + rand() * 6;
    const sway = 1.8 + rand() * 2;
    out += `<g class="s-fall-slow" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s">
        <circle class="s-sway" style="animation-duration:${f(sway)}s;animation-delay:-${f(rand() * sway)}s" cx="${f(x)}" cy="-10" r="${f(1 + rand() * 1.7)}" opacity="${f(0.7 + rand() * 0.3)}"/></g>`;
  }
  return `${out}</g>`;
}
function hail(rand, count) {
  let out = `<g fill="#eef6ff" stroke="#b9cde2" stroke-width="0.5">`;
  for (let i = 0; i < count; i++) {
    const duration = 0.6 + rand() * 0.25;
    out += `<circle class="s-fall" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s" cx="${f(rand() * W)}" cy="-10" r="${f(1.5 + rand() * 0.9)}"/>`;
  }
  return `${out}</g>`;
}
function splashes(rand, count, night) {
  let out = `<g fill="none" stroke="${night ? "rgba(170,190,235,0.5)" : "rgba(235,245,255,0.75)"}" stroke-width="0.8">`;
  for (let i = 0; i < count; i++) {
    const duration = 0.7 + rand() * 0.4;
    out += `<ellipse class="s-splash" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s" cx="${f(10 + rand() * 380)}" cy="${f(180 + rand() * 14)}" rx="3.4" ry="1.1"/>`;
  }
  return `${out}</g>`;
}
function lightning(uid, rand) {
  const bolts = [0, 1].map((i) => {
    const x = 90 + rand() * 220;
    const d = `M${f(x)} 34l-9 26h9l-11 30 22-36h-10l9-20z`;
    return `<g class="s-bolt" style="animation-duration:${i ? 9.5 : 6.5}s;animation-delay:-${i ? 2 : 0}s">
        <path d="${d}" fill="#c8d8ff" filter="url(#${uid}-glow)" opacity="0.9"/>
        <path d="${d}" fill="#fffbe6"/></g>`;
  });
  return bolts.join("");
}
function birds(rand) {
  let out = "";
  for (let i = 0; i < 3; i++) {
    const duration = 26 + rand() * 12;
    const y = 50 + rand() * 40;
    const flap = 0.45 + rand() * 0.25;
    out += `<g class="s-fly" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s">
        <g transform="translate(0 ${f(y)}) scale(${f(0.7 + rand() * 0.4)})">
          <path class="s-flap" style="animation-duration:${f(flap)}s" d="M0 0q4-4 8 0q4-4 8 0" fill="none" stroke="#2d3b4c" stroke-width="1.5" stroke-linecap="round"/>
        </g></g>`;
  }
  return out;
}
function shootingStar() {
  return `<g class="s-shoot"><line x1="330" y1="22" x2="352" y2="12" stroke="#fffbe8" stroke-width="1.4" stroke-linecap="round"/></g>`;
}
function pine(x, base, h, color, snowCap) {
  const p = (dx, dy) => `${f(x + dx * h)} ${f(base - dy * h)}`;
  const tree = `M${p(0, 1)}L${p(0.3, 0.55)}H${f(x + 0.16 * h)}L${p(0.4, 0.14)}H${f(x - 0.4 * h)}L${p(-0.16, 0.55)}H${f(x - 0.3 * h)}Z`;
  const cap = snowCap ? `<path d="M${p(0, 1)}L${p(0.17, 0.75)}L${p(0.06, 0.78)}L${p(0, 0.72)}L${p(-0.06, 0.78)}L${p(-0.17, 0.75)}Z" fill="#ffffff" opacity="0.9"/>` : "";
  return `<g class="s-tree"><rect x="${f(x - 1)}" y="${f(base - 0.16 * h)}" width="2" height="${f(0.2 * h)}" fill="${color}"/>
      <path d="${tree}" fill="${color}"/>${cap}</g>`;
}
function cabin(land, snowCover, cold, night) {
  const smoke = cold ? [0, 1.6, 3.2].map(
    (d) => `<circle class="s-smoke" style="animation-delay:${d}s" cx="312" cy="144" r="3.2" fill="${night ? "#8c96aa" : "#eef2f5"}"/>`
  ).join("") : "";
  const glow = land.lit ? `<g class="s-flicker"><circle cx="308.5" cy="164" r="11" fill="${land.window}" opacity="0.45" filter="url(#__GLOW__)"/></g>` : "";
  return `${smoke}
    <rect x="310" y="147" width="4.5" height="9" fill="${night ? "#2a2232" : "#6d3426"}"/>
    <rect x="292" y="158" width="24" height="14" fill="${land.wall}"/>
    <path d="M288.5 159.5 304 147.5 319.5 159.5Z" fill="${land.roof}" ${snowCover ? 'stroke="#fff" stroke-width="1.6" stroke-linejoin="round"' : ""}/>
    <rect x="296" y="163.5" width="5" height="8.5" rx="0.6" fill="${night ? "#1d1724" : "#7a4a32"}"/>
    ${glow}
    <rect x="305" y="161.5" width="7" height="6" rx="0.6" fill="${land.window}"/>
    <path d="M308.5 161.5v6M305 164.5h7" stroke="${land.wall}" stroke-width="0.8"/>`;
}
function landscape(uid, land, recipe, cold, phase) {
  const night = phase === "night";
  const trees = [
    [26, 156, 18],
    [38, 153, 24],
    [51, 152, 16],
    [236, 151, 20],
    [249, 150, 26],
    [262, 150, 17],
    [357, 157, 19],
    [370, 158, 14]
  ].map(([x, y, h]) => pine(x, y, h, land.tree, recipe.snowCover)).join("");
  return `
    <path d="M0 138C50 124 95 128 140 132S230 118 285 120 370 132 400 128V200H0Z" fill="${land.back}"/>
    <path d="M0 160C45 150 90 146 140 152S240 148 290 150 375 160 400 156V200H0Z" fill="${land.mid}"/>
    ${trees}
    <path d="M0 180C60 170 120 172 175 176S280 168 335 170 385 176 400 174V200H0Z" fill="${land.front}"/>
    ${cabin(land, recipe.snowCover, cold, night).replace("__GLOW__", `${uid}-glow`)}`;
}
function fog(rand, night) {
  const color = night ? "#7d8699" : "#ffffff";
  return [116, 138, 156, 176].map((y, i) => {
    const duration = 14 + rand() * 12;
    return `<g class="s-fog" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s">
        <rect x="-90" y="${y}" width="580" height="${18 + i * 3}" rx="10" fill="${color}" opacity="${f(0.32 + i * 0.07)}" filter="url(#__FOGBLUR__)"/></g>`;
  }).join("");
}
function wind(rand) {
  let out = `<g fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.4" stroke-linecap="round">`;
  for (let i = 0; i < 4; i++) {
    const y = 60 + i * 26 + rand() * 10;
    const duration = 3.4 + rand() * 1.8;
    out += `<g class="s-gust" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s">
        <path d="M0 ${f(y)}c30-8 60 8 90 0s50-10 70-2c8 4 4 12-4 10-6-2-4-8 2-8"/></g>`;
  }
  return `${out}</g>`;
}
function renderScene(model) {
  const { uid, recipe, phase } = model;
  const night = phase === "night";
  const rand = seededRandom(`${model.condition}|${phase}`);
  const [skyTop, skyMid, skyBottom] = skyGradient(phase, recipe.gloom, recipe.storm, recipe.fog);
  const [cloudTop, cloudBottom] = cloudColors(recipe.tone, phase);
  const land = landPalette(phase, recipe.snowCover, recipe.gloom);
  const position = arcPosition(model.progress);
  const tilt = Math.min(28, 6 + (model.windKmh || 0) * 0.45);
  const starOpacity = night ? Math.max(0, 1 - recipe.gloom * 1.4) : phase === "day" ? 0 : Math.max(0, 0.35 - recipe.gloom);
  const showBody = recipe.celestial > 0.05;
  const body = model.body === "moon" ? moonBody(uid, model.moonPhase, model.southern, recipe.celestial) : sunBody(uid, phase, recipe.celestial);
  const backCount = Math.max(0, Math.round(recipe.clouds * 0.5));
  const frontCount = Math.max(0, recipe.clouds - backCount);
  return `<svg class="sky" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${model.label}">
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${skyTop}"/><stop offset="0.55" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyBottom}"/>
      </linearGradient>
      <radialGradient id="${uid}-sunglow"><stop offset="0" stop-color="#fff4c4" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe08a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
      <radialGradient id="${uid}-sunshine" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#fff9df" stop-opacity="0.9"/><stop offset="0.6" stop-color="#fff9df" stop-opacity="0"/></radialGradient>
      <radialGradient id="${uid}-moonglow"><stop offset="0" stop-color="#e8f0ff" stop-opacity="0.45"/><stop offset="1" stop-color="#e8f0ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${uid}-cloudfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cloudTop}"/><stop offset="1" stop-color="${cloudBottom}"/></linearGradient>
      <filter id="${uid}-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="${uid}-fogblur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
      ${cloudSymbol(`${uid}-cloud`, `url(#${uid}-cloudfill)`)}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#${uid}-sky)"/>
    ${starOpacity > 0.02 ? stars(rand, 46, f(starOpacity)) : ""}
    ${night && model.condition === "clear-night" ? shootingStar() : ""}
    <g id="${uid}-celestial" transform="translate(${f(position.x)} ${f(position.y)})">${showBody ? body : ""}</g>
    ${clouds(uid, rand, backCount, { back: true, fast: recipe.wind })}
    ${recipe.overcast ? ceiling(uid) : ""}
    ${recipe.rain ? rain(rand, recipe.rain, { heavy: recipe.rain > 60, night, tilt }) : ""}
    ${recipe.snow ? snow(rand, recipe.snow, night) : ""}
    ${recipe.hail ? hail(rand, recipe.hail) : ""}
    ${clouds(uid, rand, frontCount, { back: false, fast: recipe.wind })}
    ${recipe.lightning ? lightning(uid, rand) : ""}
    ${recipe.birds && phase === "day" ? birds(rand) : ""}
    ${landscape(uid, land, recipe, model.cold, phase)}
    ${recipe.rain ? splashes(rand, recipe.rain > 60 ? 16 : 9, night) : ""}
    ${recipe.fog ? fog(rand, night).replaceAll("__FOGBLUR__", `${uid}-fogblur`) : ""}
    ${recipe.wind ? wind(rand) : ""}
    ${recipe.exceptional ? `<rect width="${W}" height="${H}" fill="#ff3b30" opacity="0.13"/>` : ""}
    ${recipe.lightning ? `<rect class="s-flash" style="animation-duration:6.5s" width="${W}" height="${H}" fill="#eef3ff"/>` : ""}
  </svg>`;
}

// src/styles.js
var STYLES = `
:host { display: block; }
ha-card { overflow: hidden; }
.clickable { cursor: pointer; }

/* ---------- Scene ---------- */
.scene { position: relative; height: var(--skyscape-scene-height, 190px); overflow: hidden; color: #fff; }
.scene .sky { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.scrim { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 60% 70% at 12% 30%, rgba(10,20,40,0.32), rgba(10,20,40,0) 70%),
    linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0) 70%); }
.overlay { position: absolute; inset: 0; padding: 14px 16px; display: flex; justify-content: space-between;
  align-items: flex-start; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,0.45), 0 0 14px rgba(0,0,0,0.28); }
.place { font-size: 14px; font-weight: 500; opacity: 0.92; letter-spacing: 0.2px; }
.temp { font-size: 56px; font-weight: 300; line-height: 1; margin-top: 4px; letter-spacing: -1px; }
.cond { font-size: 15px; font-weight: 500; margin-top: 4px; }
.ov-right { text-align: right; font-size: 13px; line-height: 1.6; opacity: 0.95; }
.ov-right b { font-weight: 600; }

/* Compact header when the scene is hidden */
.header { display: flex; align-items: center; gap: 12px; padding: 14px 16px 4px; }
.header .wicon { width: 58px; height: 58px; }
.header .temp { font-size: 40px; margin: 0; color: var(--primary-text-color); }
.header .cond { color: var(--primary-text-color); margin: 0; }
.header .sub { color: var(--secondary-text-color); font-size: 13px; }

/* ---------- Body ---------- */
.body[hidden] { display: none; }
.body { padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 14px; }
.notice { color: var(--secondary-text-color); font-size: 13px; padding: 4px 0; }
.empty { padding: 16px; color: var(--secondary-text-color); }

.details { display: grid; grid-template-columns: repeat(auto-fill, minmax(122px, 1fr)); gap: 8px; }
.tile { display: grid; grid-template-columns: 20px 1fr; column-gap: 8px; align-items: center; padding: 8px 10px;
  border-radius: 12px; background: var(--secondary-background-color, rgba(127,127,127,0.08)); min-width: 0; }
.tile .glyph { width: 20px; height: 20px; color: var(--secondary-text-color); grid-row: span 2; }
.tile .label { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile .value { font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 4px; white-space: nowrap; }
.tile .value small { font-weight: 400; color: var(--secondary-text-color); font-size: 11px; }
.tile .arrow { width: 14px; height: 14px; color: var(--primary-color); flex: none; }
.tile .band { width: 8px; height: 8px; border-radius: 50%; flex: none; }

.sunrow { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px;
  padding: 6px 10px; border-radius: 12px; background: var(--secondary-background-color, rgba(127,127,127,0.08)); }
.sunrow .time { font-size: 14px; font-weight: 600; }
.sunrow .time small { display: block; font-size: 11px; font-weight: 400; color: var(--secondary-text-color); }
.sunrow .time.right { text-align: right; }
.sunrow svg { width: 100%; height: 40px; overflow: visible; }

.section-title { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); text-transform: uppercase;
  letter-spacing: 0.6px; margin-bottom: 6px; }

/* Hourly strip */
.hourly { overflow-x: auto; scrollbar-width: thin; scroll-snap-type: x proximity; margin: 0 -16px; padding: 0 16px;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%); }
.h-track { position: relative; }
.h-cols { display: grid; }
.h-col { display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.h-time { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
.h-col.now .h-time { color: var(--primary-text-color); font-weight: 600; }
.h-col .wicon { width: 34px; height: 34px; margin: 2px 0; }
.h-curve { display: block; overflow: visible; }
.h-curve text { font-size: 12.5px; font-weight: 600; fill: var(--primary-text-color); text-anchor: middle; }
.h-rain { display: grid; align-items: end; height: 30px; }
.h-rain div { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 2px; height: 100%; }
.h-rain i { display: block; width: 6px; border-radius: 3px; background: #4aa3f0; min-height: 2px; }
.h-rain span { font-size: 10px; color: #3b8fd9; line-height: 1; }

/* Daily rows */
.daily { display: flex; flex-direction: column; }
.d-row { display: grid; grid-template-columns: 52px 34px 42px 38px 1fr 38px; align-items: center; gap: 6px; height: 38px;
  border-top: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.d-row:first-child { border-top: none; }
.d-day { font-size: 14px; font-weight: 500; }
.d-row .wicon { width: 32px; height: 32px; }
.d-rain { font-size: 11px; color: #3b8fd9; font-weight: 600; text-align: center; white-space: nowrap; }
.d-rain small { font-weight: 400; font-size: 9px; }
.d-low { font-size: 14px; color: var(--secondary-text-color); text-align: right; }
.d-high { font-size: 14px; font-weight: 600; }
.d-bar { position: relative; height: 6px; border-radius: 3px; background: var(--divider-color, rgba(127,127,127,0.2)); }
.d-bar .seg { position: absolute; top: 0; bottom: 0; border-radius: 3px; min-width: 6px; }
.d-bar .dot { position: absolute; top: 50%; width: 8px; height: 8px; margin: -5px 0 0 -5px; border-radius: 50%;
  background: #fff; border: 1px solid rgba(0,0,0,0.35); }

/* ---------- Scene animations ---------- */
.s-spin, .s-pulse, .s-sway, .s-splash, .s-tree, .s-smoke, .s-flap { transform-box: fill-box; transform-origin: center; }
.s-tree { transform-origin: 50% 100%; }
.s-spin { animation: s-spin 70s linear infinite; }
.s-pulse { animation: s-pulse 5s ease-in-out infinite; }
.s-twinkle { animation: s-twinkle 3s ease-in-out infinite; }
.s-drift { animation: s-drift 90s linear infinite; }
.s-breathe { animation: s-breathe 24s ease-in-out infinite alternate; }
.s-fall { animation: s-fall 0.7s linear infinite; }
.s-fall-slow { animation: s-fall 9s linear infinite; }
.s-sway { animation: s-sway 2.5s ease-in-out infinite alternate; }
.s-splash { animation: s-splash 0.9s ease-out infinite; }
.s-bolt { opacity: 0; animation: s-bolt 7s linear infinite; }
.s-flash { opacity: 0; animation: s-flash 7s linear infinite; pointer-events: none; }
.s-fog { animation: s-fog 20s ease-in-out infinite alternate; }
.s-gust { opacity: 0; animation: s-gust 4s ease-in-out infinite; }
.wind-on .s-tree { animation: s-tree 2.6s ease-in-out infinite alternate; }
.s-smoke { opacity: 0; animation: s-smoke 4.8s ease-out infinite; }
.s-flicker { animation: s-flicker 3.2s ease-in-out infinite; }
.s-fly { animation: s-fly 30s linear infinite; }
.s-flap { animation: s-flap 0.5s ease-in-out infinite; }
.s-shoot { opacity: 0; animation: s-shoot 11s ease-in infinite; }

@keyframes s-spin { to { transform: rotate(360deg); } }
@keyframes s-pulse { 0%, 100% { transform: scale(1); opacity: 0.85; } 50% { transform: scale(1.09); opacity: 1; } }
@keyframes s-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
@keyframes s-drift { from { transform: translateX(-190px); } to { transform: translateX(430px); } }
@keyframes s-breathe { from { transform: translateX(-9px); } to { transform: translateX(9px); } }
@keyframes s-fall { from { transform: translateY(-24px); } to { transform: translateY(232px); } }
@keyframes s-sway { from { transform: translateX(-7px); } to { transform: translateX(7px); } }
@keyframes s-splash { 0% { transform: scale(0.2); opacity: 0; } 30% { opacity: 0.9; } 100% { transform: scale(1.9); opacity: 0; } }
@keyframes s-bolt { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 1; } 86.5% { opacity: 0.15; } 88% { opacity: 1; } 91% { opacity: 0; } }
@keyframes s-flash { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 0.5; } 86.5% { opacity: 0.08; } 88% { opacity: 0.38; } 91% { opacity: 0; } }
@keyframes s-fog { from { transform: translateX(-32px); } to { transform: translateX(32px); } }
@keyframes s-gust { 0% { transform: translateX(-190px); opacity: 0; } 18% { opacity: 0.85; } 72% { opacity: 0.85; } 100% { transform: translateX(430px); opacity: 0; } }
@keyframes s-tree { from { transform: rotate(-2.2deg); } to { transform: rotate(2.8deg); } }
@keyframes s-smoke { 0% { transform: translate(0, 0) scale(0.6); opacity: 0; } 15% { opacity: 0.6; }
  100% { transform: translate(-16px, -36px) scale(2.6); opacity: 0; } }
@keyframes s-flicker { 0%, 100% { opacity: 0.85; } 45% { opacity: 1; } 55% { opacity: 0.75; } }
@keyframes s-fly { 0% { transform: translate(-40px, 0); } 50% { transform: translate(190px, -9px); } 100% { transform: translate(440px, 5px); } }
@keyframes s-flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(-0.45); } }
@keyframes s-shoot { 0%, 90% { opacity: 0; transform: translate(0, 0); } 91% { opacity: 1; } 100% { opacity: 0; transform: translate(-130px, 62px); } }

/* ---------- Icon animations ---------- */
.wicon { display: block; overflow: visible; }
.i-rays { animation: s-spin 16s linear infinite; }
.i-float { animation: i-float 4s ease-in-out infinite alternate; }
.i-drop { animation: i-drop 1.1s linear infinite; }
.i-flake { animation: i-flake 2.6s linear infinite; transform-box: fill-box; }
.i-hail { animation: i-drop 0.8s linear infinite; }
.i-bolt { animation: i-bolt 2.4s linear infinite; }
.i-fog { animation: i-fog 2.8s ease-in-out infinite alternate; }
.i-wind { stroke-dasharray: 70; animation: i-wind 2.6s ease-in-out infinite; }
.i-twinkle { animation: s-twinkle 2.4s ease-in-out infinite; }
@keyframes i-float { from { transform: translateY(-1.2px); } to { transform: translateY(1.2px); } }
@keyframes i-drop { 0% { transform: translateY(-6px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(12px); opacity: 0; } }
@keyframes i-flake { 0% { transform: translate(0, -6px); opacity: 0; } 25% { opacity: 1; } 50% { transform: translate(2px, 3px); }
  100% { transform: translate(-1px, 12px); opacity: 0; } }
@keyframes i-bolt { 0%, 60%, 100% { opacity: 1; } 65% { opacity: 0.2; } 70% { opacity: 1; } 75% { opacity: 0.3; } }
@keyframes i-fog { from { transform: translateX(-3px); } to { transform: translateX(3px); } }
@keyframes i-wind { 0% { stroke-dashoffset: 70; } 60% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -70; } }

/* Freeze (not remove) motion: particles stay mid-flight. */
.paused *, .still * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }
`;

// src/sun.js
var RAD = Math.PI / 180;
var DAY_MS = 864e5;
var J1970 = 2440588;
var J2000 = 2451545;
var J0 = 9e-4;
var OBLIQUITY = RAD * 23.4397;
var SUNRISE_ALTITUDE = -0.833 * RAD;
var toJulian = (date) => date.valueOf() / DAY_MS - 0.5 + J1970;
var fromJulian = (j) => new Date((j + 0.5 - J1970) * DAY_MS);
var toDays = (date) => toJulian(date) - J2000;
var solarMeanAnomaly = (d) => RAD * (357.5291 + 0.98560028 * d);
function eclipticLongitude(m) {
  const center = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 3e-4 * Math.sin(3 * m));
  const perihelion = RAD * 102.9372;
  return m + center + perihelion + Math.PI;
}
var declination = (l) => Math.asin(Math.sin(OBLIQUITY) * Math.sin(l));
var rightAscension = (l) => Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY), Math.cos(l));
var siderealTime = (d, lw) => RAD * (280.16 + 360.9856235 * d) - lw;
function sunElevation(date, lat, lon) {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const l = eclipticLongitude(solarMeanAnomaly(d));
  const dec = declination(l);
  const hourAngle = siderealTime(d, lw) - rightAscension(l);
  const altitude = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle));
  return altitude / RAD;
}
function sunTimes(date, lat, lon) {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const n = Math.round(d - J0 - lw / (2 * Math.PI));
  const ds = J0 + lw / (2 * Math.PI) + n;
  const m = solarMeanAnomaly(ds);
  const l = eclipticLongitude(m);
  const dec = declination(l);
  const jNoon = J2000 + ds + 53e-4 * Math.sin(m) - 69e-4 * Math.sin(2 * l);
  const cosH = (Math.sin(SUNRISE_ALTITUDE) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  const noon = fromJulian(jNoon);
  if (cosH < -1) return { sunrise: null, sunset: null, noon, polar: "day" };
  if (cosH > 1) return { sunrise: null, sunset: null, noon, polar: "night" };
  const h = Math.acos(cosH);
  const jSet = J2000 + (J0 + (h + lw) / (2 * Math.PI) + n) + 53e-4 * Math.sin(m) - 69e-4 * Math.sin(2 * l);
  const jRise = jNoon - (jSet - jNoon);
  return { sunrise: fromJulian(jRise), sunset: fromJulian(jSet), noon, polar: null };
}
function skyPhase(date, lat, lon) {
  const elevation = sunElevation(date, lat, lon);
  if (elevation >= 6) return "day";
  if (elevation <= -6) return "night";
  const later = sunElevation(new Date(date.valueOf() + 10 * 6e4), lat, lon);
  return later > elevation ? "dawn" : "dusk";
}
var isDaylight = (date, lat, lon) => sunElevation(date, lat, lon) > -0.833;
var SYNODIC_MONTH = 29.530588853;
var KNOWN_NEW_MOON = Date.UTC(2e3, 0, 6, 18, 14);
function moonPhase(date) {
  const days = (date.valueOf() - KNOWN_NEW_MOON) / DAY_MS;
  return (days / SYNODIC_MONTH % 1 + 1) % 1;
}
function celestialProgress(date, lat, lon) {
  const today = sunTimes(date, lat, lon);
  if (!today.sunrise || !today.sunset) return { body: today.polar === "day" ? "sun" : "moon", progress: 0.5 };
  const t2 = date.valueOf();
  if (t2 >= today.sunrise.valueOf() && t2 <= today.sunset.valueOf()) {
    return { body: "sun", progress: (t2 - today.sunrise) / (today.sunset - today.sunrise) };
  }
  let start;
  let end;
  if (t2 > today.sunset.valueOf()) {
    start = today.sunset.valueOf();
    end = sunTimes(new Date(t2 + DAY_MS), lat, lon).sunrise?.valueOf() ?? start + 12 * 36e5;
  } else {
    start = sunTimes(new Date(t2 - DAY_MS), lat, lon).sunset?.valueOf() ?? t2 - 6 * 36e5;
    end = today.sunrise.valueOf();
  }
  return { body: "moon", progress: Math.min(1, Math.max(0, (t2 - start) / (end - start))) };
}

// src/card.js
var VERSION = "1.0.0";
var FEATURE_DAILY = 1;
var FEATURE_HOURLY = 2;
var FEATURE_TWICE_DAILY = 4;
var HOUR_WIDTH = 54;
var DEFAULTS = {
  show_scene: true,
  show_details: true,
  show_hourly: true,
  show_daily: true,
  animations: true,
  hours: 24,
  days: 7
};
function mergeTwiceDaily(entries, keyOf) {
  const days = /* @__PURE__ */ new Map();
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
    if (low !== null && low !== void 0) day.templow = Math.min(day.templow ?? Infinity, low);
    day.condition ??= entry.condition;
    days.set(key, day);
  }
  return [...days.values()].map((d) => ({
    ...d,
    temperature: Number.isFinite(d.temperature) ? d.temperature : d.templow
  }));
}
function smoothPath(points) {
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
var SkyscapeWeatherCard = class extends HTMLElement {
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
    this._sceneKey = void 0;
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
    const changed = !previous || previous.states[id] !== hass.states[id] || languageOf(previous) !== languageOf(hass) || previous.themes?.darkMode !== hass.themes?.darkMode;
    if (!this._subscribed) this._subscribe();
    if (changed) this._render();
  }
  get hass() {
    return this._hass;
  }
  connectedCallback() {
    this._subscribe();
    this._timer = setInterval(() => this._tick(), 6e4);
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
    return /* @__PURE__ */ new Date();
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
      Promise.resolve(unsub).then((fn) => typeof fn === "function" && fn()).catch(() => {
      });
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
      const promise = this._hass.connection.subscribeMessage(
        (event) => {
          this._forecast[type] = event.forecast ?? [];
          this._render();
        },
        { type: "weather/subscribe_forecast", forecast_type: type, entity_id: this._config.entity }
      ).catch(() => {
        this._forecast[type] = [];
      });
      this._unsubs.push(promise);
    }
  }
  _daily() {
    if (this._forecast.daily) return this._forecast.daily;
    if (this._forecast.twice_daily) return mergeTwiceDaily(this._forecast.twice_daily, (d) => dayKey(this._hass, d));
    return void 0;
  }
  _moreInfo() {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId: this._config.entity }, bubbles: true, composed: true })
    );
  }
  _conditionLabel(stateObj, condition) {
    if (this._hass.formatEntityState) return this._hass.formatEntityState(stateObj, condition);
    return condition.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }
  // ---------------------------------------------------------------- render
  _tick() {
    const stateObj = this._stateObj();
    if (!this._hass || !this._config || !stateObj) return;
    const hour = Math.floor(this._now().valueOf() / 36e5);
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
      cold: temperatureC !== null && temperatureC <= 10,
      windKmh,
      label: esc(`${this._conditionLabel(stateObj, condition)}, ${formatTemperature(this._hass, stateObj.attributes.temperature)}`)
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
      this._sceneKey = void 0;
    }
    const card = root.querySelector("ha-card");
    const content = root.querySelector(".content");
    card.classList.toggle("still", !this._config.animations);
    if (this._visible === false) card.classList.add("paused");
    const hass = this._hass;
    if (!hass) return;
    if (!this._config.entity) {
      content.innerHTML = `<div class="empty">${esc(t(hass, "no_entity"))}</div>`;
      this._sceneKey = void 0;
      return;
    }
    const stateObj = this._stateObj();
    if (!stateObj || stateObj.state === "unavailable" || stateObj.state === "unknown") {
      content.innerHTML = `<div class="empty">${esc(t(hass, "unavailable", this._config.entity))}</div>`;
      this._sceneKey = void 0;
      return;
    }
    if (!content.querySelector(".top")) {
      content.innerHTML = `<div class="top"></div><div class="body"></div>`;
      this._sceneKey = void 0;
    }
    this._renderTop(content.querySelector(".top"), stateObj);
    const body = content.querySelector(".body");
    const scroll = body.querySelector(".hourly")?.scrollLeft ?? 0;
    body.innerHTML = this._bodyHtml(stateObj);
    body.hidden = !body.innerHTML;
    const hourly = body.querySelector(".hourly");
    if (hourly && scroll) hourly.scrollLeft = scroll;
    this._renderedHour = Math.floor(this._now().valueOf() / 36e5);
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
          <div><div class="cond">${esc(label)}</div><div class="sub">${esc(name)}${today ? ` \xB7 ${esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow)))}` : ""}</div></div></div>`;
      this._sceneKey = void 0;
      return;
    }
    const model = this._sceneModel(stateObj);
    const key = sceneKey(model);
    if (key !== this._sceneKey || !top.querySelector(".scene")) {
      top.innerHTML = `<div class="scene clickable ${model.recipe.wind ? "wind-on" : ""}">${renderScene(model)}
          <div class="scrim"></div><div class="overlay"></div></div>`;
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
        ${feels !== void 0 && feels !== null ? `<div>${esc(t(hass, "feels_like"))} <b>${formatTemperature(hass, feels)}</b></div>` : ""}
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
      const arrow = a.wind_bearing != null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(Number(a.wind_bearing) + 180) % 360}deg)"`) : "";
      tiles.push(
        this._tile(
          "wind",
          `${arrow}${num(a.wind_speed)}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, a.wind_bearing))}</small>`
        )
      );
    }
    if (a.uv_index != null) {
      const band = uvBand(a.uv_index);
      tiles.push(
        this._tile("uv", `<i class="band" style="background:${band.color}"></i>${num(a.uv_index)}<small>${esc(t(hass, band.key))}</small>`)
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
    const bx = (1 - p) ** 2 * 6 + 2 * (1 - p) * p * 80 + p ** 2 * 154;
    const by = (1 - p) ** 2 * 36 + 2 * (1 - p) * p * -10 + p ** 2 * 36;
    return `<div class="sunrow">
      <div class="time">${esc(formatClock(hass, times.sunrise))}<small>${esc(t(hass, "sunrise"))}</small></div>
      <svg viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="36" x2="160" y2="36" stroke="var(--divider-color, rgba(127,127,127,0.3))" stroke-width="1"/>
        <path d="M6 36Q80 -10 154 36" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.6" vector-effect="non-scaling-stroke"/>
        ${up ? `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#ffc83d" stroke="#ffb020" stroke-width="1.5" vector-effect="non-scaling-stroke"/>` : ""}
      </svg>
      <div class="time right">${esc(formatClock(hass, times.sunset))}<small>${esc(t(hass, "sunset"))}</small></div></div>`;
  }
  _hourlyHtml(stateObj) {
    const hass = this._hass;
    const now = this._now();
    const { lat, lon } = this._location();
    const unit = stateObj.attributes.temperature_unit;
    const hours = this._forecast.hourly.filter((h) => new Date(h.datetime) > new Date(now.valueOf() - 36e5)).slice(0, this._config.hours);
    if (!hours.length) return "";
    const n = hours.length;
    const width = n * HOUR_WIDTH;
    const temps = hours.map((h) => Number(h.temperature));
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const span = Math.max(1, max - min);
    const points = temps.map((v, i) => [i * HOUR_WIDTH + HOUR_WIDTH / 2, 40 - (v - min) / span * 26]);
    const gid = `${this._uid}-hgrad`;
    const stops = temps.map((v, i) => `<stop offset="${(points[i][0] / width).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`).join("");
    const path = smoothPath(points);
    const area = `${path} L${points[n - 1][0]} 52 L${points[0][0]} 52 Z`;
    const cols = hours.map((h, i) => {
      const date = new Date(h.datetime);
      const label = i === 0 && date <= now ? t(hass, "now") : formatHour(hass, date);
      return `<div class="h-col ${i === 0 ? "now" : ""}"><div class="h-time">${esc(label)}</div>${weatherIcon(
        h.condition,
        !isDaylight(date, lat, lon)
      )}</div>`;
    }).join("");
    const prob = hours.some((h) => h.precipitation_probability != null);
    const values = hours.map((h) => Number(prob ? h.precipitation_probability ?? 0 : h.precipitation ?? 0));
    const rainMax = prob ? 100 : Math.max(1, ...values);
    const rain2 = values.some((v) => v > 0) ? `<div class="h-rain" style="grid-template-columns:repeat(${n}, ${HOUR_WIDTH}px)">${values.map(
      (v) => v > 0 ? `<div><i style="height:${Math.max(2, v / rainMax * 16).toFixed(0)}px"></i><span>${prob ? `${formatNumber(hass, v)}%` : formatNumber(hass, v, v < 10 ? 1 : 0)}</span></div>` : "<div></div>"
    ).join("")}</div>` : "";
    return `<div class="clickable"><div class="hourly"><div class="h-track" style="width:${width}px">
        <div class="h-cols" style="grid-template-columns:repeat(${n}, ${HOUR_WIDTH}px)">${cols}</div>
        <svg class="h-curve" width="${width}" height="54" viewBox="0 0 ${width} 54" aria-hidden="true">
          <defs><linearGradient id="${gid}" x1="0" x2="${width}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
          <path d="${area}" fill="url(#${gid})" opacity="0.14"/>
          <path d="${path}" fill="none" stroke="url(#${gid})" stroke-width="2.6" stroke-linecap="round"/>
          ${points.map(([x, y], i) => `<circle cx="${x}" cy="${y.toFixed(1)}" r="2.6" fill="${temperatureColor(toCelsius(temps[i], unit))}"/><text x="${x}" y="${(y - 7).toFixed(1)}">${formatTemperature(hass, temps[i])}</text>`).join("")}
        </svg>${rain2}</div></div></div>`;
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
    const rows = days.map((d, i) => {
      const date = new Date(d.datetime);
      const isToday = dayKey(hass, date) === todayKey;
      const low = lows[i];
      const high = highs[i];
      const left = (low - min) / span * 100;
      const right = (high - min) / span * 100;
      const gradient = `linear-gradient(90deg, ${temperatureColor(toCelsius(low, unit))}, ${temperatureColor(toCelsius(high, unit))})`;
      const dot = isToday && current != null ? `<i class="dot" style="left:${Math.min(100, Math.max(0, (current - min) / span * 100)).toFixed(1)}%"></i>` : "";
      const rainValue = d.precipitation_probability ?? d.precipitation;
      const rain2 = rainValue > 0 ? d.precipitation_probability != null ? `${formatNumber(hass, rainValue)}%` : `${formatNumber(hass, rainValue, rainValue < 10 ? 1 : 0)}<small>${esc(stateObj.attributes.precipitation_unit ?? "")}</small>` : "";
      return `<div class="d-row">
          <div class="d-day">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</div>
          ${weatherIcon(d.condition, false)}
          <div class="d-rain">${rain2}</div>
          <div class="d-low">${d.templow != null ? formatTemperature(hass, low) : ""}</div>
          <div class="d-bar"><div class="seg" style="left:${left.toFixed(1)}%;width:${Math.max(0, right - left).toFixed(1)}%;background:${gradient}"></div>${dot}</div>
          <div class="d-high">${formatTemperature(hass, high)}</div></div>`;
    }).join("");
    return `<div class="daily clickable">${rows}</div>`;
  }
};

// src/editor.js
var SkyscapeWeatherCardEditor = class extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  _schema() {
    const flag = (name) => ({ name, selector: { boolean: {} } });
    return [
      { name: "entity", required: true, selector: { entity: { filter: { domain: "weather" } } } },
      { name: "name", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [flag("show_scene"), flag("animations"), flag("show_details"), flag("show_hourly"), flag("show_daily")]
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "hours", selector: { number: { min: 6, max: 48, step: 1, mode: "box" } } },
          { name: "days", selector: { number: { min: 3, max: 10, step: 1, mode: "box" } } }
        ]
      }
    ];
  }
  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (schema) => t(this._hass, `cfg_${schema.name}`);
      this._form.addEventListener("value-changed", (ev) => {
        this._config = ev.detail.value;
        this.dispatchEvent(
          new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })
        );
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.data = { ...DEFAULTS, ...this._config };
  }
};

// src/index.js
async function register() {
  for (let i = 0; i < 600 && !window.customElements.get("home-assistant") && document.querySelector("home-assistant"); i++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const registry = window.customElements;
  if (!registry.get("skyscape-weather-card")) registry.define("skyscape-weather-card", SkyscapeWeatherCard);
  if (!registry.get("skyscape-weather-card-editor")) {
    registry.define("skyscape-weather-card-editor", SkyscapeWeatherCardEditor);
  }
}
register();
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "skyscape-weather-card")) {
  window.customCards.push({
    type: "skyscape-weather-card",
    name: t(void 0, "card_name"),
    description: t(void 0, "card_description"),
    preview: true,
    documentationURL: "https://github.com/benkl/skyscape-weather-card"
  });
}
console.info(
  `%c SKYSCAPE %c ${VERSION} `,
  "background:#2f7fd0;color:#fff;border-radius:3px 0 0 3px",
  "background:#ffc83d;color:#000;border-radius:0 3px 3px 0"
);
