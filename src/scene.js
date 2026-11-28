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
const H = 200;
const VIEW = `viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"`;
const f = (n) => Number(n).toFixed(1);

/** Point on the sun/moon arc for 0–1 progress (sunrise → sunset). */
export function arcPosition(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return { x: 40 + p * 320, y: 132 - Math.sin(p * Math.PI) * 94 };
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

const TREES = [
  ["pine", 28, 156, 19],
  ["round", 41, 155, 15],
  ["pine", 52, 153, 23],
  ["round", 232, 152, 16],
  ["pine", 246, 150, 25],
  ["pine", 259, 151, 18],
  ["round", 356, 157, 14],
  ["pine", 368, 158, 17],
];

function background(model, land) {
  const { uid, recipe, phase } = model;
  const [top, horizon] = skyGradient(phase, recipe.gloom, recipe.storm, recipe.fog);
  const ceiling = recipe.overcast
    ? `<path d="${ceilingPath(seededRandom(`${model.condition}-deck`))}" fill="${cloudBackColor(recipe.tone, phase)}"/>`
    : "";
  const trees = TREES.map(([kind, x, y, h]) => (kind === "pine" ? pinePath(x, y, h) : roundTreePath(x, y, h))).join("");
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

// ------------------------------------------------------------ moving layers

function clouds(model, rand, count, back) {
  const { recipe, phase } = model;
  const color = back ? cloudBackColor(recipe.tone, phase) : cloudColor(recipe.tone, phase);
  const shapes = Object.values(CLOUDS);
  let out = "";
  for (let i = 0; i < count; i++) {
    const scale = back ? 0.62 + rand() * 0.3 : 0.95 + rand() * 0.45;
    const y = back ? 6 + rand() * 40 : 16 + rand() * 50;
    const base = back ? 130 + rand() * 50 : 75 + rand() * 40;
    const duration = recipe.wind ? base / 3 : base;
    const delay = ((i + rand() * 0.5) / count) * duration;
    const path = cloudPath(shapes[Math.floor(rand() * shapes.length)], 200 - 60 * scale, y, scale);
    out += `<svg class="layer l-drift" style="animation-duration:${f(duration)}s;animation-delay:-${f(delay)}s" ${VIEW} aria-hidden="true"><path d="${path}" fill="${color}"/></svg>`;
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
    const near = night ? "rgba(185,200,230,0.6)" : `rgba(255,255,255,${heavy ? 0.7 : 0.6})`;
    const far = night ? "rgba(185,200,230,0.32)" : "rgba(255,255,255,0.36)";
    layers.push(particleLayer(rainTile(rand, 56, 80, heavy ? 4 : 2, 10, 1, far), 56, 80, heavy ? 420 : 330));
    layers.push(particleLayer(rainTile(rand, 90, 120, heavy ? 4 : 2, 16, 1.3, near), 90, 120, heavy ? 640 : 520));
    if (heavy) layers.push(particleLayer(rainTile(rand, 90, 130, 3, 20, 1.6, near), 90, 130, 760));
  }
  if (recipe.hail) {
    layers.push(particleLayer(dotTile(rand, 60, 60, 4, 1.4, 2.2, night ? "#c4cfe0" : "#f4f8fb"), 60, 60, 520));
  }
  const tilted = layers.length
    ? `<div class="layer p-wrap" style="transform:rotate(${f(tilt)}deg)">${layers.join("")}</div>`
    : "";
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
  if (base < 0.25) return ""; // hidden behind cloud anyway; skip the layers
  return [0, 1]
    .map((i) => {
      const dots = [];
      for (let n = 0; n < 22; n++) dots.push([rand() * W, rand() * 110, 0.5 + rand() * 0.8]);
      return `<svg class="layer l-twinkle" style="animation-duration:${i ? 4.7 : 3.3}s;animation-delay:-${i * 1.7}s" ${VIEW} aria-hidden="true"><path d="${dotsPath(dots)}" fill="#f4f1e6" fill-opacity="${f(base)}"/></svg>`;
    })
    .join("");
}

function fog(model) {
  const color = model.phase === "night" ? "120,130,150" : "246,248,249";
  return [
    [52, 22, 18],
    [70, 26, 26],
  ]
    .map(
      ([top, height, duration], i) =>
        `<div class="fog-band" style="top:${top}%;height:${height}%;animation-duration:${duration}s;animation-delay:-${i * 7}s;background:linear-gradient(180deg, rgba(${color},0) 0%, rgba(${color},0.62) 45%, rgba(${color},0.62) 60%, rgba(${color},0) 100%)"></div>`,
    )
    .join("");
}

function wind(rand) {
  return [0, 1]
    .map((i) => {
      const strokes = [0, 1]
        .map((n) => {
          const y = 70 + i * 34 + n * 22 + rand() * 8;
          const x = 120 + rand() * 120;
          return `M${f(x)} ${f(y)}c22-6 44 6 66 0s38-8 52-2c6 3 3 9-3 8-4-1-3-6 2-6`;
        })
        .join("");
      const duration = 3.6 + rand() * 1.6;
      return `<svg class="layer l-gust" style="animation-duration:${f(duration)}s;animation-delay:-${f(i * duration * 0.5)}s" ${VIEW} aria-hidden="true"><path d="${strokes}" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    })
    .join("");
}

function lightning(rand) {
  const x = 110 + rand() * 180;
  return `<svg class="layer l-bolt" ${VIEW} aria-hidden="true"><path d="${boltPath(x, 34)}" fill="#fff4cf"/></svg>
    <div class="layer l-flash"></div>`;
}

function shootingStar() {
  return `<svg class="layer l-shoot" ${VIEW} aria-hidden="true"><path d="M330 24l26-12" stroke="#f4f1e6" stroke-width="1.3" stroke-linecap="round"/></svg>`;
}

/**
 * Build the scene's layers.
 *
 * model: { uid, condition, recipe, phase, body ("sun" | "moon"), progress,
 *          moonPhase, southern, windKmh, windFromWest, label }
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
