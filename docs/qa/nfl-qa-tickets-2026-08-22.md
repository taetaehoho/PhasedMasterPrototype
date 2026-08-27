# NFL markets — QA tickets

22 Aug 2026 · staging `staging.dz5dibwhdwdy4.amplifyapp.com/nfl` at **1512 / 768 / 390**, plus 1440 and 1920 for the shell ·
reference: prototype **phase 6** · signed in.

**14 findings** — 2 P1, 6 P2, 6 P3 — plus **6 open questions**. Values are `getComputedStyle` and `getBoundingClientRect` readings
taken through a same-origin iframe harness at true viewport size, on both builds where a value exists on both.

**Read Q1 first.** No price resolved anywhere and no recognisable quote request was observed on the channels instrumented, which
blocks a large part of the coverage below. It is a question rather than a ticket because Aidan's 21 Aug Slack note says the demo MM
cannot quote credit-funded bets and this account has credits.

Findings were re-reviewed adversarially against `DESIGN_SYSTEM_NOTES.md`, `docs/handoff/shared-components.md`,
`feature-requirements.md` and `route-state-matrix.md` before publication; four overstatements and one fabricated statistic were
corrected, and the corrections are recorded in the tickets they belong to.

Companion review document: `nfl-visual-qa-2026-08-22.html` — every ticket there carries a side-by-side capture.

---

### NFL-1 — At 390 the market card keeps all four columns behind a horizontal scroll — Total is 0px visible

**P1** · View all matchups · 390

**Problem.** The reference collapses the market card to the **winner pair only** below 900px: `min-width: 0`,
wrap `overflow: visible`, and Spread, Total and *More picks* set to `display: none`. Staging keeps the
four-track grid and holds it open with an explicit `min-width: 620px` inside an `overflow-x: auto` wrap.
Measured inside the 358px card at 390 (wrap spans x16–374):

| Cell | x range | Visible |
|---|---|---|
| Team | 32–193 | 161 / 161 full |
| Winner | 201–335 | 134 / 134 full |
| Spread | 343–478 | 31 / 135 |
| Total | 486–620 | 0 / 135 |

`.marketTableWrap::before` and `::after` both compute `content: none`, so **no feathered edge
is painted** either — the only cue that two more markets exist is a 31px sliver of the Spread pill at the card edge, on
all 12 games in the list.

**At 768 there is no scroll.** The four tracks resolve to 194.29 / 161.91 / 161.91 / 161.91 in a 704px card and
fit exactly; the defect there is milder — three price cells at 162px where the reference shows one winner pick per team.

**The contract already settled this.** `feature-requirements.md:181`: *“On mobile the matchup
market card carries the **winner only**. Three price columns need a 620px floor, which put the card behind a sideways
scroll and a feathered edge; two columns fit the page. Spread, total and everything else are one tap away on the event page, which
the whole card already opens.”* Staging is sitting in the exact state that line records as retired — without even the
feather. (`DESIGN_SYSTEM_NOTES.md` still carries the older “620px floor below 721px” wording; that is the
stale line, so this is an intra-contract conflict rather than the prototype overruling the docs.)

**Expected.** Below 900px the market card carries the winner pair only, full width, with no `min-width` floor and no horizontal
scroll. *More picks* is hidden; the card itself is the route to spread and total.

**Acceptance criteria**

- [ ] Below 900px the market card renders the winner pair only, full width
- [ ] No `min-width` floor on `.marketTable` below 900px and the wrap does not scroll
- [ ] *More picks* is hidden below 900px, matching the reference
- [ ] Verified at 390 and 768; no cell is partially clipped at either width
- [ ] **Regression:** the four-track grid above 900px is unchanged

---

### NFL-2 — Sports slip legs render through the Culture Yes/No row — a spread pick reads “No”

**P1** · Slip · 1512

**Problem.** Every leg carries `_ticketRow _ticketRowCulture` and `_ticketCopy _ticketCopyCulture` — the binary
Yes/No variant built for Culture markets. Observed directly on two picks taken from NFL controls: a moneyline pick renders
**“Packers” / “Yes”**, a spread pick renders **“Packers +6” / “No”**.
On the spread that is not merely meaningless — *No* under a selection the customer just took reads as the opposite side of
the bet. Both the class names and the rendered text are staging-only readings, so this cannot be a fixture or feed difference.

| | Staging | Prototype |
|---|---|---|
| Event grouping | absent | CIN @ BAL · Thu, Sep 10 • 7:15pm |
| Leading mark | absent | tricode chip CIN |
| Selection | Packers +6 | Bengals -2.5 |
| Second line | No | Spread — the market name |
| Leg multiplier | _ticketMultiplier empty | 1.91x |
| Header action | close only | Clear all |

**Expected.** Sports legs render through the sports ticket row: leading mark, selection label, market name (Winner / Spread / Total points) and
multiplier, grouped under one event header per game. No Yes/No side appears on a sports leg at any viewport.

**Acceptance criteria**

- [ ] Sports legs use the sports ticket row, not `_ticketRowCulture`
- [ ] No Yes/No side is printed on a sports leg at any viewport
- [ ] Each leg shows the leading mark, selection label, market name and multiplier
- [ ] Legs from the same game group under one event header carrying matchup and kickoff
- [ ] Slip header carries *Clear all*
- [ ] **Regression:** Culture legs are unchanged

---

### NFL-3 — Event page reserves no slip column, so the fixed drawer lands on the market table

**P2** · Event page · 1512

**Problem.** The reference renders the event slip *inline*: `.sportsDetailLayout` is a grid of a 948px content column plus a
340px `aside` (948 + 340 + 24 gap = 1312, the full content width), so the slip has its own space and occludes nothing.
Staging renders no `aside` — `.matchupDetailPage` stays 1240px wide, spanning x136–1376 at 1512,
and the same `position: fixed` 360×480 drawer sits at x1128–1488, covering the rightmost **248px**
of the content column while the customer is picking from it.

The reservation is responsive in the reference, not a fixed 340: `DESIGN_SYSTEM_NOTES.md` describes a 320px slip
beside a 539px content column at 1024, so the acceptance below is written to the reference's width for each viewport rather than to
one number. Which markets fall under the drawer on the event page specifically was not measured — the geometry above is the
content column, and the lobby measurements in **NFL-4** are what quantify the occlusion.

**Expected.** The event page reserves a slip column at the width the reference uses for that viewport (340px at 1512, 320px at 1024) and the slip
renders inside it, so no page content sits underneath it at any desktop width.

**Acceptance criteria**

- [ ] The event page reserves a slip column at the reference width for each viewport
- [ ] The slip renders inside that column rather than as a fixed overlay
- [ ] No page content sits under the slip at 1024, 1440, 1512 or 1920
- [ ] Mobile still opens the bottom sheet
- [ ] **Regression:** slip contents and payload are identical inline and in the drawer

---

### NFL-4 — Picking from the lobby opens the full drawer over the slate; there is no collapsed launcher

**P2** · Lobby · 1512

**Problem.** `DESIGN_SYSTEM_NOTES.md`, decision 2026-08-06: *“Adding a pick from a lobby page leaves the desktop slip
collapsed to its launcher… The lobby is a browsing surface and expanding the drawer over the slate interrupts picking; the
event page, which renders its slip inline, already behaved this way. Once expanded the drawer stays expanded for later picks.”*

Reproduced from a clean state to rule out a stale drawer: on a fresh lobby load neither a slip nor any launcher element exists
in the DOM; one click on a lobby market button opens the 360×480 fixed drawer immediately. Staging has **no collapsed
launcher at all** — the reference's is a 144×64 fixed control reading `1 · Pick · 1.9x` — count badge and current
multiplier. (Note for the implementer: `shared-components.md` describes that launcher as badge and multiplier with
*“no spelled-out count beside the badge”*; the reference renders the word *Pick*. Build to the reference and
flag the wording if it matters.)

What the drawer covers, measured with it open at 1512:

| Element | x range | Under the drawer (x1128–1488) |
|---|---|---|
| All three featured cards | 703–1376 | 248px each |
| Right-hand pick of each card | 1043–1356 | 228 of 313px — 3 of the 6 featured picks |
| Market row · Total | 1076–1356 | 228 of 280px |
| Market row · Winner, Spread | 500–1068 | clear |

**Expected.** Adding a pick from the lobby leaves the slip collapsed to a launcher carrying the count badge and the current multiplier. The drawer
opens only on activation, and then stays expanded for later picks in the session.

**Acceptance criteria**

- [ ] Adding a pick from the lobby leaves the slip collapsed to its launcher
- [ ] A launcher exists on staging, matching the reference: count badge, the word *Pick*, and the current multiplier — no caret and no payout figure
- [ ] Once expanded by the customer, the drawer stays expanded for later picks in the same session
- [ ] In the collapsed state nothing in the featured rail or the market table is occluded
- [ ] Mobile still opens the bottom sheet

---

### NFL-5 — Content column is capped at 1440px while the nav follows the 1760px shell

**P2** · Lobby · event page · > 1440

**Problem.** `main` carries `max-width: 1440px`. The navigation correctly follows the shared shell — 1760px cap with
the gutter ramping to 100px — so the two agree at *exactly* 1440 and separate above it. The nav's inner edge — where the wordmark sits — stays on the shell gutter while page content walks inward, and the slate never uses the width the shell hands it.

| Viewport | Nav inner edge x | Content x | Drift | Content width | Reference |
|---|---|---|---|---|---|
| 1440 | 100 | 100 | 0 | 1240 | 1240 match |
| 1512 | 100 | 136 | 36px | 1240 | 1312 |
| 1920 | 180 | 340 | 160px | 1240 | 1560 |

Both shell tokens are already defined in staging (`--page-max: 1760px`, `--page-gutter: 100px`); the local cap on
`main` overrides them. `DESIGN_SYSTEM_NOTES.md`: *“The fixed nav and every page container share a 1760px
`--page-max` and one `--page-gutter` token… One shared shell means the nav matches whichever page is beneath
it at every width.”* That decision exists because the nav had previously detached from the content below it — which is
exactly what this reproduces, and it is invisible at the design width.

**Expected.** `main` consumes `--page-max` and `--page-gutter` instead of a local cap, so the content left edge
equals the nav wordmark left edge at every width and the slate widens to 1560px at 1920.

**Acceptance criteria**

- [ ] `main` uses `--page-max` and `--page-gutter` rather than a local 1440px cap
- [ ] Content left edge equals the nav wordmark left edge at 1440, 1512, 1760 and 1920
- [ ] Content width is 1312px at 1512 and 1560px at 1920
- [ ] Featured grid, matchup rail and market table take the extra width; nothing is centred at a narrower measure
- [ ] Checked on both the lobby and an event page

---

### NFL-6 — Desktop nav has no Markets parent and no market-group hairlines

**P2** · Navigation · 1512

**Problem.** Staging renders one flat row: `Home · Culture · Crypto · NFL · Contests · Mentions ·
Portfolio · Leaderboard · Docs`. The reference renders
`Home · Contests` then a bracketed market group `| Markets  NFL  Culture  Crypto  Mentions |`
then `Portfolio · Leaderboard`. NFL also sits ahead of Contests on staging, and the league is not grouped with the other
markets at all — a market category reads identically to an app destination.

This is the one place where the written contracts and the reference agree completely.
`DESIGN_SYSTEM_NOTES.md`: *“Phase 6 introduces the Markets parent.”*
`route-state-matrix.md`: *“Phase 6 begins the later Markets-parent navigation and its inline market categories, which
remain in the single desktop header row through every later league launch.”* The 21 Aug handoff fixes the order inside the group:
launched leagues first, then **Culture, Crypto, Mentions**.

**Scope note.** This is the app-wide shell, not the NFL page — it is filed here because Phase 6 is the launch
that introduces the parent, and because a flat row is what the contract explicitly rules out at this phase. Route availability and active
states are unaffected; this is presentation and order only.

**Expected.** A single desktop row of `Home · Contests`, a bracketed Markets group containing the launched league first then
Culture, Crypto, Mentions, then `Portfolio · Leaderboard`, with hairlines at the group boundaries.

**Acceptance criteria**

- [ ] Desktop nav renders the Markets parent with its inline market categories at Phase 6
- [ ] Group order is launched leagues first, then Culture, Crypto, Mentions
- [ ] Hairlines bracket the market group; non-market destinations sit outside them
- [ ] The row stays collision-free at 1440, 1512 and 1760; compact layouts keep category access in the menu
- [ ] Inventory gating removes a destination rather than leaving an inert label
- [ ] **Regression:** route availability and active states are unchanged

---

### NFL-7 — Event hero is a page-local scoreboard and renders no probability history

**P2** · Event page · 1512 · 390

**Problem.** The reference hero `.matchupDetailHero` measures 298px and holds a 72px `.matchupScoreboard--nfl` above a 180px
`.sportsProbabilityChart` (the remaining 46px is padding and gap, not measured separately). Staging renders
`header.nflDetailHero` at 158px, so no chart region is reserved in any state.

| | Staging | Prototype |
|---|---|---|
| Component | .nflDetailHero, differently named | .matchupDetailHero + .matchupScoreboard--nfl |
| Hero height @1512 | 158px | 298px |
| Probability history | no region reserved | .sportsProbabilityChart, 180px |
| Records · broadcast · weather | none rendered | 8-6 · 10-4 · Prime Video · 64°F |

The missing chart is the implementation half and is what this ticket is for. The absent records, broadcast and weather are plausibly a feed
gap on a preseason slate rather than a defect — that half is held in **Q3** rather than filed here.

A note on sourcing, because it is easy to over-cite: `shared-components.md` does define a shared
`MatchupHeader` contract, but the “a page-local title/action shell is not an allowed exception” sentence belongs to
the *SectionHeader* paragraph, not the matchup header, and does not carry here. The component-identity concern rests on the
`MatchupHeader` contract itself plus the reference; the probability history is the concretely missing piece.

**Expected.** The event hero renders the shared matchup-header component with its documented pregame anatomy, including the probability history in
its static pregame state.

**Acceptance criteria**

- [ ] The event hero renders through the shared matchup-header component rather than a page-local shell
- [ ] The probability history renders, static in pregame, with the documented endpoint-motion rules
- [ ] Reduced motion suppresses the endpoint signal
- [ ] Any part deliberately deferred is recorded in the Phase 0 inventory rather than forked locally

---

### NFL-8 — Mobile event page has no section tab row

**P3** · Event page · 390

**Problem.** Staging renders one continuous scroll — breadcrumb, hero, winner pair, markets, Rules — with no
`[role=tablist]` anywhere in the document at 390. The reference renders `nav.eventSectionTabs`: a 46px sticky row
carrying *Markets | Info | Chat*, with the hero above it.

`feature-requirements.md:160`: *“Mobile splits the event page into tabbed sections rather than one long
scroll: **Markets, Info, Chat** while the event is selectable pregame, then **My entries, Info, Chat** when a
submitted entry exists… Game markets and player props share Markets. Chat is last. The tab row sticks under the nav; the
scoreboard hero stays above it because it is the page's identity. Desktop keeps the single scroll.”*

One wrinkle for whoever builds it: the two contracts disagree on the tab set. `DESIGN_SYSTEM_NOTES.md` names four
(*Markets, Props, Chat and Info*), `feature-requirements.md` names three (*Markets, Info, Chat*), and the
reference renders three. Following the brief, the reference and `feature-requirements.md` agree, so build to three.

Held at P3 rather than higher because two of the three tabs have nothing behind them in this build — chat is not present and
props are out of scope for this pass — so today it would be a two-tab row over Markets and Rules. Re-raise when props, chat or
My entries render.

**Expected.** A shared tab row, built from the sections that actually exist, sticks under the nav with the hero above it.

**Acceptance criteria**

- [ ] Mobile event pages render the shared tab row, built from the sections that actually exist
- [ ] The row sticks under the nav; the hero stays above it
- [ ] Tabs are `flex: 1 1 0` with a 44px target and 14/20 labels, one shared bottom hairline and a 2px selected underline
- [ ] Arrow keys wrap, Home/End select first and last, one visible tabpanel at a time
- [ ] **Regression:** desktop keeps `display: contents` section wrappers and renders no tab row

---

### NFL-9 — Back-to-lobby control is a filled pill where the reference is a plain text link

**P3** · Event page breadcrumb · 390

**Problem.** | | Staging | Prototype |
|---|---|---|
| Control | 189×33 filled pill, radius 999px, padding 8px 14px | 152×44 text link, no fill, no radius, no padding |
| Type | Inter 14 w600 | Inter 14 w400 |
| Colour | #F5F7FA on #202228 | #A8B0BC, transparent |
| Row height | 33px | 44px |
| Share action in the row | absent | present, right-aligned |
| Copy | Back to NFL markets | Back to NFL markets match |

A filled pill in `--text-default` at w600 is the highest-contrast control on the page above the markets, which inverts the
hierarchy — a way back should not out-shout the thing you came to do.

The row is also 11px shorter than the reference's. Stated as a difference, not a rule violation: the system's 44px minimum is
scoped to *“Tab, segmented-control, and filter-pill shells… inside the `@media (max-width: 720px)` block
only”*, and a breadcrumb link is not one of those families. The reference nonetheless lands on 44px.

**Expected.** A plain text link in the muted role — no fill, no pill radius, regular weight — in a row matching the reference's 44px,
with the share action alongside it.

**Acceptance criteria**

- [ ] Breadcrumb is a plain text link in the muted text role, no fill and no pill radius
- [ ] Row height matches the reference at 390 with a comfortable tap target
- [ ] Copy stays *Back to NFL markets*
- [ ] Share action is present on the right of the breadcrumb row, or its absence is confirmed as scoped out
- [ ] Desktop breadcrumb treatment follows the same decision

---

### NFL-10 — Long team names are clipped in the mobile featured rail

**P3** · Featured matchups · 390

**Problem.** `.compactGame__teamCopy strong` is `overflow: hidden` with `text-overflow: clip` in a box sized to
the available track, so **Buccaneers** renders 76px of glyphs in a 67px box and is cut with no ellipsis. Measured within
staging alone — `scrollWidth 76 / clientWidth 67` — so the pass's cross-build font caveat does not apply here.
The reference declares `overflow: visible` on the same element and cannot clip.

Scope is narrow and worth stating honestly: every other name measured on the pass fits with room to spare (Bengals 51, Patriots
49, Eagles 42, Chiefs 41, Bears 37 against the 67px box). Two clubs carry a 10-character nickname — Buccaneers and Commanders
— with Cardinals at 9 a third candidate.

**Expected.** No team name is clipped at 390. If a name must shorten, it truncates with an ellipsis rather than a hard clip.

**Acceptance criteria**

- [ ] No team name is clipped at 390 on the featured rail; verified with Buccaneers, Commanders and Cardinals
- [ ] If a name must truncate, it truncates with an ellipsis, never a hard clip
- [ ] The name track is allowed to size to its content as in the reference
- [ ] Checked at 320px width as well as 390

---

### NFL-11 — Featured matchup card runs 10px taller than the reference

**P3** · Featured matchups · 1512

**Problem.** `.compactGame__picks` carries `margin: 10px 0px 0px`, which the reference does not have; its 12px top padding is
already the designed separation, so the margin is purely additive.

| | Staging | Prototype |
|---|---|---|
| picks margin-top | 10px | 0 |
| Card height | 148px | 138px |
| Three-card rail | 468px | 438px |
| Card padding / radius / surface | 20px / 24px / #111215 | 20px / 24px / #111215 match |
| Picks grid | 2 cols, 8px gap, 12px top padding | 2 cols, 8px gap, 12px top padding match |
| Pick button height | 52px | 52px match |

The margin is the entire delta, and the content difference between the two fixtures does not explain it: subtracting the equal parts
leaves a residual head block of `148 − 20 − 10 − 12 − 52 − 20 = 34` on staging and
`138 − 0 − 12 − 52 − 40 = 34` on the prototype. Identical — so the reference's extra record line
is not driving the height. Three cards at +10px each accounts for the whole 30px the rail has grown; the combo card beside it ends up the same height, which is
consistent with a stretched grid sibling though the stretch itself was not verified.

**Expected.** `.compactGame__picks` carries no top margin; the card measures 138px and the three-card rail 438px at 1512.

**Acceptance criteria**

- [ ] `.compactGame__picks` has no top margin; its 12px top padding is the only separation
- [ ] Card measures 138px and the three-card rail 438px at 1512
- [ ] Card padding, radius, surface and pick geometry are unchanged

---

### NFL-12 — Mobile pages start 16px lower than the shell contract

**P3** · Lobby · 390 · 768

**Problem.** `main` uses `padding-top: 80px` at both 768 and 390 against a 64px fixed header, where the reference uses 64px
— flush under the nav, per `shared-components.md`: *“Mobile pages start flush under the nav and take their
breath from the first element instead.”*

| Viewport | Staging main padding | Prototype |
|---|---|---|
| 1512 | 84px 100px 80px | 84px 100px 80px match |
| 768 | 80px 16px 120px | 64px 16px 120px |
| 390 | 80px 16px 120px | 64px 16px 32px |

Readings exist at 390, 768 and 1512 only, so the width at which staging switches to its mobile value was not established. Desktop measures
84px on both, which is the contract's nav height + 20px — though staging reaches it without defining
`--nav-height` or `--nav-to-content-gap`, so the agreement is arithmetic rather than shared tokens.

Bottom padding at 390 also differs, 120px against 32px. That may be deliberate clearance for the mobile slip trigger, so it is
worth confirming rather than matching blindly.

**Expected.** `main` padding-top equals the header height on mobile; desktop keeps header height + 20px, ideally through the shared tokens.

**Acceptance criteria**

- [ ] `main` padding-top equals the nav height at 390 and 768
- [ ] Desktop stays at nav height + 20px
- [ ] The values come from `--nav-height` and `--nav-to-content-gap` rather than literals
- [ ] Bottom padding at 390 is either 32px or documented as slip-trigger clearance

---

### NFL-13 — Three single-value drifts in the lobby: heading tracking, combo padding, and an inline SVG icon

**P3** · Featured matchups · combo card · 1512

**Problem.** Three independent readings on the same surface. Grouped only because each is a one-value fix with the same owner — not a shared
root cause.

| | Staging | Prototype |
|---|---|---|
| Section h2 letter-spacing | -0.2px | -0.4px |
| Section h2 size / lh / weight / family | 20 / 28 / 500 / Steradian | 20 / 28 / 500 / Steradian match |
| Card h3 letter-spacing | -0.4px | -0.4px match |
| Combo card padding · 1512 | 20px | 24px |
| Add-button glyph | inline 24×24 | 24×24 |
| Add-button geometry | 56×56, radius 50%, #F5F7FA | 56×56, radius 50%, #F5F7FA match |

**(a)** Declared values on both builds, so the pass's font caveat does not apply. The drift is specific to the section-heading
role — the card title is correct at `-0.4px`. No written contract fixes tracking, so this rests on the reference alone.
**(b)** Only the desktop step was measured; combo-card padding at 768 and 390 was not read on either build.
`shared-components.md` keeps the combo card as one shared implementation:
*“Do not fork combo-card markup or introduce a Markets-specific full-width CTA, proof row, typography scale, spacing model, or
interaction treatment.”*
**(c)** `DESIGN_SYSTEM_NOTES.md` is explicit: *“No decorative card shadows, third-party icon packages,
inline SVG UI icons, or unapproved UI-state colors are used.”* The reference serves the same glyph through an
`<img>` rather than inline markup; whether that file is the approved Icon Library export was not verified from here.

**Expected.** Section headings at `-0.4px`; combo card padding 24px at desktop; the add glyph served from the approved Icon Library asset
rather than inline SVG.

**Acceptance criteria**

- [ ] Section headings use `-0.4px` tracking at 20/28
- [ ] Combo card padding is 24px at desktop, and its responsive steps match the reference at 768 and 390
- [ ] The add glyph is served as an image from the approved Icon Library export, not inline SVG
- [ ] Add button stays 56×56 with a 50% radius and the `#F5F7FA` fill

---

### NFL-14 — Busy and skeleton states: 79 price placeholders animate under reduced motion, and the busy submit makes no announcement

**P2** · Lobby · slip · All viewports

**Problem.** Three readings in the same async-busy family, all observable today precisely because the build is stuck in it (see **Q1**).

**(a) Reduced motion does not reach the price placeholders.**
`.marketButton__quoteSkeleton` runs `nflSkeletonPulse 1.4s infinite` and appears in *no*
`@media (prefers-reduced-motion: reduce)` rule — checked by walking every rule in the document. Sibling skeleton classes
*are* covered (`_quoteSkeleton`, `_ticketQuoteSkeleton`, `.nflSkeleton__headline` and four more),
so this is one class missed rather than a missing feature. On the lobby that is **79 elements pulsing indefinitely** for a
customer who has asked the platform to stop moving.

**(b) The busy submit makes no polite announcement.** `shared-components.md`:
*“`repricing` and `submitting` show their spinner inside the submit button… `aria-busy`
does not announce, so both states also render a visually hidden `role="status" aria-live="polite"` region
next to the button.”* The button has no sibling status region. The document does carry **81**
`role="status"` nodes — every one of them a skeleton, every one of them **empty**, none with
`aria-live`. So a screen-reader customer gets no announcement now, and 81 potential announcements the moment prices resolve.

**(c) The busy cursor is `not-allowed` where the contract says `progress`.** Same paragraph:
*“the treatment is unchanged — same fill, same label colour — with `cursor: progress`, because the action
is in flight rather than refused.”*

| | Staging | Contract |
|---|---|---|
| Submit disabled while busy | true | true correct — no keyboard double-submit |
| Busy cursor | not-allowed | progress |
| Polite live region beside submit | absent | required |
| role="status" nodes on the page | 81, all empty | one, carrying the announcement |
| Reduced-motion rule for the price skeleton | none | suppressed like its siblings |

**Expected.** Price placeholders stop animating under `prefers-reduced-motion: reduce`; the busy submit carries one visually hidden
`role="status" aria-live="polite"` region and a `progress` cursor; skeletons do not each claim a live region.

**Acceptance criteria**

- [ ] `.marketButton__quoteSkeleton` is covered by the reduced-motion rule alongside its sibling skeleton classes
- [ ] Under `prefers-reduced-motion: reduce` no skeleton on the lobby or in the slip animates
- [ ] The busy submit renders one visually hidden `role="status" aria-live="polite"` region carrying the state
- [ ] Skeleton placeholders do not carry `role="status"`; a resolving price does not fire dozens of announcements
- [ ] Busy cursor is `progress`, not `not-allowed`
- [ ] **Regression:** the submit stays `disabled` while busy — that half is already correct

---

### Q1 — No price resolved anywhere, and no quote request was observed on any channel

**Question** · open question

**Observed.** This is the largest thing in the pass and it is deliberately not a ticket, because Aidan's 21 Aug Slack note says the demo MM
*“is not the canonical staging vault so it CANNOT QUOTE BETS MADE VIA CREDITS”* and this account has bonus credits.
(That is the note, not a handoff document — none of the four contracts mentions the demo MM.)
Exactly what was seen, and nothing more:

- **Four fresh loads at 1512.** Every price slot stayed skeleton each time — 79 skeleton elements, zero strings
matching a multiplier, on every load.

- **One 500ms poll over 37.7s** recorded no state transition after the initial paint. The repeated evidence across the
other three loads is the skeleton and multiplier counts, not a second poll.

- **A clean network capture** — recording started before navigation, then the page reloaded — returned 13
requests: four paginated `/v1/markets?market_type=sports&trading_channel=rfq` calls and balance polls. Worth noting what
that query string says: the markets listing is itself fetched on the RFQ trading channel, so the client is talking to the quoting side
— it just never asks it for a price.

- **In-page instrumentation** of `fetch`, `XMLHttpRequest` and `WebSocket`, then a pick
removed and re-added over an 8s window while the submit read *Updating quote…*: **zero WebSocket constructions**,
35 fetches across exactly six paths (`available_balance`, `available_app_token_balance`,
`deposit_match_opportunities`, `markets`, `fees`, analytics `/record/`) and two XHRs, both
`POST /track/`. Nothing that reads as a price request.

**Limits.** This shows the client issued no recognisable price request on the channels
instrumented — `fetch`, `XMLHttpRequest` and `WebSocket` — inside a 37.7s poll and an 8s spy
window. It is not “every channel”: `EventSource`/SSE and `sendBeacon` were not wrapped, and a socket
opened at page boot, before the spy was installed, would not have been seen. All counts were taken at 1512.

**The question.** Should the demo MM be quoting for this account, or is the credit balance
the reason? Separately, and regardless of the answer: the slip's terminal state today is an indefinite *Updating quote…*
with no timeout, retry or error. `shared-components.md` already defines the `price-unavailable` provider state with
a retryable flag and a *“retry or view alternatives”* recovery; nothing in staging reaches it.

---

### Q2 — Suspended selectors — the treatment has no rules in the NFL stylesheet

**Question** · open question

**Observed.** The prototype's stylesheet carries `.marketButton--locked` and
`.marketButton--locked .libraryIcon`. Staging's NFL stylesheet has no rule matching lock or suspended for
`.marketButton`, and no `LibraryIcon` usage. Neither build could be driven into the state during the pass, so the
*rendered* treatment was not observed on either side — this is a rule inventory, not a reproduction.

**Why it matters.** Aidan's 21 Aug Slack note — not one of the contract documents — says the listing engine job runs
*“once every 10 minutes”* and that if a line has drifted it *“will lock bets on the existing markets, and open
the new lines for quotes”*,
so suspended markets should appear in the lobby routinely. Note the vocabulary: `shared-components.md` reserves
*“Locked is not a selector state (decision 2026-08-04): slip conflicts surface in the slip's cannot-combine flow, not on the
buttons”* — the state wanted here is **suspended**, which
*“replaces its label and multiplier with the Icon Library `LockSimple` mark at 16px in
`text/disabled`”* and carries `suspendedReason` through `title` and
`aria-label`.

**The question.** When a line drifts, does the old market stay listed with a suspended
selector, or is it dropped from the list? If it stays, the treatment is missing today — and a way to force the state would let us
test it.

---

### Q3 — Records, broadcast and weather are absent — feed gap or implementation?

**Question** · open question

**Observed.** The reference carries a W-L record under every team name in three
places — the featured rail, the market table and the event hero — plus broadcast (*Prime Video*, *CBS*,
*FOX*) and weather (*64°F*) on the event page. Staging renders none of them.

**Why it is a question.** The two builds are on different slates entirely: staging reads
`Fri, Aug 21 • Preseason` while `DESIGN_SYSTEM_NOTES.md` fixes the prototype's slate as
*“week 1: 16 games, all 32 clubs, no byes.”* Missing records and broadcast on preseason fixtures is what a feed gap
looks like, so filing it as a defect would be wrong.

**One part is implementation.** Staging renders the game *date* inside its own
`.matchupColumnLabel__tv` element — the slot whose name and position correspond to the broadcaster in the reference
— so the column meta reads
`8pm   Fri, Aug 21` where the reference reads `7:15pm   Prime Video`.
`feature-requirements.md` treats that row as a pair: *“The card's kickoff time and broadcaster share a row with those
column headings.”* Whatever the answer on the data, the date should not be occupying the broadcaster slot.

---

### Q4 — Player props and the Games / Player props selector

**Question** · open question

**Observed.** The reference market list carries a *Games / Player props*
segmented control in the section header — a 46px header row against staging's 28px. Staging renders no control and no props
inventory.

**The question.** Recorded as known-absent on Aidan's note that
*“this first QA pass does not include player props”*, but worth confirming against the written scope, which runs the
other way: `feature-requirements.md` lists props inside Phase 6 (*“Support winner, spread, total, alt lines, player
props, and distinct game props”*), `route-state-matrix.md` puts NFL lobby and detail both at Phase 6, and
`DESIGN_SYSTEM_NOTES.md` treats *Games / Player props* as a live paired selector with its own mobile stacking rule. If
props are deferred, the docs should say so; if they are not, this is a gap rather than a known absence. Either way the header rhythm
wants re-measuring once the control lands.

---

### Q5 — Bonus-credits control is absent from the slip

**Question** · open question

**Observed.** The reference slip shows *Use bonus credits • $23 available*
with a toggle, and *Submit entry*, even at **zero picks with no quote at all** — so this is not gated behind a
resolved price. Staging's slip footer renders the quick adds, the amount field and the submit action, and no bonus control.

**The question.** The open variable looks like account state rather than the quote:
staging's header reads `$216.23` + *Add funds* where the reference reads *Claim deposit match*.
`shared-components.md` lists a bonus control inside the shipping slip for the balance, amount and bonus checks, so it should
appear whenever the account is bonus-eligible. Is this account eligible on staging?

---

### Q6 — Staging lists 12 games where the contract fixes the slate at 16

**Question** · open question

**Observed.** A fresh lobby load at 1512 renders **12**
`article.gameCard` elements. `DESIGN_SYSTEM_NOTES.md` is deliberate about the number:
*“The NFL slate is week 1: 16 games, all 32 clubs, no byes. It had been 15 games labelled week 5, which contradicted a phase named
'NFL market launch • Sep 9'…”*

**The question.** Almost certainly benign — staging is on a preseason card, where 12
games is a normal night, and the 16-game rule describes the week 1 launch slate. Flagged only because the listing engine is what produces
this list and nobody has confirmed the count is the one expected. Does the engine list every scheduled game, or is something filtering
four out?

---

## Investigated and dismissed

- **Team-coloured winner pair on mobile.** Written up first as an unapproved colour on an action surface. Driving the
reference into the same state killed it: the prototype fills its mobile winner pair with team identity colour too
(Bengals `rgb(251,79,20)`, Ravens `rgb(36,23,115)`) at the same 56px / 999px geometry as staging
(Packers `rgb(32,55,49)`, Broncos `rgb(251,79,20)`). Contrast was measured on staging only — 12.71 and 5.56, both passing; the prototype's pair was not contrast-measured, and its
Ravens navy is a much darker fill, so staging's ratios do not transfer to it. *Surfacing the conflict rather than hiding it:* `DESIGN_SYSTEM_NOTES.md` says team palette values are
*“limited to team tricode chips… not used for Longshot controls, statuses, selections, surfaces, or typography”*,
and both builds break that line. Following the brief, the reference wins and nothing is filed — but if the written rule is the one
you want, both builds need the change, not just staging.
- **1px difference in column-label height.** The *Winner / Spread / Total* labels measure 15px on staging and 14px on
the prototype at the same declared `12px / normal`. The cause is the reference, not the build: the prototype loads
*no Inter webfont at all* (`document.fonts` holds three Steradian faces) and falls through to the system face, while
staging loads a real Inter variable font. Staging is the more correct of the two. **This sets a limit for the whole pass:**
text metrics *between* these builds are not comparable to the pixel, so every cross-build type finding here is a declared-value
difference read from `getComputedStyle`. NFL-10 is the deliberate exception: it is a rendered-width finding, but both numbers
come from staging's own layout, so no cross-build metric is involved.
- **Missing focus rings on `.marketButton`.** Neither build has a `:focus-visible` rule for it, and
staging carries `.nflPrototype button:focus-visible, a:focus-visible, input:focus-visible`, which covers every
`button`, `a` and `input` on the surface — and the lobby game card, an `article` with
`role="link"` that the blanket rule would miss, has its own `.gameCard--interactive:focus-visible`. Not filed. *But not the whole story:* the reference also carries `.matchupColumnLabel--link`,
`.teamRow--link` and `.matchupLinkHeader` focus rules that staging lacks entirely. That may be a missing ring, or it
may be the fingerprint of interactive affordances the reference has and staging does not — staging uses a whole-card model
(`.gameCard--interactive`, `.compactGame--interactive`, both of which do carry focus rules). Recorded as open under
*could not be tested* rather than dismissed.
- **“NFL markets” vs “Sports markets” (the `srOnly` `h1`) — decided against the
reference.** The reference reads *Sports markets*; staging reads *NFL markets*. Staging was kept, on
`DESIGN_SYSTEM_NOTES.md`: *“The Sports label remains NFL-specific until a second league arrives in Phase 9”*
— reading the appendix build as having run ahead to its later cumulative state. Flagged rather than buried, because it is the one
place this pass overrode its own stated authority.
- **Fixture differences.** Different games, lines and combo copy — staging is on a preseason slate, the reference on
week 1. No finding rests on a fixture difference. Where the two cards carry different content the geometry is derived rather than compared
directly: see NFL-11, where padding, picks padding and button height are equal on both builds and the residual head block computes to 34px
on each, which is what rules out the reference's extra record line as the cause.
- **Two shell differences recorded rather than filed.** At 390 staging renders a 358×156 footer inside the content
column where the reference renders a full 390×1289 site footer — app-shell scope, and the reference's own footer contract sits
outside this surface. And in the market table the reference labels rows by city (*Cincinnati*, *Baltimore*) with tricode
spreads (*CIN -2.5*) where staging uses nicknames throughout (*Packers*, *Packers +6*). The nickname reading is
internally consistent and no contract fixes the choice, so it is a decision for the designer rather than a defect. Say the word and either
becomes a ticket.

## Verified correct — do not re-litigate

- Page gutter 100px desktop, 16px at 768 and 390 — matches on both builds
- Desktop top spacing 84px = 64px nav + 20px `--nav-to-content-gap`
- Section header row 52px, 24px internal gap, 16px from header to first content
- Section heading role Steradian 20/28 w500 (tracking aside — NFL-13)
- Combo card 24px radius, `#111215` surface, Steradian 24/30 title, Inter 16/22 `#A8B0BC` description
- Combo legs 12px grid gap, 16px indent, Inter 16/20; foot 24px top padding, 16px gap, 2px payout gap
- Combo add button 56×56, `radius 50%`, `#F5F7FA`
- Featured card 24px radius, 20px padding, `#111215`; 2-column picks grid, 8px gap
- Market selector 52px, `radius 999px`, `#16181C`; label Inter 14/20 w600, price Inter 12/16 w400 `#A8B0BC`
- Selected selector `#F5F7FA` fill with `#0C0C0E` label and price — identical on both
- Market table tracks `minmax(140px,1.2fr) repeat(3, minmax(110px,1fr))` with an 8px gap, above 900px
- Game card 16px radius, `#111215`, 20px inset
- Featured rail goes two-up at 721–900px with 360px cards, matching the tablet contract
- Mobile rail 320px cards, 16px gutter, horizontal scroll; combo card above the section heading
- Mobile winner pair 56px, 999px radius, team identity fills — matches the reference
- Breadcrumb copy is exactly *Back to NFL markets*; no internal route key leaks
- Event deep link works — `?game=26AUG21GBDEN` restores the matchup
- No horizontal page overflow at 390, 768, 1440, 1512 or 1920
- No broken or unloaded images on any surface tested
- Contrast passes AA everywhere measured: description 8.56, column label 6.42, price 8.13, selected label 18.21
- Keyboard focus visible on every control via the surface-wide `:focus-visible` rule
- Accessible names are good: add button *“Add Bear Down Combo to slip”*, selector *“Packers, price pending”* with `aria-pressed`, card `role="link"` + *“View Packers at Broncos”*
- The busy submit sets `disabled`, so the keyboard double-submit the 2026-08-07 fix targeted is not reachable
- Time and date formatting matches the reference convention — `8pm`, `11am`, `6:30pm`, `Sat, Aug 22`: lowercase meridiem, no leading zero, no `:00`

## Could not be tested

- **Every price-dependent state** — resolved multiplier, stake-to-payout line, price-changed, repricing, submit, and the whole `price-unavailable` recovery — blocked by **Q1**
- **The mobile slip was never opened.** Every slip reading here is at 1512; staging's sheet at 390 and 768 and the reference's bottom sheet were not measured, so NFL-3 and NFL-4 say nothing about mobile
- **Drawer occlusion measured at 1512 only.** The drawer is viewport-anchored while `main` is capped at 1440, so the overlap will differ across 900–1440 and was not read there
- **Suspended selectors** — no line drifted during the pass, so neither build was driven into the state (**Q2**)
- **Logged out** — the whole pass is signed in. The state matrix carries logged-out rows for pregame, live and final, with markets browsable until an auth gate; none of that was exercised
- **Keyboard walk** — focus rules and accessible names were read from the stylesheet and the accessibility tree; no key was pressed. Drawer focus lifecycle, Tab order and Enter/Space on the card links are unverified
- **Live and final scoreboards** — the slate was entirely pregame
- **Settled, voided and refunded entries** — no entry could be submitted without a quote
- **Player props, same-game parlay and share cards** — out of scope for this pass per the handoff (**Q4**)
- **Interactive affordance parity** — whether staging renders a clickable column label, team row and matchup header at all, or only the whole-card target, was not established (see the focus-ring note above)
- **The 721–900 band** was sampled at 768 only. Both builds carry the same `(max-width: 900px)` query so the behaviour should hold across the band, but the boundaries themselves were not probed
