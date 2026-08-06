# PR QA Checklist

Use this checklist before merging the referral 3D implementation.

## General

- Hard refresh the page and confirm each surface still loads.
- Check desktop and mobile viewport sizes.
- Check dark UI context, not just isolated canvas output.
- Confirm the model stays in frame after resize.
- Confirm `prefers-reduced-motion` stops continuous motion.
- Confirm the render loop pauses when the visual is offscreen or hidden.
- Confirm WebGL load failure falls back gracefully.

## Modal Trophy

- Trophy base is not cropped.
- Trophy is centered in the modal artwork area.
- Trophy keeps the metallic bone/black/green reflective look.
- User drag can accelerate spin, but the trophy still pivots around its own axis.
- Exported PNG has transparent alpha and contains only the model.

## Refer Hero Envelope

- Envelope reads as an invite/letter at page scale.
- Envelope is not cropped inside the hero media card.
- Envelope paper is neutral cream/bone, not green-tinted.
- Seal is visually above seams.
- Seams do not cut through or overlap the seal.
- Users cannot freely spin the envelope.

## First Pick Modal

- Check model is horizontally centered in the modal.
- Checkmark stays legible.
- No green background panel.
- No manual spin or cursor tilt.
- Halftone shimmer is visible enough to feel alive, but does not read as a hard wipe.

## Export Buttons

- `Copy PNG` puts a PNG on the clipboard when the browser supports image clipboard writes.
- `Save PNG` writes the named PNG to the expected output path.
- `Open PNG` opens a usable image preview.
- Exported PNG does not include controls, dialog copy, browser UI, or a solid background.
