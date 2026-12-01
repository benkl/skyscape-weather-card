<p align="center">
  <img src="docs/images/logo.png" width="128" height="128" alt="Skyscape Weather Card logo">
</p>

<h1 align="center">Skyscape Weather Card</h1>

<p align="center">
  <b>An animated, illustrated weather card for Home Assistant.</b><br>
  An information panel first: a plain-language summary, current details, tabbed hourly charts and expandable daily
  forecasts, under a calm, animated sky scene.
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

<p align="center"><sub>Left: live Met.no data in Home Assistant 2026.10. Right: demo data in German, dark theme, with a day expanded.</sub></p>

## Highlights

- 🧾 **Information first.** A summary in plain language ("Rain likely from 15:00 (80 %)", the day's high and low
  with times, gust and UV peaks, "Tomorrow 5° warmer"), current details, an hourly forecast with four tabs, and
  daily rows you can expand. Everything adapts to the data your weather integration provides.

- 🗜️ **Ultra-compact layout.** `layout: compact` fits an animated header, summary, current metrics, a 24-hour chart and 7 days into about 290 px.
- 🇩🇰 **Danish design.** Flat colours from a muted Nordic palette, single-silhouette shapes (merged cloud outlines, pines and round broadleaf trees, a falu-red house) and Swiss-style typography with tabular figures. Text switches automatically between ink and white so it stays readable on bright and dark skies.
- 🌅 **Real sky lighting.** Dawn, day, dusk and night come from the actual sun position at your Home Assistant location. The sun and moon travel their arc in real time, and the moon shows its real phase.
- 🌧️ **Calm motion.** Drifting clouds, layered rain, swaying snow, hail, lightning with sky flashes, fog banks and wind gusts. At night: twinkling stars, a shooting star and a warm window light.
- 📊 **Compact details.** Humidity, wind with direction arrow, UV index with a colour-coded level, pressure, visibility, dew point, cloud cover, and sunrise/sunset on a sun arc.
- 🕐 **Hourly forecast with tabs:**
  - **Temperature:** a curve coloured by temperature, plus feels-like.
  - **Precipitation:** chance and amount, with snow shown in its own colour.
  - **Wind:** speed, gusts and a direction arrow for every hour.
  - **Details:** humidity, cloud cover, UV, feels-like, dew point and pressure.
- 📅 **Daily forecast.** Each day shows the condition, a temperature range bar and a second line with chance of rain, amount, wind and UV.
  Tap a day for sunrise, sunset and day length on that date, every metric, and an hour-by-hour curve.
- 🌍 **Localized.** English, German and French, including units, number formats, 12/24 h time and compass points. Condition names use Home Assistant's own translations.
- ⚡ **Light on the machine.** It only animates `transform` and `opacity` on a few stacked layers, which the browser can hand to the GPU. Nothing is repainted per frame and there are no filters or masks. It's a single 100 KB file with no dependencies, it pauses off-screen and it respects *reduced motion*.
- 🧩 **Works with any weather integration:** Met.no, Open-Meteo, AccuWeather, OpenWeatherMap, Pirate Weather and others. Daily, twice-daily and hourly forecasts are all supported.

## Information panel

![Hourly tabs: precipitation, wind and details](docs/images/tabs.png)

| Part | Shows | Needs from the integration |
| --- | --- | --- |
| **Summary** | Next rain or snow (start, end or "dry for 24 h"), the day's high and low with times, gust or wind peak (from 30 km/h), UV peak (from 6), tomorrow vs. today | hourly or daily forecast |
| **Details** | Humidity, wind, UV, pressure, visibility, dew point, cloud cover, sunrise and sunset | current attributes |
| **Hourly · Temperature** | Temperature curve and feels-like | `temperature`, optionally `apparent_temperature` |
| **Hourly · Precipitation** | Chance (%) and amount per hour | `precipitation_probability` and/or `precipitation` |
| **Hourly · Wind** | Speed curve, gusts, direction arrow and compass point | `wind_speed`, optionally `wind_gust_speed`, `wind_bearing` |
| **Hourly · Details** | Humidity, cloud cover, UV, feels-like, dew point, pressure | any of these |
| **Daily row** | Condition, low and high on a shared scale, chance and amount of rain, wind range, UV | daily or twice-daily forecast |
| **Expanded day** | Sunrise, sunset, day length, every metric, hour-by-hour curve | hourly data for that day, if available |

Tabs, rows and tiles only appear when your integration provides the data. For example, Met.no has no
probability or gusts, so the card shows amounts and wind speed instead.

## Ultra-compact layout

`layout: compact` packs the whole forecast into about 290 px for dense dashboards and wall tablets:

![Ultra-compact layout: live Met.no data and German demo at night](docs/images/compact.png)

| Row | Shows |
| --- | --- |
| **Header** (56 px) | Temperature, condition, location, high/low and feels-like, with the live weather drawn straight on the card in your theme's colours: clouds, ridge lines and the house as tints, the sun, rain and snow in colour. No painted sky, so it fits light, dark and glass themes. |
| **Summary** | The two most important insights, e.g. "Rain likely from 3 PM (80 %) · High 21° at 3 PM, low 13° at 8 AM" |
| **Metric strip** | Humidity, wind (arrow, speed, gusts, compass point), UV with level colour, pressure, sunrise–sunset |
| **24-hour chart** | Temperature curve coloured by temperature, precipitation bars (chance or amount), icons and labels every few hours. High and low are marked. It fits the card width, so there's no scrolling. |
| **Day columns** | Up to 7 days: icon, high (underlined in its temperature colour) and low, chance or amount of rain |

```yaml
type: custom:skyscape-weather-card
entity: weather.forecast_home
layout: compact
# show_scene: false   # icon header instead of the animated one
```

The `show_*` options also apply here, so you can drop rows you don't need.

![Ultra-compact cards for every condition](docs/images/compact_gallery.png)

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
| `layout` | `full` | `full` information panel, or `compact` for the ultra-compact layout. |
| `show_scene` | `true` | The illustrated, animated scene. When `false`, a compact header with an icon is shown instead. |
| `scene_height` | `160` (`56` in compact) | Height of the scene in pixels. |
| `show_summary` | `true` | The plain-language summary of the coming hours. |
| `animations` | `true` | Set to `false` for a still scene. It freezes mid-motion and doesn't go blank. |
| `show_details` | `true` | Detail tiles and the sunrise/sunset arc. |
| `show_hourly` | `true` | The tabbed hourly forecast. |
| `show_daily` | `true` | Daily rows. Tap one to expand it. |
| `hours` | `24` | Number of hours in the hourly strip (6–48). |
| `days` | `7` | Number of days in the daily forecast (3–10). |

Tiles only appear for values your weather integration provides. Tabs switch the hourly chart, tapping
a day expands it, and clicking the scene, summary or details opens Home Assistant's weather dialog.


<details>
<summary><b>Styling</b></summary>

The card uses your theme's colours. Set `scene_height` to change the scene size, or `show_scene: false`
for a pure information panel.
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

| | 1.0 | 1.2 |
| --- | ---: | ---: |
| Main-thread time, scenes only | 2,023–3,413 ms | **401–512 ms** |
| Main-thread time, full cards with every panel | 4,488 ms | **370 ms** |
| Style recalculation (full cards) | 943 ms | **36 ms** |
| Layout (full cards) | 544 ms | **0 ms** |
| Running animations (full cards) | 1,749 | **93** |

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
npm test          # unit tests (astronomy, shapes, scenes, layer budget, summary insights, panel, translations)
npm run build     # bundles src/ → dist/skyscape-weather-card.js (and the demo copy)
cd docs && python3 -m http.server   # live demo at http://localhost:8000
```

Translations live in `src/i18n.js`, and a test checks that every language is complete. PRs for more
languages are welcome.

## Part of the benkl cards

Four Home Assistant cards that share one [design language](https://github.com/benkl/benkl-design): the same 4 px grid,
seven type sizes and Nordic data colours, so they sit together on a dashboard.

| Card | |
| --- | --- |
| **Skyscape** | Animated, illustrated weather with an hourly and daily information panel |
| [Pollinator](https://github.com/benkl/pollinator) | Pollen forecast fused from up to six sources, with allergy risk |
| [Hygrometer](https://github.com/benkl/hygrometer-card) | Temperature and humidity sparklines, one quiet row per room |
| [Parcels](https://github.com/benkl/ha-parcels-17track) | 17TRACK parcels with status, notifications and an add form |

[![The four benkl cards side by side](https://raw.githubusercontent.com/benkl/benkl-design/main/docs/images/gallery-light.png)](https://benkl.github.io/benkl-design/)

## License

[MIT](LICENSE) © Benjamin Kleinert. All illustrations are original, generated in code.
