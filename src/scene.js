// The illustrated, animated sky scene.
//
// One SVG (viewBox 400×200, sliced to fill the card). Every element that is
// animated with CSS sits in its own <g> without a transform attribute, so CSS
// transforms never fight SVG presentation transforms. Particle positions come
// from a seeded random generator, so re-renders don't reshuffle the scene and
// pausing (reduced motion, off-screen) freezes particles mid-flight instead of
// stacking them at the top.

import { cloudColors, landPalette, skyGradient } from "./colors.js";
import { seededRandom } from "./format.js";

const W = 400;
const H = 200;

const f = (n) => Number(n).toFixed(1);

/** Point on the sun/moon arc for 0–1 progress (sunrise → sunset). */
export function arcPosition(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return { x: 34 + p * 332, y: 128 - Math.sin(p * Math.PI) * 92 };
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
    model.cold,
    Math.round(model.moonPhase * 28),
    model.southern,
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
    const a = (i * Math.PI) / 8;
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
  // Shadow disc slides across the moon over the synodic month.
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
    // Spread clouds evenly over the loop so the sky never empties.
    const delay = ((i + rand() * 0.6) / count) * duration;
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
    [280, -22, 160],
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
  const cap = snowCap
    ? `<path d="M${p(0, 1)}L${p(0.17, 0.75)}L${p(0.06, 0.78)}L${p(0, 0.72)}L${p(-0.06, 0.78)}L${p(-0.17, 0.75)}Z" fill="#ffffff" opacity="0.9"/>`
    : "";
  return `<g class="s-tree"><rect x="${f(x - 1)}" y="${f(base - 0.16 * h)}" width="2" height="${f(0.2 * h)}" fill="${color}"/>
      <path d="${tree}" fill="${color}"/>${cap}</g>`;
}

function cabin(land, snowCover, cold, night) {
  const smoke = cold
    ? [0, 1.6, 3.2]
        .map(
          (d) =>
            `<circle class="s-smoke" style="animation-delay:${d}s" cx="312" cy="144" r="3.2" fill="${night ? "#8c96aa" : "#eef2f5"}"/>`,
        )
        .join("")
    : "";
  const glow = land.lit
    ? `<g class="s-flicker"><circle cx="308.5" cy="164" r="11" fill="${land.window}" opacity="0.45" filter="url(#__GLOW__)"/></g>`
    : "";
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
    [370, 158, 14],
  ]
    .map(([x, y, h]) => pine(x, y, h, land.tree, recipe.snowCover))
    .join("");
  return `
    <path d="M0 138C50 124 95 128 140 132S230 118 285 120 370 132 400 128V200H0Z" fill="${land.back}"/>
    <path d="M0 160C45 150 90 146 140 152S240 148 290 150 375 160 400 156V200H0Z" fill="${land.mid}"/>
    ${trees}
    <path d="M0 180C60 170 120 172 175 176S280 168 335 170 385 176 400 174V200H0Z" fill="${land.front}"/>
    ${cabin(land, recipe.snowCover, cold, night).replace("__GLOW__", `${uid}-glow`)}`;
}

function fog(rand, night) {
  const color = night ? "#7d8699" : "#ffffff";
  return [116, 138, 156, 176]
    .map((y, i) => {
      const duration = 14 + rand() * 12;
      return `<g class="s-fog" style="animation-duration:${f(duration)}s;animation-delay:-${f(rand() * duration)}s">
        <rect x="-90" y="${y}" width="580" height="${18 + i * 3}" rx="10" fill="${color}" opacity="${f(0.32 + i * 0.07)}" filter="url(#__FOGBLUR__)"/></g>`;
    })
    .join("");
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

/**
 * Build the scene SVG.
 *
 * model: { uid, condition, recipe, phase, body ("sun" | "moon"), progress,
 *          moonPhase, southern, cold, label }
 */
export function renderScene(model) {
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
  const body =
    model.body === "moon"
      ? moonBody(uid, model.moonPhase, model.southern, recipe.celestial)
      : sunBody(uid, phase, recipe.celestial);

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
