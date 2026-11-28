import assert from "node:assert/strict";
import { test } from "node:test";
import { temperatureColor, uvBand, skyGradient, landPalette } from "../src/colors.js";
import { CONDITIONS, sceneRecipe } from "../src/conditions.js";
import { cardinal, seededRandom, toCelsius, toKmh } from "../src/format.js";
import { STRINGS } from "../src/i18n.js";
import { weatherIcon } from "../src/icons.js";
import { renderScene, sceneKey } from "../src/scene.js";
import { CLOUDS, cloudPath, housePath, moonPath, pinePath, roundTreePath } from "../src/shapes.js";

globalThis.HTMLElement ??= class {};
const { mergeTwiceDaily, smoothPath } = await import("../src/card.js");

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

test("every condition renders a clean scene in every phase", () => {
  for (const condition of CONDITIONS) {
    for (const phase of PHASES) {
      const svg = renderScene({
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
