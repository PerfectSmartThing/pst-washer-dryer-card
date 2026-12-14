# PST Washer Dryer Card

**English** | [ภาษาไทย](README.th.md)

![PST Washer Dryer Card preview](dist/assets/card-preview.png)

Universal Home Assistant Lovelace card for washers, dryers and washer/dryer combos.

**Version:** 0.3.3

## Design and bundled assets

This release restores the visual assets from the upstream [phrz/lg-washer-dryer-card](https://github.com/phrz/lg-washer-dryer-card) project:
- Original appliance background images (washer, front-load washer, combo, dryer and mini washer)
- Original phase icons and their active-state variants
- Original Wi-Fi and door-lock icons and their active-state variants
- Original 7-segment WOFF font

The original MIT license is included as `UPSTREAM-MIT-LICENSE.txt`. The 7-segment font attribution and SIL Open Font License are included under `dist/assets/fonts/`.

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
- Custom text for when the appliance is unavailable.
- Adjustable display font size (50–200%).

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
  unavailable_text: "----"
  font_size: 100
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
- Multiple states per phase: use a YAML list in `mapping`, for example `dry: [heating_1, heating_2]`.
- Idle states recognised by the card: `off`, `idle`, `standby`, `complete`, `completed`, `finished`, `unknown`, `unavailable`, `-`, `—`. Any other run state counts as running.
- `unavailable_text`: shown when `run_state` (or `machine` if no run state is selected) is `unavailable`, `unknown` or missing. The 7-segment font has no Thai or Chinese characters.
- `font_size`: display size as a percentage, scaled to the card width. Keep it at 100 or less for the washer/dryer combo layout.
- `lock_when_running`: also lights the lock icon while a non-idle run state is active.
- The card can only read states and attributes that the integration exposes. It cannot infer data that is not available in Home Assistant.

## Custom image upload

The selected image is stored as a data URL in the Lovelace card configuration. It is not uploaded to Home Assistant Media. PNG, JPEG and WebP are accepted, up to 1.5 MB. A custom image overlays the appliance area of the selected background.


## Credits and licenses

See `ASSET-CREDITS.md`, `UPSTREAM-MIT-LICENSE.txt`, and `dist/assets/fonts/OFL-1.1.txt`.


## Changelog

### v0.3.3
- Added `unavailable_text` and `font_size` options.
- Removed the fallback display text entity.

### v0.3.2
- Removed the duplicate root-level JavaScript file so HACS installs the module and assets from `dist/`.
- Fixed the 7-segment font not loading and the display digits not overlaying the background segments.
- Fixed the visual editor redrawing on every state update.

For HACS Dashboard repositories, keep the JavaScript module and its dependent files together in `dist/`. Do not add a copy of the JavaScript file at the repository root.
