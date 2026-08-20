# Home production visual QA — 2026-08-20

Scope: `https://longshot.xyz/home` reviewed against the published Phase 5 prototype
(`https://longshot-sports-markets.kia1400.chatgpt.site/?phase=5`) and `DESIGN_SYSTEM_NOTES.md` /
`docs/handoff/shared-components.md`.

Viewports 1512, 768 and 390 at true size through a same-origin iframe harness; signed-out and
signed-in. Every value below is a `getComputedStyle` / `getBoundingClientRect` reading taken on both
builds, not an estimate from a screenshot.

Companion review document: `home-prod-visual-qa-2026-08-20.html`.

---

## 1 · MEDIUM — Perfect Slate chip: filled icons instead of outline, 32px in a 24px row, and an ungated spinning ring

**Surface:** Featured contest card, meta chip row · **Viewports:** 1512 / 768 / 390, signed-out and
signed-in · **Ref:** HOME-12

The contest card around this row is pixel-exact against the reference — 18px radius, `#111215`
surface, 24px padding, 48px medallion, Steradian 18/22 title, 14/20 clamp-2 description, prize block
at 34/36 w700 `-0.48px`, 16px grid gap. So is the neutral chip box: 24px tall, `padding: 4px 8px`,
4px internal gap, 6px row gap, 999px radius, `#202228` fill, Inter 12/16 label. Four things inside
the row have drifted.

### (a) The glyphs are the filled weight; they need to be outline

Prod renders inline `<svg fill="currentColor" viewBox="0 0 256 256">` — a third-party icon package
(Phosphor) in its **Fill** weight, so the clock reads as a solid disc and the entrant mark as solid
silhouettes. The reference draws the same three marks as **outline** strokes from the approved Icon
Library exports, served as `<img src="/assets/home/featured-contests/clock-countdown.svg">` and
siblings.

`DESIGN_SYSTEM_NOTES.md` rules out both the package and the delivery method in one line: "No
decorative card shadows, **third-party icon packages, inline SVG UI icons**, or unapproved UI-state
colors are used." The same document describes the approved export path as lifting the
`<g id="Fill=False">` subtree off the icon's 32×32 frame — *Fill=False* is the outline variant, and
it is the one the system ships.

### (b) The chip is a different size from its own row

| | Prod | Prototype |
| --- | --- | --- |
| Time / entry chip | 24px, `4px 8px` | 24px, `4px 8px` |
| Entry-count chip | 24px, `4px 8px`, label **`#A8B0BC`** | 24px, `4px 8px`, label `#F5F7FA` |
| Perfect Slate chip | **32px**, **`8px 12px`**, fill `rgb(21,39,25)` | **24px**, **`4px 8px`**, fill `rgb(25,40,26)` |
| Glyph size | 16×16, **18×18** on Perfect Slate | 12×12 / 14×14 / 18×8 |

It sits 4px proud of the row on both edges, and its glyph is a different scale from its neighbours —
inconsistent within the row as well as against the reference.

### (c) It carries an animated ring with no reduced-motion fallback

`._badge::before` paints a 1px `conic-gradient` rail in `rgb(122,232,0)` and spins it continuously
(`_perfect-slate-rail-spin 4.8s infinite`, driven by an `@property <angle>`). Of the 15 CSS rules
mentioning `perfect-slate`, **none** sits inside a `@media (prefers-reduced-motion: reduce)` block.

That green is neither the chip's own label colour (`rgb(121,243,115)`) nor a token.
`DESIGN_SYSTEM_NOTES.md` permits only the crypto chart's Up/Down hover treatments as sanctioned
directional gradients, and `shared-components.md` requires reduced-motion behaviour on every
component: "Every selectable component must expose a visible focus state, a programmatic
selected/pressed state, disabled reasoning when relevant, and reduced-motion behavior."

### Expected

All three chips 24px tall with `padding: 4px 8px`; the Perfect Slate variant differs by fill and
label colour only, not by size. Outline glyphs from the Icon Library at the reference scales. Flat
fill, no ring. Both chip labels at `--text-default`.

### Acceptance criteria

- [ ] Chip glyphs are the **outline** weight, sourced from the approved Icon Library assets, not
      inline third-party SVG.
- [ ] All three meta chips render at 24px with `padding: 4px 8px`; the Perfect Slate variant differs
      only by fill and label colour.
- [ ] Glyph scale is consistent across the row.
- [ ] Both chip labels use `--text-default`; the entry-count chip is not muted relative to its
      neighbour.
- [ ] If the ring is kept: it is gated behind `prefers-reduced-motion: reduce`, and its colour is a
      token rather than `rgb(122,232,0)`.
- [ ] Perfect Slate fill matches the reference rather than `rgb(21,39,25)`.
- [ ] Checked at 390 where the row wraps to two lines — chips must sit on one baseline per line.
- [ ] Row gap stays 6px, radius stays 999px, and the neutral chip box is unchanged
      (regression boundary).

---

## Not raised

- **Chip rows misalign between the two contest cards.** Prod's left card puts its chip row at y306
  and the right card at y328 because the right title wraps to two lines. Reproduces in the
  prototype: injecting a two-line title moved its chip row from y220 to y236 while the sibling
  stayed at y220. Neither build clamps the title; the prize block bottom-aligns correctly in both.
  Content-driven, not a defect.
