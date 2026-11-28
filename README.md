<h1 align="center">Skyscape Weather Card</h1>

<p align="center">
  <b>An animated, illustrated weather card for Home Assistant.</b><br>
  A live sky scene for the current weather, with details, an hourly temperature curve and a daily range forecast.
</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg?logo=homeassistantcommunitystore&logoColor=white" alt="HACS Custom"></a>
  <a href="https://github.com/benkl/skyscape-weather-card/releases"><img src="https://img.shields.io/github/v/release/benkl/skyscape-weather-card?display_name=tag&sort=semver" alt="Latest release"></a>
  <a href="https://github.com/benkl/skyscape-weather-card/actions/workflows/validate.yml"><img src="https://github.com/benkl/skyscape-weather-card/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <img src="https://img.shields.io/badge/Home%20Assistant-2024.4%2B-41BDF5?logo=homeassistant&logoColor=white" alt="Home Assistant 2024.4+">
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/benkl/skyscape-weather-card" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=benkl&repository=skyscape-weather-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open your Home Assistant instance and open this repository in HACS."></a>
</p>

<p align="center">
  <a href="https://benkl.github.io/skyscape-weather-card/"><b>▶ Try the live demo</b></a>: every condition and time of day, in your browser.
</p>

![Animated scenes: partly cloudy day, snowy dusk, thunderstorm night](docs/images/skyscape.gif)

![Skyscape weather card in light and dark theme](docs/images/hero.png)

<p align="center"><sub>Left: live Met.no data in Home Assistant 2026.10. Right: demo data in German, dark theme.</sub></p>

## Highlights

- 🎨 **Illustrated scene.** Layered hills, pine trees and a little cabin under a sky that matches the weather.
- 🌅 **Real sky lighting.** Dawn, day, dusk and night come from the actual sun position at your Home Assistant location. The sun and moon travel their arc in real time, and the moon shows its real phase.
- 🌧️ **Animated weather.** Drifting clouds, rain with splashes, snow, hail, lightning with sky flashes, fog banks, wind gusts and swaying trees. There are also chimney smoke when it's cold, a glowing cabin window at night, twinkling stars, shooting stars and birds on fair days.
- 📊 **Compact details.** Humidity, wind with direction arrow, UV index with a colour-coded level, pressure, visibility, dew point, cloud cover, and sunrise/sunset on a sun arc.
- 🕐 **Hourly forecast.** A scrollable strip with animated icons (moon icons at night), a smooth temperature curve coloured by temperature, and precipitation bars.
- 📅 **Daily forecast.** iOS-style temperature range bars on a shared scale, with a marker for the current temperature on today's row.
- 🌍 **Localized.** English, German and French, including units, number formats, 12/24 h time and compass points. Condition names use Home Assistant's own translations.
- ⚡ **Light.** A single 70 KB file with no dependencies. Animations pause when the card is off-screen and respect *reduced motion*.
- 🧩 **Works with any weather integration:** Met.no, Open-Meteo, AccuWeather, OpenWeatherMap, Pirate Weather and others. Daily, twice-daily and hourly forecasts are all supported.

## Every condition, day and night

All 15 Home Assistant weather conditions have their own scene:

![All conditions by day](docs/images/gallery_day.png)

![All conditions at night](docs/images/gallery_night.png)

Dawn and dusk get their own palettes:

![Dawn and dusk](docs/images/dawn_dusk.png)

<sub>Gallery images use demo data. Open the <a href="https://benkl.github.io/skyscape-weather-card/">live demo</a> to switch between time of day, language and theme.</sub>

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=benkl&repository=skyscape-weather-card&category=plugin)

1. Click the button above, or go to **HACS → ⋮ → Custom repositories**, add
   `https://github.com/benkl/skyscape-weather-card` and choose type **Dashboard**.
2. Install **Skyscape Weather Card**. HACS adds the dashboard resource for you.
3. Reload your browser, then edit a dashboard → **Add card** → **Skyscape weather**.

### Manual

1. Download `skyscape-weather-card.js` from the [latest release](https://github.com/benkl/skyscape-weather-card/releases/latest)
   into `config/www/`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**:
   URL `/local/skyscape-weather-card.js`, type **JavaScript module**.
3. Reload your browser.

## Configuration

Use the visual editor, or YAML:

![Visual editor](docs/images/editor.png)

```yaml
type: custom:skyscape-weather-card
entity: weather.forecast_home
name: Home
hours: 24
days: 7
```

| Option | Default | Description |
| --- | --- | --- |
| `entity` | first weather entity | The weather entity to show. **Required.** |
| `name` | your location's name | Text in the top-left corner. |
| `show_scene` | `true` | The illustrated, animated scene. When `false`, a compact header with an icon is shown instead. |
| `animations` | `true` | Set to `false` for a still scene. It freezes mid-motion and doesn't go blank. |
| `show_details` | `true` | Detail tiles and the sunrise/sunset arc. |
| `show_hourly` | `true` | The hourly strip with temperature curve and precipitation. |
| `show_daily` | `true` | Daily rows with temperature range bars. |
| `hours` | `24` | Number of hours in the hourly strip (6–48). |
| `days` | `7` | Number of days in the daily forecast (3–10). |

Tiles only appear for values your weather integration provides. Clicking any part of the card
opens Home Assistant's weather dialog.

<details>
<summary><b>Compact variant</b> (<code>show_scene: false</code>, <code>show_daily: false</code>)</summary>

![Compact variant](docs/images/compact.png)
</details>

<details>
<summary><b>Styling</b></summary>

The card uses your theme's colours. The scene height can be changed with
[card-mod](https://github.com/thomasloven/lovelace-card-mod) or a theme variable:

```yaml
skyscape-scene-height: 220px
```
</details>

## How it works

- **Sky phase:** the solar elevation at your Home Assistant location is computed with the
  Astronomical Almanac's low-precision formulas, accurate to about a minute for sunrise and sunset.
  −6° to +6° counts as dawn or dusk. Polar day and night are handled.
- **Forecasts:** the card subscribes to Home Assistant's `weather/subscribe_forecast`, the modern
  forecast API, so it updates the moment your integration publishes new data.
- **Rendering:** a single SVG scene. Particle positions are seeded, so the scene doesn't reshuffle
  on updates. The scene is only rebuilt when the condition or light changes, while the sun and moon
  move smoothly in place.
- **Accessibility:** the scene has a text label, `prefers-reduced-motion` freezes all motion, and
  animations pause when the card scrolls out of view.

## Development

```bash
npm install
npm test          # unit tests (sun & moon astronomy, scenes, icons, translations)
npm run build     # bundles src/ → dist/skyscape-weather-card.js (and the demo copy)
cd docs && python3 -m http.server   # live demo at http://localhost:8000
```

Translations live in `src/i18n.js`, and a test checks that every language is complete. PRs for more
languages are welcome.

## License

[MIT](LICENSE) © Benjamin Kleinert. All illustrations are original SVG artwork drawn in code.
