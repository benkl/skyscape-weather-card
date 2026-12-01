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
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
var TEMPERATURE_STOPS = [
  [-20, "#6c63b5"],
  [-8, "#5079c4"],
  [2, "#4f9bc9"],
  [10, "#5fb0a3"],
  [17, "#8fb86a"],
  [23, "#e0b44f"],
  [29, "#de8a4a"],
  [36, "#c9533f"]
];
function temperatureColor(celsius) {
  if (celsius === null || celsius === void 0 || Number.isNaN(celsius)) return "#9aa1a8";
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
  if (uv < 3) return { key: "uv_low", color: "#6fa86b" };
  if (uv < 6) return { key: "uv_moderate", color: "#e0b44f" };
  if (uv < 8) return { key: "uv_high", color: "#de8a4a" };
  if (uv < 11) return { key: "uv_very_high", color: "#c9533f" };
  return { key: "uv_extreme", color: "#8c5a9e" };
}
var SKY = {
  day: ["#8fc1e3", "#d9ebf5"],
  dawn: ["#8a9cc8", "#f2cdb0"],
  dusk: ["#53628f", "#e3a691"],
  night: ["#121c2e", "#2a3a55"]
};
var SKY_GREY = {
  day: ["#aab6c1", "#d6dde3"],
  dawn: ["#8f93a6", "#c9b9b4"],
  dusk: ["#5f6378", "#9a8e93"],
  night: ["#171d28", "#2a313f"]
};
var SKY_STORM = {
  day: ["#5b6673", "#8d97a2"],
  dawn: ["#4f5161", "#7d7377"],
  dusk: ["#3a3b4b", "#625a66"],
  night: ["#0b0f17", "#1c222d"]
};
function skyGradient(phase, gloom = 0, storm = false, fog2 = false) {
  const clear = SKY[phase] ?? SKY.day;
  const grey = (storm ? SKY_STORM : SKY_GREY)[phase] ?? SKY_GREY.day;
  let stops = clear.map((c, i) => mix(c, grey[i], Math.min(1, gloom)));
  if (fog2) stops = stops.map((c, i) => mix(c, phase === "night" ? "#3a4252" : "#e4e8ea", 0.3 + i * 0.25));
  return stops;
}
var skyIsLight = (stops) => luminance(stops[0]) > 0.42;
var LAND = {
  day: { back: "#b8cfb2", mid: "#8bae88", front: "#5e8a66", tree: "#3f6650", house: "#b4533f" },
  dawn: { back: "#bcaab6", mid: "#958599", front: "#6c6681", tree: "#4c4760", house: "#8e4a45" },
  dusk: { back: "#8e80a0", mid: "#6b6085", front: "#4e4768", tree: "#3a3452", house: "#6a3a44" },
  night: { back: "#2c3b51", mid: "#223147", front: "#1a2639", tree: "#121b2b", house: "#202838" }
};
var LAND_SNOW = {
  day: { back: "#e6edf1", mid: "#d5e0e7", front: "#f6f8f9", tree: "#6a8293", house: "#b4533f" },
  dawn: { back: "#d9cfd7", mid: "#c6bccb", front: "#e8e2ea", tree: "#5d5871", house: "#8e4a45" },
  dusk: { back: "#aea4bd", mid: "#988fae", front: "#c3bcd2", tree: "#433e5c", house: "#6a3a44" },
  night: { back: "#3e4c66", mid: "#4b5a75", front: "#5d6b86", tree: "#26324a", house: "#202838" }
};
function landPalette(phase, snow = false, gloom = 0) {
  const base = (snow ? LAND_SNOW : LAND)[phase] ?? LAND.day;
  const target = phase === "night" ? "#161b24" : "#7d8886";
  const amount = snow ? gloom * 0.15 : gloom * 0.3;
  const lit = phase === "night" || phase === "dusk";
  return {
    back: mix(base.back, target, amount),
    mid: mix(base.mid, target, amount),
    front: mix(base.front, target, amount),
    tree: mix(base.tree, target, amount * 0.5),
    house: mix(base.house, target, amount * 0.4),
    window: lit ? "#f2c46d" : "#e9e2d0",
    lit
  };
}
var CLOUDS = { light: "#ffffff", grey: "#e3e8ec", dark: "#b3bcc5", storm: "#77818c" };
function cloudColor(tone, phase) {
  const base = CLOUDS[tone] ?? CLOUDS.light;
  if (phase === "night") return mix(base, "#1b2538", 0.68);
  if (phase === "dawn") return mix(base, "#b9a3b4", 0.4);
  if (phase === "dusk") return mix(base, "#76627f", 0.5);
  return base;
}
var cloudBackColor = (tone, phase) => mix(cloudColor(tone, phase), phase === "night" ? "#0d1320" : "#9aa7b3", 0.18);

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
    exceptional: false
  };
  switch (condition) {
    case "sunny":
      break;
    case "clear-night":
      break;
    case "partlycloudy":
      r.clouds = 4;
      r.celestial = 0.95;
      r.gloom = 0.08;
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
    tab_temperature: "Temperature",
    tab_precipitation: "Precipitation",
    tab_wind: "Wind",
    tab_details: "Details",
    kind_rain: "Rain",
    kind_snow: "Snow",
    rain_from: "{0} likely from {1}",
    rain_until: "{0} until about {1}",
    rain_all: "{0} for the next {1} hours",
    dry: "Dry for the next {0} hours",
    temp_range: "High {0} at {1} \xB7 low {2} at {3}",
    gusts_peak: "Gusts up to {0} around {1}",
    wind_peak: "Wind up to {0} around {1}",
    uv_peak: "UV {0} ({1}) around {2}",
    tomorrow_warmer: "Tomorrow {0} warmer than today",
    tomorrow_cooler: "Tomorrow {0} cooler than today",
    precipitation: "Precipitation",
    probability: "Chance of rain",
    amount: "Amount",
    gust_label: "Gusts",
    day_length: "Day length",
    duration: "{0} h {1} min",
    cfg_show_summary: "Summary",
    cfg_scene_height: "Scene height (px)",
    cfg_layout: "Layout",
    layout_full: "Full",
    layout_compact: "Ultra compact",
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
    tab_temperature: "Temperatur",
    tab_precipitation: "Niederschlag",
    tab_wind: "Wind",
    tab_details: "Details",
    kind_rain: "Regen",
    kind_snow: "Schnee",
    rain_from: "{0} wahrscheinlich ab {1}",
    rain_until: "{0} bis etwa {1}",
    rain_all: "{0} in den n\xE4chsten {1} Stunden",
    dry: "Trocken in den n\xE4chsten {0} Stunden",
    temp_range: "H\xF6chstwert {0} um {1} \xB7 Tiefstwert {2} um {3}",
    gusts_peak: "B\xF6en bis {0} gegen {1}",
    wind_peak: "Wind bis {0} gegen {1}",
    uv_peak: "UV {0} ({1}) gegen {2}",
    tomorrow_warmer: "Morgen {0} w\xE4rmer als heute",
    tomorrow_cooler: "Morgen {0} k\xFChler als heute",
    precipitation: "Niederschlag",
    probability: "Regenwahrscheinlichkeit",
    amount: "Menge",
    gust_label: "B\xF6en",
    day_length: "Tagesl\xE4nge",
    duration: "{0} Std. {1} Min.",
    cfg_show_summary: "Zusammenfassung",
    cfg_scene_height: "Szenenh\xF6he (px)",
    cfg_layout: "Layout",
    layout_full: "Vollst\xE4ndig",
    layout_compact: "Ultrakompakt",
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
    tab_temperature: "Temp\xE9rature",
    tab_precipitation: "Pr\xE9cipitations",
    tab_wind: "Vent",
    tab_details: "D\xE9tails",
    kind_rain: "Pluie",
    kind_snow: "Neige",
    rain_from: "{0} probable \xE0 partir de {1}",
    rain_until: "{0} jusqu'\xE0 environ {1}",
    rain_all: "{0} pendant les {1} prochaines heures",
    dry: "Sec pendant les {0} prochaines heures",
    temp_range: "Max {0} \xE0 {1} \xB7 min {2} \xE0 {3}",
    gusts_peak: "Rafales jusqu'\xE0 {0} vers {1}",
    wind_peak: "Vent jusqu'\xE0 {0} vers {1}",
    uv_peak: "UV {0} ({1}) vers {2}",
    tomorrow_warmer: "Demain {0} de plus qu'aujourd'hui",
    tomorrow_cooler: "Demain {0} de moins qu'aujourd'hui",
    precipitation: "Pr\xE9cipitations",
    probability: "Risque de pluie",
    amount: "Quantit\xE9",
    gust_label: "Rafales",
    day_length: "Dur\xE9e du jour",
    duration: "{0} h {1} min",
    cfg_show_summary: "R\xE9sum\xE9",
    cfg_scene_height: "Hauteur de la sc\xE8ne (px)",
    cfg_layout: "Disposition",
    layout_full: "Compl\xE8te",
    layout_compact: "Ultra-compacte",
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

// src/shapes.js
var r2 = (n) => Math.round(n * 100) / 100;
function upperIntersection(a, b) {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d = Math.hypot(dx, dy);
  const l = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a.r * a.r - l * l));
  const mx = a.cx + dx * l / d;
  const my = a.cy + dy * l / d;
  const p1 = { x: mx + h * dy / d, y: my - h * dx / d };
  const p2 = { x: mx - h * dy / d, y: my + h * dx / d };
  return p1.y < p2.y ? p1 : p2;
}
function cloudPath(circles, x = 0, y = 0, scale = 1) {
  const c = circles.map(([cx, cy, r]) => ({ cx: x + cx * scale, cy: y + cy * scale, r: r * scale }));
  const angle = (circle, p) => Math.atan2(p.y - circle.cy, p.x - circle.cx);
  let current = { x: c[0].cx, y: c[0].cy + c[0].r };
  let d = `M${r2(current.x)} ${r2(current.y)}`;
  for (let i = 0; i < c.length; i++) {
    const target = i < c.length - 1 ? upperIntersection(c[i], c[i + 1]) : { x: c[i].cx, y: c[i].cy + c[i].r };
    const span = ((angle(c[i], target) - angle(c[i], current)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    d += `A${r2(c[i].r)} ${r2(c[i].r)} 0 ${span > Math.PI ? 1 : 0} 1 ${r2(target.x)} ${r2(target.y)}`;
    current = target;
  }
  return `${d}Z`;
}
var CLOUDS2 = {
  round: [
    [22, 42, 14],
    [46, 30, 20],
    [74, 34, 17],
    [98, 42, 14]
  ],
  tall: [
    [18, 45, 11],
    [40, 33, 17],
    [68, 27, 21],
    [98, 42, 14]
  ],
  long: [
    [14, 47, 9],
    [34, 38, 15],
    [58, 40, 13],
    [82, 35, 17],
    [104, 47, 9]
  ]
};
function moonPath(cx, cy, r, phase, southern = false) {
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.max(0.01, Math.abs(k) * r);
  let litRight = phase < 0.5;
  if (southern) litRight = !litRight;
  const outerSweep = litRight ? 1 : 0;
  const crescent = k > 0;
  const termSweep = litRight ? crescent ? 0 : 1 : crescent ? 1 : 0;
  return `M${r2(cx)} ${r2(cy - r)}A${r2(r)} ${r2(r)} 0 0 ${outerSweep} ${r2(cx)} ${r2(cy + r)}A${r2(rx)} ${r2(r)} 0 0 ${termSweep} ${r2(cx)} ${r2(cy - r)}Z`;
}
function pinePath(x, base, h) {
  const w = h * 0.3;
  const tw = Math.max(0.8, h * 0.05);
  const th = h * 0.16;
  return `M${r2(x)} ${r2(base - h)}L${r2(x + w)} ${r2(base - th)}H${r2(x + tw)}V${r2(base)}H${r2(x - tw)}V${r2(base - th)}H${r2(x - w)}Z`;
}
function roundTreePath(x, base, h) {
  const r = h * 0.34;
  const tw = Math.max(0.8, h * 0.05);
  const cy = base - h + r;
  const join = cy + Math.sqrt(r * r - tw * tw);
  return `M${r2(x - tw)} ${r2(base)}V${r2(join)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(x + tw)} ${r2(join)}V${r2(base)}Z`;
}
function housePath(x, base, w, h) {
  const wall = base - h * 0.55;
  const peakX = x + w / 2;
  const peakY = base - h;
  const slope = (px) => peakY + (px - peakX) * (wall - peakY) / (x + w - peakX);
  const c0 = x + w * 0.68;
  const c1 = x + w * 0.8;
  const top = peakY + h * 0.08;
  return `M${r2(x)} ${r2(base)}V${r2(wall)}L${r2(peakX)} ${r2(peakY)}L${r2(c0)} ${r2(slope(c0))}V${r2(top)}H${r2(c1)}V${r2(slope(c1))}L${r2(x + w)} ${r2(wall)}V${r2(base)}Z`;
}
function boltPath(x, y, s = 1) {
  const p = [
    [0, 0],
    [-9, 26],
    [0, 26],
    [-10, 56],
    [13, 20],
    [3, 20],
    [11, 0]
  ];
  return `M${p.map(([px, py]) => `${r2(x + px * s)} ${r2(y + py * s)}`).join("L")}Z`;
}
function dotsPath(dots) {
  return dots.map(([x, y, r]) => `M${r2(x - r)} ${r2(y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`).join("");
}
function strokesPath(strokes) {
  return strokes.map(([x, y, len, dx = 0]) => `M${r2(x)} ${r2(y)}l${r2(dx)} ${r2(len)}`).join("");
}
function ceilingPath(rand, width = 400, depth = 26) {
  let d = `M${width + 20} -20V${depth}`;
  let x = width + 20;
  while (x > -20) {
    const w = 34 + rand() * 46;
    const nx = Math.max(-20, x - w);
    const dip = depth + rand() * 10 - 4;
    d += `A${r2((x - nx) / 2 + 4)} ${r2(dip * 0.55)} 0 0 1 ${r2(nx)} ${r2(dip)}`;
    x = nx;
  }
  return `${d}V-20Z`;
}

// src/icons.js
var C = {
  sun: "#f0b94a",
  moon: "#d9cfae",
  cloud: "#cdd6de",
  cloudDark: "#97a3ae",
  storm: "#717c88",
  rain: "#5b9bd5",
  snow: "#8fb3d1",
  bolt: "#f0b94a",
  fog: "#b3bdc6",
  wind: "#9fb0bf",
  warn: "#de8a4a"
};
var cloud = (fill, x = 6, y = 10, s = 0.43, shape = CLOUDS2.round) => `<path d="${cloudPath(shape, x, y, s)}" fill="${fill}"/>`;
var lowCloud = (fill) => cloud(fill, 6, 4, 0.43);
var sun = (cx = 32, cy = 32, r = 13) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.sun}"/>`;
var moon = (cx = 32, cy = 32, r = 14) => `<path d="${moonPath(cx, cy, r, 0.2)}" fill="${C.moon}"/>`;
var drops = (heavy = false) => {
  const xs = heavy ? [19, 27, 35, 43] : [22, 32, 42];
  return `<path d="${strokesPath(xs.map((x, i) => [x, 34 + i % 2 * 4, heavy ? 10 : 8, -2.5]))}" stroke="${C.rain}" stroke-width="${heavy ? 3 : 2.6}" stroke-linecap="round" fill="none"/>`;
};
var flakes = (xs = [22, 32, 42]) => `<path d="${dotsPath(xs.map((x, i) => [x, 40 + i % 2 * 6, 2.6]))}" fill="${C.snow}"/>`;
var stones = () => `<path d="${dotsPath([[22, 40, 2.6], [32, 46, 2.6], [42, 40, 2.6]])}" fill="${C.cloudDark}"/>`;
var windLines = (ys = [22, 32, 42]) => `<path d="${ys.map((y, i) => `M8 ${y}h${[34, 44, 28][i]}c6 0 8-7 3-8-3-.6-5 1.5-5 3`).join("")}" stroke="${C.wind}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
function weatherIcon(condition, night = false) {
  let body;
  switch (condition) {
    case "sunny":
      body = night ? moon() : sun();
      break;
    case "clear-night":
      body = moon();
      break;
    case "partlycloudy":
      body = (night ? moon(24, 23, 11) : sun(24, 23, 11)) + cloud(C.cloud, 12, 18, 0.4);
      break;
    case "cloudy":
      body = cloud(C.cloudDark, 2, 6, 0.36, CLOUDS2.tall) + cloud(C.cloud, 10, 18, 0.42);
      break;
    case "fog":
      body = cloud(C.cloud, 6, 2, 0.43) + `<path d="M12 44h40M16 52h32" stroke="${C.fog}" stroke-width="3.4" stroke-linecap="round"/>`;
      break;
    case "rainy":
      body = lowCloud(C.cloud) + drops();
      break;
    case "pouring":
      body = lowCloud(C.cloudDark) + drops(true);
      break;
    case "lightning":
      body = lowCloud(C.storm) + `<path d="${boltPath(34, 30, 0.5)}" fill="${C.bolt}"/>`;
      break;
    case "lightning-rainy":
      body = lowCloud(C.storm) + `<path d="${boltPath(34, 30, 0.5)}" fill="${C.bolt}"/><path d="${strokesPath([[20, 36, 8, -2.5], [45, 36, 8, -2.5]])}" stroke="${C.rain}" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case "snowy":
      body = lowCloud(C.cloud) + flakes();
      break;
    case "snowy-rainy":
      body = lowCloud(C.cloud) + flakes([32]) + `<path d="${strokesPath([[22, 34, 8, -2.5], [44, 34, 8, -2.5]])}" stroke="${C.rain}" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case "hail":
      body = lowCloud(C.cloudDark) + stones();
      break;
    case "windy":
      body = windLines();
      break;
    case "windy-variant":
      body = cloud(C.cloud, 10, 0, 0.38) + windLines([36, 46, 56]).replace("M8 36h34", "M8 36h30");
      break;
    case "exceptional":
      body = `<path fill-rule="evenodd" d="M32 9 57 53H7Zm-2.2 16h4.4l-.8 15h-2.8Zm2.2 19.2a2.6 2.6 0 1 0 0 .01Z" fill="${C.warn}"/>`;
      break;
    default:
      body = cloud(C.cloud, 10, 14, 0.42);
  }
  return `<svg class="wicon" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
var glyph = (body) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${body}"/></svg>`;
var GLYPHS = {
  feels_like: glyph("M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0zM12 9v7"),
  humidity: glyph("M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"),
  wind: glyph("M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"),
  pressure: glyph("M4.5 16a8 8 0 1 1 15 0M12 13l4-4"),
  uv: glyph("M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"),
  visibility: glyph("M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"),
  dew_point: glyph("M9 4s4 4.3 4 7.4a4 4 0 0 1-8 0C5 8.3 9 4 9 4zM18 13.5V7a1.5 1.5 0 1 0-3 0v6.5a2.6 2.6 0 1 0 3 0z"),
  clouds: glyph("M7 18h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7 18z"),
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l5 16-5-3.5L7 19z" fill="currentColor"/></svg>'
};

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

// src/forecast.js
var HOUR_WIDTH = 54;
var HOUR = 36e5;
var has = (items, key) => items.some((i) => i[key] !== void 0 && i[key] !== null);
var num = (v) => v === void 0 || v === null || Number.isNaN(Number(v)) ? null : Number(v);
var isSnow = (condition) => /snow/.test(condition ?? "");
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
function isWet(hour) {
  const p = num(hour.precipitation_probability);
  const amount = num(hour.precipitation) ?? 0;
  if (p !== null) return p >= 50 || amount >= 0.5;
  return amount >= 0.2;
}
function upcomingHours(hourly, now, count) {
  return (hourly ?? []).filter((h) => new Date(h.datetime) > new Date(now.valueOf() - HOUR)).slice(0, count);
}
function insights(ctx, hours, days) {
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
        text: end > 0 ? t(hass, "rain_until", kind(hours[0]), at(hours[end])) : t(hass, "rain_all", kind(hours[0]), hours.length)
      });
    } else {
      const start = hours.findIndex(isWet);
      if (start > 0) {
        const p = num(hours[start].precipitation_probability);
        out.push({
          glyph: "humidity",
          text: t(hass, "rain_from", kind(hours[start]), at(hours[start])) + (p !== null ? ` (${formatNumber(hass, p)} %)` : "")
        });
      } else {
        out.push({ glyph: "humidity", text: t(hass, "dry", hours.length) });
      }
    }
    const temps = hours.filter((h) => num(h.temperature) !== null);
    if (temps.length > 2) {
      const hi = temps.reduce((m, h) => h.temperature > m.temperature ? h : m);
      const lo = temps.reduce((m, h) => h.temperature < m.temperature ? h : m);
      out.push({
        glyph: "feels_like",
        text: t(hass, "temp_range", formatTemperature(hass, hi.temperature), at(hi), formatTemperature(hass, lo.temperature), at(lo))
      });
    }
    const gusty = has(hours, "wind_gust_speed");
    const windKey = gusty ? "wind_gust_speed" : "wind_speed";
    if (has(hours, windKey)) {
      const peak = hours.reduce((m, h) => (num(h[windKey]) ?? 0) > (num(m[windKey]) ?? 0) ? h : m);
      if (toKmh(peak[windKey], a.wind_speed_unit) >= 30) {
        const speed = `${formatNumber(hass, peak[windKey])} ${a.wind_speed_unit ?? ""}`.trim();
        out.push({ glyph: "wind", text: t(hass, gusty ? "gusts_peak" : "wind_peak", speed, at(peak)) });
      }
    }
    if (has(hours, "uv_index")) {
      const peak = hours.reduce((m, h) => (num(h.uv_index) ?? 0) > (num(m.uv_index) ?? 0) ? h : m);
      if ((num(peak.uv_index) ?? 0) >= 6) {
        out.push({
          glyph: "uv",
          text: t(hass, "uv_peak", formatNumber(hass, peak.uv_index), t(hass, uvBand(peak.uv_index).key), at(peak))
        });
      }
    }
  }
  if (days?.length > 1 && num(days[0].temperature) !== null && num(days[1].temperature) !== null) {
    const diff = days[1].temperature - days[0].temperature;
    if (Math.abs(diff) >= 3) {
      const delta = `${formatNumber(hass, Math.round(Math.abs(diff)))}\xB0`;
      out.push({ glyph: "clouds", text: t(hass, diff > 0 ? "tomorrow_warmer" : "tomorrow_cooler", delta) });
    }
  }
  return out;
}
function summaryHtml(ctx, hours, days) {
  const items = insights(ctx, hours, days);
  if (!items.length) return "";
  return `<ul class="summary clickable">${items.map((i) => `<li>${GLYPHS[i.glyph]}<span>${esc(i.text)}</span></li>`).join("")}</ul>`;
}
var METRICS = ["temperature", "precipitation", "wind", "details"];
function availableMetrics(hours) {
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
  const stops = temps.map((v, i) => `<stop offset="${(pts[i][0] / width).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`).join("");
  const line = smoothPath(pts);
  const feelsLine = showFeels ? `<path d="${smoothPath(feels.map((v, i) => [pts[i][0], y(v ?? temps[i] ?? min)]))}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.7"/>` : "";
  return `<svg class="h-chart" width="${width}" height="70" viewBox="0 0 ${width} 70" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" x2="${width}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
      <path d="${line} L${pts[pts.length - 1][0]} 70 L${pts[0][0]} 70Z" fill="url(#${gid})" opacity="0.1"/>
      ${feelsLine}
      <path d="${line}" fill="none" stroke="url(#${gid})" stroke-width="2" stroke-linecap="round"/>
      ${pts.map(([x, py], i) => `<circle cx="${x}" cy="${py.toFixed(1)}" r="2.4" fill="${temperatureColor(toCelsius(temps[i], unit))}"/><text x="${x}" y="${(py - 7).toFixed(1)}">${formatTemperature(hass, temps[i])}</text>`).join("")}
    </svg>${showFeels ? `<div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${feels.map((v) => `<span class="muted">${v === null ? "" : formatTemperature(hass, v)}</span>`).join("")}</div><div class="h-legend"><i class="dash"></i>${esc(t(hass, "feels_like"))}</div>` : ""}`;
}
function precipitationChart(ctx, hours) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.precipitation_unit ?? "";
  const prob = has(hours, "precipitation_probability");
  const amounts = hours.map((h) => num(h.precipitation) ?? 0);
  const maxAmount = Math.max(1, ...amounts);
  const cols = hours.map((h, i) => {
    const p = num(h.precipitation_probability);
    const value = prob ? (p ?? 0) / 100 : amounts[i] / maxAmount;
    const snow = isSnow(h.condition);
    return `<div class="h-bar">
          <span class="top">${prob ? p ? `${formatNumber(hass, p)}%` : "" : amounts[i] > 0 ? formatNumber(hass, amounts[i], amounts[i] < 10 ? 1 : 0) : ""}</span>
          <i class="${snow ? "snow" : ""}" style="height:${Math.max(value > 0 ? 3 : 0, value * 46).toFixed(0)}px"></i>
          <span class="bottom">${prob && amounts[i] > 0 ? formatNumber(hass, amounts[i], amounts[i] < 10 ? 1 : 0) : ""}</span>
        </div>`;
  }).join("");
  const legend = prob ? `${esc(t(hass, "probability"))}${has(hours, "precipitation") ? ` \xB7 ${esc(t(hass, "amount"))} (${esc(unit)})` : ""}` : `${esc(t(hass, "amount"))} (${esc(unit)})`;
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
  const gustLine = showGusts ? `<path d="${smoothPath(gusts.map((v, i) => [pts[i][0], y(v ?? speeds[i] ?? 0)]))}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.7"/>` : "";
  const arrows = hours.map((h) => {
    const bearing = num(h.wind_bearing);
    return `<span>${bearing === null ? "" : GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(bearing + 180) % 360}deg)"`)}<small>${esc(cardinal(hass, bearing))}</small></span>`;
  }).join("");
  return `<svg class="h-chart" width="${width}" height="64" viewBox="0 0 ${width} 64" aria-hidden="true">
      ${gustLine}
      <path d="${smoothPath(pts)}" fill="none" stroke="var(--primary-text-color)" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
      ${pts.map(([x, py], i) => `<circle cx="${x}" cy="${py.toFixed(1)}" r="2.2" fill="var(--primary-text-color)"/><text x="${x}" y="${(py - 7).toFixed(1)}">${speeds[i] === null ? "" : formatNumber(hass, speeds[i])}</text>`).join("")}
    </svg>
    ${showGusts ? `<div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${gusts.map((v) => `<span class="muted">${v === null ? "" : formatNumber(hass, v)}</span>`).join("")}</div>` : ""}
    <div class="h-row arrows" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${arrows}</div>
    <div class="h-legend">${esc(t(hass, "wind"))} (${esc(unit)})${showGusts ? ` \xB7 <i class="dash"></i>${esc(t(hass, "gust_label"))}` : ""}</div>`;
}
function detailsTable(ctx, hours) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const rows = [
    ["humidity", (h) => num(h.humidity) === null ? "" : `${formatNumber(hass, h.humidity)}%`],
    ["clouds", (h) => num(h.cloud_coverage) === null ? "" : `${formatNumber(hass, h.cloud_coverage)}%`],
    ["uv", (h) => num(h.uv_index) === null ? "" : formatNumber(hass, h.uv_index)],
    ["feels_like", (h) => num(h.apparent_temperature) === null ? "" : formatTemperature(hass, h.apparent_temperature)],
    ["dew_point", (h) => num(h.dew_point) === null ? "" : formatTemperature(hass, h.dew_point)],
    ["pressure", (h) => num(h.pressure) === null ? "" : formatNumber(hass, h.pressure)]
  ].filter(([, fn]) => hours.some((h) => fn(h) !== ""));
  return rows.map(
    ([key, fn]) => `<div class="h-label">${esc(t(hass, key))}${key === "pressure" ? ` (${esc(a.pressure_unit ?? "")})` : ""}</div>
        <div class="h-row" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${hours.map((h) => {
      const value = fn(h);
      const band = key === "uv" && value !== "" ? uvBand(h.uv_index) : null;
      return `<span>${band ? `<i class="band" style="background:${band.color}"></i>` : ""}${esc(value)}</span>`;
    }).join("")}</div>`
  ).join("");
}
function hourlyHtml(ctx, hours, metric) {
  const { hass } = ctx;
  if (!hours.length) return "";
  const metrics = availableMetrics(hours);
  const active = metrics.includes(metric) ? metric : metrics[0];
  const now = ctx.now;
  const tabs = metrics.length > 1 ? `<div class="tabs" role="tablist">${metrics.map(
    (m) => `<button type="button" role="tab" data-tab="${m}" aria-selected="${m === active}" class="${m === active ? "active" : ""}">${esc(t(hass, `tab_${m}`))}</button>`
  ).join("")}</div>` : "";
  const cols = hours.map((h, i) => {
    const date = new Date(h.datetime);
    const label = i === 0 && date <= now ? t(hass, "now") : formatHour(hass, date);
    return `<div class="h-col ${i === 0 ? "now" : ""}"><div class="h-time">${esc(label)}</div>${weatherIcon(
      h.condition,
      !isDaylight(date, ctx.lat, ctx.lon)
    )}</div>`;
  }).join("");
  const body = active === "precipitation" ? precipitationChart(ctx, hours) : active === "wind" ? windChart(ctx, hours) : active === "details" ? detailsTable(ctx, hours) : temperatureChart(ctx, hours);
  return `<section class="hourly-panel">${tabs}
    <div class="hourly"><div class="h-track" style="width:${hours.length * HOUR_WIDTH}px">
      <div class="h-cols" style="grid-template-columns:repeat(${hours.length}, ${HOUR_WIDTH}px)">${cols}</div>
      ${body}
    </div></div></section>`;
}
function formatDuration(hass, ms) {
  const minutes = Math.round(ms / 6e4);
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
    parts.push(`<span class="rain">${GLYPHS.humidity}${esc(bits.join(" \xB7 "))}</span>`);
  }
  if (num(d.wind_speed) !== null) {
    const arrow2 = num(d.wind_bearing) !== null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(d.wind_bearing + 180) % 360}deg)"`) : "";
    const gust = num(d.wind_gust_speed) !== null ? `\u2013${formatNumber(hass, d.wind_gust_speed)}` : "";
    parts.push(`<span>${arrow2}${esc(`${formatNumber(hass, d.wind_speed)}${gust} ${a.wind_speed_unit ?? ""}`.trim())}</span>`);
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
  const tile2 = (glyph2, label, value) => `<div class="tile">${GLYPHS[glyph2]}<div class="label">${esc(label)}</div><div class="value">${value}</div></div>`;
  const sun2 = sunTimes(new Date(date.valueOf()), ctx.lat, ctx.lon);
  if (sun2.sunrise) {
    tiles.push(tile2("uv", t(hass, "sunrise"), esc(formatClock(hass, sun2.sunrise))));
    tiles.push(tile2("uv", t(hass, "sunset"), esc(formatClock(hass, sun2.sunset))));
    tiles.push(tile2("clouds", t(hass, "day_length"), esc(formatDuration(hass, sun2.sunset - sun2.sunrise))));
  }
  if (num(d.precipitation_probability) !== null) tiles.push(tile2("humidity", t(hass, "probability"), `${formatNumber(hass, d.precipitation_probability)}<small>%</small>`));
  if (num(d.precipitation) !== null) tiles.push(tile2("humidity", t(hass, "precipitation"), `${formatNumber(hass, d.precipitation, d.precipitation < 10 ? 1 : 0)}<small>${esc(a.precipitation_unit ?? "")}</small>`));
  if (num(d.wind_speed) !== null) {
    const arrow2 = num(d.wind_bearing) !== null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(d.wind_bearing + 180) % 360}deg)"`) : "";
    tiles.push(tile2("wind", t(hass, "wind"), `${arrow2}${formatNumber(hass, d.wind_speed)}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, d.wind_bearing))}</small>`));
  }
  if (num(d.wind_gust_speed) !== null) tiles.push(tile2("wind", t(hass, "gust_label"), `${formatNumber(hass, d.wind_gust_speed)}<small>${esc(a.wind_speed_unit ?? "")}</small>`));
  if (num(d.uv_index) !== null) {
    const band = uvBand(d.uv_index);
    tiles.push(tile2("uv", t(hass, "uv"), `<i class="band" style="background:${band.color}"></i>${formatNumber(hass, d.uv_index)}<small>${esc(t(hass, band.key))}</small>`));
  }
  if (num(d.humidity) !== null) tiles.push(tile2("humidity", t(hass, "humidity"), `${formatNumber(hass, d.humidity)}<small>%</small>`));
  if (num(d.cloud_coverage) !== null) tiles.push(tile2("clouds", t(hass, "clouds"), `${formatNumber(hass, d.cloud_coverage)}<small>%</small>`));
  if (num(d.apparent_temperature) !== null) tiles.push(tile2("feels_like", t(hass, "feels_like"), formatTemperature(hass, d.apparent_temperature)));
  if (num(d.dew_point) !== null) tiles.push(tile2("dew_point", t(hass, "dew_point"), formatTemperature(hass, d.dew_point)));
  if (num(d.pressure) !== null) tiles.push(tile2("pressure", t(hass, "pressure"), `${formatNumber(hass, d.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));
  const key = dayKey(hass, date);
  const hours = (hourly ?? []).filter((h) => dayKey(hass, new Date(h.datetime)) === key);
  let spark = "";
  if (hours.length >= 4) {
    const unit = a.temperature_unit;
    const w = 300;
    const temps = hours.map((h) => num(h.temperature) ?? 0);
    const pts = pointsFor(temps, 54, 14, 8).map(([, py], i) => [(i + 0.5) / hours.length * w, py]);
    const amounts = hours.map((h) => num(h.precipitation_probability) ?? (num(h.precipitation) ? Math.min(100, h.precipitation * 40) : 0));
    const hi = temps.indexOf(Math.max(...temps));
    const lo = temps.indexOf(Math.min(...temps));
    spark = `<div class="spark"><svg viewBox="0 0 ${w} 64" preserveAspectRatio="none" aria-hidden="true">
        ${amounts.map((v, i) => v > 0 ? `<rect x="${((i + 0.2) / hours.length * w).toFixed(1)}" y="${(64 - v / 100 * 20).toFixed(1)}" width="${(0.6 / hours.length * w).toFixed(1)}" height="${(v / 100 * 20).toFixed(1)}" fill="#5b9bd5" opacity="0.5"/>` : "").join("")}
        <path d="${smoothPath(pts)}" fill="none" stroke="${temperatureColor(toCelsius(Math.max(...temps), unit))}" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="spark-labels"><span>${esc(formatHour(hass, new Date(hours[0].datetime)))}</span>
        <span>\u2191 ${formatTemperature(hass, temps[hi])} ${esc(formatHour(hass, new Date(hours[hi].datetime)))} \xB7 \u2193 ${formatTemperature(hass, temps[lo])} ${esc(formatHour(hass, new Date(hours[lo].datetime)))}</span>
        <span>${esc(formatHour(hass, new Date(hours[hours.length - 1].datetime)))}</span></div></div>`;
  }
  return `<div class="d-detail">${spark}<div class="details">${tiles.join("")}</div></div>`;
}
function dailyHtml(ctx, daily, hourly, openKey, count) {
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
  const rows = days.map((d, i) => {
    const date = new Date(d.datetime);
    const key = dayKey(hass, date);
    const isToday = key === todayKey;
    const open = key === openKey;
    const left = (lows[i] - min) / span * 100;
    const right = (highs[i] - min) / span * 100;
    const gradient = `linear-gradient(90deg, ${temperatureColor(toCelsius(lows[i], unit))}, ${temperatureColor(toCelsius(highs[i], unit))})`;
    const dot = isToday && current !== null ? `<i class="dot" style="left:${Math.min(100, Math.max(0, (current - min) / span * 100)).toFixed(1)}%"></i>` : "";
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
  }).join("");
  return `<section class="daily">${rows}</section>`;
}

// src/compact.js
var num2 = (v) => v === void 0 || v === null || Number.isNaN(Number(v)) ? null : Number(v);
var arrow = (bearing) => bearing === null ? "" : GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(bearing + 180) % 360}deg)"`);
function metricStrip(ctx) {
  const { hass, stateObj } = ctx;
  const a = stateObj.attributes;
  const items = [];
  const item = (glyph2, label, value) => `<span class="m" title="${esc(label)}">${GLYPHS[glyph2]}${value}</span>`;
  if (num2(a.humidity) !== null) items.push(item("humidity", t(hass, "humidity"), `${formatNumber(hass, a.humidity)}%`));
  if (num2(a.wind_speed) !== null) {
    const gust = num2(a.wind_gust_speed) !== null ? `\u2013${formatNumber(hass, a.wind_gust_speed)}` : "";
    items.push(
      item(
        "wind",
        t(hass, "wind"),
        `${arrow(num2(a.wind_bearing))}${formatNumber(hass, a.wind_speed)}${gust}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, a.wind_bearing))}</small>`
      )
    );
  }
  if (num2(a.uv_index) !== null) {
    const band = uvBand(a.uv_index);
    items.push(item("uv", t(hass, "uv"), `<i class="band" style="background:${band.color}"></i>${formatNumber(hass, a.uv_index)}`));
  }
  if (num2(a.pressure) !== null) items.push(item("pressure", t(hass, "pressure"), `${formatNumber(hass, a.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));
  const sun2 = sunTimes(ctx.now, ctx.lat, ctx.lon);
  if (sun2.sunrise) {
    items.push(
      `<span class="m" title="${esc(`${t(hass, "sunrise")} \u2013 ${t(hass, "sunset")}`)}"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 6v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8"/></svg>${esc(formatClock(hass, sun2.sunrise))}\u2013${esc(formatClock(hass, sun2.sunset))}</span>`
    );
  }
  return items.length ? `<div class="c-metrics">${items.join("")}</div>` : "";
}
var colCenter = (k, cols) => `calc((100% - ${(cols - 1) * 2}px) / ${cols} * ${k + 0.5} + ${k * 2}px)`;
function microChart(ctx, allHours, columns = 7) {
  const { hass, stateObj, uid } = ctx;
  const cols = columns >= 4 ? columns : 7;
  const hours = allHours.slice(0, Math.max(1, Math.round(24 / (cols - 1))) * (cols - 1) + 1);
  const n = hours.length;
  if (n < 3) return "";
  const step = (n - 1) / (cols - 1);
  const unit = stateObj.attributes.temperature_unit;
  const W2 = 240;
  const H = 38;
  const temps = hours.map((h) => num2(h.temperature));
  const valid = temps.filter((v) => v !== null);
  const tMax = Math.max(...valid);
  const tMin = Math.min(...valid);
  const span = Math.max(4, tMax - tMin);
  const base = (tMax + tMin) / 2 - span / 2;
  const TOP = 15;
  const BAND2 = 17;
  const x = (i) => (0.5 + i / step) / cols * W2;
  const slot = W2 / cols / step;
  const y = (v) => TOP + (1 - (v - base) / span) * BAND2;
  const pts = temps.map((v, i) => [x(i), y(v ?? tMin)]);
  const prob = hours.some((h) => num2(h.precipitation_probability) !== null);
  const amounts = hours.map((h) => num2(h.precipitation) ?? 0);
  const maxAmount = Math.max(1, ...amounts);
  const rain = hours.map((h, i) => {
    const v = prob ? (num2(h.precipitation_probability) ?? 0) / 100 : amounts[i] / maxAmount;
    if (v <= 0) return "";
    const bh = Math.max(1.5, v * 10);
    const snow = /snow/.test(h.condition ?? "");
    return `<rect x="${(x(i) - slot * 0.3).toFixed(2)}" y="${(H - bh).toFixed(2)}" width="${(slot * 0.6).toFixed(2)}" height="${bh.toFixed(2)}" rx="0.6" fill="${snow ? "#8fb3d1" : "#5b9bd5"}" opacity="${isWet(h) ? 0.85 : 0.45}"/>`;
  }).join("");
  const gid = `${uid}-mgrad`;
  const stops = temps.map((v, i) => `<stop offset="${(x(i) / W2).toFixed(3)}" stop-color="${temperatureColor(toCelsius(v, unit))}"/>`).join("");
  const ticks = Array.from({ length: cols }, (_, k) => Math.round(k * step));
  const at = (i) => {
    const k = ticks.indexOf(i);
    return k >= 0 ? colCenter(k, cols) : `${(x(i) / W2 * 100).toFixed(2)}%`;
  };
  const tempLabels = ticks.filter((i) => temps[i] !== null).map(
    (i) => `<span style="left:${at(i)};top:${((y(temps[i]) - 8) / H * 100).toFixed(1)}%">${formatTemperature(hass, temps[i])}</span>`
  ).join("");
  const hi = temps.indexOf(tMax);
  const lo = temps.indexOf(tMin);
  const marks = (tMax - tMin >= 1 ? [hi, lo] : []).map((i) => `<i class="${i === hi ? "hi" : "lo"}" style="left:${at(i)};top:${(y(temps[i]) / H * 100).toFixed(1)}%" title="${esc(formatTemperature(hass, temps[i]))}"></i>`).join("");
  const times = ticks.map(
    (i) => `<span style="left:${at(i)}">${esc(i === 0 ? t(hass, "now") : formatHour(hass, new Date(hours[i].datetime)))}</span>`
  ).join("");
  const icons = ticks.map((i) => `<span style="left:${at(i)}">${weatherIcon(hours[i].condition, !isDaylight(new Date(hours[i].datetime), ctx.lat, ctx.lon))}</span>`).join("");
  return `<div class="c-chart">
      <div class="c-icons">${icons}</div>
      <div class="c-plot">
        <svg viewBox="0 0 ${W2} ${H}" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="${gid}" x1="0" x2="${W2}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
          ${rain}
          <path d="${smoothPath(pts)}" fill="none" stroke="url(#${gid})" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        </svg>
        <div class="c-temps">${marks}${tempLabels}</div>
      </div>
      <div class="c-times">${times}</div>
    </div>`;
}
function visibleDays(ctx, daily, count) {
  const todayKey = dayKey(ctx.hass, ctx.now);
  return (daily ?? []).filter((d) => dayKey(ctx.hass, new Date(d.datetime)) >= todayKey).slice(0, count);
}
function dayColumns(ctx, daily, count) {
  const { hass, stateObj } = ctx;
  const unit = stateObj.attributes.temperature_unit;
  const todayKey = dayKey(hass, ctx.now);
  const days = visibleDays(ctx, daily, count);
  if (!days.length) return "";
  const cols = days.map((d) => {
    const date = new Date(d.datetime);
    const isToday = dayKey(hass, date) === todayKey;
    const p = num2(d.precipitation_probability);
    const amount = num2(d.precipitation) ?? 0;
    const rain = p !== null ? p >= 10 ? `${formatNumber(hass, p)}%` : "" : amount > 0 ? formatNumber(hass, amount, amount < 10 ? 1 : 0) : "";
    const high = num2(d.temperature);
    const low = num2(d.templow);
    return `<div class="c-day ${isToday ? "today" : ""}">
          <span class="c-dname">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</span>
          ${weatherIcon(d.condition, false)}
          <span class="c-t"><b style="--c:${temperatureColor(toCelsius(high, unit))}">${formatTemperature(hass, high)}</b>${low !== null ? `<span>${formatTemperature(hass, low)}</span>` : ""}</span>
          <span class="c-rain">${esc(rain)}</span>
        </div>`;
  }).join("");
  return `<div class="c-days" style="grid-template-columns:repeat(${days.length}, minmax(0, 1fr))">${cols}</div>`;
}
function compactBodyHtml(ctx, hours, daily, config) {
  const parts = [];
  if (config.show_summary) {
    const items = insights(ctx, hours.slice(0, 24), daily).slice(0, 2);
    if (items.length) parts.push(`<div class="c-summary">${items.map((i) => esc(i.text)).join(" \xB7 ")}</div>`);
  }
  if (config.show_details) parts.push(metricStrip(ctx));
  const count = Math.min(config.days, 7);
  const columns = config.show_daily ? visibleDays(ctx, daily, count).length : 7;
  if (config.show_hourly && hours.length) parts.push(microChart(ctx, hours, columns));
  if (config.show_daily && daily?.length) parts.push(dayColumns(ctx, daily, count));
  return parts.join("");
}

// src/scene.js
var W = 400;
var f = (n) => Number(n).toFixed(1);
var FULL = {
  h: 200,
  arc: { x0: 40, dx: 320, y0: 132, rise: 94 },
  body: 1,
  backHill: "M0 138C52 126 96 128 142 133S232 119 286 121 368 132 400 128V200H0Z",
  midHill: "M0 160C46 151 92 148 140 153S242 149 290 151 374 160 400 157V200H0Z",
  frontHill: "M0 181C62 171 122 173 176 177S282 168 336 170 386 176 400 174V200H0Z",
  trees: [
    ["pine", 28, 156, 19],
    ["round", 41, 155, 15],
    ["pine", 52, 153, 23],
    ["round", 232, 152, 16],
    ["pine", 246, 150, 25],
    ["pine", 259, 151, 18],
    ["round", 356, 157, 14],
    ["pine", 368, 158, 17]
  ],
  house: { x: 293, base: 174, w: 27, h: 24, win: [306, 162.5, 6.5, 6], halo: [309, 165.5, 9] },
  ceiling: 26,
  cloudBack: { scale: [0.62, 0.3], y: [6, 40] },
  cloudFront: { scale: [0.95, 0.45], y: [16, 50] },
  stars: { count: 22, y: 110 },
  shoot: "M330 24l26-12",
  bolt: { y: 34, s: 1 },
  gust: { y: 70, row: 34, line: 22, s: 1 },
  fog: [
    [52, 22, 18],
    [70, 26, 26]
  ]
};
var BAND = {
  h: 48,
  arc: { x0: 166, dx: 74, y0: 34, rise: 22 },
  // stays in the gap between the texts
  body: 0.42,
  backHill: "M0 37C52 34 96 35 142 36S232 32 286 33 368 36 400 35V48H0Z",
  midHill: "M0 42C46 40 92 39 140 40.5S242 39 290 40 374 42 400 41.5V48H0Z",
  frontHill: "M0 45.6C62 44.2 122 44.6 176 45.1S282 43.6 336 44 386 45 400 44.7V48H0Z",
  trees: [
    ["pine", 180, 40.6, 8],
    ["round", 188, 40.4, 6],
    ["pine", 196, 40.2, 9.5],
    ["pine", 250, 40.6, 7],
    ["round", 257, 41, 5.5]
  ],
  house: { x: 222, base: 45.2, w: 11, h: 9.6, win: [227.2, 40.3, 2.6, 2.4], halo: [228.5, 41.5, 4] },
  ceiling: 9,
  cloudBack: { scale: [0.22, 0.1], y: [-3, 9] },
  cloudFront: { scale: [0.3, 0.14], y: [0, 14] },
  stars: { count: 18, y: 30 },
  shoot: "M296 9l16-7",
  bolt: { y: 3, s: 0.5 },
  gust: { y: 14, row: 10, line: 7, s: 0.55 },
  fog: [
    [34, 36, 18],
    [58, 42, 26]
  ]
};
var frameOf = (model) => model.band ? BAND : FULL;
var paint = (model, literal, name) => model.theme ? `var(--sk-${name})` : literal;
var hill = (model, d, literal, name) => model.theme ? `<path d="${d.replace(/V[\d.]+H0Z$/, "")}" fill="none" style="stroke:var(--sk-${name})" stroke-width="1" vector-effect="non-scaling-stroke"/>` : `<path d="${d}" style="fill:${literal}"/>`;
var viewOf = (fr) => `viewBox="0 0 ${W} ${fr.h}" preserveAspectRatio="xMidYMid slice"`;
function arcPosition(progress, band = false) {
  const p = Math.min(1, Math.max(0, progress));
  const a = (band ? BAND : FULL).arc;
  return { x: a.x0 + p * a.dx, y: a.y0 - Math.sin(p * Math.PI) * a.rise };
}
function sceneKey(model) {
  const r = model.recipe;
  return [
    model.condition,
    model.phase,
    model.body,
    r.snowCover,
    r.wind,
    Math.round(model.moonPhase * 28),
    model.southern,
    model.windFromWest,
    model.band ? "band" : "full",
    model.theme ? "theme" : "sky"
  ].join("|");
}
function inkText(model) {
  return skyIsLight(skyGradient(model.phase, model.recipe.gloom, model.recipe.storm, model.recipe.fog));
}
function celestial(model) {
  const { phase, recipe } = model;
  if (recipe.celestial <= 0.05) return "";
  const k = frameOf(model).body;
  if (model.body === "moon") {
    const r = 13 * Math.max(k, 0.46);
    return `<g opacity="${f(recipe.celestial)}">
        <circle r="${f(r * 1.7)}" style="fill:${paint(model, "#e9e4d4", "moon")}" opacity="0.12"/>
        <path d="${moonPath(0, 0, r, model.moonPhase, model.southern)}" style="fill:${paint(model, "#efe9d8", "moon")}"/></g>`;
  }
  const low = phase !== "day";
  const disc = low ? "#f2a66b" : "#f4c552";
  return `<g opacity="${f(recipe.celestial)}">
      <circle r="${f((low ? 34 : 30) * k)}" fill="${disc}" opacity="0.2"/>
      <circle r="${f((low ? 17 : 15) * k)}" fill="${disc}"/></g>`;
}
function background(model, land) {
  const { uid, recipe, phase } = model;
  const fr = frameOf(model);
  const [top, horizon] = skyGradient(phase, recipe.gloom, recipe.storm, recipe.fog);
  const ceiling = recipe.overcast ? `<path d="${ceilingPath(seededRandom(`${model.condition}-deck`), W, fr.ceiling)}" style="fill:${paint(model, cloudBackColor(recipe.tone, phase), "cloud-back")}"/>` : "";
  const trees = fr.trees.map(([kind, x, y, h]) => kind === "pine" ? pinePath(x, y, h) : roundTreePath(x, y, h)).join("");
  const pos = arcPosition(model.progress, model.band);
  return `<svg class="layer" ${viewOf(fr)} aria-hidden="true">
    <defs><linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs>
    ${model.theme ? "" : `<rect width="${W}" height="${fr.h}" fill="url(#${uid}-sky)"/>`}
    <g id="${uid}-celestial" transform="translate(${f(pos.x)} ${f(pos.y)})">${celestial(model)}</g>
    ${ceiling}
    ${hill(model, fr.backHill, land.back, "hill-back")}
    ${hill(model, fr.midHill, land.mid, "hill-mid")}
    <path d="${trees}" style="fill:${paint(model, land.tree, "tree")}"/>
    ${recipe.exceptional && !model.theme ? `<rect width="${W}" height="${fr.h}" fill="#c9533f" opacity="0.12"/>` : ""}
  </svg>`;
}
function foreground(model, land) {
  const fr = frameOf(model);
  const { x, base, w, h, win, halo } = fr.house;
  const glow = land.lit ? `<circle cx="${halo[0]}" cy="${halo[1]}" r="${halo[2]}" fill="${land.window}" opacity="0.22"/>` : "";
  return `<svg class="layer" ${viewOf(fr)} aria-hidden="true">
    ${hill(model, fr.frontHill, land.front, "hill-front")}
    <path d="${housePath(x, base, w, h)}" style="fill:${paint(model, land.house, "house")}"/>
    ${glow}<rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" rx="${f(win[2] / 10)}" style="fill:${land.lit ? land.window : paint(model, land.window, "house")}"/>
  </svg>`;
}
function clouds(model, rand, count, back) {
  const { recipe, phase } = model;
  const fr = frameOf(model);
  const color = back ? cloudBackColor(recipe.tone, phase) : cloudColor(recipe.tone, phase);
  const shapes = Object.values(CLOUDS2);
  const layer = back ? fr.cloudBack : fr.cloudFront;
  let out = "";
  for (let i = 0; i < count; i++) {
    const scale = layer.scale[0] + rand() * layer.scale[1];
    const y = layer.y[0] + rand() * layer.y[1];
    const base = back ? 130 + rand() * 50 : 75 + rand() * 40;
    const duration = recipe.wind ? base / 3 : base;
    const delay = (i + rand() * 0.5) / count * duration;
    const path = cloudPath(shapes[Math.floor(rand() * shapes.length)], 200 - 60 * scale, y, scale);
    out += `<svg class="layer l-drift" style="animation-duration:${f(duration)}s;animation-delay:-${f(delay)}s" ${viewOf(fr)} aria-hidden="true"><path d="${path}" style="fill:${paint(model, color, back ? "cloud-back" : "cloud")}"/></svg>`;
  }
  return out;
}
function tile(width, height, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}
function particleLayer(image, width, height, speed, extraClass = "") {
  const duration = height / speed;
  return `<div class="p-fall ${extraClass}" style="--tile:${height}px;background-image:${image};background-size:${width}px ${height}px;animation-duration:${duration.toFixed(3)}s"></div>`;
}
function rainTile(rand, width, height, count, len, stroke, color) {
  const strokes = [];
  for (let i = 0; i < count; i++) {
    const l = len * (0.8 + rand() * 0.4);
    strokes.push([(i + rand() * 0.6) / count * width, rand() * (height - l - 2) + 1, l]);
  }
  return tile(
    width,
    height,
    `<path d="${strokesPath(strokes)}" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" fill="none"/>`
  );
}
function dotTile(rand, width, height, count, rMin, rMax, color) {
  const dots = [];
  for (let i = 0; i < count; i++) {
    const r = rMin + rand() * (rMax - rMin);
    dots.push([(i + rand() * 0.7) / count * width, r + rand() * (height - 2 * r), r]);
  }
  return tile(width, height, `<path d="${dotsPath(dots)}" fill="${color}"/>`);
}
function precipitation(model, rand) {
  const { recipe, phase } = model;
  const night = phase === "night";
  const tilt = Math.min(24, 5 + (model.windKmh || 0) * 0.4) * (model.windFromWest ? -1 : 1);
  const layers = [];
  if (recipe.rain) {
    const heavy = recipe.rain > 60;
    const near = model.theme ? "rgba(91,155,213,0.8)" : night ? "rgba(185,200,230,0.6)" : `rgba(255,255,255,${heavy ? 0.7 : 0.6})`;
    const far = model.theme ? "rgba(91,155,213,0.45)" : night ? "rgba(185,200,230,0.32)" : "rgba(255,255,255,0.36)";
    layers.push(particleLayer(rainTile(rand, 56, 80, heavy ? 4 : 2, 10, 1, far), 56, 80, heavy ? 420 : 330));
    layers.push(particleLayer(rainTile(rand, 90, 120, heavy ? 4 : 2, 16, 1.3, near), 90, 120, heavy ? 640 : 520));
    if (heavy) layers.push(particleLayer(rainTile(rand, 90, 130, 3, 20, 1.6, near), 90, 130, 760));
  }
  if (recipe.hail) {
    layers.push(particleLayer(dotTile(rand, 60, 60, 4, 1.4, 2.2, model.theme ? "#8fb3d1" : night ? "#c4cfe0" : "#f4f8fb"), 60, 60, 520));
  }
  const tilted = layers.length ? `<div class="layer p-wrap" style="transform:rotate(${f(tilt)}deg)">${layers.join("")}</div>` : "";
  let snow = "";
  if (recipe.snow) {
    const color = model.theme ? "#8fb3d1" : night ? "#d7deeb" : "#ffffff";
    snow = `<div class="layer p-wrap p-sway" style="animation-duration:3.4s">${particleLayer(dotTile(rand, 70, 70, 4, 1, 1.6, color), 70, 70, 22)}</div>
      <div class="layer p-wrap p-sway" style="animation-duration:4.6s;animation-delay:-1.3s">${particleLayer(dotTile(rand, 110, 110, recipe.snow > 40 ? 5 : 3, 1.8, 2.8, color), 110, 110, 38)}</div>`;
  }
  return tilted + snow;
}
function stars(model, rand) {
  const { phase, recipe } = model;
  const base = phase === "night" ? Math.max(0, 1 - recipe.gloom * 1.5) : phase === "day" ? 0 : Math.max(0, 0.35 - recipe.gloom);
  if (base < 0.25) return "";
  const fr = frameOf(model);
  const k = model.band ? 0.8 : 1;
  return [0, 1].map((i) => {
    const dots = [];
    for (let n = 0; n < fr.stars.count; n++) dots.push([rand() * W, rand() * fr.stars.y, (0.5 + rand() * 0.8) * k]);
    return `<svg class="layer l-twinkle" style="animation-duration:${i ? 4.7 : 3.3}s;animation-delay:-${i * 1.7}s" ${viewOf(fr)} aria-hidden="true"><path d="${dotsPath(dots)}" style="fill:${paint(model, "#f4f1e6", "star")}" fill-opacity="${f(base)}"/></svg>`;
  }).join("");
}
function fog(model) {
  if (model.theme) {
    return frameOf(model).fog.map(
      ([top, height, duration], i) => `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, transparent 0%, var(--sk-fog) 45%, var(--sk-fog) 60%, transparent 100%)"></div>`
    ).join("");
  }
  const color = model.phase === "night" ? "120,130,150" : "246,248,249";
  return frameOf(model).fog.map(
    ([top, height, duration], i) => `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, rgba(${color},0) 0%, rgba(${color},0.62) 45%, rgba(${color},0.62) 60%, rgba(${color},0) 100%)"></div>`
  ).join("");
}
function wind(model, rand) {
  const fr = frameOf(model);
  const g = fr.gust;
  return [0, 1].map((i) => {
    const strokes = [0, 1].map((n) => {
      const y = g.y + i * g.row + n * g.line + rand() * 8 * g.s;
      const x = 120 + rand() * 120;
      return `<path transform="translate(${f(x)} ${f(y)}) scale(${g.s})" d="M0 0c22-6 44 6 66 0s38-8 52-2c6 3 3 9-3 8-4-1-3-6 2-6"/>`;
    }).join("");
    const duration = 3.6 + rand() * 1.6;
    return `<svg class="layer l-gust" style="animation-duration:${f(duration)}s;animation-delay:-${f(i * duration * 0.5)}s" ${viewOf(fr)} aria-hidden="true"><g fill="none" style="stroke:${paint(model, "rgba(255,255,255,0.8)", "wind")}" stroke-width="${f(1.4 / g.s)}" stroke-linecap="round">${strokes}</g></svg>`;
  }).join("");
}
function lightning(model, rand) {
  const fr = frameOf(model);
  const x = 110 + rand() * 180;
  return `<svg class="layer l-bolt" ${viewOf(fr)} aria-hidden="true"><path d="${boltPath(x, fr.bolt.y, fr.bolt.s)}" style="fill:${paint(model, "#fff4cf", "bolt")}"/></svg>
    <div class="layer l-flash"></div>`;
}
function shootingStar(model) {
  const fr = frameOf(model);
  return `<svg class="layer l-shoot" ${viewOf(fr)} aria-hidden="true"><path d="${fr.shoot}" style="stroke:${paint(model, "#f4f1e6", "star")}" stroke-width="${model.band ? 1 : 1.3}" stroke-linecap="round"/></svg>`;
}
function renderScene(model) {
  const { recipe, phase } = model;
  const rand = seededRandom(`${model.condition}|${phase}`);
  const land = landPalette(phase, recipe.snowCover, recipe.gloom);
  const backCount = Math.round(recipe.clouds * 0.45);
  const frontCount = recipe.clouds - backCount;
  return `<div class="sky" role="img" aria-label="${model.label}">
    ${background(model, land)}
    ${stars(model, rand)}
    ${phase === "night" && model.condition === "clear-night" ? shootingStar(model) : ""}
    ${clouds(model, rand, backCount, true)}
    ${clouds(model, rand, frontCount, false)}
    ${recipe.lightning ? lightning(model, rand) : ""}
    ${precipitation(model, rand)}
    ${foreground(model, land)}
    ${recipe.fog ? fog(model) : ""}
    ${recipe.wind ? wind(model, rand) : ""}
  </div>`;
}

// src/benkl.js
var BENKL_CSS = `
/* benkl design tokens v1 \xB7 https://github.com/benkl/benkl-design
 * One source of truth for every benkl Home Assistant card. Copied verbatim
 * into each card by scripts/sync.mjs \u2013 edit here, then run npm run sync.
 */
:host {
  /* Type \u2013 seven sizes, nothing in between. */
  --bk-text-micro: 10px;   /* uppercase labels, axis ticks, chart annotations */
  --bk-text-small: 12px;   /* secondary text, meta, units, chips, tabs, legends */
  --bk-text-body: 14px;    /* primary text, names, card titles, list values */
  --bk-text-value: 16px;   /* emphasised readings in tiles and rows */
  --bk-text-title: 20px;   /* one headline per card: a level, a status */
  --bk-text-hero-s: 28px;  /* hero number in compact layouts */
  --bk-text-hero: 56px;    /* hero number in full layouts */
  --bk-weight-light: 300;  /* hero numbers only */
  --bk-weight-regular: 400;
  --bk-weight-medium: 500; /* names, titles, values */
  --bk-weight-strong: 600; /* the current, selected or extreme item only */
  --bk-tracking-label: 0.08em;
  --bk-tracking-hero: -0.03em;
  --bk-leading-tight: 1.2;
  --bk-leading: 1.4;

  /* Space \u2013 a 4 px grid. */
  --bk-space-1: 4px;
  --bk-space-2: 8px;
  --bk-space-3: 12px;
  --bk-space-4: 16px;
  --bk-space-6: 24px;
  --bk-inset-x: 16px;          /* card padding, left and right */
  --bk-inset-y: 12px;          /* card padding, top and bottom */
  --bk-inset-dense-x: 16px;    /* compact layouts: same side edge as every card */
  --bk-inset-dense-y: 8px;     /* compact layouts: tighter top and bottom only */
  --bk-section: 12px;          /* between sections; a hairline may sit in it */

  /* Shape and size. */
  --bk-radius: 8px;            /* controls, inputs, hover rows, highlights */
  --bk-radius-s: 6px;          /* inside a radius-8 container with 2 px padding */
  --bk-radius-pill: 999px;     /* chips, bars, badges */
  --bk-row: 48px;              /* list row minimum height */
  --bk-control: 32px;          /* icon buttons, inputs, primary buttons */
  --bk-badge: 36px;            /* round icon badge in rows */
  --bk-icon: 20px;             /* icon in a badge or header */
  --bk-icon-s: 16px;           /* inline icon in text and chips */
  --bk-glyph: 14px;            /* line glyph in meta lines */
  --bk-dot: 8px;               /* level dot */
  --bk-bar: 4px;               /* horizontal level bar */
  --bk-hairline: 1px solid var(--divider-color, rgba(127, 127, 127, 0.18));
  --bk-tint: color-mix(in srgb, var(--primary-text-color, #1c1f24) 7%, transparent);
  --bk-tint-strong: color-mix(in srgb, var(--primary-text-color, #1c1f24) 12%, transparent);

  /* Colour \u2013 chrome is monochrome; colour always means data. */
  --bk-neutral: #9aa1a8;       /* none, unknown, expired */
  --bk-good: #6fa86b;          /* low, fine, delivered */
  --bk-fair: #a9b85a;          /* low-moderate */
  --bk-moderate: #e0b44f;      /* moderate, attention */
  --bk-high: #de8a4a;          /* high */
  --bk-severe: #c9533f;        /* very high, problem */
  --bk-extreme: #8c5a9e;       /* extreme */
  --bk-water: #5b9bd5;         /* rain, humidity, in transit \u2013 fills */
  --bk-water-ink: #3f7fba;     /* the same as text */
  --bk-snow: #8fb3d1;
  --bk-warm: #de8a4a;          /* temperature as a single colour */
  /* Data colour as text: pulled towards the text colour so it reads on light and dark. */
  --bk-good-ink: color-mix(in srgb, var(--bk-good) 70%, var(--primary-text-color, #1c1f24));
  --bk-moderate-ink: color-mix(in srgb, var(--bk-moderate) 62%, var(--primary-text-color, #1c1f24));
  --bk-high-ink: color-mix(in srgb, var(--bk-high) 72%, var(--primary-text-color, #1c1f24));
  --bk-severe-ink: color-mix(in srgb, var(--bk-severe) 80%, var(--primary-text-color, #1c1f24));

  /* Motion \u2013 transform and opacity only. */
  --bk-ease: cubic-bezier(0.2, 0, 0, 1);
  --bk-fast: 150ms;
  --bk-slow: 250ms;
}

ha-card {
  line-height: var(--bk-leading-tight);
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Shared parts. Each card uses the ones it needs. */
.bk-head { display: flex; align-items: center; gap: var(--bk-space-2); min-height: 24px; margin-bottom: var(--bk-space-3); }
/* 32 px buttons sit in the 24 px header without growing it; the last one lines its glyph up with the inset */
.bk-head .bk-icon-btn { margin: -4px 0; }
.bk-head .bk-icon-btn:last-child { margin-right: -8px; }
.bk-head ha-icon { --mdc-icon-size: var(--bk-icon); color: var(--secondary-text-color); flex: none; }
.bk-title { flex: 1; min-width: 0; font-size: var(--bk-text-body); font-weight: var(--bk-weight-medium);
  line-height: var(--bk-leading-tight); color: var(--primary-text-color);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-meta { font-size: var(--bk-text-small); color: var(--secondary-text-color); white-space: nowrap; }
.bk-label { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; color: var(--secondary-text-color); line-height: var(--bk-leading-tight); }
.bk-rule { border-top: var(--bk-hairline); }
.bk-chip { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border-radius: var(--bk-radius-pill);
  background: var(--bk-tint); font-size: var(--bk-text-small); line-height: 1; white-space: nowrap; --mdc-icon-size: var(--bk-icon-s); }
.bk-badge { display: grid; place-items: center; flex: none; width: var(--bk-badge); height: var(--bk-badge); border-radius: 50%;
  background: color-mix(in srgb, currentColor 12%, transparent); --mdc-icon-size: var(--bk-icon); }
.bk-dot { display: inline-block; flex: none; width: var(--bk-dot); height: var(--bk-dot); border-radius: 50%; }
.bk-icon-btn { display: inline-grid; place-items: center; flex: none; width: var(--bk-control); height: var(--bk-control); padding: 0;
  border: 0; border-radius: 50%; background: none; color: var(--secondary-text-color); cursor: pointer; --mdc-icon-size: 18px;
  transition: background-color var(--bk-fast) var(--bk-ease); }
.bk-icon-btn:hover { background: var(--bk-tint); color: var(--primary-text-color); }
.bk-empty { padding: var(--bk-space-2) 0; font-size: var(--bk-text-body); color: var(--secondary-text-color); }
:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: var(--bk-radius-s); }
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0s !important; } }
`;

// src/styles.js
var STYLES = `${BENKL_CSS}
:host { display: block; }
/* Never clip ha-card: themes draw rim lights on its border (::after at inset -1px).
   The scene clips itself to the card's top corners instead. */
.clickable { cursor: pointer; }

/* ---------- Scene: stacked layers, transform/opacity only ---------- */
.scene { position: relative; height: var(--skyscape-scene-height, 160px); overflow: hidden; color: #fff; isolation: isolate;
  border-radius: calc(var(--ha-card-border-radius, 12px) - var(--ha-card-border-width, 1px))
    calc(var(--ha-card-border-radius, 12px) - var(--ha-card-border-width, 1px)) 0 0; }
.sky, .layer { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.l-drift, .p-fall, .p-wrap, .l-gust, .fog-band { will-change: transform; }

.l-drift { animation: l-drift 90s linear infinite; }
@keyframes l-drift { from { transform: translateX(-72%); } to { transform: translateX(72%); } }

.p-wrap { inset: -35%; width: 170%; height: 170%; }
.p-fall { position: absolute; left: 0; right: 0; top: calc(-1 * var(--tile)); bottom: 0; background-repeat: repeat;
  animation: p-fall 0.2s linear infinite; }
@keyframes p-fall { to { transform: translateY(var(--tile)); } }
.p-sway { animation: p-sway 3.4s ease-in-out infinite alternate; }
@keyframes p-sway { from { transform: translateX(-10px); } to { transform: translateX(10px); } }

.l-twinkle { animation: l-twinkle 4s ease-in-out infinite alternate; }
@keyframes l-twinkle { from { opacity: 0.45; } to { opacity: 1; } }

.l-bolt { opacity: 0; animation: l-bolt 6.5s linear infinite; }
.l-flash { opacity: 0; background: #eef2f8; animation: l-flash 6.5s linear infinite; }
@keyframes l-bolt { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 1; } 86.5% { opacity: 0.1; } 88% { opacity: 1; } 91% { opacity: 0; } }
@keyframes l-flash { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 0.4; } 86.5% { opacity: 0.05; } 88% { opacity: 0.3; } 91% { opacity: 0; } }

.fog-band { position: absolute; left: -15%; width: 130%; animation: l-fog 22s ease-in-out infinite alternate; }
@keyframes l-fog { from { transform: translateX(-5%); } to { transform: translateX(5%); } }

.l-gust { opacity: 0; animation: l-gust 4s ease-in-out infinite; }
@keyframes l-gust { 0% { transform: translateX(-60%); opacity: 0; } 20%, 70% { opacity: 1; } 100% { transform: translateX(60%); opacity: 0; } }

.l-shoot { opacity: 0; animation: l-shoot 12s ease-in infinite; }
@keyframes l-shoot { 0%, 92% { opacity: 0; transform: translate(0, 0); } 93% { opacity: 1; }
  100% { opacity: 0; transform: translate(-28%, 26%); } }

/* Freeze (not remove) motion: layers hold their current position. */
.paused *, .still * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }

/* ---------- Overlay typography ---------- */
.overlay { position: absolute; inset: 0; padding: var(--bk-inset-x); display: flex; justify-content: space-between;
  align-items: flex-start; pointer-events: none; color: #fff; text-shadow: 0 1px 2px rgba(10,16,28,0.28); }
.scene.ink .overlay { color: #17222e; text-shadow: none; }
.place { font-size: var(--bk-text-small); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; opacity: 0.85; line-height: var(--bk-leading-tight); }
.temp { font-size: var(--bk-text-hero); font-weight: var(--bk-weight-light); line-height: 1; margin-top: var(--bk-space-1);
  letter-spacing: var(--bk-tracking-hero); }
.cond { font-size: var(--bk-text-value); font-weight: var(--bk-weight-medium); margin-top: var(--bk-space-1); line-height: var(--bk-leading-tight); }
.ov-right { text-align: right; font-size: var(--bk-text-body); line-height: 1.6; }
.ov-right .muted { opacity: 0.75; }

/* Header when the scene is hidden */
.header { display: flex; align-items: center; gap: var(--bk-space-3); padding: var(--bk-inset-y) var(--bk-inset-x) var(--bk-space-1); }
.header .wicon { width: 56px; height: 56px; }
.header .temp { margin: 0; color: var(--primary-text-color); }
.header .cond { color: var(--primary-text-color); margin: 0; }
.header .sub { color: var(--secondary-text-color); font-size: var(--bk-text-small); margin-top: 2px; }

/* ---------- Body ---------- */
.body { padding: var(--bk-space-1) var(--bk-inset-x) var(--bk-inset-y); display: flex; flex-direction: column; gap: var(--bk-space-1); }
.body[hidden] { display: none; }
.notice { color: var(--secondary-text-color); font-size: var(--bk-text-small); padding: var(--bk-space-2) 0; }
.empty { padding: var(--bk-inset-y) var(--bk-inset-x); font-size: var(--bk-text-body); color: var(--secondary-text-color); }

.details { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); column-gap: var(--bk-space-4); }
.tile { display: grid; grid-template-columns: 16px 1fr; column-gap: var(--bk-space-2); align-items: center; padding: var(--bk-space-3) 0;
  border-bottom: var(--bk-hairline); min-width: 0; }
.tile .glyph { width: 16px; height: 16px; color: var(--secondary-text-color); grid-row: span 2; }
.tile .label { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile .value { font-size: var(--bk-text-value); font-weight: var(--bk-weight-medium); display: flex; align-items: center; gap: var(--bk-space-1);
  white-space: nowrap; margin-top: 2px; line-height: var(--bk-leading-tight); }
.tile .value small { font-weight: var(--bk-weight-regular); color: var(--secondary-text-color); font-size: var(--bk-text-small); }
.tile .arrow { width: 12px; height: 12px; color: var(--primary-text-color); flex: none; }
.tile .band { width: var(--bk-dot); height: var(--bk-dot); border-radius: 50%; flex: none; }

.sunrow { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--bk-space-3);
  padding: var(--bk-space-3) 0; border-bottom: var(--bk-hairline); }
.sunrow .time { font-size: var(--bk-text-value); font-weight: var(--bk-weight-medium); }
.sunrow .time small { display: block; font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; color: var(--secondary-text-color); }
.sunrow .time.right { text-align: right; }
.sunrow svg { width: 100%; height: 36px; overflow: visible; }

/* Summary */
.summary { list-style: none; margin: var(--bk-space-3) 0 0; padding: 0; display: flex; flex-direction: column; gap: var(--bk-space-2); }
.summary li { display: grid; grid-template-columns: 16px 1fr; gap: var(--bk-space-2); align-items: center; font-size: var(--bk-text-body);
  line-height: var(--bk-leading); }
.summary .glyph { width: 16px; height: 16px; color: var(--secondary-text-color); }

/* Hourly panel */
.hourly-panel { margin-top: var(--bk-section); }
.tabs { display: inline-flex; gap: 2px; padding: 2px; border-radius: var(--bk-radius); margin-bottom: var(--bk-space-2);
  background: var(--bk-tint); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.tabs button { font: inherit; font-size: var(--bk-text-small); font-weight: var(--bk-weight-medium); color: var(--secondary-text-color);
  background: none; border: 0; border-radius: var(--bk-radius-s); height: 24px; padding: 0 var(--bk-space-3); cursor: pointer; white-space: nowrap;
  transition: background-color var(--bk-fast) var(--bk-ease); }
.tabs button.active { background: var(--card-background-color, #fff); color: var(--primary-text-color);
  box-shadow: 0 1px 2px rgba(0,0,0,0.12); }
.hourly { overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; margin: 0 calc(-1 * var(--bk-inset-x)); padding: 0 var(--bk-inset-x);
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%); }
.hourly::-webkit-scrollbar, .tabs::-webkit-scrollbar { display: none; }
.h-track { position: relative; padding-bottom: 2px; }
.h-cols, .h-row, .h-bars { display: grid; }
.h-col { display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.h-time { font-size: var(--bk-text-small); color: var(--secondary-text-color); white-space: nowrap; }
.h-col.now .h-time { color: var(--primary-text-color); font-weight: var(--bk-weight-strong); }
.h-col .wicon { width: 28px; height: 28px; margin: var(--bk-space-1) 0 2px; }
.h-chart { display: block; overflow: visible; }
.h-chart text { font-size: var(--bk-text-small); font-weight: var(--bk-weight-medium); fill: var(--primary-text-color); text-anchor: middle; }
.h-row { font-size: var(--bk-text-small); text-align: center; padding: var(--bk-space-1) 0 0; }
.h-row span { display: inline-flex; align-items: center; justify-content: center; gap: var(--bk-space-1); white-space: nowrap; }
.h-row .muted { color: var(--secondary-text-color); }
.h-row.arrows span { flex-direction: column; gap: 2px; }
.h-row.arrows small { font-size: var(--bk-text-micro); color: var(--secondary-text-color); }
.h-row .arrow { width: 12px; height: 12px; color: var(--primary-text-color); }
.h-row .band { width: 6px; height: 6px; border-radius: 50%; }
.h-label { position: sticky; left: 0; width: max-content; font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium);
  letter-spacing: var(--bk-tracking-label); text-transform: uppercase; color: var(--secondary-text-color); margin-top: var(--bk-space-2);
  padding-right: var(--bk-space-2); background: var(--card-background-color, #fff); }
.h-bars { height: 84px; align-items: end; }
.h-bar { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: var(--bk-space-1); }
.h-bar i { display: block; width: 8px; border-radius: var(--bk-radius-pill) var(--bk-radius-pill) 1px 1px; background: var(--bk-water); }
.h-bar i.snow { background: var(--bk-snow); }
.h-bar .top { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); color: var(--bk-water-ink); min-height: 12px; }
.h-bar .bottom { font-size: var(--bk-text-micro); color: var(--secondary-text-color); min-height: 12px; }
.h-legend { position: sticky; left: 0; width: max-content; display: flex; align-items: center; gap: var(--bk-space-2); font-size: var(--bk-text-micro);
  color: var(--secondary-text-color); margin-top: var(--bk-space-1); }
.h-legend .dash { display: inline-block; width: 12px; border-top: 1.5px dashed var(--secondary-text-color); }

/* Daily */
.daily { display: flex; flex-direction: column; margin-top: var(--bk-section); }
.d-item { border-top: var(--bk-hairline); }
.d-row { display: grid; grid-template-columns: 44px 28px minmax(0, 1.3fr) 32px minmax(48px, 1fr) 32px 12px; align-items: center;
  gap: var(--bk-space-2); width: 100%; min-height: 40px; padding: var(--bk-space-1) 0 0; margin: 0; font: inherit; color: inherit; text-align: left;
  background: none; border: 0; cursor: pointer; }
.d-day { font-size: var(--bk-text-body); font-weight: var(--bk-weight-medium); }
.d-row .wicon { width: 28px; height: 28px; }
.d-cond { font-size: var(--bk-text-small); color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.d-low { font-size: var(--bk-text-body); color: var(--secondary-text-color); text-align: right; }
.d-high { font-size: var(--bk-text-body); font-weight: var(--bk-weight-medium); }
.d-bar { position: relative; height: var(--bk-bar); border-radius: var(--bk-radius-pill); background: var(--bk-tint-strong); }
.d-bar .seg { position: absolute; top: 0; bottom: 0; border-radius: var(--bk-radius-pill); min-width: 4px; }
.d-bar .dot { position: absolute; top: 50%; width: var(--bk-dot); height: var(--bk-dot); margin: -4px 0 0 -4px; border-radius: 50%;
  background: var(--card-background-color, #fff); border: 2px solid var(--primary-text-color); box-sizing: border-box; }
.chev { width: 12px; height: 12px; color: var(--secondary-text-color); transition: transform var(--bk-slow) var(--bk-ease); }
.d-item.open .chev { transform: rotate(180deg); }
.d-meta { display: flex; flex-wrap: wrap; gap: var(--bk-space-1) var(--bk-space-3); padding: 0 0 var(--bk-space-2) 88px;
  font-size: var(--bk-text-small); color: var(--secondary-text-color); }
.d-meta span { display: inline-flex; align-items: center; gap: var(--bk-space-1); white-space: nowrap; }
.d-meta .rain { color: var(--bk-water-ink); }
.d-meta .glyph { width: 12px; height: 12px; }
.d-meta .arrow { width: 12px; height: 12px; color: var(--primary-text-color); }
.d-meta .band { width: 6px; height: 6px; border-radius: 50%; }
.d-detail { padding: 0 0 var(--bk-space-3); }
.d-detail .details { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); }
.spark { margin: 0 0 var(--bk-space-1); }
.spark svg { width: 100%; height: 56px; display: block; }
.spark-labels { display: flex; justify-content: space-between; font-size: var(--bk-text-micro); color: var(--secondary-text-color); }

/* ---------- Ultra-compact layout ---------- */
.compact .body { padding: var(--bk-inset-dense-y) var(--bk-inset-dense-x); gap: var(--bk-space-2); }
/* The compact header has no painted sky: the weather is drawn straight on the card in
   tints of the theme's text colour (scene.js "theme palette"), so it belongs to the card in
   light, dark and glass themes. Colour stays data: the sun, rain, snow and a lit window. */
.scene.band {
  color: var(--primary-text-color);
  --sk-ink: var(--primary-text-color, #1c1f24);
  --sk-hill-back: color-mix(in srgb, var(--sk-ink) 12%, transparent);   /* ridge lines */
  --sk-hill-mid: color-mix(in srgb, var(--sk-ink) 18%, transparent);
  --sk-hill-front: color-mix(in srgb, var(--sk-ink) 26%, transparent);
  --sk-tree: color-mix(in srgb, var(--sk-ink) 18%, transparent);
  --sk-house: color-mix(in srgb, var(--sk-ink) 24%, transparent);
  --sk-cloud: color-mix(in srgb, var(--sk-ink) 16%, transparent);
  --sk-cloud-back: color-mix(in srgb, var(--sk-ink) 9%, transparent);
  --sk-moon: color-mix(in srgb, var(--sk-ink) 55%, transparent);
  --sk-star: color-mix(in srgb, var(--sk-ink) 60%, transparent);
  --sk-wind: color-mix(in srgb, var(--sk-ink) 35%, transparent);
  --sk-fog: color-mix(in srgb, var(--sk-ink) 10%, transparent);
  --sk-bolt: var(--bk-moderate);
}
.scene.band .l-flash { display: none; }
.scene.band .overlay, .scene.band.ink .overlay { color: var(--primary-text-color); text-shadow: none; }
.scene.band .place, .scene.band .ov-right .muted { color: var(--secondary-text-color); opacity: 1; }
.scene.band .overlay { padding: var(--bk-inset-dense-y) var(--bk-inset-dense-x); align-items: center; }
.scene.band .ov-left { display: flex; align-items: center; gap: var(--bk-space-2); min-width: 0; }
.scene.band .temp { font-size: var(--bk-text-hero-s); margin: 0; }
.scene.band .stack { display: flex; flex-direction: column; min-width: 0; line-height: var(--bk-leading-tight); }
.scene.band .cond { font-size: var(--bk-text-body); margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.scene.band .place { font-size: var(--bk-text-micro); }
.scene.band .ov-right { font-size: var(--bk-text-small); line-height: var(--bk-leading); white-space: nowrap; }

.c-head { display: grid; grid-template-columns: 32px auto minmax(0, 1fr) auto; align-items: center; gap: var(--bk-space-2);
  padding: var(--bk-inset-dense-y) var(--bk-inset-dense-x) 0; }
.c-head .wicon { width: 32px; height: 32px; }
.c-temp { font-size: var(--bk-text-hero-s); font-weight: var(--bk-weight-light); letter-spacing: var(--bk-tracking-hero); line-height: 1; }
.c-cond { display: flex; flex-direction: column; min-width: 0; line-height: var(--bk-leading-tight); }
.c-cond b { font-size: var(--bk-text-body); font-weight: var(--bk-weight-medium); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-cond small { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; color: var(--secondary-text-color); }
.c-hl { display: flex; flex-direction: column; align-items: flex-end; font-size: var(--bk-text-small); line-height: var(--bk-leading-tight); white-space: nowrap; }
.c-hl small { font-size: var(--bk-text-small); color: var(--secondary-text-color); }

.c-summary { font-size: var(--bk-text-small); line-height: var(--bk-leading); color: var(--primary-text-color); }
.c-metrics { display: flex; flex-wrap: wrap; gap: var(--bk-space-1) var(--bk-space-3); font-size: var(--bk-text-small); font-weight: var(--bk-weight-medium);
  padding-bottom: var(--bk-space-2); border-bottom: var(--bk-hairline); }
.c-metrics .m { display: inline-flex; align-items: center; gap: var(--bk-space-1); white-space: nowrap; }
.c-metrics .glyph { width: 12px; height: 12px; color: var(--secondary-text-color); }
.c-metrics small { font-weight: var(--bk-weight-regular); color: var(--secondary-text-color); font-size: var(--bk-text-micro); margin-left: 2px; }
.c-metrics .arrow { width: 12px; height: 12px; color: var(--primary-text-color); }
.c-metrics .band { width: 6px; height: 6px; border-radius: 50%; }

.c-chart { position: relative; }
.c-icons, .c-times, .c-temps { position: relative; }
.c-icons { height: 16px; }
.c-icons span, .c-times span, .c-temps span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.c-icons .wicon { width: 16px; height: 16px; }
.c-plot { position: relative; height: 40px; }
.c-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.c-temps { position: absolute; inset: 0; }
.c-temps span { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); transform: translate(-50%, -50%); }
.c-temps i { position: absolute; width: 5px; height: 5px; border-radius: 50%; transform: translate(-50%, -50%);
  background: var(--card-background-color, var(--ha-card-background, #fff)); box-shadow: 0 0 0 1.5px currentColor; }
.c-temps i.lo { color: var(--secondary-text-color); }
.c-times { height: 12px; }
.c-times span { font-size: var(--bk-text-micro); color: var(--secondary-text-color); }

.c-days { display: grid; gap: 2px; padding-top: var(--bk-space-2); border-top: var(--bk-hairline); }
.c-day { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; padding: 2px 0; border-radius: var(--bk-radius); }
.c-day.today { background: var(--bk-tint); }
.c-dname { font-size: var(--bk-text-micro); font-weight: var(--bk-weight-medium); letter-spacing: var(--bk-tracking-label);
  text-transform: uppercase; color: var(--secondary-text-color); white-space: nowrap; }
.c-day.today .c-dname { color: var(--primary-text-color); }
.c-day .wicon { width: 20px; height: 20px; }
.c-t { display: flex; align-items: baseline; gap: var(--bk-space-1); font-size: var(--bk-text-small); line-height: var(--bk-leading-tight); white-space: nowrap; }
.c-t b { font-weight: var(--bk-weight-strong); box-shadow: inset 0 -2px 0 var(--c); }
.c-t span { color: var(--secondary-text-color); }
.c-rain { font-size: var(--bk-text-micro); color: var(--bk-water-ink); min-height: 12px; line-height: var(--bk-leading-tight); }

.wicon { display: block; overflow: visible; }
`;

// src/card.js
var VERSION = "1.7.0";
var FEATURE_DAILY = 1;
var FEATURE_HOURLY = 2;
var FEATURE_TWICE_DAILY = 4;
var DEFAULTS = {
  show_scene: true,
  show_details: true,
  show_hourly: true,
  show_daily: true,
  show_summary: true,
  layout: "full",
  animations: true,
  scene_height: 160,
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
var SkyscapeWeatherCard = class extends HTMLElement {
  constructor() {
    super();
    this._uid = `sk${Math.random().toString(36).slice(2, 8)}`;
    this._forecast = {};
    this._unsubs = [];
    this.attachShadow({ mode: "open" });
    this.shadowRoot.addEventListener("click", (ev) => {
      const path = ev.composedPath();
      const tab = path.find((el) => el.dataset?.tab);
      if (tab) {
        this._metric = tab.dataset.tab;
        this._render();
        return;
      }
      const day = path.find((el) => el.dataset?.day);
      if (day) {
        this._openDay = this._openDay === day.dataset.day ? void 0 : day.dataset.day;
        this._render();
        return;
      }
      if (path.some((el) => el.classList?.contains("clickable"))) this._moreInfo();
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
    this._compact = this._config.layout === "compact";
    this._sceneHeight = Number(config.scene_height) || (this._compact ? 56 : DEFAULTS.scene_height);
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
    if (c.layout === "compact") return 3;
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
      windKmh,
      // Meteorological bearing is where wind comes from; 180–360° blows east.
      windFromWest: Number(stateObj.attributes.wind_bearing ?? 0) % 360 > 180,
      label: esc(`${this._conditionLabel(stateObj, condition)}, ${formatTemperature(this._hass, stateObj.attributes.temperature)}`),
      // the compact header is a short strip with its own composition (scene.js BAND)
      band: this._compact && this._sceneHeight < 110,
      // the compact header draws its weather on the card in theme colours (no painted sky)
      theme: this._compact && this._sceneHeight < 110
    };
  }
  _placeCelestial() {
    const stateObj = this._stateObj();
    const el = this.shadowRoot.getElementById(`${this._uid}-celestial`);
    if (!stateObj || !el) return;
    const { lat, lon } = this._location();
    const { progress } = celestialProgress(this._now(), lat, lon);
    const pos = arcPosition(progress, this._compact && this._sceneHeight < 110);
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
    card.classList.toggle("compact", this._compact);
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
    if (!this._config.show_scene && this._compact) {
      const { lat, lon } = this._location();
      const feels2 = a.apparent_temperature;
      top.innerHTML = `<div class="c-head clickable">
          ${weatherIcon(stateObj.state, !isDaylight(this._now(), lat, lon))}
          <span class="c-temp">${formatTemperature(hass, a.temperature)}</span>
          <span class="c-cond"><b>${esc(label)}</b><small>${esc(name)}</small></span>
          <span class="c-hl">${today ? esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow))) : ""}${feels2 != null ? `<small>${esc(t(hass, "feels_like"))} ${formatTemperature(hass, feels2)}</small>` : ""}</span></div>`;
      this._sceneKey = void 0;
      return;
    }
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
      top.innerHTML = `<div class="scene clickable ${inkText(model) ? "ink" : ""} ${this._compact ? "band" : ""}" style="--skyscape-scene-height:${this._sceneHeight}px">${renderScene(model)}
          <div class="overlay"></div></div>`;
      this._sceneKey = key;
    } else {
      this._placeCelestial();
    }
    const feels = a.apparent_temperature;
    if (this._compact) {
      top.querySelector(".overlay").innerHTML = `
        <div class="ov-left"><span class="temp">${formatTemperature(hass, a.temperature)}</span>
          <span class="stack"><span class="cond">${esc(label)}</span><span class="place">${esc(name)}</span></span></div>
        <div class="ov-right">
          ${today ? `<div>${esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow)))}</div>` : ""}
          ${feels !== void 0 && feels !== null ? `<div><span class="muted">${esc(t(hass, "feels_like"))}</span> ${formatTemperature(hass, feels)}</div>` : ""}
        </div>`;
      return;
    }
    top.querySelector(".overlay").innerHTML = `
      <div class="ov-left">
        <div class="place">${esc(name)}</div>
        <div class="temp">${formatTemperature(hass, a.temperature)}</div>
        <div class="cond">${esc(label)}</div>
      </div>
      <div class="ov-right">
        ${today ? `<div>${esc(t(hass, "high_low", formatTemperature(hass, today.temperature), formatTemperature(hass, today.templow)))}</div>` : ""}
        ${feels !== void 0 && feels !== null ? `<div><span class="muted">${esc(t(hass, "feels_like"))}</span> ${formatTemperature(hass, feels)}</div>` : ""}
      </div>`;
  }
  _ctx(stateObj) {
    const { lat, lon } = this._location();
    return { hass: this._hass, stateObj, now: this._now(), lat, lon, uid: this._uid };
  }
  _bodyHtml(stateObj) {
    const c = this._config;
    const hass = this._hass;
    const ctx = this._ctx(stateObj);
    const hours = upcomingHours(this._forecast.hourly, ctx.now, c.hours);
    const daily = this._daily();
    if (this._compact) return compactBodyHtml(ctx, upcomingHours(this._forecast.hourly, ctx.now, 26), daily, c);
    const parts = [];
    if (c.show_summary && (hours.length || daily?.length)) parts.push(summaryHtml(ctx, hours, daily));
    if (c.show_details) parts.push(this._detailsHtml(stateObj));
    const waiting = this._supports?.size && !Object.keys(this._forecast).length;
    if ((c.show_hourly || c.show_daily) && waiting) {
      parts.push(`<div class="notice">${esc(t(hass, "loading_forecast"))}</div>`);
    }
    if (c.show_hourly && hours.length) parts.push(hourlyHtml(ctx, hours, this._metric));
    if (c.show_daily && daily?.length) parts.push(dailyHtml(ctx, daily, this._forecast.hourly, this._openDay, c.days));
    return parts.join("");
  }
  _tile(key, value, extra = "") {
    return `<div class="tile clickable">${GLYPHS[key]}<div class="label">${esc(t(this._hass, key))}</div>
      <div class="value">${value}${extra}</div></div>`;
  }
  _detailsHtml(stateObj) {
    const hass = this._hass;
    const a = stateObj.attributes;
    const num3 = (v, d = 0) => formatNumber(hass, v, d);
    const tiles = [];
    if (!this._config.show_scene && a.apparent_temperature != null) {
      tiles.push(this._tile("feels_like", formatTemperature(hass, a.apparent_temperature)));
    }
    if (a.humidity != null) tiles.push(this._tile("humidity", `${num3(a.humidity)}<small>%</small>`));
    if (a.wind_speed != null) {
      const arrow2 = a.wind_bearing != null ? GLYPHS.arrow.replace("<svg", `<svg style="transform:rotate(${(Number(a.wind_bearing) + 180) % 360}deg)"`) : "";
      tiles.push(
        this._tile(
          "wind",
          `${arrow2}${num3(a.wind_speed)}<small>${esc(a.wind_speed_unit ?? "")} ${esc(cardinal(hass, a.wind_bearing))}</small>`
        )
      );
    }
    if (a.uv_index != null) {
      const band = uvBand(a.uv_index);
      tiles.push(
        this._tile("uv", `<i class="band" style="background:${band.color}"></i>${num3(a.uv_index)}<small>${esc(t(hass, band.key))}</small>`)
      );
    }
    if (a.pressure != null) tiles.push(this._tile("pressure", `${num3(a.pressure)}<small>${esc(a.pressure_unit ?? "")}</small>`));
    if (a.visibility != null) tiles.push(this._tile("visibility", `${num3(a.visibility, 0)}<small>${esc(a.visibility_unit ?? "")}</small>`));
    if (a.dew_point != null) tiles.push(this._tile("dew_point", formatTemperature(hass, a.dew_point)));
    if (a.cloud_coverage != null) tiles.push(this._tile("clouds", `${num3(a.cloud_coverage)}<small>%</small>`));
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
        ${up ? `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#f0b94a"/>` : ""}
      </svg>
      <div class="time right">${esc(formatClock(hass, times.sunset))}<small>${esc(t(hass, "sunset"))}</small></div></div>`;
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
        name: "layout",
        selector: {
          select: {
            mode: "box",
            options: [
              { value: "full", label: t(this._hass, "layout_full") },
              { value: "compact", label: t(this._hass, "layout_compact") }
            ]
          }
        }
      },
      {
        type: "grid",
        name: "",
        schema: [
          flag("show_scene"),
          flag("animations"),
          flag("show_summary"),
          flag("show_details"),
          flag("show_hourly"),
          flag("show_daily")
        ]
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "hours", selector: { number: { min: 6, max: 48, step: 1, mode: "box" } } },
          { name: "days", selector: { number: { min: 3, max: 10, step: 1, mode: "box" } } },
          { name: "scene_height", selector: { number: { min: 110, max: 280, step: 10, mode: "box" } } }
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
  `%c benkl %c skyscape ${VERSION} `,
  "background:#17222e;color:#fff;font-weight:600;border-radius:3px 0 0 3px",
  "background:#e0b44f;color:#17222e;border-radius:0 3px 3px 0"
);
