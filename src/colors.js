// Colour helpers and palettes.

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

/** Linear mix of two hex colours (t = 0 → a, t = 1 → b). */
export function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(ca.map((v, i) => v + (cb[i] - v) * t));
}

const TEMPERATURE_STOPS = [
  [-20, "#7b5cd6"],
  [-8, "#4f6bed"],
  [2, "#3fa7e6"],
  [10, "#45c4b0"],
  [17, "#8cc84b"],
  [23, "#f4c542"],
  [29, "#f58b2e"],
  [36, "#e8483b"],
];

/** Colour for a temperature in °C (cold violet → hot red). */
export function temperatureColor(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "#9e9e9e";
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

/** WHO UV index bands. */
export function uvBand(uv) {
  if (uv === null || uv === undefined) return null;
  if (uv < 3) return { key: "uv_low", color: "#43a047" };
  if (uv < 6) return { key: "uv_moderate", color: "#f2c500" };
  if (uv < 8) return { key: "uv_high", color: "#f18b00" };
  if (uv < 11) return { key: "uv_very_high", color: "#e53210" };
  return { key: "uv_extreme", color: "#9c4dcc" };
}

const SKY = {
  day: ["#2f7fd0", "#62b1f2", "#c2e4ff"],
  dawn: ["#46549b", "#e58b8b", "#ffd39e"],
  dusk: ["#272f6a", "#ad529c", "#ff9f7b"],
  night: ["#060a1d", "#121a3c", "#27315b"],
};
const SKY_GREY = {
  day: ["#6d7b8a", "#97a3af", "#c6ced6"],
  dawn: ["#4a4e66", "#8a7d8d", "#b8a39f"],
  dusk: ["#3c3d58", "#6f6580", "#9c8a90"],
  night: ["#0f141f", "#1b2231", "#2a3242"],
};
const SKY_STORM = {
  day: ["#2a313d", "#454f5d", "#6b7482"],
  dawn: ["#2b2c3d", "#4d4655", "#6f6266"],
  dusk: ["#22222f", "#3e3949", "#5d5260"],
  night: ["#05070c", "#0d1119", "#1a1f2a"],
};

/** Three-stop sky gradient for a phase and how overcast/stormy it is. */
export function skyGradient(phase, gloom = 0, storm = false, fog = false) {
  const clear = SKY[phase] ?? SKY.day;
  const grey = (storm ? SKY_STORM : SKY_GREY)[phase] ?? SKY_GREY.day;
  let stops = clear.map((c, i) => mix(c, grey[i], Math.min(1, gloom)));
  if (fog) stops = stops.map((c, i) => mix(c, phase === "night" ? "#3a4150" : "#dfe4e8", 0.35 + i * 0.15));
  return stops;
}

const LAND = {
  day: { back: "#9cc6a3", mid: "#5f9b6c", front: "#3f7d52", tree: "#2c5c3b" },
  dawn: { back: "#a68aa7", mid: "#7a6593", front: "#4e4475", tree: "#383160" },
  dusk: { back: "#7c6a9b", mid: "#594a7e", front: "#3b3463", tree: "#28234d" },
  night: { back: "#222e4d", mid: "#192240", front: "#111931", tree: "#0b1124" },
};
const LAND_SNOW = {
  day: { back: "#dfe8f1", mid: "#cad7e4", front: "#f4f8fb", tree: "#57768f" },
  dawn: { back: "#c9b8d0", mid: "#b4a5c8", front: "#ddd3e8", tree: "#4d4470" },
  dusk: { back: "#a99cc0", mid: "#9488b3", front: "#bdb3d6", tree: "#3b3561" },
  night: { back: "#3c4a6b", mid: "#4a5979", front: "#5c6b8e", tree: "#253250" },
};

/** Landscape palette (hills, trees, cabin) for a phase, snow cover and gloom. */
export function landPalette(phase, snow = false, gloom = 0) {
  const base = (snow ? LAND_SNOW : LAND)[phase] ?? LAND.day;
  const target = phase === "night" ? "#141821" : "#6c7a78";
  const amount = snow ? gloom * 0.2 : gloom * 0.35;
  const night = phase === "night";
  return {
    back: mix(base.back, target, amount),
    mid: mix(base.mid, target, amount),
    front: mix(base.front, target, amount),
    tree: mix(base.tree, target, amount * 0.5),
    wall: night ? "#3b3046" : phase === "day" ? "#c47c4c" : "#8a5a58",
    roof: snow ? (night ? "#c9d3e6" : "#f7fafc") : night ? "#2a2236" : "#83402f",
    window: night || phase === "dusk" ? "#ffd27a" : "#a9d8f3",
    lit: night || phase === "dusk",
  };
}

const CLOUDS = {
  light: ["#ffffff", "#e3ebf3"],
  grey: ["#e6eaef", "#b9c2cc"],
  dark: ["#a7b0ba", "#727c88"],
  storm: ["#5c6470", "#363c46"],
};

/** Cloud fill gradient (top, bottom) for a tone, darkened at night. */
export function cloudColors(tone, phase) {
  const [top, bottom] = CLOUDS[tone] ?? CLOUDS.light;
  if (phase === "night") return [mix(top, "#1a2238", 0.62), mix(bottom, "#0d1222", 0.66)];
  if (phase === "dawn") return [mix(top, "#f7b2a0", 0.25), mix(bottom, "#8d6f8e", 0.3)];
  if (phase === "dusk") return [mix(top, "#f29a9a", 0.3), mix(bottom, "#5b4a79", 0.35)];
  return [top, bottom];
}
