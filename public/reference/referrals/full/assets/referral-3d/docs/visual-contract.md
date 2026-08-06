# Visual Contract

This is the acceptance checklist for the referral 3D visuals. Use it alongside `surface-defaults.json` and the live prototype when reviewing an implementation.

## Shared Look

All three surfaces should feel like one visual system:

- Dithered round-halftone print treatment, not square pixels, noise, or a baked texture.
- Cream/bone highlights against the dark Longshot UI.
- Controlled brand green accents only where specified by the surface.
- Smooth motion that feels deliberate, not toy-like.
- No visible loading artifacts, cropped models, black export backgrounds, or outdated OBJ/MTL assets.

## Modal Trophy

Surface key: `modal-trophy`

Model: `models/trophy.glb`

Acceptance criteria:

- Trophy is vertically centered in the visual area and the base is fully visible after refresh.
- Trophy reads as reflective metal with bone highlights and brand-green reflections.
- Dither dots follow the approved round-halftone style.
- Motion is a slow, triumphant spin; drag can accelerate the trophy but should not make it feel uncontrolled.
- Trophy rotates around its own visual axis, not around an offset pivot.
- Exported PNG contains only the rendered model with transparent alpha, not the dialog UI.

Do not ship:

- Cropped base.
- Streak filters.
- Static ribbon/background experiments.
- Flat, non-metal trophy material.

## Refer Hero Envelope

Surface key: `refer-hero-envelope`

Model: `models/envelope.glb`

Acceptance criteria:

- Reads as a letter/invite envelope, not a padded mailer.
- Envelope is horizontal by default with a slight tasteful tilt.
- Fold seams are visible enough to explain the paper construction, but not so dark that they become a diagrammatic X.
- Seal sits visually above the seam lines; seam marks must not cross over or visually cut through the seal.
- Seal stays visible and intentional. It should not feel glossy, plastic, or randomly shadowed.
- Envelope paper stays neutral cream/bone. Do not apply the trophy’s green reflection to the envelope.
- Interaction is subtle hover tilt only. Users should not be able to freely spin the envelope.

Do not ship:

- Old duplicated seam overlays.
- A green-tinted paper envelope.
- A seal/logo that looks mint, plastic, or illegible.
- A model scale that crops the envelope in the hero card.

## First Pick Modal

Surface key: `first-pick-modal`

Model: `models/check.glb`

Acceptance criteria:

- Check visual is horizontally centered over the modal copy.
- Default visual is bone/cream with a dark checkmark. No green background panel.
- The checkmark remains legible at all times.
- Users cannot manually spin the model.
- Motion can include a subtle halftone shimmer, but it should read as the round dots breathing/contracting rather than a wipe or square-grid effect.
- Any shimmer should move diagonally from bottom-left to top-right and remain tasteful.

Do not ship:

- 360-degree spin that reveals the checkmark backwards.
- Cursor tilt on this modal.
- A green cast/background behind the checkmark.
- A faint shimmer that is impossible to see, or a harsh wipe that pulls attention from the CTA.

## Review Pass

Before merging, answer these questions in the product build:

- Does the surface immediately read as the intended object?
- Does the treatment match the trophy/halftone system?
- Is the primary CTA still visually dominant?
- Does the model stay in frame after refresh, resize, and mobile viewport changes?
- Are reduced-motion users spared continuous motion?
- Does export produce an alpha PNG of the model only?
