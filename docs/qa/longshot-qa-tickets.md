# Longshot mobile — QA tickets

Six source tickets, grouped into **six work items** by root cause and owner. Two of the
original tickets have been re-scoped, and one has had its acceptance condition corrected —
see the notes on LS-2 and LS-4.

Reference throughout is the `marketspage-sports` prototype. Its README lists
*"8. Settings UI refresh"* as an open phase and its notes record that the phase-3 portfolio
*"frames the shipping portfolio prototype rather than redrawing it"* — so citations mean
"what we said we'd build", not "what shipped". Confirm intent with the owning designer
where the two disagree.

Production was measured live via a 410px iframe harness (computed styles), so component and
token values below are readings, not estimates. Values marked *screenshot* are pixel
measurements off the 2× captures (±2px). Caveat: the harness renders production's *desktop*
component tree at a narrow width — treat it as authoritative for tokens and component sizing,
and the iOS captures as authoritative for layout. The live account has no entries, so no
Portfolio defect state could be reproduced there.

---

### LS-1 — Entry sheet shows a page indicator for paging that doesn't work

**High** · Portfolio → entry detail sheet · mobile · Ref: VQA-01

The sheet renders a four-dot page indicator with the second dot elongated and active —
the standard iOS paging control, and an explicit promise of horizontal paging. Swiping
does nothing. The only route to an adjacent entry is dismiss → scroll → reopen.

This is the only finding in the set that is about *behaviour* rather than appearance, it's
on every entry detail view, and it fails silently — nothing explains why the swipe didn't
take, so the natural reading is a broken app rather than a missing feature.

**Expected** — one of:

- **A (preferred)** Horizontal swipe pages to the previous/next entry in the list's current
  sort order. Dots track position and the dot count reflects the real set size.
- **B (shippable today)** Remove the indicator. Costs a shortcut, stops the interface lying.

**Implementation note.** There's precedent to borrow rather than build: `.slipLegSwipe`
(`app/globals.css:1820–1861`), *"Two-step mobile removal, ported from the crypto module's
WindowSummary"*, already uses horizontal-direction locking with `touch-action: pan-y` so vertical
sheet scroll isn't hijacked, ships a `--hint` peek animation for discoverability, and gates
transitions behind `prefers-reduced-motion`. `scroll-snap-type: inline proximity`
(`app/globals.css:1134`) is the existing paging pattern.

**Blocked on one answer:** is the dot count dynamic or hard-coded at four, and what set do
the four represent — all entries, the current filter, or one market's entries? This changes
the acceptance criteria; get it before estimating.

**Acceptance criteria**

- [ ] Horizontal swipe on the sheet body pages to the adjacent entry, **or** the indicator is removed
- [ ] Dot count equals the real number of reachable entries; no hard-coded four
- [ ] Active dot tracks the entry actually shown, including after a page
- [ ] Vertical scroll within the sheet still works and is not hijacked by the horizontal handler
- [ ] Gesture is disabled or non-animated under `prefers-reduced-motion`
- [ ] Paging does not fire on a diagonal or ambiguous drag
- [ ] **Regression:** sheet dismiss-by-drag-down still works
- [ ] **Regression:** the "View chart" CTA still works mid-gesture and after a page
- [ ] VoiceOver announces position in set, and paging is reachable without the gesture

---

### LS-2 — Drive the settlement metric off lifecycle, not off the value

**Medium** · Portfolio list · contest / earnings entry cards · Ref: VQA-02

> ⚠️ **The source ticket's condition is wrong and should not be implemented literally.**
> "Remove the Won column if the user won $0" is the right outcome from the wrong test.

A resolved earnings-call contest entry renders `$2 Amount · 9/14 Score · 11/15 Position ·
$0 Won`, with no lifecycle label anywhere on the card. `$0` is therefore ambiguous between
*settled and lost*, *not settled yet*, and *voided/refunded* — three states with different
money consequences.

**Why not a `=== 0` test.** It breaks in three places:

| Case | Value test does | Should do |
|---|---|---|
| Voided entry | Hides the column → refund looks like a loss | Show `Refunded` |
| Win rounding to `$0.00` | Hides the column on a **winning** entry | Show `Won` |
| Unsettled entry | Conflates "not yet" with "nothing" | Show `Potential payout` |

**Expected** — the prototype already implements this, keyed on lifecycle
(`app/portfolio/local-audit.ts:35–38, 66–70`):

```js
const settlementMetric =
    lifecycle === "voided" ? { value: amount, label: "Refunded" }
  : lifecycle === "lost"   ? null
  : lifecycle === "won"    ? { value: wonPayout, label: "Won" }
  : { value: potentialPayout, label: "Potential payout" };

metrics: [ ..., ...(settlementMetric ? [settlementMetric] : []) ]
```

**Ship with a lifecycle label.** The card currently has no status indicator. Removing the
`Won` column without adding one makes the card *less* informative — the user loses the only
hint the entry finished. The prototype has the surface already:
`<em className="marketLifecycle marketLifecycle--{lifecycle}">` (`app/page.tsx:10118`).

**Acceptance criteria**

- [ ] Settlement metric is selected by `lifecycle`, not by comparing the payout to zero
- [ ] `lost` → metric omitted entirely (not zeroed, not greyed, not `—`)
- [ ] `voided` → `Refunded` with the stake amount
- [ ] `won` → `Won`, **including** a payout that rounds to `$0.00`
- [ ] `active` / unsettled → `Potential payout`
- [ ] A lifecycle label renders on the card in every settled state
- [ ] Stat row re-flows cleanly at 3 columns; first left-aligned, last right-aligned, no orphan gap
- [ ] **Regression:** won payouts still print in `--color-text-accent` (verified working today)
- [ ] **Before closing:** check the same lifecycle branch on the entry detail sheet

---

### LS-3 — Fix the incorrect-pick glyph: XCircle for incorrect, MinusCircle stays void

**Medium** · Streaks card + entry sheet · Ref: VQA-03

**Wrong shape for an incorrect pick.** The Streaks status pill pairs *"1st prediction
incorrect"* with a **circle-with-diagonal-slash**. That glyph is not in the product's
108-icon library at all, and its nearest neighbour in the system means something else:
`MinusCircle.svg` is what the entry card uses for **void**, tinted
`--color-warning-content` (`app/globals.css:5217`).

`longshot-icon-XCircle.svg` already exists, means exactly "incorrect", and is the direct
counterpart of the `CheckCircle` used for a correct pick (`app/page.tsx:10781`).

A user who has seen the void state elsewhere has been taught the slash/minus circle means
*"this didn't count, you got your money back."* Printing it next to "incorrect" tells them
the opposite of what happened.

**Acceptance criteria**

- [ ] Incorrect / lost uses `longshot-icon-XCircle.svg`
- [ ] `MinusCircle.svg` appears **only** on voided/refunded states, product-wide
- [ ] No slash/prohibit glyph ships anywhere; every status glyph comes from the icon library
- [ ] **Regression:** void states elsewhere in Portfolio still render MinusCircle in `--color-warning-content`
- [ ] **Before closing:** audit for other uses of the slash glyph

---

### LS-4 — Standardise portfolio identity marks and card head layout

**Medium** · Portfolio list · all card types · Ref: VQA-04, VQA-06

> Re-scoped: the source ticket said "inconsistent image sizes", but size is half of it —
> shape and head layout vary too, and they're one fix.

Scrolling one list passes through **three mark sizes and two shape languages**, plus
**three different head layouts**:

| Card type | Mark (est.) | Shape | Head layout | Stat cols |
|---|---|---|---|---|
| Crypto — BTC | ~48 × 48 | rounded sq | inline, centred | 3 |
| Market — CFTC | ~48 × 48 | **circle** | inline, title wraps beside | 3 |
| Earnings / contest | **~32 × 32** | rounded sq | **stacked, own row** | 4 |
| Multi-asset cluster | **~36 × 36** ea. | circles | inline, centred | 3 |
| Cluster, in sheet | **~24 × 24** ea. | circles | inline | — |

**Expected.** `.detailIdentity` is 56 × 56 / `--radius-16` at desktop, dropping to
**48 × 48 / `--radius-12`** below 900px (`app/globals.css:3706`, `8767`, `8864`) — and this is
**confirmed on production**: the live `moreDetailIdentity` component measures exactly
48 × 48 with `border-radius: 12px`. That is what makes the 32px earnings mark an
inconsistency rather than a difference of opinion. The
prototype notes further specify that earnings-call cards reuse *the same* `DetailIdentity`
branch as BTC/ETH/SOL (`DESIGN_SYSTEM_NOTES.md:76`) — if they share the component they
should share the size, and today they don't.

For head layout the notes say *"On mobile the entry card head stacks: identity on its own
row..."* (`DESIGN_SYSTEM_NOTES.md:100`), which points at the stacked variant — but that
sentence describes the crypto entry card specifically, so **which of the three to
standardise on is a designer call**, not something the spec settles.

**Open question for design:** is the smaller earnings/contest mark deliberate? A card whose
title runs three lines has a case for a lighter identity. No record of that decision exists
anywhere in the prototype or notes — if it is intended, it needs writing down, because right
now the only way to know is to measure.

**Acceptance criteria**

- [ ] Every portfolio identity mark is 48 × 48 / `--radius-12` at ≤900px, or a documented exception
- [ ] Multi-asset cluster has a specified size, and the same size in the list and the sheet
- [ ] Shape language is consistent — circle vs rounded-square is a rule, not per-card
- [ ] One head layout across all card types, chosen by design and recorded in the notes
- [ ] Stat columns align vertically from card to card down the list
- [ ] **Regression:** long titles (3+ lines) don't overlap or crowd the larger mark
- [ ] **Regression:** clusters of 1, 2 and 3 assets all fit the mark's footprint
- [ ] **Before closing:** check desktop (1512pt) and tablet (768pt)

---

### LS-5 — Drop the topic from the portfolio entry meta line

**Low** · Portfolio list · market entry cards · Ref: VQA-08

Market entries carry `Culture • 4 picks • Expected to resolve Aug 20`. Three problems in
one string:

1. **Miscategorised.** The market is *"Who will attend the inaugural CFTC Innovation
   Advisory Committee meeting?"* — a regulatory event. In the prototype registry `culture`
   covers Bieber, awards shows and AI launches (`app/portfolio/registry.ts:220–229`).
   "Culture" is wrong here on its own terms, not merely redundant.
2. **Buries the differentiator.** Two adjacent cards have byte-identical titles; the only
   thing separating them is `4 picks` vs `6 picks` — sitting in *second* position, behind the
   least useful token on the line.
3. **Costs a line.** On both cards the string wraps to three lines with **"20" orphaned on
   the third**. Dropping `Culture • ` should recover it.

Topic already has a home: `.marketTopicTag`, an icon chip used on market and collection
cards (`app/page.tsx:9020`). `.detailDeadline` carries deadline metadata only
(`app/globals.css:4134`).

**Acceptance criteria**

- [ ] Topic/category no longer appears in the portfolio entry meta line
- [ ] Pick count leads the line
- [ ] Meta line fits two lines at 414pt for the longest current title; no orphaned date fragment
- [ ] **If the topic is still wanted:** it renders as a `.marketTopicTag` chip, not bare text
- [ ] **Separate follow-up (data, not UI):** CFTC markets are categorised as "Culture" upstream — raise with whoever owns market categorisation

---

### LS-6 — Open mobile drawer must cover the slip bar

**Medium** · Global nav · expanded mobile drawer · Ref: VQA-11

With the drawer open, the collapsed slip bar stays painted **on top of it**, pinned to the
bottom of the viewport. The drawer is a full-height surface — it takes the whole screen
below the nav, swaps the hamburger for an ×, and shows only the six destinations. A second
interactive layer sitting over it, in the thumb zone, competes for the same taps and
belongs to a surface the user has visually dismissed.

**The reference specifies the opposite of what shipped.** The prototype stacks these
deliberately, and in the other order:

- `.mobileDrawer` — `z-index: 150`, commented *"Product navigation must cover
  prototype-only demo controls as well as page content"* (`app/globals.css:2168–2172`)
- `.mobileSlipBar` — `z-index: 70` (`app/globals.css:2352–2358`)

150 was chosen to clear even `.sportsDemoControls` at 140 (`app/globals.css:5459`), so
covering a 70 was never in question. Production inverts the pair.

**Acceptance criteria**

- [ ] While the mobile drawer is open, the slip bar is not visible
- [ ] The slip bar returns unchanged on drawer close — stacking only, no state change
- [ ] No tap target below the drawer's own content responds while the drawer is open
- [ ] Same behaviour for the collapsed slip and any expanded slip state

**Evidence note:** behaviour is read off the capture. Production was unreachable from the
review session, so production's own z-index values were not measured; the reference side is
source-exact.

---

## Not tracked as work

Notes rather than tickets, unless the team wants them logged.

- **Region-restriction banner** — present in every capture. Separate geo/account state, out
  of scope, not a defect. Flagged only because it means these captures come from a
  restricted session and some surfaces may render degraded.
- **LS-1 wants a hands-on confirmation** before it's filed as a bug rather than a feature
  request. No interaction was performed on any surface — it rests on the reported behaviour
  plus the visible indicator.
