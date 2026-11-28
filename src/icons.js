// Forecast icons and detail glyphs: flat, static, one path per colour.
// Geometry shares the scene's merged-path builders, so icons and the
// illustration speak the same visual language.

import { CLOUDS, boltPath, cloudPath, dotsPath, moonPath, strokesPath } from "./shapes.js";

const C = {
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
  warn: "#de8a4a",
};

// Cloud placements inside the 64×64 icon box.
const cloud = (fill, x = 6, y = 10, s = 0.43, shape = CLOUDS.round) =>
  `<path d="${cloudPath(shape, x, y, s)}" fill="${fill}"/>`;
const lowCloud = (fill) => cloud(fill, 6, 4, 0.43);
const sun = (cx = 32, cy = 32, r = 13) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.sun}"/>`;
const moon = (cx = 32, cy = 32, r = 14) => `<path d="${moonPath(cx, cy, r, 0.2)}" fill="${C.moon}"/>`;

const drops = (heavy = false) => {
  const xs = heavy ? [19, 27, 35, 43] : [22, 32, 42];
  return `<path d="${strokesPath(xs.map((x, i) => [x, 34 + (i % 2) * 4, heavy ? 10 : 8, -2.5]))}" stroke="${C.rain}" stroke-width="${heavy ? 3 : 2.6}" stroke-linecap="round" fill="none"/>`;
};
const flakes = (xs = [22, 32, 42]) =>
  `<path d="${dotsPath(xs.map((x, i) => [x, 40 + (i % 2) * 6, 2.6]))}" fill="${C.snow}"/>`;
const stones = () => `<path d="${dotsPath([[22, 40, 2.6], [32, 46, 2.6], [42, 40, 2.6]])}" fill="${C.cloudDark}"/>`;
const windLines = (ys = [22, 32, 42]) =>
  `<path d="${ys.map((y, i) => `M8 ${y}h${[34, 44, 28][i]}c6 0 8-7 3-8-3-.6-5 1.5-5 3`).join("")}" stroke="${C.wind}" stroke-width="3" stroke-linecap="round" fill="none"/>`;

/** Static icon for a condition; `night` swaps sun for moon where relevant. */
export function weatherIcon(condition, night = false) {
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
      body = cloud(C.cloudDark, 2, 6, 0.36, CLOUDS.tall) + cloud(C.cloud, 10, 18, 0.42);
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
      body =
        lowCloud(C.storm) +
        `<path d="${boltPath(34, 30, 0.5)}" fill="${C.bolt}"/>` +
        `<path d="${strokesPath([[20, 36, 8, -2.5], [45, 36, 8, -2.5]])}" stroke="${C.rain}" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case "snowy":
      body = lowCloud(C.cloud) + flakes();
      break;
    case "snowy-rainy":
      body =
        lowCloud(C.cloud) +
        flakes([32]) +
        `<path d="${strokesPath([[22, 34, 8, -2.5], [44, 34, 8, -2.5]])}" stroke="${C.rain}" stroke-width="2.6" stroke-linecap="round"/>`;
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

const glyph = (body) =>
  `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${body}"/></svg>`;

/** Static line glyphs for the details grid, one path each. */
export const GLYPHS = {
  feels_like: glyph("M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0zM12 9v7"),
  humidity: glyph("M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"),
  wind: glyph("M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"),
  pressure: glyph("M4.5 16a8 8 0 1 1 15 0M12 13l4-4"),
  uv: glyph("M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"),
  visibility: glyph("M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"),
  dew_point: glyph("M9 4s4 4.3 4 7.4a4 4 0 0 1-8 0C5 8.3 9 4 9 4zM18 13.5V7a1.5 1.5 0 1 0-3 0v6.5a2.6 2.6 0 1 0 3 0z"),
  clouds: glyph("M7 18h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7 18z"),
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l5 16-5-3.5L7 19z" fill="currentColor"/></svg>',
};
