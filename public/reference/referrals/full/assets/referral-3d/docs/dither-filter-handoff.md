# Dither Filter Handoff

The GLB files in this package are neutral model assets. The dithered print look is applied at runtime with a Three.js post-processing pass.

## Source Of Truth

Use this prototype source as the exact visual reference:

```txt
filter-source/current-prototype-main.js
```

In that file, search for:

```txt
const PrintShader = {
```

The shader starts there and is wired into the renderer with:

```txt
const printPass = new ShaderPass(PrintShader);
composer.addPass(printPass);
```

## Runtime Stack

The prototype uses:

```txt
WebGLRenderer
EffectComposer
RenderPass
ShaderPass
GLTFLoader
```

Recommended production setup:

1. Load one GLB for the active surface.
2. Render it into an `EffectComposer`.
3. Apply the `PrintShader` as the final pass.
4. Read tuned values from `surface-defaults.json`.

## Important Uniforms

These are the uniforms product code should preserve:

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

## Pattern Values

The current approved look uses round halftone:

```txt
ditherPattern = 4
```

Keep the other patterns only if the product needs an internal visual-debug control.

## Surface-Specific Flags

Map the stable surface keys from `surface-defaults.json` to these shader flags:

```txt
modal-trophy:
  greenTintAmount = 1
  envelopeFoldAmount = 0
  pickRimAmount = 0

refer-hero-envelope:
  greenTintAmount = 0
  envelopeFoldAmount = 1
  pickRimAmount = 0

first-pick-modal:
  greenTintAmount = 0
  envelopeFoldAmount = 0
  pickRimAmount = 1
```

## Motion Rules

Use `surface-defaults.json` for the intended interaction behavior:

```txt
modal-trophy:
  allow drag spin
  slow auto-rotate

refer-hero-envelope:
  no free spin
  subtle hover tilt only
  keep seal visible

first-pick-modal:
  no manual spin
  no cursor tilt
  optional cursor-influenced dark halftone shimmer
```

## Exporting PNG

For export, render only the model canvas with alpha enabled. Do not export the surrounding controls or dialog UI.

Renderer setup should keep:

```txt
alpha: true
preserveDrawingBuffer: true
scene.background = null
```

Then export with:

```txt
renderer.domElement.toBlob(...)
```

## Performance Notes

- Cap device pixel ratio to `1.5` on mobile and `2` on desktop.
- Lazy-load a model only when its surface is visible.
- Pause the render loop when the surface is offscreen.
- Respect `prefers-reduced-motion`.
- Keep the shader runtime-side; do not bake halftone texture into the GLB.
