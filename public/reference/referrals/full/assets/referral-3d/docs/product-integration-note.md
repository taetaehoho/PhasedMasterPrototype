# Product Integration Note

Use this folder as the source of truth for the referral 3D surfaces.

## Public Asset Paths

Expected paths once copied into the product app:

```txt
/assets/referral-3d/models/trophy.glb
/assets/referral-3d/models/envelope.glb
/assets/referral-3d/models/check.glb
/assets/referral-3d/surface-defaults.json
```

## Stable Surface Keys

```txt
modal-trophy
refer-hero-envelope
first-pick-modal
```

These keys should be the only public API the feature code needs. The component should look up model, camera, transform, render, and interaction defaults from `surface-defaults.json`.

## Recommended Component Contract

```tsx
<Referral3DAsset surface="modal-trophy" />
<Referral3DAsset surface="refer-hero-envelope" />
<Referral3DAsset surface="first-pick-modal" />
```

Avoid one-off implementations per page. The shader and interaction behavior should live in one shared component.

## Retuning Rule

Do not retune the visual values directly in product component code. If a value changes, update `surface-defaults.json` and capture a new reference image.

Values that should come from JSON:

```txt
camera
modelTransform
spin
render.dotScale
render.contrast
render.rippleFrequency
render.rippleContrast
render.bloom
render.chromaticAberration
interaction
```

## Reference Images

Initial current captures live in:

```txt
reference/current-modal-trophy.png
reference/current-refer-hero-envelope.png
reference/current-first-pick-modal.png
```

These are review targets, not production fallback assets. Replace them with approved design captures when the final frames are signed off.

## Fallback Asset Recommendation

For production fallback images, export separate static poster files after approval:

```txt
poster/modal-trophy.webp
poster/refer-hero-envelope.webp
poster/first-pick-modal.webp
```

Keep posters visually aligned with the GLB + shader output.
