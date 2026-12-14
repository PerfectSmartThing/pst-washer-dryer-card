# PST Washer Dryer Card

Universal Home Assistant Lovelace card for washers, dryers, and washer/dryer combos. Includes a visual entity editor and image upload.

![Card preview](assets/card-preview.svg)

## Inspiration and attribution

Independent implementation inspired by the visual concept of [phrz/lg-washer-dryer-card](https://github.com/phrz/lg-washer-dryer-card/). The original project provides cards styled after LG ThinQ appliance displays. PST's implementation, configuration experience, and assets are developed independently. This project is not affiliated with LG or the original author and does not redistribute the original source or assets.

## Features

- Universal entity mapping for any integration exposing Home Assistant entities.
- Visual editor with entity pickers; no YAML required for normal setup.
- Upload a custom machine image in the editor.
- Image is stored in that card's Lovelace configuration as a data URL; no backend or filesystem access required.
- Bundled default appliance illustration.
- Washer, dryer, and combo variants; responsive layout.

## Install through HACS / Marketplace

1. Ensure HACS is installed and connected to GitHub.
2. Open **HACS → ⋮ → Custom repositories** (or **Settings → Marketplace → Add from link**, depending on your HA version).
3. Add `https://github.com/PerfectSmartThing/pst-washer-dryer-card`.
4. Choose **Dashboard** as the category.
5. Install **PST Washer Dryer Card**, then refresh the browser.

The repository includes `pst-washer-dryer-card.js` at its root, so Marketplace can install it directly without a build step.

## Add the card

Add a card from the dashboard UI and search for **PST Washer Dryer Card**. If using manual YAML:

```yaml
type: custom:pst-washer-dryer-card
title: Laundry
variant: washer
entities: {}
```

Open the visual editor to map entities and upload the appliance image.

## Entity mapping

| Field | Purpose |
|---|---|
| Machine state | General appliance state |
| Run state | Washing, rinsing, spinning, drying, etc. |
| Remaining time | Remaining duration / countdown |
| Current cycle | Selected program |
| Temperature | Water or drying temperature |
| Spin speed | Spin speed |
| Door status | Door open/closed |
| Door lock | Door / child lock |
| Power | Power sensor (reserved for future display enhancements) |

State values are shown as provided by the integration. Supports LG ThinQ, SmartThings, MQTT, template sensors, and other integrations at the entity-mapping level.

## Custom image

Choose **Machine appearance → Upload machine image**. PNG, JPEG, WebP, and SVG are supported, up to 1.5 MB. The image is embedded in the card's Lovelace configuration; it is not uploaded to Home Assistant Media. This keeps the card self-contained and avoids requiring server-side access. Large images increase dashboard configuration size, so resize images before uploading.

## Development

Dependency-free single JavaScript module. Validate syntax with `node --check pst-washer-dryer-card.js`.

## License

MIT. See [LICENSE](LICENSE).
