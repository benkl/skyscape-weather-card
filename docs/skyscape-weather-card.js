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

// src/scene.js
var W = 400;
var H = 200;
var VIEW = `viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"`;
var f = (n) => Number(n).toFixed(1);
function arcPosition(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return { x: 40 + p * 320, y: 132 - Math.sin(p * Math.PI) * 94 };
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
    model.windFromWest
  ].join("|");
}
function inkText(model) {
  return skyIsLight(skyGradient(model.phase, model.recipe.gloom, model.recipe.storm, model.recipe.fog));
}
function celestial(model) {
  const { phase, recipe } = model;
  if (recipe.celestial <= 0.05) return "";
  if (model.body === "moon") {
    return `<g opacity="${f(recipe.celestial)}">
        <circle r="13" fill="#e9e4d4" opacity="0.14"/>
        <path d="${moonPath(0, 0, 13, model.moonPhase, model.southern)}" fill="#efe9d8"/></g>`;
  }
  const low = phase !== "day";
  const disc = low ? "#f2a66b" : "#f4c552";
  return `<g opacity="${f(recipe.celestial)}">
      <circle r="${low ? 34 : 30}" fill="${disc}" opacity="0.2"/>
      <circle r="${low ? 17 : 15}" fill="${disc}"/></g>`;
}
var TREES = [
  ["pine", 28, 156, 19],
  ["round", 41, 155, 15],
  ["pine", 52, 153, 23],
  ["round", 232, 152, 16],
  ["pine", 246, 150, 25],
  ["pine", 259, 151, 18],
  ["round", 356, 157, 14],
  ["pine", 368, 158, 17]
];
function background(model, land) {
  const { uid, recipe, phase } = model;
  const [top, horizon] = skyGradient(phase, recipe.gloom, recipe.storm, recipe.fog);
  const ceiling = recipe.overcast ? `<path d="${ceilingPath(seededRandom(`${model.condition}-deck`))}" fill="${cloudBackColor(recipe.tone, phase)}"/>` : "";
  const trees = TREES.map(([kind, x, y, h]) => kind === "pine" ? pinePath(x, y, h) : roundTreePath(x, y, h)).join("");
  return `<svg class="layer" ${VIEW} aria-hidden="true">
    <defs><linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#${uid}-sky)"/>
    <g id="${uid}-celestial" transform="translate(${f(arcPosition(model.progress).x)} ${f(arcPosition(model.progress).y)})">${celestial(model)}</g>
    ${ceiling}
    <path d="M0 138C52 126 96 128 142 133S232 119 286 121 368 132 400 128V200H0Z" fill="${land.back}"/>
    <path d="M0 160C46 151 92 148 140 153S242 149 290 151 374 160 400 157V200H0Z" fill="${land.mid}"/>
    <path d="${trees}" fill="${land.tree}"/>
    ${recipe.exceptional ? `<rect width="${W}" height="${H}" fill="#c9533f" opacity="0.12"/>` : ""}
  </svg>`;
}
function foreground(land) {
  const halo = land.lit ? `<circle cx="309" cy="165.5" r="9" fill="${land.window}" opacity="0.22"/>` : "";
  return `<svg class="layer" ${VIEW} aria-hidden="true">
    <path d="M0 181C62 171 122 173 176 177S282 168 336 170 386 176 400 174V200H0Z" fill="${land.front}"/>
    <path d="${housePath(293, 174, 27, 24)}" fill="${land.house}"/>
    ${halo}<rect x="306" y="162.5" width="6.5" height="6" rx="0.6" fill="${land.window}"/>
  </svg>`;
}
function clouds(model, rand, count, back) {
  const { recipe, phase } = model;
  const color = back ? cloudBackColor(recipe.tone, phase) : cloudColor(recipe.tone, phase);
  const shapes = Object.values(CLOUDS2);
  let out = "";
  for (let i = 0; i < count; i++) {
    const scale = back ? 0.62 + rand() * 0.3 : 0.95 + rand() * 0.45;
    const y = back ? 6 + rand() * 40 : 16 + rand() * 50;
    const base = back ? 130 + rand() * 50 : 75 + rand() * 40;
    const duration = recipe.wind ? base / 3 : base;
    const delay = (i + rand() * 0.5) / count * duration;
    const path = cloudPath(shapes[Math.floor(rand() * shapes.length)], 200 - 60 * scale, y, scale);
    out += `<svg class="layer l-drift" style="animation-duration:${f(duration)}s;animation-delay:-${f(delay)}s" ${VIEW} aria-hidden="true"><path d="${path}" fill="${color}"/></svg>`;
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
    const near = night ? "rgba(185,200,230,0.6)" : `rgba(255,255,255,${heavy ? 0.7 : 0.6})`;
    const far = night ? "rgba(185,200,230,0.32)" : "rgba(255,255,255,0.36)";
    layers.push(particleLayer(rainTile(rand, 56, 80, heavy ? 4 : 2, 10, 1, far), 56, 80, heavy ? 420 : 330));
    layers.push(particleLayer(rainTile(rand, 90, 120, heavy ? 4 : 2, 16, 1.3, near), 90, 120, heavy ? 640 : 520));
    if (heavy) layers.push(particleLayer(rainTile(rand, 90, 130, 3, 20, 1.6, near), 90, 130, 760));
  }
  if (recipe.hail) {
    layers.push(particleLayer(dotTile(rand, 60, 60, 4, 1.4, 2.2, night ? "#c4cfe0" : "#f4f8fb"), 60, 60, 520));
  }
  const tilted = layers.length ? `<div class="layer p-wrap" style="transform:rotate(${f(tilt)}deg)">${layers.join("")}</div>` : "";
  let snow = "";
  if (recipe.snow) {
    const color = night ? "#d7deeb" : "#ffffff";
    snow = `<div class="layer p-wrap p-sway" style="animation-duration:3.4s">${particleLayer(dotTile(rand, 70, 70, 4, 1, 1.6, color), 70, 70, 22)}</div>
      <div class="layer p-wrap p-sway" style="animation-duration:4.6s;animation-delay:-1.3s">${particleLayer(dotTile(rand, 110, 110, recipe.snow > 40 ? 5 : 3, 1.8, 2.8, color), 110, 110, 38)}</div>`;
  }
  return tilted + snow;
}
function stars(model, rand) {
  const { phase, recipe } = model;
  const base = phase === "night" ? Math.max(0, 1 - recipe.gloom * 1.5) : phase === "day" ? 0 : Math.max(0, 0.35 - recipe.gloom);
  if (base < 0.25) return "";
  return [0, 1].map((i) => {
    const dots = [];
    for (let n = 0; n < 22; n++) dots.push([rand() * W, rand() * 110, 0.5 + rand() * 0.8]);
    return `<svg class="layer l-twinkle" style="animation-duration:${i ? 4.7 : 3.3}s;animation-delay:-${i * 1.7}s" ${VIEW} aria-hidden="true"><path d="${dotsPath(dots)}" fill="#f4f1e6" fill-opacity="${f(base)}"/></svg>`;
  }).join("");
}
function fog(model) {
  const color = model.phase === "night" ? "120,130,150" : "246,248,249";
  return [
    [52, 22, 18],
    [70, 26, 26]
  ].map(
    ([top, height, duration], i) => `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, rgba(${color},0) 0%, rgba(${color},0.62) 45%, rgba(${color},0.62) 60%, rgba(${color},0) 100%)"></div>`
  ).join("");
}
function wind(rand) {
  return [0, 1].map((i) => {
    const strokes = [0, 1].map((n) => {
      const y = 70 + i * 34 + n * 22 + rand() * 8;
      const x = 120 + rand() * 120;
      return `M${f(x)} ${f(y)}c22-6 44 6 66 0s38-8 52-2c6 3 3 9-3 8-4-1-3-6 2-6`;
    }).join("");
    const duration = 3.6 + rand() * 1.6;
    return `<svg class="layer l-gust" style="animation-duration:${f(duration)}s;animation-delay:-${f(i * duration * 0.5)}s" ${VIEW} aria-hidden="true"><path d="${strokes}" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }).join("");
}
function lightning(rand) {
  const x = 110 + rand() * 180;
  return `<svg class="layer l-bolt" ${VIEW} aria-hidden="true"><path d="${boltPath(x, 34)}" fill="#fff4cf"/></svg>
    <div class="layer l-flash"></div>`;
}
function shootingStar() {
  return `<svg class="layer l-shoot" ${VIEW} aria-hidden="true"><path d="M330 24l26-12" stroke="#f4f1e6" stroke-width="1.3" stroke-linecap="round"/></svg>`;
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
    ${phase === "night" && model.condition === "clear-night" ? shootingStar() : ""}
    ${clouds(model, rand, backCount, true)}
    ${clouds(model, rand, frontCount, false)}
    ${recipe.lightning ? lightning(rand) : ""}
    ${precipitation(model, rand)}
    ${foreground(land)}
    ${recipe.fog ? fog(model) : ""}
    ${recipe.wind ? wind(rand) : ""}
  </div>`;
}

// src/styles.js
var STYLES = `
:host { display: block; }
ha-card { overflow: hidden; font-variant-numeric: tabular-nums; }
.clickable { cursor: pointer; }

/* ---------- Scene: stacked layers, transform/opacity only ---------- */
.scene { position: relative; height: var(--skyscape-scene-height, 184px); overflow: hidden; color: #fff; isolation: isolate; }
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
.overlay { position: absolute; inset: 0; padding: 16px 18px; display: flex; justify-content: space-between;
  align-items: flex-start; pointer-events: none; color: #fff; text-shadow: 0 1px 2px rgba(10,16,28,0.28); }
.scene.ink .overlay { color: #17222e; text-shadow: none; }
.place { font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85; }
.temp { font-size: 58px; font-weight: 300; line-height: 1; margin-top: 6px; letter-spacing: -0.03em; }
.cond { font-size: 15px; font-weight: 500; margin-top: 6px; }
.ov-right { text-align: right; font-size: 13px; line-height: 1.7; }
.ov-right .muted { opacity: 0.75; }

/* Compact header when the scene is hidden */
.header { display: flex; align-items: center; gap: 14px; padding: 16px 18px 6px; }
.header .wicon { width: 52px; height: 52px; }
.header .temp { font-size: 44px; margin: 0; color: var(--primary-text-color); }
.header .cond { color: var(--primary-text-color); margin: 0; }
.header .sub { color: var(--secondary-text-color); font-size: 13px; margin-top: 2px; }

/* ---------- Body ---------- */
.body { padding: 4px 18px 16px; display: flex; flex-direction: column; gap: 6px; }
.body[hidden] { display: none; }
.notice { color: var(--secondary-text-color); font-size: 13px; padding: 8px 0; }
.empty { padding: 18px; color: var(--secondary-text-color); }

.details { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); column-gap: 18px; }
.tile { display: grid; grid-template-columns: 18px 1fr; column-gap: 10px; align-items: center; padding: 11px 0;
  border-bottom: 1px solid var(--divider-color, rgba(127,127,127,0.18)); min-width: 0; }
.tile .glyph { width: 18px; height: 18px; color: var(--secondary-text-color); grid-row: span 2; }
.tile .label { font-size: 10.5px; letter-spacing: 0.07em; text-transform: uppercase; color: var(--secondary-text-color);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile .value { font-size: 15px; font-weight: 500; display: flex; align-items: center; gap: 4px; white-space: nowrap; margin-top: 1px; }
.tile .value small { font-weight: 400; color: var(--secondary-text-color); font-size: 11px; }
.tile .arrow { width: 13px; height: 13px; color: var(--primary-text-color); flex: none; }
.tile .band { width: 7px; height: 7px; border-radius: 50%; flex: none; }

.sunrow { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 14px;
  padding: 10px 0; border-bottom: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.sunrow .time { font-size: 15px; font-weight: 500; }
.sunrow .time small { display: block; font-size: 10.5px; font-weight: 400; letter-spacing: 0.07em; text-transform: uppercase;
  color: var(--secondary-text-color); }
.sunrow .time.right { text-align: right; }
.sunrow svg { width: 100%; height: 36px; overflow: visible; }

/* Hourly strip */
.hourly { overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; margin: 6px -18px 0; padding: 0 18px;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%); }
.hourly::-webkit-scrollbar { display: none; }
.h-track { position: relative; }
.h-cols { display: grid; }
.h-col { display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.h-time { font-size: 11.5px; color: var(--secondary-text-color); white-space: nowrap; }
.h-col.now .h-time { color: var(--primary-text-color); font-weight: 600; }
.h-col .wicon { width: 30px; height: 30px; margin: 4px 0 2px; }
.h-curve { display: block; overflow: visible; }
.h-curve text { font-size: 12.5px; font-weight: 500; fill: var(--primary-text-color); text-anchor: middle; }
.h-rain { display: grid; align-items: end; height: 28px; }
.h-rain div { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 2px; height: 100%; }
.h-rain i { display: block; width: 4px; border-radius: 2px; background: #5b9bd5; min-height: 2px; }
.h-rain span { font-size: 10px; color: #4a86bd; line-height: 1; }

/* Daily rows */
.daily { display: flex; flex-direction: column; margin-top: 4px; }
.d-row { display: grid; grid-template-columns: 50px 30px 44px 34px 1fr 34px; align-items: center; gap: 8px; height: 40px;
  border-top: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.d-day { font-size: 14px; font-weight: 500; }
.d-row .wicon { width: 28px; height: 28px; }
.d-rain { font-size: 11px; color: #4a86bd; font-weight: 500; text-align: center; white-space: nowrap; }
.d-rain small { font-weight: 400; font-size: 9px; }
.d-low { font-size: 14px; color: var(--secondary-text-color); text-align: right; }
.d-high { font-size: 14px; font-weight: 500; }
.d-bar { position: relative; height: 4px; border-radius: 2px; background: var(--divider-color, rgba(127,127,127,0.2)); }
.d-bar .seg { position: absolute; top: 0; bottom: 0; border-radius: 2px; min-width: 4px; }
.d-bar .dot { position: absolute; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%;
  background: var(--card-background-color, #fff); border: 2px solid var(--primary-text-color); box-sizing: border-box; }

.wicon { display: block; overflow: visible; }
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
var VERSION = "1.1.0";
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
      windKmh,
      // Meteorological bearing is where wind comes from; 180–360° blows east.
      windFromWest: Number(stateObj.attributes.wind_bearing ?? 0) % 360 > 180,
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
        ${feels !== void 0 && feels !== null ? `<div><span class="muted">${esc(t(hass, "feels_like"))}</span> ${formatTemperature(hass, feels)}</div>` : ""}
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
        ${up ? `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#f0b94a"/>` : ""}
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
    const rain = values.some((v) => v > 0) ? `<div class="h-rain" style="grid-template-columns:repeat(${n}, ${HOUR_WIDTH}px)">${values.map(
      (v) => v > 0 ? `<div><i style="height:${Math.max(2, v / rainMax * 16).toFixed(0)}px"></i><span>${prob ? `${formatNumber(hass, v)}%` : formatNumber(hass, v, v < 10 ? 1 : 0)}</span></div>` : "<div></div>"
    ).join("")}</div>` : "";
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
      const rain = rainValue > 0 ? d.precipitation_probability != null ? `${formatNumber(hass, rainValue)}%` : `${formatNumber(hass, rainValue, rainValue < 10 ? 1 : 0)}<small>${esc(stateObj.attributes.precipitation_unit ?? "")}</small>` : "";
      return `<div class="d-row">
          <div class="d-day">${esc(isToday ? t(hass, "today") : formatWeekday(hass, date))}</div>
          ${weatherIcon(d.condition, false)}
          <div class="d-rain">${rain}</div>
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
