import assert from "node:assert/strict";
import { test } from "node:test";
import { temperatureColor, uvBand, skyGradient, landPalette } from "../src/colors.js";
import { CONDITIONS, sceneRecipe } from "../src/conditions.js";
import { cardinal, seededRandom, toCelsius, toKmh } from "../src/format.js";
import { STRINGS } from "../src/i18n.js";
import { weatherIcon } from "../src/icons.js";
import { renderScene, sceneKey } from "../src/scene.js";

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
        cold: true,
        windKmh: 10,
        label: "x",
      });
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
  assert.equal(temperatureColor(null), "#9e9e9e");
  assert.match(temperatureColor(21.3), /^#[0-9a-f]{6}$/);
  assert.notEqual(temperatureColor(-10), temperatureColor(30));
  assert.equal(uvBand(1).key, "uv_low");
  assert.equal(uvBand(11).key, "uv_extreme");
  for (const phase of PHASES) {
    assert.equal(skyGradient(phase, 0.5, true, true).length, 3);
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
