# Referral 3D Visual Assets

This folder contains the production-ready GLB assets for the three referral surfaces:

- `models/trophy.glb` for the win/referral modal trophy
- `models/envelope.glb` for the refer page hero envelope
- `models/check.glb` for the first-pick confirmation modal

Use these GLBs instead of the old OBJ/MTL files or any inline model JavaScript.

## Where To Load From

In the referral prototype these should be served from:

```txt
assets/referral-3d/models/trophy.glb
assets/referral-3d/models/envelope.glb
assets/referral-3d/models/check.glb
```

The tuned surface defaults live in:

```txt
assets/referral-3d/surface-defaults.json
```

The file includes model path, copy, camera settings, transform values, dither settings, motion rules, and interaction rules for each surface.

The filter implementation handoff lives in:

```txt
assets/referral-3d/docs/dither-filter-handoff.md
assets/referral-3d/docs/implementation-contract.md
assets/referral-3d/docs/product-integration-note.md
assets/referral-3d/docs/pr-qa-checklist.md
assets/referral-3d/docs/visual-contract.md
assets/referral-3d/docs/reference-captures.md
assets/referral-3d/filter-source/current-prototype-main.js
assets/referral-3d/three-usage-example.js
```

## Surface Names

Use these stable keys in product code:

```txt
modal-trophy
refer-hero-envelope
first-pick-modal
```

## Loading Recommendation

Lazy-load the visual only when the surface is visible.

```js
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
const glb = await loader.loadAsync("/assets/referral-3d/models/trophy.glb");
scene.add(glb.scene);
```

Do not preload all three models globally. The refer page hero should only load `envelope.glb`; the modals should only load their own models.

## Dither Look

The current look is not baked into the models. It comes from the Three.js post-processing shader in the prototype:

```txt
assets/referral-3d/filter-source/current-prototype-main.js
```

The key tuned values are captured in `surface-defaults.json`:

- `pattern: "round-halftone"`
- `dotScale`
- `contrast`
- `rippleFrequency`
- `rippleContrast`
- `bloom`
- `chromaticAberration`

The GLBs should stay neutral. Apply the dither shader at render time so desktop, mobile, and exported PNGs remain visually consistent.

For implementation notes, see:

```txt
assets/referral-3d/docs/dither-filter-handoff.md
```

## Interaction Rules

Recommended product behavior:

- Trophy: slow auto-rotation; users may drag/spin faster.
- Envelope: no free spin; subtle hover tilt only; seal should stay visible.
- Check: no manual spin; subtle halftone shimmer/texture only.

## Handoff Checks

Before handing the implementation to design review, use:

```txt
docs/visual-contract.md
```

Before wiring this into product code, use:

```txt
docs/implementation-contract.md
```

When design signs off on final frames, save reference screenshots following:

```txt
docs/reference-captures.md
```

Initial current model-only captures are included in:

```txt
reference/current-modal-trophy.png
reference/current-refer-hero-envelope.png
reference/current-first-pick-modal.png
```

Use this PR checklist before merging:

```txt
docs/pr-qa-checklist.md
```

Use this app-integration note when wiring the product component:

```txt
docs/product-integration-note.md
```

## Performance Rules

- Cap renderer pixel ratio at `1.5` on mobile and `2` on desktop.
- Pause render loops when the visual is offscreen.
- Respect `prefers-reduced-motion`.
- Show a poster/static fallback while the GLB loads.
- Keep the model renderer mounted only for the active surface.
- Do not ship old prototype bundles, OBJ/MTL files, or inline model scripts.

## Current Model Sizes

```txt
trophy.glb    563 KB
envelope.glb  786 KB
check.glb      39 KB
```

The whole model set is about 1.4 MB before transport compression.
