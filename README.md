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

- 🇩🇰 **Danish design.** Flat colours from a muted Nordic palette, single-silhouette shapes (merged cloud outlines, pines and round broadleaf trees, a falu-red house) and Swiss-style typography with tabular figures. Text switches automatically between ink and white so it stays readable on bright and dark skies.
- 🌅 **Real sky lighting.** Dawn, day, dusk and night come from the actual sun position at your Home Assistant location. The sun and moon travel their arc in real time, and the moon shows its real phase.
- 🌧️ **Calm motion.** Drifting clouds, layered rain, swaying snow, hail, lightning with sky flashes, fog banks and wind gusts. At night: twinkling stars, a shooting star and a warm window light.
- 📊 **Compact details.** Humidity, wind with direction arrow, UV index with a colour-coded level, pressure, visibility, dew point, cloud cover, and sunrise/sunset on a sun arc.
- 🕐 **Hourly forecast.** A scrollable strip with flat icons (moon icons at night), a smooth temperature curve coloured by temperature, and precipitation bars.
- 📅 **Daily forecast.** iOS-style temperature range bars on a shared scale, with a marker for the current temperature on today's row.
- 🌍 **Localized.** English, German and French, including units, number formats, 12/24 h time and compass points. Condition names use Home Assistant's own translations.
- ⚡ **Light on the machine.** It only animates `transform` and `opacity` on a few stacked layers, which the browser can hand to the GPU. Nothing is repainted per frame and there are no filters or masks. It's a single 66 KB file with no dependencies, it pauses off-screen and it respects *reduced motion*.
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

## Design

Skyscape follows Danish and Nordic design principles: reduce everything to its essential form, use
honest flat colour, and leave room to breathe. Swiss influences show in the typography: a large light
numeral, uppercase micro-labels with open tracking, tabular figures, and hairline rules instead of boxes.

- **One shape, one path.** Every element is a single merged silhouette. Clouds are traced as the
  outline of overlapping circles, arc by arc, so there are no stacked circles. The moon is one path
  whose terminator follows the real phase. Trees, the house, the cloud deck, the lightning bolt and
  all icons are single paths too.
- **Palette:** clear northern light, sage and moss, falu red, chalk-white clouds, and deep ink blue at night.
  Snow, storm and twilight shift the whole palette together.

## Performance

The scene is built for the browser's compositor, following
[Chrome's guidance on hardware-accelerated animations](https://developer.chrome.com/blog/hardware-accelerated-animations)
and the [SVG performance notes in *Using SVG with CSS3 and HTML5*](https://oreillymedia.github.io/Using_SVG/extras/ch19-performance.html):

- **Few layers:** the static art is drawn once in two SVGs (background and foreground). Everything that
  moves is its own stacked layer, animated only with `transform` and `opacity`.
- **Tiled precipitation:** rain, snow and hail are two or three tiled layers that slide down, not
  hundreds of individually animated drops.
- **No expensive effects:** no filters, masks, clip paths or blur, all of which force repaints.
- **Paused when unseen:** animations pause off-screen and freeze under *reduced motion*.

Measured on the demo page (15 cards, headless Chromium, 5 s):

| | 1.0 | 1.1 |
| --- | ---: | ---: |
| Main-thread time | 1,760–3,225 ms | **351–367 ms** |
| Style recalculation | 624–1,020 ms | **164–174 ms** |
| Layout | 63–68 ms | **0 ms** |
| DOM nodes | 2,053–2,578 | **614–692** |
| Running animations | 630–1,093 | **93–108** |

## How it works

- **Sky phase:** the solar elevation at your Home Assistant location is computed with the
  Astronomical Almanac's low-precision formulas, accurate to about a minute for sunrise and sunset.
  −6° to +6° counts as dawn or dusk. Polar day and night are handled.
- **Forecasts:** the card subscribes to Home Assistant's `weather/subscribe_forecast`, so it updates
  the moment your integration publishes new data.
- **Stable scene:** it's only rebuilt when the condition or light changes. The sun and moon move in
  place, and seeded layouts don't reshuffle between updates.

## Development

```bash
npm install
npm test          # unit tests (astronomy, merged shapes, scenes, layer budget, icons, translations)
npm run build     # bundles src/ → dist/skyscape-weather-card.js (and the demo copy)
cd docs && python3 -m http.server   # live demo at http://localhost:8000
```

Translations live in `src/i18n.js`, and a test checks that every language is complete. PRs for more
languages are welcome.

## License

[MIT](LICENSE) © Benjamin Kleinert. All illustrations are original, generated in code.
