// The illustrated scene, built for the compositor.
//
// Static art lives in two SVGs (background: sky, sun/moon, cloud deck, far
// hills and trees; foreground: front hill and house). Everything that moves
// is its own stacked layer, an inline <svg> or a <div> with a tiled
// background, and is animated only through `transform` and `opacity`, the
// two properties browsers can animate on the GPU without repainting.
// Rain, snow and hail are two or three tiled layers sliding down, not
// hundreds of individually animated drops. No filters, masks or blur.
//
// All shapes are single merged paths (see shapes.js).

import { cloudBackColor, cloudColor, landPalette, skyGradient, skyIsLight } from "./colors.js";
import { seededRandom } from "./format.js";
import {
  CLOUDS,
  boltPath,
  ceilingPath,
  cloudPath,
  dotsPath,
  housePath,
  moonPath,
  pinePath,
  roundTreePath,
  strokesPath,
} from "./shapes.js";

const W = 400;
const f = (n) => Number(n).toFixed(1);

/*
 * Two compositions share every layer:
 *  - FULL: the 400 × 200 landscape for the regular scene (160 px tall).
 *  - BAND: a 400 × 48 strip for the compact layout's 56 px header. Hills, trees and the
 *    house sit low in the free middle between the temperature (left) and high/low (right)
 *    texts; the sun and moon travel a flat arc there, and clouds, stars, gusts and the bolt
 *    are scaled to the strip instead of being cropped out of the tall scene.
 */
const FULL = {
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
    ["pine", 368, 158, 17],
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
    [70, 26, 26],
  ],
};

const BAND = {
  h: 48,
  arc: { x0: 166, dx: 74, y0: 34, rise: 22 }, // stays in the gap between the texts
  body: 0.42,
  backHill: "M0 37C52 34 96 35 142 36S232 32 286 33 368 36 400 35V48H0Z",
  midHill: "M0 42C46 40 92 39 140 40.5S242 39 290 40 374 42 400 41.5V48H0Z",
  frontHill: "M0 45.6C62 44.2 122 44.6 176 45.1S282 43.6 336 44 386 45 400 44.7V48H0Z",
  trees: [
    ["pine", 180, 40.6, 8],
    ["round", 188, 40.4, 6],
    ["pine", 196, 40.2, 9.5],
    ["pine", 250, 40.6, 7],
    ["round", 257, 41, 5.5],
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
    [58, 42, 26],
  ],
};

const frameOf = (model) => (model.band ? BAND : FULL);
/*
 * Theme palette (the compact header): no painted sky. Scenery is drawn straight on the card in
 * tints of the theme's text colour (CSS variables set in styles.js), the sun keeps its colour and
 * rain stays water blue. `paint(model, literal, name)` picks the literal colour or the variable.
 */
const paint = (model, literal, name) => (model.theme ? `var(--sk-${name})` : literal);
/** A hill: filled over a painted sky; in the theme palette just its ridge line, so stacked tints never end in a band. */
const hill = (model, d, literal, name) =>
  model.theme
    ? `<path d="${d.replace(/V[\d.]+H0Z$/, "")}" fill="none" style="stroke:var(--sk-${name})" stroke-width="1" vector-effect="non-scaling-stroke"/>`
    : `<path d="${d}" style="fill:${literal}"/>`;
const viewOf = (fr) => `viewBox="0 0 ${W} ${fr.h}" preserveAspectRatio="xMidYMid slice"`;

/** Point on the sun/moon arc for 0–1 progress (sunrise → sunset). `band` = compact strip. */
export function arcPosition(progress, band = false) {
  const p = Math.min(1, Math.max(0, progress));
  const a = (band ? BAND : FULL).arc;
  return { x: a.x0 + p * a.dx, y: a.y0 - Math.sin(p * Math.PI) * a.rise };
}

/** Cache key: the scene is only rebuilt when one of these changes. */
export function sceneKey(model) {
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
    model.theme ? "theme" : "sky",
  ].join("|");
}

/** Whether the overlay text should use dark ink on this scene. */
export function inkText(model) {
  return skyIsLight(skyGradient(model.phase, model.recipe.gloom, model.recipe.storm, model.recipe.fog));
}

// ------------------------------------------------------------ static art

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
  const ceiling = recipe.overcast
    ? `<path d="${ceilingPath(seededRandom(`${model.condition}-deck`), W, fr.ceiling)}" style="fill:${paint(model, cloudBackColor(recipe.tone, phase), "cloud-back")}"/>`
    : "";
  const trees = fr.trees.map(([kind, x, y, h]) => (kind === "pine" ? pinePath(x, y, h) : roundTreePath(x, y, h))).join("");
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

// ------------------------------------------------------------ moving layers

function clouds(model, rand, count, back) {
  const { recipe, phase } = model;
  const fr = frameOf(model);
  const color = back ? cloudBackColor(recipe.tone, phase) : cloudColor(recipe.tone, phase);
  const shapes = Object.values(CLOUDS);
  const layer = back ? fr.cloudBack : fr.cloudFront;
  let out = "";
  for (let i = 0; i < count; i++) {
    const scale = layer.scale[0] + rand() * layer.scale[1];
    const y = layer.y[0] + rand() * layer.y[1];
    const base = back ? 130 + rand() * 50 : 75 + rand() * 40;
    const duration = recipe.wind ? base / 3 : base;
    const delay = ((i + rand() * 0.5) / count) * duration;
    const path = cloudPath(shapes[Math.floor(rand() * shapes.length)], 200 - 60 * scale, y, scale);
    out += `<svg class="layer l-drift" style="animation-duration:${f(duration)}s;animation-delay:-${f(delay)}s" ${viewOf(fr)} aria-hidden="true"><path d="${path}" style="fill:${paint(model, color, back ? "cloud-back" : "cloud")}"/></svg>`;
  }
  return out;
}

function tile(width, height, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}

/** One sliding layer of tiled particles. Speed in px/s. */
function particleLayer(image, width, height, speed, extraClass = "") {
  const duration = height / speed;
  return `<div class="p-fall ${extraClass}" style="--tile:${height}px;background-image:${image};background-size:${width}px ${height}px;animation-duration:${duration.toFixed(3)}s"></div>`;
}

function rainTile(rand, width, height, count, len, stroke, color) {
  const strokes = [];
  for (let i = 0; i < count; i++) {
    const l = len * (0.8 + rand() * 0.4);
    strokes.push([((i + rand() * 0.6) / count) * width, rand() * (height - l - 2) + 1, l]);
  }
  return tile(
    width,
    height,
    `<path d="${strokesPath(strokes)}" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" fill="none"/>`,
  );
}

function dotTile(rand, width, height, count, rMin, rMax, color) {
  const dots = [];
  for (let i = 0; i < count; i++) {
    const r = rMin + rand() * (rMax - rMin);
    dots.push([((i + rand() * 0.7) / count) * width, r + rand() * (height - 2 * r), r]);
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
    // rain is data: water blue on the card, white streaks over a painted sky
    const near = model.theme ? "rgba(91,155,213,0.8)" : night ? "rgba(185,200,230,0.6)" : `rgba(255,255,255,${heavy ? 0.7 : 0.6})`;
    const far = model.theme ? "rgba(91,155,213,0.45)" : night ? "rgba(185,200,230,0.32)" : "rgba(255,255,255,0.36)";
    layers.push(particleLayer(rainTile(rand, 56, 80, heavy ? 4 : 2, 10, 1, far), 56, 80, heavy ? 420 : 330));
    layers.push(particleLayer(rainTile(rand, 90, 120, heavy ? 4 : 2, 16, 1.3, near), 90, 120, heavy ? 640 : 520));
    if (heavy) layers.push(particleLayer(rainTile(rand, 90, 130, 3, 20, 1.6, near), 90, 130, 760));
  }
  if (recipe.hail) {
    layers.push(particleLayer(dotTile(rand, 60, 60, 4, 1.4, 2.2, model.theme ? "#8fb3d1" : night ? "#c4cfe0" : "#f4f8fb"), 60, 60, 520));
  }
  const tilted = layers.length
    ? `<div class="layer p-wrap" style="transform:rotate(${f(tilt)}deg)">${layers.join("")}</div>`
    : "";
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
  if (base < 0.25) return ""; // hidden behind cloud anyway; skip the layers
  const fr = frameOf(model);
  const k = model.band ? 0.8 : 1;
  return [0, 1]
    .map((i) => {
      const dots = [];
      for (let n = 0; n < fr.stars.count; n++) dots.push([rand() * W, rand() * fr.stars.y, (0.5 + rand() * 0.8) * k]);
      return `<svg class="layer l-twinkle" style="animation-duration:${i ? 4.7 : 3.3}s;animation-delay:-${i * 1.7}s" ${viewOf(fr)} aria-hidden="true"><path d="${dotsPath(dots)}" style="fill:${paint(model, "#f4f1e6", "star")}" fill-opacity="${f(base)}"/></svg>`;
    })
    .join("");
}

function fog(model) {
  if (model.theme) {
    return frameOf(model)
      .fog.map(
        ([top, height, duration], i) =>
          `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, transparent 0%, var(--sk-fog) 45%, var(--sk-fog) 60%, transparent 100%)"></div>`,
      )
      .join("");
  }
  const color = model.phase === "night" ? "120,130,150" : "246,248,249";
  return frameOf(model)
    .fog.map(
      ([top, height, duration], i) =>
        `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, rgba(${color},0) 0%, rgba(${color},0.62) 45%, rgba(${color},0.62) 60%, rgba(${color},0) 100%)"></div>`,
    )
    .join("");
}

function wind(model, rand) {
  const fr = frameOf(model);
  const g = fr.gust;
  return [0, 1]
    .map((i) => {
      const strokes = [0, 1]
        .map((n) => {
          const y = g.y + i * g.row + n * g.line + rand() * 8 * g.s;
          const x = 120 + rand() * 120;
          return `<path transform="translate(${f(x)} ${f(y)}) scale(${g.s})" d="M0 0c22-6 44 6 66 0s38-8 52-2c6 3 3 9-3 8-4-1-3-6 2-6"/>`;
        })
        .join("");
      const duration = 3.6 + rand() * 1.6;
      return `<svg class="layer l-gust" style="animation-duration:${f(duration)}s;animation-delay:-${f(i * duration * 0.5)}s" ${viewOf(fr)} aria-hidden="true"><g fill="none" style="stroke:${paint(model, "rgba(255,255,255,0.8)", "wind")}" stroke-width="${f(1.4 / g.s)}" stroke-linecap="round">${strokes}</g></svg>`;
    })
    .join("");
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

/**
 * Build the scene's layers.
 *
 * model: { uid, condition, recipe, phase, body ("sun" | "moon"), progress,
 *          moonPhase, southern, windKmh, windFromWest, label, band }
 * band: true for the compact layout's short header strip (see BAND).
 */
export function renderScene(model) {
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
