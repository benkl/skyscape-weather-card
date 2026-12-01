import assert from "node:assert/strict";
import { test } from "node:test";
import { temperatureColor, uvBand, skyGradient, landPalette } from "../src/colors.js";
import { CONDITIONS, sceneRecipe } from "../src/conditions.js";
import { cardinal, seededRandom, toCelsius, toKmh } from "../src/format.js";
import { STRINGS } from "../src/i18n.js";
import { weatherIcon } from "../src/icons.js";
import { arcPosition, renderScene, sceneKey } from "../src/scene.js";
import { CLOUDS, cloudPath, housePath, moonPath, pinePath, roundTreePath } from "../src/shapes.js";

globalThis.HTMLElement ??= class {};
const { mergeTwiceDaily, smoothPath } = await import("../src/card.js");
const { availableMetrics, dailyHtml, hourlyHtml, insights, isWet, summaryHtml, upcomingHours } = await import("../src/forecast.js");

const PHASES = ["day", "dawn", "dusk", "night"];

function balanced(svg) {
  const stack = [];
  for (const [, closing, name, , selfClosing] of svg.matchAll(/<(\/?)([a-zA-Z]+)(\s[^>]*?)?(\/?)>/g)) {
    if (selfClosing) continue;
    if (closing) {
      if (stack.pop() !== name) return false;
    } else {
      stack.push(name);
    }
  }
  return stack.length === 0;
}

test("every condition renders a clean scene in every phase, full and compact band", () => {
  for (const band of [false, true])
  for (const condition of CONDITIONS) {
    for (const phase of PHASES) {
      const svg = renderScene({
        band,
        uid: "t",
        condition,
        recipe: sceneRecipe(condition, { windKmh: 10, temperatureC: 3 }),
        phase,
        body: phase === "night" ? "moon" : "sun",
        progress: 0.4,
        moonPhase: 0.3,
        southern: false,
        windKmh: 10,
        windFromWest: true,
        label: "x",
      });
      assert.ok(!/<(filter|mask|feGaussianBlur|clipPath)\b|blur\(/.test(svg), `${condition}/${phase} uses filters, masks or blur`);
      for (const layer of svg.match(/<svg class="layer l-drift"[\s\S]*?<\/svg>/g) || []) {
        assert.equal((layer.match(/<(path|circle|rect|ellipse)\b/g) || []).length, 1, "a cloud must be one path");
      }
      const animated = (svg.match(/class="[^"]*\b(l-drift|p-fall|l-twinkle|l-bolt|l-flash|fog-band|l-gust|l-shoot|p-sway)\b/g) || []).length;
      assert.ok(animated <= 12, `${condition}/${phase} animates ${animated} layers`);
      assert.ok(!/undefined|NaN/.test(svg), `${condition}/${phase} contains undefined/NaN`);
      assert.ok(balanced(svg), `${condition}/${phase} has unbalanced tags`);
      assert.ok(!svg.includes("__"), `${condition}/${phase} has an unreplaced placeholder`);
    }
  }
});

test("compact band: own 400×48 composition, sun and moon stay inside the strip", () => {
  const model = (band) => ({ uid: "t", condition: "sunny", recipe: sceneRecipe("sunny"), phase: "day", body: "sun", progress: 0.5, moonPhase: 0.3, southern: false, windKmh: 40, windFromWest: false, label: "x", band });
  const band = renderScene(model(true));
  assert.ok(band.includes('viewBox="0 0 400 48"'));
  assert.ok(!band.includes('viewBox="0 0 400 200"'));
  assert.ok(renderScene(model(false)).includes('viewBox="0 0 400 200"'));
  for (let p = 0; p <= 1; p += 0.1) {
    const { x, y } = arcPosition(p, true);
    assert.ok(y - 7 >= 0 && y + 7 <= 48, `body leaves the strip at ${p}`);
    assert.ok(x >= 140 && x <= 330, "body stays between the overlay texts");
  }
  assert.notEqual(sceneKey(model(true)), sceneKey(model(false)));
});

test("scene recipes", () => {
  assert.ok(sceneRecipe("pouring").rain > sceneRecipe("rainy").rain);
  assert.ok(sceneRecipe("snowy").snowCover);
  assert.ok(sceneRecipe("lightning-rainy").lightning);
  assert.equal(sceneRecipe("sunny").celestial, 1);
  assert.ok(sceneRecipe("sunny", { windKmh: 50 }).wind);
  assert.ok(sceneRecipe("cloudy", { temperatureC: -5 }).snowCover);
  assert.ok(!sceneRecipe("cloudy", { temperatureC: 5 }).snowCover);
});

test("scene key ignores sun position", () => {
  const base = { condition: "sunny", recipe: sceneRecipe("sunny"), phase: "day", body: "sun", moonPhase: 0.2, southern: false, cold: false };
  assert.equal(sceneKey({ ...base, progress: 0.1 }), sceneKey({ ...base, progress: 0.9 }));
  assert.notEqual(sceneKey(base), sceneKey({ ...base, phase: "dusk" }));
});

test("icons for every condition, day and night", () => {
  for (const condition of [...CONDITIONS, "something-new"]) {
    for (const night of [false, true]) {
      const svg = weatherIcon(condition, night);
      assert.ok(svg.startsWith("<svg") && !/undefined|NaN/.test(svg), condition);
    }
  }
});

test("colours", () => {
  assert.equal(temperatureColor(null), "#9aa1a8");
  assert.match(temperatureColor(21.3), /^#[0-9a-f]{6}$/);
  assert.notEqual(temperatureColor(-10), temperatureColor(30));
  assert.equal(uvBand(1).key, "uv_low");
  assert.equal(uvBand(11).key, "uv_extreme");
  for (const phase of PHASES) {
    assert.equal(skyGradient(phase, 0.5, true, true).length, 2);
    assert.ok(Object.values(landPalette(phase, true, 0.4)).every((v) => v !== undefined));
  }
});

test("units and helpers", () => {
  assert.equal(Math.round(toCelsius(212, "°F")), 100);
  assert.equal(toCelsius(20, "°C"), 20);
  assert.equal(toKmh(10, "m/s"), 36);
  const en = { locale: { language: "en" } };
  const de = { locale: { language: "de" } };
  assert.equal(cardinal(en, 0), "N");
  assert.equal(cardinal(en, 225), "SW");
  assert.equal(cardinal(de, 90), "O");
  assert.equal(cardinal(en, 359), "N");
  const a = seededRandom("x");
  const b = seededRandom("x");
  assert.equal(a(), b());
});

test("translations are complete", () => {
  const keys = Object.keys(STRINGS.en).sort();
  for (const [lang, table] of Object.entries(STRINGS)) {
    assert.deepEqual(Object.keys(table).sort(), keys, lang);
    assert.equal(table.cardinals.split(",").length, 16, lang);
  }
});

test("smooth path and twice-daily merge", () => {
  const d = smoothPath([[0, 10], [10, 0], [20, 10]]);
  assert.match(d, /^M0 10 C/);
  assert.equal((d.match(/C/g) || []).length, 2);
  const merged = mergeTwiceDaily(
    [
      { datetime: "2026-04-01T06:00:00Z", is_daytime: true, temperature: 18, condition: "sunny" },
      { datetime: "2026-04-01T18:00:00Z", is_daytime: false, temperature: 7, condition: "clear-night" },
      { datetime: "2026-04-02T06:00:00Z", is_daytime: true, temperature: 15, condition: "rainy" },
    ],
    (date) => date.toISOString().slice(0, 10),
  );
  assert.equal(merged.length, 2);
  assert.deepEqual([merged[0].temperature, merged[0].templow, merged[0].condition], [18, 7, "sunny"]);
  assert.equal(merged[1].condition, "rainy");
});

test("shapes are single merged paths", () => {
  for (const circles of Object.values(CLOUDS)) {
    const d = cloudPath(circles, 10, 5, 1.3);
    assert.equal((d.match(/M/g) || []).length, 1, d);
    assert.equal((d.match(/A/g) || []).length, circles.length);
    assert.ok(d.endsWith("Z") && !/NaN|Infinity/.test(d), d);
  }
  for (const d of [pinePath(10, 50, 20), roundTreePath(10, 50, 20), housePath(0, 50, 24, 22)]) {
    assert.equal((d.match(/M/g) || []).length, 1, d);
    assert.ok(!/NaN/.test(d), d);
  }
});

test("moon phases", () => {
  for (const phase of [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) {
    const d = moonPath(0, 0, 10, phase);
    assert.equal((d.match(/A/g) || []).length, 2);
    assert.ok(!/NaN/.test(d), d);
  }
  // Full moon: terminator radius equals the disc radius.
  assert.match(moonPath(0, 0, 10, 0.5), /A10 10 0 0 \d 0 -10Z$/);
});

const HASS = {
  locale: { language: "en", time_format: "24", time_zone: "server" },
  config: { latitude: 48.1, longitude: 11.6, time_zone: "Europe/Berlin" },
  formatEntityState: (s, v) => v ?? s.state,
};
const STATE = {
  state: "rainy",
  attributes: { temperature: 12, temperature_unit: "°C", wind_speed_unit: "km/h", precipitation_unit: "mm", pressure_unit: "hPa" },
};
const NOW = new Date("2026-04-01T08:00:00Z");
const hour = (i, extra) => ({ datetime: new Date(NOW.valueOf() + i * 3600000).toISOString(), condition: "cloudy", temperature: 10 + i / 2, ...extra });
const ctx = { hass: HASS, stateObj: STATE, now: NOW, lat: 48.1, lon: 11.6, uid: "t" };

test("wet hours", () => {
  assert.ok(isWet({ precipitation_probability: 70 }));
  assert.ok(!isWet({ precipitation_probability: 20, precipitation: 0.1 }));
  assert.ok(isWet({ precipitation: 0.4 }));
  assert.ok(!isWet({ precipitation: 0 }));
});

test("insights describe rain, temperature range, wind and UV", () => {
  const hours = Array.from({ length: 24 }, (_, i) =>
    hour(i, { precipitation_probability: i >= 5 && i < 9 ? 80 : 5, wind_gust_speed: i === 10 ? 55 : 20, uv_index: i === 4 ? 7 : 2 }),
  );
  const days = [{ temperature: 12 }, { temperature: 17 }];
  const text = insights(ctx, hours, days).map((i) => i.text).join(" | ");
  assert.match(text, /Rain likely from 15 \(80 %\)/);
  assert.match(text, /High 22° at 09 · low 10° at 10/);
  assert.match(text, /Gusts up to 55 km\/h around 20/);
  assert.match(text, /UV 7 \(High\) around 14/);
  assert.match(text, /Tomorrow 5° warmer/);
  const dry = insights(ctx, Array.from({ length: 12 }, (_, i) => hour(i, { precipitation: 0 })), []);
  assert.match(dry[0].text, /Dry for the next 12 hours/);
  const raining = insights(ctx, [hour(0, { precipitation: 2 }), hour(1, { precipitation: 1 }), hour(2, { precipitation: 0 })], []);
  assert.match(raining[0].text, /Rain until about 12/);
});

test("hourly tabs appear only with data", () => {
  assert.deepEqual(availableMetrics([hour(0)]), ["temperature"]);
  const rich = [hour(0, { precipitation: 1, wind_speed: 10, humidity: 80 })];
  assert.deepEqual(availableMetrics(rich), ["temperature", "precipitation", "wind", "details"]);
  for (const metric of ["temperature", "precipitation", "wind", "details"]) {
    const html = hourlyHtml(ctx, Array.from({ length: 6 }, (_, i) => hour(i, { precipitation: 1, precipitation_probability: 60, wind_speed: 10, wind_gust_speed: 20, wind_bearing: 90, humidity: 80, uv_index: 3, apparent_temperature: 8 })), metric);
    assert.ok(!/undefined|NaN/.test(html), metric);
    assert.match(html, new RegExp(`data-tab="${metric}"[^>]*class="active"`));
  }
  assert.equal(upcomingHours([hour(-3), hour(0), hour(1)], NOW, 10).length, 2);
});

test("daily rows expand with details", () => {
  const days = Array.from({ length: 3 }, (_, i) => ({
    datetime: new Date(NOW.valueOf() + i * 86400000).toISOString(),
    condition: "rainy", temperature: 15 + i, templow: 7, precipitation: 3.2, precipitation_probability: 70,
    wind_speed: 18, wind_bearing: 240, uv_index: 4, humidity: 80,
  }));
  const hours = Array.from({ length: 12 }, (_, i) => hour(i));
  const closed = dailyHtml(ctx, days, hours, undefined, 7);
  assert.equal((closed.match(/class="d-detail"/g) || []).length, 0);
  assert.match(closed, /70%/);
  const open = dailyHtml(ctx, days, hours, "2026-04-01", 7);
  assert.equal((open.match(/class="d-detail"/g) || []).length, 1);
  assert.match(open, /Day length/);
  assert.match(open, /class="spark"/);
  assert.ok(!/undefined|NaN/.test(open));
  assert.ok(summaryHtml(ctx, hours, days).startsWith("<ul"));
});

test("compact layout is complete and dense", async () => {
  const { compactBodyHtml, microChart } = await import("../src/compact.js");
  const hours = Array.from({ length: 26 }, (_, i) =>
    hour(i, { precipitation_probability: i > 6 && i < 10 ? 70 : 0, wind_speed: 12, humidity: 70 }),
  );
  const days = Array.from({ length: 7 }, (_, i) => ({
    datetime: new Date(NOW.valueOf() + i * 86400000).toISOString(),
    condition: "sunny", temperature: 18 + i, templow: 8, precipitation_probability: i * 10,
  }));
  const state = { ...STATE, attributes: { ...STATE.attributes, humidity: 70, wind_speed: 12, wind_bearing: 200, uv_index: 3, pressure: 1012 } };
  const html = compactBodyHtml({ ...ctx, stateObj: state }, hours, days, { show_summary: true, show_details: true, show_hourly: true, show_daily: true, days: 7 });
  for (const part of ["c-summary", "c-metrics", "c-chart", "c-days"]) assert.match(html, new RegExp(`class="${part}"`));
  assert.ok(!/undefined|NaN/.test(html));
  assert.equal((html.match(/class="c-day[ "]/g) || []).length, 7);
  // Icons, temperatures and times share one grid; the high and low are dots on the curve.
  const chart = microChart(ctx, hours);
  const lefts = (cls) => [...chart.split(`class="${cls}"`)[1].split("</div>")[0].matchAll(/<span style="left:(calc\([^;"]*\)|[\d.]+%)/g)].map((m) => m[1]);
  // seven columns, like the seven days underneath: now, +4 h, … +24 h
  assert.equal(lefts("c-icons").length, 7);
  assert.equal(lefts("c-icons")[3], "calc((100% - 12px) / 7 * 3.5 + 6px)");
  assert.deepEqual(lefts("c-temps"), lefts("c-icons"));
  assert.deepEqual(lefts("c-times"), lefts("c-icons"));
  assert.equal((chart.match(/<i class="(hi|lo)"/g) || []).length, 2);
  // 25 hours → exactly every 4 h; a short forecast still fills all seven columns
  const times = [...chart.split('class="c-times"')[1].matchAll(/>([^<]+)<\/span>/g)].map((m) => m[1]);
  assert.deepEqual(times.slice(0, 3), ["Now", "14", "18"]);
  const short = microChart(ctx, hours.slice(0, 24));
  assert.equal((short.split('class="c-times"')[1].match(/<span/g) || []).length, 7);
});

test("compact band in the theme palette: no painted sky, scenery in theme tints, rain stays water blue", () => {
  const model = (condition, theme) => ({ uid: "t", condition, recipe: sceneRecipe(condition), phase: "day", body: "sun", progress: 0.5, moonPhase: 0.3, southern: false, windKmh: 10, windFromWest: false, label: "x", band: true, theme });
  const painted = renderScene(model("rainy", false));
  const themed = renderScene(model("rainy", true));
  assert.ok(painted.includes('fill="url(#t-sky)"'));
  assert.ok(!themed.includes('fill="url(#t-sky)"'), "no sky rectangle");
  for (const name of ["hill-back", "hill-mid", "hill-front", "tree", "house", "cloud"]) assert.ok(themed.includes(`var(--sk-${name})`), name);
  assert.ok(themed.includes(encodeURIComponent("rgba(91,155,213,0.8)")), "rain in water blue");
  assert.notEqual(sceneKey(model("rainy", false)), sceneKey(model("rainy", true)));
});
