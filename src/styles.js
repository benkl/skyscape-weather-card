export const STYLES = `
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

/* Summary */
.summary { list-style: none; margin: 10px 0 2px; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.summary li { display: grid; grid-template-columns: 16px 1fr; gap: 10px; align-items: center; font-size: 13.5px; line-height: 1.35; }
.summary .glyph { width: 16px; height: 16px; color: var(--secondary-text-color); }

/* Hourly panel */
.hourly-panel { margin-top: 10px; }
.tabs { display: inline-flex; gap: 2px; padding: 2px; border-radius: 8px; margin-bottom: 8px;
  background: var(--secondary-background-color, rgba(127,127,127,0.1)); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.tabs button { font: inherit; font-size: 12px; font-weight: 500; letter-spacing: 0.02em; color: var(--secondary-text-color);
  background: none; border: 0; border-radius: 6px; padding: 5px 10px; cursor: pointer; white-space: nowrap; }
.tabs button.active { background: var(--card-background-color, #fff); color: var(--primary-text-color);
  box-shadow: 0 1px 2px rgba(0,0,0,0.12); }
.tabs button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
.hourly { overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; margin: 0 -18px; padding: 0 18px;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%); }
.hourly::-webkit-scrollbar, .tabs::-webkit-scrollbar { display: none; }
.h-track { position: relative; padding-bottom: 2px; }
.h-cols, .h-row, .h-bars { display: grid; }
.h-col { display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.h-time { font-size: 11.5px; color: var(--secondary-text-color); white-space: nowrap; }
.h-col.now .h-time { color: var(--primary-text-color); font-weight: 600; }
.h-col .wicon { width: 30px; height: 30px; margin: 4px 0 2px; }
.h-chart { display: block; overflow: visible; }
.h-chart text { font-size: 12.5px; font-weight: 500; fill: var(--primary-text-color); text-anchor: middle; }
.h-row { font-size: 12px; text-align: center; padding: 3px 0; }
.h-row span { display: inline-flex; align-items: center; justify-content: center; gap: 3px; white-space: nowrap; }
.h-row .muted { color: var(--secondary-text-color); }
.h-row.arrows span { flex-direction: column; gap: 1px; }
.h-row.arrows small { font-size: 10px; color: var(--secondary-text-color); }
.h-row .arrow { width: 13px; height: 13px; color: var(--primary-text-color); }
.h-row .band { width: 6px; height: 6px; border-radius: 50%; }
.h-label { position: sticky; left: 0; width: max-content; font-size: 10px; letter-spacing: 0.07em; text-transform: uppercase;
  color: var(--secondary-text-color); margin-top: 6px; padding-right: 6px; background: var(--card-background-color, #fff); }
.h-bars { height: 84px; align-items: end; }
.h-bar { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 3px; }
.h-bar i { display: block; width: 10px; border-radius: 3px 3px 1px 1px; background: #5b9bd5; }
.h-bar i.snow { background: #8fb3d1; }
.h-bar .top { font-size: 11px; font-weight: 500; color: #3f7fba; min-height: 13px; }
.h-bar .bottom { font-size: 10px; color: var(--secondary-text-color); min-height: 12px; }
.h-legend { position: sticky; left: 0; width: max-content; display: flex; align-items: center; gap: 6px; font-size: 10.5px;
  letter-spacing: 0.04em; color: var(--secondary-text-color); margin-top: 4px; }
.h-legend .dash { display: inline-block; width: 14px; border-top: 1.5px dashed var(--secondary-text-color); }

/* Daily */
.daily { display: flex; flex-direction: column; margin-top: 10px; }
.d-item { border-top: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.d-row { display: grid; grid-template-columns: 46px 28px minmax(0, 1.3fr) 32px minmax(48px, 1fr) 32px 14px; align-items: center;
  gap: 8px; width: 100%; min-height: 40px; padding: 4px 0 0; margin: 0; font: inherit; color: inherit; text-align: left;
  background: none; border: 0; cursor: pointer; }
.d-row:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: 4px; }
.d-day { font-size: 14px; font-weight: 500; }
.d-row .wicon { width: 28px; height: 28px; }
.d-cond { font-size: 12.5px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.d-low { font-size: 14px; color: var(--secondary-text-color); text-align: right; }
.d-high { font-size: 14px; font-weight: 500; }
.d-bar { position: relative; height: 4px; border-radius: 2px; background: var(--divider-color, rgba(127,127,127,0.2)); }
.d-bar .seg { position: absolute; top: 0; bottom: 0; border-radius: 2px; min-width: 4px; }
.d-bar .dot { position: absolute; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%;
  background: var(--card-background-color, #fff); border: 2px solid var(--primary-text-color); box-sizing: border-box; }
.chev { width: 14px; height: 14px; color: var(--secondary-text-color); transition: transform 0.2s ease; }
.d-item.open .chev { transform: rotate(180deg); }
.d-meta { display: flex; flex-wrap: wrap; gap: 4px 14px; padding: 0 0 8px 82px; font-size: 11.5px; color: var(--secondary-text-color); }
.d-meta span { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.d-meta .rain { color: #3f7fba; }
.d-meta .glyph { width: 13px; height: 13px; }
.d-meta .arrow { width: 12px; height: 12px; color: var(--primary-text-color); }
.d-meta .band { width: 6px; height: 6px; border-radius: 50%; }
.d-detail { padding: 2px 0 12px; }
.d-detail .details { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); }
.spark { margin: 2px 0 4px; }
.spark svg { width: 100%; height: 56px; display: block; }
.spark-labels { display: flex; justify-content: space-between; font-size: 10.5px; color: var(--secondary-text-color); }


/* ---------- Ultra-compact layout ---------- */
.compact .body { padding: 7px 12px 8px; gap: 6px; }
.scene.band .overlay { padding: 6px 12px; align-items: center; }
.scene.band .ov-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.scene.band .temp { font-size: 30px; margin: 0; letter-spacing: -0.03em; }
.scene.band .stack { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
.scene.band .cond { font-size: 13px; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.scene.band .place { font-size: 10px; }
.scene.band .ov-right { font-size: 11.5px; line-height: 1.4; white-space: nowrap; }

.c-head { display: grid; grid-template-columns: 34px auto minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 10px 12px 0; }
.c-head .wicon { width: 34px; height: 34px; }
.c-temp { font-size: 30px; font-weight: 300; letter-spacing: -0.03em; line-height: 1; }
.c-cond { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.c-cond b { font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-cond small, .c-hl small { font-size: 10.5px; color: var(--secondary-text-color); }
.c-hl { display: flex; flex-direction: column; align-items: flex-end; font-size: 12px; line-height: 1.3; white-space: nowrap; }

.c-summary { font-size: 12px; line-height: 1.35; color: var(--primary-text-color); }
.c-metrics { display: flex; flex-wrap: wrap; gap: 3px 11px; font-size: 12px; font-weight: 500; padding-bottom: 5px;
  border-bottom: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.c-metrics .m { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
.c-metrics .glyph { width: 13px; height: 13px; color: var(--secondary-text-color); }
.c-metrics small { font-weight: 400; color: var(--secondary-text-color); font-size: 10.5px; margin-left: 2px; }
.c-metrics .arrow { width: 11px; height: 11px; color: var(--primary-text-color); }
.c-metrics .band { width: 6px; height: 6px; border-radius: 50%; margin-right: 1px; }

.c-chart { position: relative; }
.c-icons, .c-times, .c-temps { position: relative; }
.c-icons { height: 17px; }
.c-icons span, .c-times span, .c-temps span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.c-icons .wicon { width: 17px; height: 17px; }
.c-plot { position: relative; height: 38px; }
.c-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.c-temps { position: absolute; inset: 0; }
.c-temps span { font-size: 10.5px; font-weight: 500; transform: translate(-50%, -50%); }
.c-temps span.ext { font-weight: 700; }
.c-times { height: 13px; margin-top: 1px; }
.c-times span { font-size: 10px; color: var(--secondary-text-color); }

.c-days { display: grid; gap: 2px; padding-top: 5px; border-top: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.c-day { display: flex; flex-direction: column; align-items: center; gap: 1px; min-width: 0; padding: 2px 0; border-radius: 6px; }
.c-day.today { background: var(--secondary-background-color, rgba(127,127,127,0.08)); }
.c-dname { font-size: 10.5px; color: var(--secondary-text-color); white-space: nowrap; }
.c-day.today .c-dname { color: var(--primary-text-color); font-weight: 600; }
.c-day .wicon { width: 20px; height: 20px; }
.c-t { display: flex; align-items: baseline; gap: 3px; font-size: 11px; line-height: 1.2; white-space: nowrap; }
.c-t b { font-size: 12.5px; font-weight: 600; box-shadow: inset 0 -2px 0 var(--c); }
.c-t span { color: var(--secondary-text-color); }
.c-rain { font-size: 10px; color: #3f7fba; min-height: 11px; line-height: 1.1; }

.wicon { display: block; overflow: visible; }
`;
