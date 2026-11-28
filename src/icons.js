// Small animated weather icons (forecast rows) and detail glyphs.

const SUN = "#ffc83d";
const RAYS = "#ffb020";
const MOON = "#f5e6a8";
const CLOUD = { light: "#eef3f8", grey: "#cfd8e2", back: "#aebbc8", dark: "#97a3b0", storm: "#6f7a87" };
const RAIN = "#4aa3f0";
const SNOW = "#9fc9f2";

function sun(cx, cy, r, rays = true) {
  let ray = "";
  if (rays) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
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

const drop = (x, y, delay, heavy = false) =>
  `<line class="i-drop" style="animation-delay:${delay}s" x1="${x}" y1="${y}" x2="${x - 2}" y2="${y + (heavy ? 9 : 7)}" stroke="${RAIN}" stroke-width="${heavy ? 3 : 2.5}" stroke-linecap="round"/>`;
const flake = (x, y, delay) => `<circle class="i-flake" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="2.6" fill="${SNOW}"/>`;
const hailstone = (x, y, delay) =>
  `<circle class="i-hail" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="2.4" fill="#e6f1fb" stroke="#9cbbd8" stroke-width="1"/>`;
const bolt = (x, y) =>
  `<path class="i-bolt" d="M${x} ${y}l-6 12h6l-4 11 12-15h-6l4-8z" fill="#ffd43b" stroke="#f59f00" stroke-width="1" stroke-linejoin="round"/>`;
const windLine = (y, w, delay) =>
  `<path class="i-wind" style="animation-delay:${delay}s" d="M6 ${y}h${w}c6 0 8-7 3-8-3-.6-5 1.5-5 3" fill="none" stroke="#9fb3c8" stroke-width="3" stroke-linecap="round"/>`;
const star = (x, y, delay) =>
  `<circle class="i-twinkle" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="1.6" fill="#fff7cf"/>`;

/** Animated icon for a condition. `night` swaps sun for moon where relevant. */
export function weatherIcon(condition, night = false) {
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
      body =
        cloud(8, 6, 0.95, lightCloud) +
        [44, 51, 58]
          .map(
            (y, i) =>
              `<line class="i-fog" style="animation-delay:${i * 0.5}s" x1="${12 + i * 3}" y1="${y}" x2="${50 - i * 2}" y2="${y}" stroke="#b5c1cd" stroke-width="3.2" stroke-linecap="round"/>`,
          )
          .join("");
      break;
    case "rainy":
      body = cloud(8, 4, 0.95, lightCloud) + drop(22, 42, 0) + drop(33, 44, 0.3) + drop(44, 42, 0.6);
      break;
    case "pouring":
      body =
        cloud(8, 4, 0.95, CLOUD.dark) +
        drop(18, 40, 0, true) +
        drop(27, 44, 0.2, true) +
        drop(36, 40, 0.4, true) +
        drop(45, 44, 0.6, true);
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

const glyph = (body) =>
  `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** Static glyphs for the details grid. */
export const GLYPHS = {
  feels_like: glyph('<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>'),
  humidity: glyph('<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 15.5a2.6 2.6 0 0 0 2.5 2"/>'),
  wind: glyph('<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>'),
  pressure: glyph('<path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.2"/>'),
  uv: glyph(
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ),
  visibility: glyph('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  dew_point: glyph('<path d="M9 4s4 4.3 4 7.4a4 4 0 0 1-8 0C5 8.3 9 4 9 4z"/><path d="M18 13.5V7a1.5 1.5 0 1 0-3 0v6.5a2.6 2.6 0 1 0 3 0z"/>'),
  clouds: glyph('<path d="M7 18h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7 18z"/>'),
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l5 16-5-3.5L7 19z" fill="currentColor"/></svg>',
};
