// Map Home Assistant weather conditions onto scene ingredients.

export const CONDITIONS = [
  "clear-night",
  "cloudy",
  "exceptional",
  "fog",
  "hail",
  "lightning",
  "lightning-rainy",
  "partlycloudy",
  "pouring",
  "rainy",
  "snowy",
  "snowy-rainy",
  "sunny",
  "windy",
  "windy-variant",
];

/**
 * Scene recipe for a condition.
 *
 * clouds     number of drifting clouds
 * overcast   draw a static cloud ceiling
 * tone       cloud colour (light, grey, dark, storm)
 * celestial  visibility of sun/moon (0–1)
 * gloom      how much the sky is greyed (0–1)
 * rain/snow/hail  particle counts
 */
export function sceneRecipe(condition, { windKmh = 0, temperatureC = null } = {}) {
  const r = {
    clouds: 0,
    overcast: false,
    tone: "light",
    celestial: 1,
    gloom: 0,
    storm: false,
    rain: 0,
    snow: 0,
    hail: 0,
    lightning: false,
    fog: false,
    wind: false,
    snowCover: false,
    exceptional: false,
    birds: false,
  };
  switch (condition) {
    case "sunny":
      r.birds = true;
      break;
    case "clear-night":
      break;
    case "partlycloudy":
      r.clouds = 4;
      r.celestial = 0.95;
      r.gloom = 0.08;
      r.birds = true;
      break;
    case "cloudy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "grey", celestial: 0, gloom: 0.55 });
      break;
    case "fog":
      Object.assign(r, { clouds: 2, tone: "grey", celestial: 0.25, gloom: 0.45, fog: true });
      break;
    case "rainy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "dark", celestial: 0, gloom: 0.7, rain: 45 });
      break;
    case "pouring":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.85, storm: true, rain: 95 });
      break;
    case "lightning":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.85, storm: true, lightning: true });
      break;
    case "lightning-rainy":
      Object.assign(r, {
        clouds: 6,
        overcast: true,
        tone: "storm",
        celestial: 0,
        gloom: 0.9,
        storm: true,
        lightning: true,
        rain: 70,
      });
      break;
    case "snowy":
      Object.assign(r, { clouds: 4, overcast: true, tone: "grey", celestial: 0, gloom: 0.45, snow: 55, snowCover: true });
      break;
    case "snowy-rainy":
      Object.assign(r, { clouds: 5, overcast: true, tone: "dark", celestial: 0, gloom: 0.6, snow: 25, rain: 25, snowCover: true });
      break;
    case "hail":
      Object.assign(r, { clouds: 6, overcast: true, tone: "dark", celestial: 0, gloom: 0.75, hail: 40 });
      break;
    case "windy":
      Object.assign(r, { clouds: 4, wind: true, gloom: 0.1 });
      break;
    case "windy-variant":
      Object.assign(r, { clouds: 5, overcast: true, tone: "grey", celestial: 0.2, gloom: 0.45, wind: true });
      break;
    case "exceptional":
      Object.assign(r, { clouds: 6, overcast: true, tone: "storm", celestial: 0, gloom: 0.9, storm: true, exceptional: true });
      break;
    default:
      r.clouds = 2;
  }
  if (windKmh >= 35) r.wind = true;
  // Freezing ground keeps its snow even when it isn't snowing right now.
  if (temperatureC !== null && temperatureC <= -2 && ["cloudy", "fog", "snowy", "snowy-rainy"].includes(condition)) {
    r.snowCover = true;
  }
  return r;
}
