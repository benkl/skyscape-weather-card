// Colour system. Flat, muted Nordic palette: clear northern light, sage and
// moss greens, falu-red house, chalk-white clouds; night in deep ink blue.

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) =>
  `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

/** Linear mix of two hex colours (t = 0 → a, t = 1 → b). */
export function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(ca.map((v, i) => v + (cb[i] - v) * t));
}

/** Relative luminance (WCAG) of a hex colour, 0–1. */
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const TEMPERATURE_STOPS = [
  [-20, "#6c63b5"],
  [-8, "#5079c4"],
  [2, "#4f9bc9"],
  [10, "#5fb0a3"],
  [17, "#8fb86a"],
  [23, "#e0b44f"],
  [29, "#de8a4a"],
  [36, "#c9533f"],
];

/** Colour for a temperature in °C (cold indigo → warm brick). */
export function temperatureColor(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "#9aa1a8";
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
  if (uv < 3) return { key: "uv_low", color: "#6fa86b" };
  if (uv < 6) return { key: "uv_moderate", color: "#e0b44f" };
  if (uv < 8) return { key: "uv_high", color: "#de8a4a" };
  if (uv < 11) return { key: "uv_very_high", color: "#c9533f" };
  return { key: "uv_extreme", color: "#8c5a9e" };
}

// Two-stop skies: top, horizon.
const SKY = {
  day: ["#8fc1e3", "#d9ebf5"],
  dawn: ["#8a9cc8", "#f2cdb0"],
  dusk: ["#53628f", "#e3a691"],
  night: ["#121c2e", "#2a3a55"],
};
const SKY_GREY = {
  day: ["#aab6c1", "#d6dde3"],
  dawn: ["#8f93a6", "#c9b9b4"],
  dusk: ["#5f6378", "#9a8e93"],
  night: ["#171d28", "#2a313f"],
};
const SKY_STORM = {
  day: ["#5b6673", "#8d97a2"],
  dawn: ["#4f5161", "#7d7377"],
  dusk: ["#3a3b4b", "#625a66"],
  night: ["#0b0f17", "#1c222d"],
};

/** Two-stop sky for a phase and how overcast/stormy it is. */
export function skyGradient(phase, gloom = 0, storm = false, fog = false) {
  const clear = SKY[phase] ?? SKY.day;
  const grey = (storm ? SKY_STORM : SKY_GREY)[phase] ?? SKY_GREY.day;
  let stops = clear.map((c, i) => mix(c, grey[i], Math.min(1, gloom)));
  if (fog) stops = stops.map((c, i) => mix(c, phase === "night" ? "#3a4252" : "#e4e8ea", 0.3 + i * 0.25));
  return stops;
}

/** Whether overlay text should be dark (ink) on this sky. */
export const skyIsLight = (stops) => luminance(stops[0]) > 0.42;

const LAND = {
  day: { back: "#b8cfb2", mid: "#8bae88", front: "#5e8a66", tree: "#3f6650", house: "#b4533f" },
  dawn: { back: "#bcaab6", mid: "#958599", front: "#6c6681", tree: "#4c4760", house: "#8e4a45" },
  dusk: { back: "#8e80a0", mid: "#6b6085", front: "#4e4768", tree: "#3a3452", house: "#6a3a44" },
  night: { back: "#2c3b51", mid: "#223147", front: "#1a2639", tree: "#121b2b", house: "#202838" },
};
const LAND_SNOW = {
  day: { back: "#e6edf1", mid: "#d5e0e7", front: "#f6f8f9", tree: "#6a8293", house: "#b4533f" },
  dawn: { back: "#d9cfd7", mid: "#c6bccb", front: "#e8e2ea", tree: "#5d5871", house: "#8e4a45" },
  dusk: { back: "#aea4bd", mid: "#988fae", front: "#c3bcd2", tree: "#433e5c", house: "#6a3a44" },
  night: { back: "#3e4c66", mid: "#4b5a75", front: "#5d6b86", tree: "#26324a", house: "#202838" },
};

/** Landscape palette for a phase, snow cover and gloom. */
export function landPalette(phase, snow = false, gloom = 0) {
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
    lit,
  };
}

const CLOUDS = { light: "#ffffff", grey: "#e3e8ec", dark: "#b3bcc5", storm: "#77818c" };

/** Flat cloud colour for a tone, tinted by the light. */
export function cloudColor(tone, phase) {
  const base = CLOUDS[tone] ?? CLOUDS.light;
  if (phase === "night") return mix(base, "#1b2538", 0.68);
  if (phase === "dawn") return mix(base, "#b9a3b4", 0.4);
  if (phase === "dusk") return mix(base, "#76627f", 0.5);
  return base;
}

/** A second, slightly deeper shade for clouds further back. */
export const cloudBackColor = (tone, phase) => mix(cloudColor(tone, phase), phase === "night" ? "#0d1320" : "#9aa7b3", 0.18);
