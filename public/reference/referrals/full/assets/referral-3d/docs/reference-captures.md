# Reference Captures

Keep approved screenshots near this package so future implementation reviews have a stable target.

Recommended capture names:

```txt
reference/current-modal-trophy.png
reference/current-refer-hero-envelope.png
reference/current-first-pick-modal.png
reference/approved-modal-trophy-desktop.png
reference/approved-modal-trophy-mobile.png
reference/approved-refer-hero-envelope-desktop.png
reference/approved-refer-hero-envelope-mobile.png
reference/approved-first-pick-modal-desktop.png
reference/approved-first-pick-modal-mobile.png
```

The `current-*` files are initial model-only references exported from the prototype. Replace or supplement them with `approved-*` captures when design signs off on final product frames.

## Capture Rules

- Capture from the product build, not from the tuning controls.
- Use a hard refresh before capturing.
- Capture at least one desktop viewport and one mobile viewport.
- For animated surfaces, capture a frame where the object is fully readable.
- Make sure the trophy base and envelope edges are not cropped.
- Store captures as review references only; the product should still render GLBs at runtime.

## What To Compare

Modal trophy:

- Centered trophy.
- Base visible.
- Metal highlights and brand-green reflection.
- Round halftone texture.

Refer hero envelope:

- Letter-envelope read.
- Seal above seams.
- Seams visible but not overdrawn.
- Neutral paper, no trophy-style green reflection.

First pick modal:

- Centered bone/check visual.
- Dark checkmark is readable.
- No green background.
- Shimmer, if enabled, is subtle and dot-based.
