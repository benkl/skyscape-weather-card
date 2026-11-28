import { DEFAULTS } from "./card.js";
import { t } from "./i18n.js";

export class SkyscapeWeatherCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _schema() {
    const flag = (name) => ({ name, selector: { boolean: {} } });
    return [
      { name: "entity", required: true, selector: { entity: { filter: { domain: "weather" } } } },
      { name: "name", selector: { text: {} } },
      {
        name: "layout",
        selector: {
          select: {
            mode: "box",
            options: [
              { value: "full", label: t(this._hass, "layout_full") },
              { value: "compact", label: t(this._hass, "layout_compact") },
            ],
          },
        },
      },
      {
        type: "grid",
        name: "",
        schema: [
          flag("show_scene"),
          flag("animations"),
          flag("show_summary"),
          flag("show_details"),
          flag("show_hourly"),
          flag("show_daily"),
        ],
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "hours", selector: { number: { min: 6, max: 48, step: 1, mode: "box" } } },
          { name: "days", selector: { number: { min: 3, max: 10, step: 1, mode: "box" } } },
          { name: "scene_height", selector: { number: { min: 110, max: 280, step: 10, mode: "box" } } },
        ],
      },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (schema) => t(this._hass, `cfg_${schema.name}`);
      this._form.addEventListener("value-changed", (ev) => {
        this._config = ev.detail.value;
        this.dispatchEvent(
          new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }),
        );
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.data = { ...DEFAULTS, ...this._config };
  }
}
