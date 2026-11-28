// Solar and lunar astronomy, small enough to ship in a dashboard card.
// Formulas follow the classic low-precision algorithms from the Astronomical
// Almanac (accurate to about a minute for sunrise and sunset), which is
// plenty for choosing the sky colours and placing the sun on an arc.

const RAD = Math.PI / 180;
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;
const J0 = 0.0009;
const OBLIQUITY = RAD * 23.4397;
const SUNRISE_ALTITUDE = -0.833 * RAD; // refraction + solar disc

const toJulian = (date) => date.valueOf() / DAY_MS - 0.5 + J1970;
const fromJulian = (j) => new Date((j + 0.5 - J1970) * DAY_MS);
const toDays = (date) => toJulian(date) - J2000;

const solarMeanAnomaly = (d) => RAD * (357.5291 + 0.98560028 * d);

function eclipticLongitude(m) {
  const center = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m));
  const perihelion = RAD * 102.9372;
  return m + center + perihelion + Math.PI;
}

const declination = (l) => Math.asin(Math.sin(OBLIQUITY) * Math.sin(l));
const rightAscension = (l) => Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY), Math.cos(l));
const siderealTime = (d, lw) => RAD * (280.16 + 360.9856235 * d) - lw;

/** Solar elevation in degrees for a moment and place. */
export function sunElevation(date, lat, lon) {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const l = eclipticLongitude(solarMeanAnomaly(d));
  const dec = declination(l);
  const hourAngle = siderealTime(d, lw) - rightAscension(l);
  const altitude = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle));
  return altitude / RAD;
}

/**
 * Sunrise, solar noon and sunset around a date.
 * During polar day or night, `sunrise`/`sunset` are null and `polar` tells which.
 */
export function sunTimes(date, lat, lon) {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const n = Math.round(d - J0 - lw / (2 * Math.PI));
  const ds = J0 + lw / (2 * Math.PI) + n;
  const m = solarMeanAnomaly(ds);
  const l = eclipticLongitude(m);
  const dec = declination(l);
  const jNoon = J2000 + ds + 0.0053 * Math.sin(m) - 0.0069 * Math.sin(2 * l);
  const cosH = (Math.sin(SUNRISE_ALTITUDE) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  const noon = fromJulian(jNoon);
  if (cosH < -1) return { sunrise: null, sunset: null, noon, polar: "day" };
  if (cosH > 1) return { sunrise: null, sunset: null, noon, polar: "night" };
  const h = Math.acos(cosH);
  const jSet = J2000 + (J0 + (h + lw) / (2 * Math.PI) + n) + 0.0053 * Math.sin(m) - 0.0069 * Math.sin(2 * l);
  const jRise = jNoon - (jSet - jNoon);
  return { sunrise: fromJulian(jRise), sunset: fromJulian(jSet), noon, polar: null };
}

/**
 * Lighting phase used for the sky palette.
 * Civil twilight (sun between −6° and +6°) is split into dawn and dusk.
 */
export function skyPhase(date, lat, lon) {
  const elevation = sunElevation(date, lat, lon);
  if (elevation >= 6) return "day";
  if (elevation <= -6) return "night";
  const later = sunElevation(new Date(date.valueOf() + 10 * 60000), lat, lon);
  return later > elevation ? "dawn" : "dusk";
}

/** Whether the sun is up (used for day/night forecast icons). */
export const isDaylight = (date, lat, lon) => sunElevation(date, lat, lon) > -0.833;

const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** Moon phase as a fraction: 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter. */
export function moonPhase(date) {
  const days = (date.valueOf() - KNOWN_NEW_MOON) / DAY_MS;
  return (((days / SYNODIC_MONTH) % 1) + 1) % 1;
}

/**
 * Where the sun or moon sits on the scene's arc, as 0–1 progress through
 * its visible period (day for the sun, night for the moon).
 */
export function celestialProgress(date, lat, lon) {
  const today = sunTimes(date, lat, lon);
  if (!today.sunrise || !today.sunset) return { body: today.polar === "day" ? "sun" : "moon", progress: 0.5 };
  const t = date.valueOf();
  if (t >= today.sunrise.valueOf() && t <= today.sunset.valueOf()) {
    return { body: "sun", progress: (t - today.sunrise) / (today.sunset - today.sunrise) };
  }
  // Night: from the previous sunset to the next sunrise.
  let start;
  let end;
  if (t > today.sunset.valueOf()) {
    start = today.sunset.valueOf();
    end = sunTimes(new Date(t + DAY_MS), lat, lon).sunrise?.valueOf() ?? start + 12 * 3600000;
  } else {
    start = sunTimes(new Date(t - DAY_MS), lat, lon).sunset?.valueOf() ?? t - 6 * 3600000;
    end = today.sunrise.valueOf();
  }
  return { body: "moon", progress: Math.min(1, Math.max(0, (t - start) / (end - start))) };
}
