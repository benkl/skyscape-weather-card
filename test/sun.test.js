import assert from "node:assert/strict";
import { test } from "node:test";
import { celestialProgress, isDaylight, moonPhase, skyPhase, sunElevation, sunTimes } from "../src/sun.js";

const minutes = (a, b) => Math.abs(a.valueOf() - b.valueOf()) / 60000;

test("sunrise and sunset match published times within 3 minutes", () => {
  // Berlin, summer solstice 2026: 04:43 / 21:33 CEST (timeanddate.com)
  const berlin = sunTimes(new Date("2026-06-21T12:00:00Z"), 52.52, 13.405);
  assert.ok(minutes(berlin.sunrise, new Date("2026-06-21T02:43:00Z")) < 3, berlin.sunrise.toISOString());
  assert.ok(minutes(berlin.sunset, new Date("2026-06-21T19:33:00Z")) < 3, berlin.sunset.toISOString());
  // Sydney, 1 January 2026: 05:48 / 20:09 AEDT
  const sydney = sunTimes(new Date("2026-01-01T02:00:00Z"), -33.8688, 151.2093);
  assert.ok(minutes(sydney.sunrise, new Date("2025-12-31T18:48:00Z")) < 3, sydney.sunrise.toISOString());
  assert.ok(minutes(sydney.sunset, new Date("2026-01-01T09:09:00Z")) < 3, sydney.sunset.toISOString());
});

test("polar day and night", () => {
  assert.equal(sunTimes(new Date("2026-06-21T12:00:00Z"), 78.22, 15.65).polar, "day"); // Longyearbyen
  assert.equal(sunTimes(new Date("2026-12-21T12:00:00Z"), 78.22, 15.65).polar, "night");
});

test("sky phases follow the sun", () => {
  const lat = 48.1;
  const lon = 11.6;
  assert.equal(skyPhase(new Date("2026-06-21T10:00:00Z"), lat, lon), "day");
  assert.equal(skyPhase(new Date("2026-06-21T23:30:00Z"), lat, lon), "night");
  const { sunrise, sunset } = sunTimes(new Date("2026-06-21T12:00:00Z"), lat, lon);
  assert.equal(skyPhase(new Date(sunrise.valueOf() + 5 * 60000), lat, lon), "dawn");
  assert.equal(skyPhase(new Date(sunset.valueOf() - 5 * 60000), lat, lon), "dusk");
  assert.ok(sunElevation(new Date("2026-06-21T11:15:00Z"), lat, lon) > 60);
  assert.ok(isDaylight(new Date("2026-06-21T12:00:00Z"), lat, lon));
});

test("celestial progress runs 0→1 across day and night", () => {
  const lat = 48.1;
  const lon = 11.6;
  const noon = celestialProgress(new Date("2026-06-21T11:20:00Z"), lat, lon);
  assert.equal(noon.body, "sun");
  assert.ok(Math.abs(noon.progress - 0.5) < 0.05);
  const midnight = celestialProgress(new Date("2026-06-21T23:20:00Z"), lat, lon);
  assert.equal(midnight.body, "moon");
  assert.ok(midnight.progress > 0.3 && midnight.progress < 0.7);
});

test("moon phase", () => {
  // Full moon 2026-01-03 10:03 UTC, new moon 2026-01-18 19:52 UTC
  assert.ok(Math.abs(moonPhase(new Date("2026-01-03T10:03:00Z")) - 0.5) < 0.03);
  const p = moonPhase(new Date("2026-01-18T19:52:00Z"));
  assert.ok(p < 0.03 || p > 0.97, String(p));
});
