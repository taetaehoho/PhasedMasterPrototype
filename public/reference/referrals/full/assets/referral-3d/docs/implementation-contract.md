# Implementation Contract

This package is intended to be consumed by a single reusable component, not copied into three separate custom implementations.

## Recommended API

```tsx
type Referral3DSurface =
  | "modal-trophy"
  | "refer-hero-envelope"
  | "first-pick-modal";

type Referral3DAssetProps = {
  surface: Referral3DSurface;
  className?: string;
  paused?: boolean;
  exportable?: boolean;
  onReady?: () => void;
  onError?: (error: Error) => void;
};

<Referral3DAsset surface="modal-trophy" />
```

The component should:

- Load `surface-defaults.json`.
- Resolve the GLB from `assetBasePath + surfaces[surface].model`.
- Apply the camera, transform, render, and spin values from the selected surface.
- Apply per-surface **motion behavior** from the "Motion contract" section below (this is the source of
  truth for behavior — the JSON intentionally does **not** carry an `interaction`/`autoRotate` block,
  because behavior is per-surface code, not a data toggle).
- Apply the dither post-processing shader at runtime.
- Own the WebGL canvas and resize behavior.

## Surface Defaults

Use the JSON as the product-level source of truth:

```txt
assets/referral-3d/surface-defaults.json
```

The app should not hardcode separate values for each model in scattered page code. If the look changes, update the JSON and the component should pick it up.

## Component Behavior

Loading:

- Lazy-load only the active surface model.
- Show the product-approved static/poster fallback while loading.
- Surface load failures should not block the page or modal from rendering.

Rendering:

- Use `GLTFLoader`.
- Use `EffectComposer`, `RenderPass`, and `ShaderPass`.
- Cap pixel ratio to `1.5` on mobile and `2` on desktop.
- Pause animation when offscreen or hidden.
- Respect `prefers-reduced-motion`.

Interactions:

- Trophy allows drag spin.
- Envelope allows hover tilt only.
- First pick allows no manual spin or hover tilt.

## Motion contract (authoritative — read before wiring motion)

Behavior is **per-surface code**, not a JSON flag. Match the reference module
`referral-3d-module.js` (`animate()`), which does the following:

| Surface | Motion | Notes |
|---|---|---|
| `modal-trophy` | Continuous auto-spin about Y at `spin.y` rad/s, plus drag momentum (`dragBoost`, decays). | The only surface that truly rotates. Must stay centered and never crop the base. |
| `refer-hero-envelope` | No spin. Hover-tilt lerp toward the pointer, plus a slow ±0.035 rad Z drift. | Seal stays visible; reads as a cream paper invite. |
| `first-pick-modal` | **Does NOT rotate.** A gentle sway + a small pitch bob only, plus halftone shimmer. | See the `spin.y` overload below. |

**`spin.y` is overloaded — do not treat it as a rotation rate on every surface.**
- On `modal-trophy` it is the rotation rate (rad/s).
- On `first-pick-modal` it is consumed as a **sway frequency** input
  (`swayFrequency = max(0.2, |spin.y|) * 0.78`); the check never completes a rotation. If you refactor,
  give the check its own named field (e.g. `sway.frequency`) rather than reusing `spin.y`.

**`pattern` and `greenInvert` are not data-driven.** The halftone pattern is hardcoded to round-halftone
in the shader and green-invert is off for all three surfaces, so `surface-defaults.json` does not carry
those fields. If you want them switchable in product, add the fields *and* wire the shader uniforms
together — do not add a field the renderer ignores.

Reduced motion (`prefers-reduced-motion: reduce`): hold every surface static (no spin, sway, shimmer, or
hover tilt) but keep the dither treatment.

Export:

- Export only the WebGL model canvas.
- Use `alpha: true`, `preserveDrawingBuffer: true`, and `scene.background = null`.
- Do not export the surrounding UI, controls, browser frame, or dialog card.

## Dither Shader

The current prototype source is included here:

```txt
filter-source/current-prototype-main.js
```

For production, extract the shader into a named module, for example:

```txt
ReferralPrintShader.ts
Referral3DAsset.tsx
referral3dDefaults.ts
```

Keep these uniforms wired:

```txt
dotScale
contrast
rippleFrequency
rippleContrast
ditherPattern
pointer
pointerStrength
time
bloomAmount
chromaAmount
greenTintAmount
shadowLiftAmount
pickRimAmount
pickShimmerBoost
envelopeFoldAmount
invertAmount
ink
paper
```

## Suggested Files In Product

```txt
public/assets/referral-3d/models/trophy.glb
public/assets/referral-3d/models/envelope.glb
public/assets/referral-3d/models/check.glb
public/assets/referral-3d/surface-defaults.json

src/components/referrals/Referral3DAsset.tsx
src/components/referrals/ReferralPrintShader.ts
src/components/referrals/useReferral3DDefaults.ts
```

## Fallbacks

For browsers/devices where WebGL is unavailable:

- Use static PNG/WebP posters generated from the approved GLB + shader output.
- Keep the same crop/aspect ratio as the live 3D version.
- Prefer poster parity over degraded live 3D.

For reduced motion:

- Keep the dither treatment.
- Stop continuous spin/shimmer.
- Allow a static hero/modal visual.
