# PST Washer Dryer Card

Universal Home Assistant Lovelace card for washers, dryers and washer/dryer combos.

**Version:** 0.2.0

## Design

PST preserves the compact appliance-display composition shown in the original visual reference: machine image on the left, cycle indicators across the top, and Remote Start / door-lock / segmented-style status display along the bottom.

This is a new PST implementation. It is inspired by the visual concept and interaction model of [phrz/lg-washer-dryer-card](https://github.com/phrz/lg-washer-dryer-card), but does not copy or redistribute that project's source code or image assets. It is not affiliated with LG or the original author.

## Features in 0.2.0

- Universal Home Assistant entity mapping: LG ThinQ, SmartThings, MQTT, template entities and other integrations.
- Reads entity states and attributes directly from Home Assistant at runtime.
- Visual editor with entity pickers.
- Editable text values for each phase and for Remote Start / Door Lock.
- Remote Start icon lights when the configured entity matches the configured active value.
- Door-lock icon lights when the configured door-lock entity matches its active value, and optionally while the appliance is running.
- Upload a machine image through the editor.
- Washer, dryer and washer/dryer combo layouts.
- Optional detail row.

## Install / update using the existing repository

Repository: https://github.com/PerfectSmartThing/pst-washer-dryer-card

1. Open the existing repository on GitHub.
2. Open `pst-washer-dryer-card.js`.
3. Choose **Edit this file** (pencil icon).
4. Replace the entire file with the contents of the new `pst-washer-dryer-card.js` supplied in this release package.
5. Commit the change to the existing `main` branch.
6. Open `package.json` and change its version to `0.2.0`, then commit.
7. Open HACS and update/re-download PST Washer Dryer Card. If the old display remains, clear the browser cache or perform a hard refresh.

Do not create a new repository. This is an update to the existing PST repository.

## Add the card

```yaml
type: custom:pst-washer-dryer-card
title: Laundry
variant: washer
entities:
  run_state: sensor.washer_run_state
  remaining_time: sensor.washer_time_display
  remote_start: binary_sensor.washer_remote_start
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
```

Normally, use the Visual Editor to select entities and edit mappings; YAML is optional.

## Entity behavior

- **Main appliance entity (`machine`)**: optional. If `remaining_time` is not configured, the card also checks the main entity's `remain_time` attribute.
- **Run state**: the card reads the actual state string from the selected entity. The phase mapping fields determine which exact state activates each phase icon.
- **Remote Start**: choose an entity and enter the exact active state value. Example: `on`, `true`, `remote_start`.
- **Door Lock**: choose an entity and enter its exact locked state value. Example: `on`, `locked`, `true`.
- **Lock while running**: enabled by default; the lock icon also lights while the card detects a running phase.
- **Display text**: optionally map a dedicated entity to the green display text.
- **Remaining time**: map a formatted time entity if available. Otherwise the card checks `remain_time` on the selected main appliance entity.

The card cannot infer data that an integration does not expose. It can read entity states and attributes available in Home Assistant, but it does not create missing integration entities.

## Image upload

The selected image is stored as a data URL inside the Lovelace card configuration. It is not uploaded to Home Assistant Media. PNG, JPEG, WebP and SVG are accepted, up to 1.5 MB. Large images increase dashboard configuration size.

## Validation

Run:

```bash
node --check pst-washer-dryer-card.js
```

This package has been syntax-checked with Node.js. It has not yet been tested against a live Home Assistant instance; please validate entity mapping and layout in your dashboard before treating it as production-ready.

## License

MIT. See `LICENSE`.
