// Card styles on top of the shared benkl tokens (src/benkl.js): seven type
// sizes, a 4 px grid, hairlines and uppercase micro-labels.
import { BENKL_CSS } from "./benkl.js";

export const STYLES = `${BENKL_CSS}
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
