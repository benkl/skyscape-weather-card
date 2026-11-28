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
