# Topic chip and icon contract

Topic chips become customer-facing in Phase 14, when Search foundation introduces topic discovery. They remain hidden through Phase 13 and in a one-card Culture lobby where the collection context already names the category.

The source library is the [Longshot Figma Icon Library](https://www.figma.com/design/2UNbKSSmp2J1d4LZy6k81g/Icon-Library?node-id=1-6). The Phase 11 Components subpage renders the approved defaults and narrower alternatives in **Topic chips and icons**.

## Component contract

- Use the existing neutral `marketTopicTag` pill. Topic identity does not introduce a new chip shape, color, or elevation.
- Use the outline / `Fill=False` icon at 16px. The icon inherits the chip text color through `currentColor`.
- Choose the narrowest semantic icon that describes the topic. Do not choose an icon because its silhouette merely fills the space well.
- Treat the icon as decorative because the adjacent visible label carries the accessible name.
- Reserve `Star` for an unknown or temporary taxonomy value. It is not the default for a known topic.
- Add a new mapping here and in `TOPIC_CHIP_ICON_GUIDANCE` before shipping a new customer-facing topic.

## Approved mapping

| Customer topic | Default icon | Narrower alternative | Selection guidance |
| --- | --- | --- | --- |
| Health and science | `Atom` | `Microscope` for biology or experiments | Broad health, science, physics, and research topics. The generic `Star` is not acceptable. |
| Technology | `Circuitry` | `HeadCircuit` for AI-specific topics | Computing, software, AI, and technical systems. |
| Film | `FilmStrip` | `Television` for broadcast or series | Movies, awards, releases, and screen entertainment. |
| Weather | `CloudSun` | `CloudRain` or `CloudSnow` when the condition matters | Forecasts, records, climate, and named conditions. |
| Politics | `Bank` only for institutions | `Gavel` for law, courts, or government | Government and public-institution topics; do not use `Bank` as a generic election icon. |
| Culture | `Palette` | Prefer `Film`, `Television`, or a music-specific icon for narrower subjects | Broad culture and entertainment only. |
| Energy | `Lightning` | — | Power, utilities, fuels, and the energy sector. `CloudLightning` remains weather-only. |
| Industrial | `Gear` | Prefer a product-specific icon when the subject is narrower | Manufacturing, machinery, and industrial production. |

## Review and handoff

At desktop, 768px, and 390px, verify that the chip remains content-hugging, the 16px icon stays vertically centered with the label, and long topic labels do not collide with card identity or actions. Adding a new topic requires a semantic mapping, a Components specimen row, and a regression assertion; silently falling back to `Star` fails handoff.
