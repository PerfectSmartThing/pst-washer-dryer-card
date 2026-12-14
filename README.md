# PST Washer Dryer Card

![PST Washer Dryer Card preview](assets/card-preview.png)

Universal Home Assistant Lovelace card for washers, dryers and washer/dryer combos.

**Version:** 0.3.1

## Design and bundled assets

This release restores the visual assets from the upstream [phrz/lg-washer-dryer-card](https://github.com/phrz/lg-washer-dryer-card) project:
- Original appliance background images (washer, front-load washer, combo, dryer and mini washer)
- Original phase icons and their active-state variants
- Original Wi-Fi and door-lock icons and their active-state variants
- Original 7-segment WOFF font

The original MIT license is included as `UPSTREAM-MIT-LICENSE.txt`. The 7-segment font attribution and SIL Open Font License are included under `assets/fonts/`.

The screenshot at the top of this README was supplied by the PST project owner and is used as the repository preview.

## Features

- Universal Home Assistant entity mapping: LG ThinQ, SmartThings, MQTT, template entities and other integrations.
- Reads entity states and attributes directly from Home Assistant.
- Visual editor with entity pickers and editable state mappings.
- Original image assets for phase icons, Wi-Fi, door lock and appliance backgrounds.
- Washer, dryer and washer/dryer combo layouts.
- Selectable built-in appliance background or custom uploaded machine image.
- Remote Start and Door Lock active states are configurable.
- Door-lock icon can also illuminate while the machine is running.
- Remaining time can be read from a selected entity or `remain_time` attribute.
- Original 7-segment display font bundled locally; no external stylesheet resource required.

## Update the existing PST repository

Repository: https://github.com/PerfectSmartThing/pst-washer-dryer-card

This is an update to the existing repository. Do not create a new repository.

1. Download and extract the release ZIP.
2. Open the existing GitHub repository.
3. Upload/replace `pst-washer-dryer-card.js`, `README.md`, `package.json`, `hacs.json`, `LICENSE`, and `UPSTREAM-MIT-LICENSE.txt`.
4. Upload the complete `assets/` folder, preserving its folder structure.
5. Upload `ASSET-CREDITS.md`.
6. Commit the changes to the existing `main` branch.
7. In HACS, update or re-download PST Washer Dryer Card, then hard-refresh the browser.

Keep these paths exactly as supplied:
- `assets/backgrounds/`
- `assets/lg-icons/`
- `assets/fonts/`

The card loads its assets relative to the JavaScript module, so the assets must remain in the same repository and folder structure.

## Add the card

```yaml
type: custom:pst-washer-dryer-card
title: Laundry
variant: washer
background: frontload_silver
entities:
  machine: sensor.washer
  run_state: sensor.washer_run_state
  remaining_time: sensor.washer_time_display
  remote_start: sensor.washer
  door_lock: binary_sensor.washer_door_lock
mapping:
  sensing: Detecting
  wash: Washing
  rinse: Rinsing
  spin: Spinning
  remote_start: "on"
  door_lock: "on"
options:
  lock_when_running: true
  show_details: false
  display_prefix: "18:88"
```

Use the Visual Editor to select entities and map states. The YAML example is illustrative; use entity IDs that exist in your Home Assistant instance.

## Background presets

`washer`, `washer_alt`, `washer_steel`, `frontload_steel`, `frontload_silver`, `combo`, `dryer`, `dryer_alt`, `dryer_steel`, `frontload_dryer`, `mini_washer`.

## Entity behavior

- `machine`: optional main appliance entity. Used to read the `remain_time` attribute when no remaining-time entity is selected.
- `run_state`: entity whose state drives phase icons. Configure the exact state strings in the phase mapping fields.
- `remaining_time`: optional entity for the green 7-segment display.
- `remote_start`: select the entity and configure its active state (for example `on`, `true` or `remote_start`).
- `door_lock`: select the entity and configure its locked state (for example `on`, `locked` or `true`).
- `lock_when_running`: also lights the lock icon while a non-idle run state is active.
- The card can only read states and attributes that the integration exposes. It cannot infer data that is not available in Home Assistant.

## Custom image upload

The selected image is stored as a data URL in the Lovelace card configuration. It is not uploaded to Home Assistant Media. PNG, JPEG and WebP are accepted, up to 1.5 MB. A custom image overlays the appliance area of the selected background.

## Validation and status

Run `node --check pst-washer-dryer-card.js` to validate JavaScript syntax.

This package has passed static JavaScript syntax and JSON validation. It has not yet been tested against a live Home Assistant instance. Validate entity mapping, display behavior and layout on your dashboard before production use.

## Credits and licenses

See `ASSET-CREDITS.md`, `UPSTREAM-MIT-LICENSE.txt`, and `assets/fonts/OFL-1.1.txt`.


## v0.3.1 packaging and lifecycle fixes

- The JavaScript module and all required image/font assets are now together under `dist/`. This is required so HACS downloads the dependent files alongside the card.
- The editor initializes default nested configuration before accessing `options.display_prefix`, including when Home Assistant assigns `hass` before calling `setConfig`.
- Asset URLs remain relative to the JavaScript module, so they resolve from both `/local/.../dist/` and the HACS-installed folder.

For HACS Dashboard repositories, keep the JavaScript module and its dependent files together in `dist/`. Do not rely on root-level `assets/` being downloaded with a root-level JavaScript file.
