export const STYLES = `
:host { display: block; }
ha-card { overflow: hidden; }
.clickable { cursor: pointer; }

/* ---------- Scene ---------- */
.scene { position: relative; height: var(--skyscape-scene-height, 190px); overflow: hidden; color: #fff; }
.scene .sky { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.scrim { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 60% 70% at 12% 30%, rgba(10,20,40,0.32), rgba(10,20,40,0) 70%),
    linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0) 70%); }
.overlay { position: absolute; inset: 0; padding: 14px 16px; display: flex; justify-content: space-between;
  align-items: flex-start; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,0.45), 0 0 14px rgba(0,0,0,0.28); }
.place { font-size: 14px; font-weight: 500; opacity: 0.92; letter-spacing: 0.2px; }
.temp { font-size: 56px; font-weight: 300; line-height: 1; margin-top: 4px; letter-spacing: -1px; }
.cond { font-size: 15px; font-weight: 500; margin-top: 4px; }
.ov-right { text-align: right; font-size: 13px; line-height: 1.6; opacity: 0.95; }
.ov-right b { font-weight: 600; }

/* Compact header when the scene is hidden */
.header { display: flex; align-items: center; gap: 12px; padding: 14px 16px 4px; }
.header .wicon { width: 58px; height: 58px; }
.header .temp { font-size: 40px; margin: 0; color: var(--primary-text-color); }
.header .cond { color: var(--primary-text-color); margin: 0; }
.header .sub { color: var(--secondary-text-color); font-size: 13px; }

/* ---------- Body ---------- */
.body[hidden] { display: none; }
.body { padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 14px; }
.notice { color: var(--secondary-text-color); font-size: 13px; padding: 4px 0; }
.empty { padding: 16px; color: var(--secondary-text-color); }

.details { display: grid; grid-template-columns: repeat(auto-fill, minmax(122px, 1fr)); gap: 8px; }
.tile { display: grid; grid-template-columns: 20px 1fr; column-gap: 8px; align-items: center; padding: 8px 10px;
  border-radius: 12px; background: var(--secondary-background-color, rgba(127,127,127,0.08)); min-width: 0; }
.tile .glyph { width: 20px; height: 20px; color: var(--secondary-text-color); grid-row: span 2; }
.tile .label { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile .value { font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 4px; white-space: nowrap; }
.tile .value small { font-weight: 400; color: var(--secondary-text-color); font-size: 11px; }
.tile .arrow { width: 14px; height: 14px; color: var(--primary-color); flex: none; }
.tile .band { width: 8px; height: 8px; border-radius: 50%; flex: none; }

.sunrow { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px;
  padding: 6px 10px; border-radius: 12px; background: var(--secondary-background-color, rgba(127,127,127,0.08)); }
.sunrow .time { font-size: 14px; font-weight: 600; }
.sunrow .time small { display: block; font-size: 11px; font-weight: 400; color: var(--secondary-text-color); }
.sunrow .time.right { text-align: right; }
.sunrow svg { width: 100%; height: 40px; overflow: visible; }

.section-title { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); text-transform: uppercase;
  letter-spacing: 0.6px; margin-bottom: 6px; }

/* Hourly strip */
.hourly { overflow-x: auto; scrollbar-width: thin; scroll-snap-type: x proximity; margin: 0 -16px; padding: 0 16px;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%); }
.h-track { position: relative; }
.h-cols { display: grid; }
.h-col { display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.h-time { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
.h-col.now .h-time { color: var(--primary-text-color); font-weight: 600; }
.h-col .wicon { width: 34px; height: 34px; margin: 2px 0; }
.h-curve { display: block; overflow: visible; }
.h-curve text { font-size: 12.5px; font-weight: 600; fill: var(--primary-text-color); text-anchor: middle; }
.h-rain { display: grid; align-items: end; height: 30px; }
.h-rain div { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 2px; height: 100%; }
.h-rain i { display: block; width: 6px; border-radius: 3px; background: #4aa3f0; min-height: 2px; }
.h-rain span { font-size: 10px; color: #3b8fd9; line-height: 1; }

/* Daily rows */
.daily { display: flex; flex-direction: column; }
.d-row { display: grid; grid-template-columns: 52px 34px 42px 38px 1fr 38px; align-items: center; gap: 6px; height: 38px;
  border-top: 1px solid var(--divider-color, rgba(127,127,127,0.18)); }
.d-row:first-child { border-top: none; }
.d-day { font-size: 14px; font-weight: 500; }
.d-row .wicon { width: 32px; height: 32px; }
.d-rain { font-size: 11px; color: #3b8fd9; font-weight: 600; text-align: center; white-space: nowrap; }
.d-rain small { font-weight: 400; font-size: 9px; }
.d-low { font-size: 14px; color: var(--secondary-text-color); text-align: right; }
.d-high { font-size: 14px; font-weight: 600; }
.d-bar { position: relative; height: 6px; border-radius: 3px; background: var(--divider-color, rgba(127,127,127,0.2)); }
.d-bar .seg { position: absolute; top: 0; bottom: 0; border-radius: 3px; min-width: 6px; }
.d-bar .dot { position: absolute; top: 50%; width: 8px; height: 8px; margin: -5px 0 0 -5px; border-radius: 50%;
  background: #fff; border: 1px solid rgba(0,0,0,0.35); }

/* ---------- Scene animations ---------- */
.s-spin, .s-pulse, .s-sway, .s-splash, .s-tree, .s-smoke, .s-flap { transform-box: fill-box; transform-origin: center; }
.s-tree { transform-origin: 50% 100%; }
.s-spin { animation: s-spin 70s linear infinite; }
.s-pulse { animation: s-pulse 5s ease-in-out infinite; }
.s-twinkle { animation: s-twinkle 3s ease-in-out infinite; }
.s-drift { animation: s-drift 90s linear infinite; }
.s-breathe { animation: s-breathe 24s ease-in-out infinite alternate; }
.s-fall { animation: s-fall 0.7s linear infinite; }
.s-fall-slow { animation: s-fall 9s linear infinite; }
.s-sway { animation: s-sway 2.5s ease-in-out infinite alternate; }
.s-splash { animation: s-splash 0.9s ease-out infinite; }
.s-bolt { opacity: 0; animation: s-bolt 7s linear infinite; }
.s-flash { opacity: 0; animation: s-flash 7s linear infinite; pointer-events: none; }
.s-fog { animation: s-fog 20s ease-in-out infinite alternate; }
.s-gust { opacity: 0; animation: s-gust 4s ease-in-out infinite; }
.wind-on .s-tree { animation: s-tree 2.6s ease-in-out infinite alternate; }
.s-smoke { opacity: 0; animation: s-smoke 4.8s ease-out infinite; }
.s-flicker { animation: s-flicker 3.2s ease-in-out infinite; }
.s-fly { animation: s-fly 30s linear infinite; }
.s-flap { animation: s-flap 0.5s ease-in-out infinite; }
.s-shoot { opacity: 0; animation: s-shoot 11s ease-in infinite; }

@keyframes s-spin { to { transform: rotate(360deg); } }
@keyframes s-pulse { 0%, 100% { transform: scale(1); opacity: 0.85; } 50% { transform: scale(1.09); opacity: 1; } }
@keyframes s-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
@keyframes s-drift { from { transform: translateX(-190px); } to { transform: translateX(430px); } }
@keyframes s-breathe { from { transform: translateX(-9px); } to { transform: translateX(9px); } }
@keyframes s-fall { from { transform: translateY(-24px); } to { transform: translateY(232px); } }
@keyframes s-sway { from { transform: translateX(-7px); } to { transform: translateX(7px); } }
@keyframes s-splash { 0% { transform: scale(0.2); opacity: 0; } 30% { opacity: 0.9; } 100% { transform: scale(1.9); opacity: 0; } }
@keyframes s-bolt { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 1; } 86.5% { opacity: 0.15; } 88% { opacity: 1; } 91% { opacity: 0; } }
@keyframes s-flash { 0%, 84%, 100% { opacity: 0; } 85% { opacity: 0.5; } 86.5% { opacity: 0.08; } 88% { opacity: 0.38; } 91% { opacity: 0; } }
@keyframes s-fog { from { transform: translateX(-32px); } to { transform: translateX(32px); } }
@keyframes s-gust { 0% { transform: translateX(-190px); opacity: 0; } 18% { opacity: 0.85; } 72% { opacity: 0.85; } 100% { transform: translateX(430px); opacity: 0; } }
@keyframes s-tree { from { transform: rotate(-2.2deg); } to { transform: rotate(2.8deg); } }
@keyframes s-smoke { 0% { transform: translate(0, 0) scale(0.6); opacity: 0; } 15% { opacity: 0.6; }
  100% { transform: translate(-16px, -36px) scale(2.6); opacity: 0; } }
@keyframes s-flicker { 0%, 100% { opacity: 0.85; } 45% { opacity: 1; } 55% { opacity: 0.75; } }
@keyframes s-fly { 0% { transform: translate(-40px, 0); } 50% { transform: translate(190px, -9px); } 100% { transform: translate(440px, 5px); } }
@keyframes s-flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(-0.45); } }
@keyframes s-shoot { 0%, 90% { opacity: 0; transform: translate(0, 0); } 91% { opacity: 1; } 100% { opacity: 0; transform: translate(-130px, 62px); } }

/* ---------- Icon animations ---------- */
.wicon { display: block; overflow: visible; }
.i-rays { animation: s-spin 16s linear infinite; }
.i-float { animation: i-float 4s ease-in-out infinite alternate; }
.i-drop { animation: i-drop 1.1s linear infinite; }
.i-flake { animation: i-flake 2.6s linear infinite; transform-box: fill-box; }
.i-hail { animation: i-drop 0.8s linear infinite; }
.i-bolt { animation: i-bolt 2.4s linear infinite; }
.i-fog { animation: i-fog 2.8s ease-in-out infinite alternate; }
.i-wind { stroke-dasharray: 70; animation: i-wind 2.6s ease-in-out infinite; }
.i-twinkle { animation: s-twinkle 2.4s ease-in-out infinite; }
@keyframes i-float { from { transform: translateY(-1.2px); } to { transform: translateY(1.2px); } }
@keyframes i-drop { 0% { transform: translateY(-6px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(12px); opacity: 0; } }
@keyframes i-flake { 0% { transform: translate(0, -6px); opacity: 0; } 25% { opacity: 1; } 50% { transform: translate(2px, 3px); }
  100% { transform: translate(-1px, 12px); opacity: 0; } }
@keyframes i-bolt { 0%, 60%, 100% { opacity: 1; } 65% { opacity: 0.2; } 70% { opacity: 1; } 75% { opacity: 0.3; } }
@keyframes i-fog { from { transform: translateX(-3px); } to { transform: translateX(3px); } }
@keyframes i-wind { 0% { stroke-dashoffset: 70; } 60% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -70; } }

/* Freeze (not remove) motion: particles stay mid-flight. */
.paused *, .still * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }
`;
