# Production visual QA — 2026-08-20

Scope: `https://longshot.xyz` — Home, Crypto markets and Settings — reviewed against the published Phase 5 prototype
(`https://longshot-sports-markets.kia1400.chatgpt.site/?phase=5`) and `DESIGN_SYSTEM_NOTES.md` /
`docs/handoff/shared-components.md`.

Viewports 1512, 768 and 390 at true size through a same-origin iframe harness; signed-out and
signed-in. Every value below is a `getComputedStyle` / `getBoundingClientRect` reading taken on both
builds, not an estimate from a screenshot.

Companion review document: `prod-visual-qa-2026-08-20.html` — every ticket below has a
side-by-side screenshot there.

---

## 1 · MEDIUM — Featured contest chips: filled icons instead of outline, and 32px in a 24px row

**Surface:** Featured contest card, meta chip row · **Viewports:** 1512 / 768 / 390, signed-out and
signed-in · **Ref:** QA-01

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

### (c) The countdown shows three units once hours are involved

Observed on prod: `15h 21m 04s`, `14h 32m 59s`, `5h 44m 42s`. It only reduces to two when the
largest unit is days (`6d 19h`) or minutes (`15m 59s`).

The countdown should show **at most two units**, always the two largest that apply — `6d 10h`,
`5h 44m`, `44m 42s`. Never three. The reference only ever renders two (`6d 20h`, `15m 59s`).

### Expected

All three chips 24px tall with `padding: 4px 8px`; the Perfect Slate variant differs by fill and
label colour only, not by size. Outline glyphs from the Icon Library at the reference scales. Both
chip labels at `--text-default`. Countdown capped at two units.

### Acceptance criteria

- [ ] Chip glyphs are the **outline** weight, sourced from the approved Icon Library assets, not
      inline third-party SVG.
- [ ] All three meta chips render at 24px with `padding: 4px 8px`; the Perfect Slate variant differs
      only by fill and label colour.
- [ ] Glyph scale is consistent across the row.
- [ ] The countdown renders at most two units at every remaining-time magnitude — days+hours,
      hours+minutes, minutes+seconds — and never three.
- [ ] Both chip labels use `--text-default`; the entry-count chip is not muted relative to its
      neighbour.
- [ ] Perfect Slate fill matches the reference rather than `rgb(21,39,25)`.
- [ ] Checked at 390 where the row wraps to two lines — chips must sit on one baseline per line.
- [ ] Row gap stays 6px, radius stays 999px, and the neutral chip box is unchanged
      (regression boundary).

---

## 2 · MEDIUM — Site footer renders inside the mobile crypto markets tab surface

**Surface:** Crypto markets (and any tabbed market surface), mobile · **Viewports:** 390 ·
**Ref:** QA-02

The full site footer — wordmark, tagline, X link, copyright, Terms / Privacy / Cookie Notice — is a
descendant of `._mobileCol_`, the same scrolling column that holds the tab row, so it is part of the
tabbed surface rather than the page around it.

It shows even on a Chat tab that has messages in it, and gets worse when a tab is short: a locked
`Chat opens soon` state leaves most of a screen of blank column above the footer. The column reports
`clientHeight 644` against `scrollHeight 1305`.

**Expected** — no footer inside the tabbed market surface. Each tab owns its screen and scrolls its
own content; page-level chrome stays outside the tab column. The reference keeps its footer at
document level rather than nesting it in the tab column — its scroll container is the document, not
a per-tab column.

**Acceptance criteria**

- [ ] The site footer is not a descendant of the tab column on any tabbed market surface at 390.
- [ ] Checked on every tab, including the empty/locked states (`Chat opens soon`, zero entries,
      zero activity).
- [ ] The tab row still sticks under the nav and each tab still scrolls its own content
      (regression boundary).
- [ ] Desktop crypto markets is unaffected by the change.

---

## 3 · MEDIUM — Two different avatar fallbacks render for the same account

**Surface:** Navbar vs Settings → Profile · **Viewports:** all · **Ref:** QA-03

| | Renderer | Treatment |
| --- | --- | --- |
| Navbar | `._avatarImage_`, 36px | `linear-gradient(140deg, #FF4500, #FF00AA, #FFEE00)`, no initial |
| Settings | `._avatar_ _avatarFallback`, 64px | flat `#FF5C39` disc with the account initial |

Same account, same session, two unrelated fallback treatments — the identity mark in the corner never
matches the one on the profile page.

**Expected** — one avatar component. The reference has a single `.avatar`: an `<img>` over a
`#FF5C39` fallback fill, 40px, with its status dot. Note prod's **Settings** avatar is the one that
matches the system fallback colour, so the navbar gradient is the invention and the navbar is what
should change.

**Acceptance criteria**

- [ ] One avatar component is used in the navbar, Settings, and anywhere else an account avatar
      appears.
- [ ] The fallback fill is the system `#FF5C39`; the gradient variant is removed.
- [ ] Fallback derivation is deterministic for a given account.
- [ ] Uploaded avatars render identically in both placements.
- [ ] Navbar avatar stays a ≥44px touch target on mobile (regression boundary).

---

## 4 · LOW — Featured market card carries a stray 27px margin on top of its own 14px gap

**Surface:** Featured markets card, mobile · **Viewports:** 390 · **Ref:** QA-04

The gap between the `Locks …` line and the first selection chip measures **41px** where the card's
own rhythm is `gap: 14px`. The extra 27px is an explicit `margin-top: 27px` on `._featuredChips_`,
added on top of the flex gap. The card renders **341px** tall.

**Expected** — the reference's `.featuredMarketCard` carries the same `min-height: 250px` and the
same `gap: 14px`, and renders **251px**: it hugs its content. The `min-height` floor is not the
cause; the stray margin is.

**Acceptance criteria**

- [ ] `._featuredChips_` has no `margin-top`; spacing comes from the card's `gap`.
- [ ] Card height tracks its content rather than sitting ~90px above it.
- [ ] Checked with 1-line, 2-line and 3-line titles, and with chip rows that wrap to 1, 2 and 3 rows.
- [ ] `min-height: 250px` is retained so short cards in a rail stay even (regression boundary).

---
