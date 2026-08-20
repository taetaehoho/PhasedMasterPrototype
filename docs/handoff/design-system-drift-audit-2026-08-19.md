# Design-system and documentation drift audit — 2026-08-19

Scope: token, motion, and component drift between the documentation set and the implementation. Report only; no code or documentation was changed by this audit.

Every finding below was verified against the working tree at the 2026-08-19 handoff boundary. Line numbers are live as of that read. Candidate findings that did not reproduce on a second pass were dropped and are not listed.

## Why the drift sits where it does

The documentation set is unusually well guarded in some places and not guarded at all in others, and the drift maps almost exactly onto the gaps.

| Document | Automated coverage | Assessment |
| --- | --- | --- |
| `docs/handoff/component-index.md` | 27 assertions in `tests/handoff-docs.test.mjs`, 3 in `tests/rendered-html.test.mjs`, plus the per-phase card reconciliation at `tests/rendered-html.test.mjs:2286` | Strong for card titles and specimen symbols. Blind to Phase 0, to column-5 fixture constants, and to phase ranges. |
| `docs/handoff/shared-components.md` | 7 phrase-presence assertions plus 3 in `rendered-html` | None of its ~15 TypeScript prop/type blocks is compared against code. |
| `docs/component-state-manifest.md` | 7 phrase-presence assertions plus 1 lower-bound check | Per-phase state lists are unchecked. |
| `DESIGN_SYSTEM_NOTES.md` | **3 assertions total** — `tests/handoff-docs.test.mjs:58`, `:68`, `:384` | A 157-line, 35 KB decision log with three phrase checks. Effectively unguarded. |
| `public/leaderboard/css/tokens.css` | **0** | Asserted nowhere. `scripts/check-typography.mjs:8` explicitly skips token files and never walks `public/leaderboard/`. |

`DESIGN_SYSTEM_NOTES.md` is the source of most of the motion drift below, and that follows directly from the table rather than being a coincidence.

---

## 1 · Broken token references — live visual defects

These are not documentation problems. They are `var()` references to custom properties defined in no token layer, in no stylesheet, and nowhere in the tree. An undefined `var()` with no fallback is invalid-at-computed-value-time, so the declaration falls back to the inherited or initial value. Each of these renders wrong today.

### 1.1 · HIGH — `--color-border-strong` is undefined; 13 references, 8 of them focus rings

`grep -rn '^\s*--color-border-strong\s*:' app/ public/` returns nothing. The canonical name is `--border-strong` (`app/design-tokens.css:88`); the `--color-`-prefixed form does not exist in any layer.

Because `outline: 2px solid var(--undefined)` invalidates the whole shorthand, `outline-style` resolves to `none` — these eight controls paint **no focus ring at all**:

- `app/globals.css:9520`
- `app/globals.css:12191` — `.portfolioViewer__xLink`
- `app/globals.css:12201` — `.portfolioViewer__stat`
- `app/globals.css:12363` — `.accountAddress`
- `app/globals.css:12515` — `.transactionFilters button`
- `app/globals.css:12519` — `.transactionRange__trigger`
- `app/globals.css:12583` — `.transactionDetail__copyInline`
- `app/globals.css:13171`

The remaining five lose a border or background instead: `app/globals.css:404`, `:1553`, `:6111`, `:6914`, `:7320`.

This contradicts two documents that state the behaviour is verified:

- `docs/handoff/accessibility-verification.md:76` — "Confirm focus is always visible and is not hidden beneath a sticky launcher, sheet footer, or demo control."
- `docs/handoff/visual-regression-matrix.md:104` — "Focus-visible remains discernible and the dialog focus loop excludes CSS-hidden controls."

Four of the eight are Portfolio and Transaction-history surfaces, both named in that visual-regression line.

**Resolution:** point the eight focus rules at `--color-border-focus` (the token `DESIGN_SYSTEM_NOTES.md:126` designates for exactly this purpose) and the five structural rules at `--border-strong`.

### 1.2 · HIGH — `--color-border-subtle` is undefined; 20 borders silently absent

Same failure mode: `border: 1px solid var(--color-border-subtle)` unsets all border longhands, so `border-style` resolves to `none`. The canonical name is `--border-subtle` (`app/design-tokens.css:87`).

`app/globals.css:4900, 6035, 6049, 6119, 6958, 6967, 6968, 7064, 7079, 7219, 7250, 7255, 7302, 7346, 8407, 11804, 12222, 12476, 12522, 12534`

**Resolution:** rename to `--border-subtle`, or add `--color-border-subtle` and `--color-border-strong` aliases to all three token layers.

### 1.3 · HIGH — `--radius-20` is undefined; 11 surfaces render square

The radius scale is 4 / 8 / 12 / 16 / 24 / 32 plus a 999 pill (`app/design-tokens.css:196-202`). There is no 20. With no fallback, `border-radius` resolves to `0`.

`app/globals.css:5674, 5730, 5871, 5930, 6026, 6115, 6279, 6372, 7265, 7482, 7499` — slip scenario tables, portfolio audit panes, focused-review panels, entries category comparison, recent-winners error, `.phaseScoreboard`, `.phasePropRow`.

**Resolution:** either add `--radius-20: 20px` to the scale in all three layers (eleven uses suggests it is a real value someone intended), or retarget to `--radius-24`.

### 1.4 · MEDIUM — Six further phantom tokens

| Token | References | Effect |
| --- | --- | --- |
| `--color-positive-content` | `app/globals.css:448, 7227` (no fallback), `:5601, 6059` (mismatched fallbacks — `--color-text-primary` vs `--color-text-secondary`) | Success and indexed states lose their colour. There is no `positive` family in the palette; the nearest real token is `--color-accent-default` (`app/design-tokens.css:47`). |
| `--color-positive-bg` | `app/globals.css:5601` | — |
| `--color-warning-border` | `app/globals.css:7228` — `.searchCoverageStatus--missing` | Border colour falls back to `currentColor`. |
| `--color-background` | `app/globals.css:5185` — `.entryCard__mark--void` | `color` is inherited, so the void glyph inherits light text on a `#ffb516` disc instead of the intended inverse. Intended token is `--color-text-inverse`. |
| `--shadow-sheet` | `app/globals.css:5177` — `.entryCard__recalculatedTooltip` | A floating tooltip renders with no shadow. |
| `--r-16` | `public/portfolio/index.html:124` | Radius 0. Portfolio defines `--r-sm/-md/-lg/-pill`; almost certainly meant `--r-md`. |

Low-risk phantoms where the fallback is consistent at every site and therefore always applies: `--motion-panel` (240ms — `app/globals.css:1471, 1491, 4337`), `--motion-label` (150ms — `app/globals.css:10948`, `public/leaderboard/css/app.css:3340`), `--radius-full` (999px, twice). These still deserve real definitions.

### 1.5 · MEDIUM — `npm run lint` currently fails on the repo's own typography guard

`node scripts/check-typography.mjs` reports 16 violations of the even-integer type rule:

`app/globals.css:4347, 4353, 4399, 4510, 7248, 7256, 8406, 11741, 11743, 11748, 11794, 11795, 11806, 11914, 12203` and `public/portfolio/index.html:1344` — 9px, 11px and 13px sizes.

The two 9px rules (`app/globals.css:11794, 11795`) also breach `DESIGN_SYSTEM_NOTES.md:38`, which sets a 12/16 floor for product copy with three named exclusions, none of which covers them.

Note the guard's own blind spot: `scripts/check-typography.mjs:8` skips the token files, so `--type-desktop-contest-title-font-size: 28.08px` (`app/design-tokens.css:273`) and `--type-desktop-display-hero-emphasis-font-size: 96.3px` (`:255`) are invisible to it. Both are currently orphans, so there is no rendered impact today.

---

## 2 · Token-layer divergence

There are five token layers, not the three the documentation implies:

1. `app/design-tokens.css` (434 properties) — canonical
2. `app/crypto/full/styles/tokens.css` (430) — imported by `app/crypto/full/main.jsx:4`
3. `public/leaderboard/css/tokens.css` (429)
4. `public/portfolio/index.html:54-89` — 33 canonical names redefined inline
5. `app/crypto/full/styles/global.css:4-29` — a 22-name `--bg-*` / `--text-*` / `--accent-*` bridge layer

### 2.1 · HIGH — Nothing keeps the layers in sync

The only parity assertions that exist are `tests/handoff-docs.test.mjs:56-57` (`--page-max`) and `:66-67` (`--color-border-focus`) — 2 of 434 properties, app and crypto only. `public/leaderboard/css/tokens.css` is asserted nowhere. No diff or codegen script exists.

The layers have already diverged on four properties:

| Property | app | crypto | leaderboard | portfolio |
| --- | --- | --- | --- | --- |
| `--color-action-primary-text` | `#f5f7fa` (`design-tokens.css:33`) | `#ffffff` (`:33`) | `#ffffff` (`:31`) | `#FFFFFF` (`index.html:67`) |
| `--nav-height` | `64px` (`:237`) | `80px` (`:229`) | `80px` (`:225`) | — |
| `--page-max` | `1760px` (`:230`) | `1760px` | `1440px` (`:222`) | `1760px` (`index.html:87`) |
| `--space-layout-section-gap-compact` | `40px` (`:152`) | `40px` | `48px` (`:148`) | — |

On `--color-action-primary-text` the canonical file is the outlier — three of four layers say `#ffffff`. `public/leaderboard/css/app.css:3060-3061` carries a comment documenting the divergence as deliberate ("Mobile headings resolve to action/primary/text #ffffff … desktop uses text/primary #f5f7fa"), which means the decision was made but never travelled back to `app/design-tokens.css` or into any handoff document.

**Resolution:** add a test that diffs the three `tokens.css` files by name and value against an explicit allow-list of intended divergences. That single test would have caught all four.

### 2.2 · HIGH — `--color-border-focus` covers 42% of focus rings, and is absent from the leaderboard layer

`DESIGN_SYSTEM_NOTES.md:126` is a RESOLVED block, so this is settled policy rather than an open question:

> `--color-border-focus` is the bright neutral (`#f5f7fa`) … Shared focus-visible rules use this one semantic token; component-local fallbacks remain harmless compatibility guards.

Across the three surfaces there are 69 focus and `:focus-within` ring rules. 29 use `--color-border-focus`. The rest:

- `app/globals.css` — 10 use `--color-text-primary`, 8 use the phantom `--color-border-strong` (finding 1.1), 3 use `--color-border-default` (`#3a3d41`, near-invisible on dark surfaces), 5 declare `outline: none`
- `public/leaderboard/css/app.css:200, 2663, 2798, 2982, 3247, 3352, 3382` — 7 rings, all `--color-text-primary`. **`--color-border-focus` is not defined in `public/leaderboard/css/tokens.css` at all** — it is the one name crypto carries that leaderboard lacks.
- `public/portfolio/index.html:285, 397, 819, 921` — 4 rings, none using it. `:285` uses `var(--brand-accent)` (`#79f373`, green), which is precisely the success-state confusion the RESOLVED block says the token exists to prevent.

The "harmless compatibility guards" claim has one exception worth fixing: `app/globals.css:4156` falls back to `--color-border-default` (`#3a3d41`) rather than `#f5f7fa` — a near-invisible ring, not a harmless guard.

### 2.3 · MEDIUM — The shared page-shell contract is not honoured by the base `.page` container

`DESIGN_SYSTEM_NOTES.md:51`:

> The fixed nav and **every page container** share a 1760px `--page-max` and one `--page-gutter` token … One shared shell means the nav matches whichever page is beneath it at every width.

`docs/handoff/transaction-history.md:103` repeats it: "the same `--page-max` cap and outer gutters as the global navigation. Do not add a narrower page-level max width that creates visibly larger side insets than the header."

The token is implemented exactly as documented — 100px (`app/design-tokens.css:234`), `clamp(16px, 7vw, 100px)` at ≤1240px (`:493`), 16px at ≤900px (`:505`). The consumer side is where it breaks:

- Nav — `app/globals.css:176`, `padding: 0 var(--page-gutter)` ✓
- Home, Contests, Lobby — `app/globals.css:2450, 9447, 9452` ✓
- **`.page` — `app/globals.css:608`, `padding: 122px var(--space-layout-gutter-desktop) 120px`**, i.e. a fixed 64px (`app/design-tokens.css:147`)
- `.transactionHistoryPage` (`app/globals.css:12496`) sets only `padding-top`, so above 720px it inherits `.page`'s 64px; `:13164` corrects it only at ≤720px

At wide desktop that is a 36px misalignment between the nav and the content beneath it — the exact defect the 2026-08-06 decision was written to eliminate, still present on every route that uses `.page`.

**Resolution:** `.page { padding-inline: var(--page-gutter) }`.

### 2.4 · MEDIUM — `DESIGN_SYSTEM_NOTES.md:94` contradicts itself, and the code does a third thing

The line says both "each also carries the shared 1760px page maximum and 100px gutter" and "Leaderboard retains its supplied 1440px geometry."

- **Portfolio** matches the first clause (`public/portfolio/index.html:87-88`) but reaches it by overriding `--gutter`, not by adopting `--page-gutter`, which it does not define.
- **Leaderboard** matches neither cleanly. `public/leaderboard/css/tokens.css:222` says `--page-max: 1440px`, but the live shell computes `max-width: calc(var(--lb-content-width) + var(--lb-gutter-desktop) * 2)` = 1560 + 200 = **1760px** from private `--lb-*` variables (`public/leaderboard/css/app.css:56-57, 129-131`). The `--page-max`-driven `.page-shell` rule (`public/leaderboard/css/base.css:59`) has no selector using it.

**Resolution:** rewrite L94 to describe what the code does — leaderboard reaches 1760px via `--lb-*`, and its `--page-max: 1440px` is stale — and delete or re-point `.page-shell`.

### 2.5 · MEDIUM — Four open token decisions live only in a CSS comment, and one has already leaked

`public/leaderboard/css/app.css:60-77` carries four `NEEDS DECISION` notes that appear in no handoff document (`grep -rn "NEEDS DECISION" docs/` returns nothing):

- product frame resolves `action/secondary/bg` to `#202228`; kit `tokens.css` defines it as `#f5f7fa`
- table headers resolve `text/tertiary` to `#afb5c0`; the canonical DS value is `#8f98a4`
- `text/secondary` resolves to two values (`--lb-text-secondary-rank: #d6dce9`)
- the referenced `EXTRACTION.md` and `REVIEW_PLAN.md` do not exist in the repo

The leak: the unresolved `#afb5c0` is now hardcoded in the React shell with no comment at all — `app/globals.css:10896` (`.home-lb__subtitle`) and `:10966` (`.lb-cols__cell`). It is also baked into an icon data-URL fallback at `public/leaderboard/css/app.css:3266`.

`DESIGN_SYSTEM_NOTES.md:116` establishes the `NEEDS DECISION` convention. These four should be promoted into it before `#afb5c0` spreads further.

### 2.6 — Smaller token findings

- **14 `var(--token, fallback)` pairs contradict the token's real value.** Worst: `app/globals.css:1736` — `var(--nav-height, 76px)`, a third nav height matching neither 64px nor 80px. Also `app/globals.css:1308, 1309` — `var(--motion-tab, 220ms)` against `--motion-tab: 200ms` (`app/design-tokens.css:214`); and `var(--motion-micro, 160ms)` against `150ms` (`:213`) at `app/globals.css:10979` and `public/leaderboard/css/app.css:186, 236, 255, 573, 615, 2968, 3169`. The other 57 of 71 fallbacks agree exactly — discipline is mostly sound.
- **The Home Streaks rail is a token-free island.** `DESIGN_SYSTEM_NOTES.md:101` says no unapproved UI-state colours are used, but `app/globals.css:10230` uses `#363940` on `:focus-visible`, `:10264` uses `#192a29` on `:focus-visible` (a market-direction colour repurposed as a focus surface), and `:10276` uses `#7ae800` rather than the brand `#79f373` — plus `#111215`, `#2a2d32`, `#1c1f24` and `#fff` in the same block.
- **Elevation has no token.** `--shadow-sheet` and `--shadow-overlay` are phantoms; 21 shadow declarations use raw `rgba(0,0,0,α)` across 14 distinct alpha values.
- **The spacing and type layers are largely bypassed in `app/globals.css`.** 2,218 literal px values in `padding|margin|gap|border-radius` against 650 `var()` uses; 1,539 of the literals exactly equal an existing token's value (12px ×332, 16px ×318, 8px ×248). 793 literal `font-size:` against 136 tokenised. This is a prototype, so it is a note rather than a defect — but it is what made 1.5's violations possible.
- **271 of 434 tokens (62%) have no reference in any consumer.** Mostly `--type-*` (188 of 234). Includes `--motion-keyboard`, `--motion-nav-scroll`, `--ease-nav-scroll`, `--radius-32`, `--color-brand-accent`, and 36 legacy short aliases.
- **Two near-identical undocumented yellows five points apart:** `app/globals.css:7509` `#ffbd33` and `:11956` `#ffbd38`.
- **The multi-line chart palette lives in TSX and is undocumented:** `app/page.tsx:9787` — `MULTI_LINE_COLORS`. Its first entry `#56b4e9` duplicates `--odds-line-color` (`app/globals.css:4246`), the only colour custom property defined outside the token layer.

---

## 3 · Motion drift

All of section 3 sits in `DESIGN_SYSTEM_NOTES.md`, which has three phrase assertions against it. The leg-progress rail block is the worst-drifted region in the repository: **five wrong identifiers and two wrong durations across two consecutive lines.**

### 3.1 · HIGH — `DESIGN_SYSTEM_NOTES.md:79` names three identifiers that exist nowhere, and two durations that are wrong

The line reads:

> the marker counts from the old value to the new one over 520ms rather than swapping text, it replays a 420ms lift (`pmValueTick` …), and a `+N unit` chip floats up off the marker and fades (`railPop` …)

Against the code:

| Documented | Actual |
| --- | --- |
| `pmValueTick`, 420ms | `legValueTick`, **620ms** — `app/globals.css:5372` |
| `railPop` | `legProgressGain` / `legProgressGainAtEnd`, **2.6s** — `app/globals.css:5334, 5344, 5362` |
| "counts from the old value to the new one over 520ms" | The marker **re-keys and remounts**: `app/page.tsx:12449` renders `<span key={current} className="legProgress__tick">`. There is no tween and no rAF interpolation. `520` appears nowhere in `app/page.tsx` or `app/globals.css`. |

`grep -rn "pmValueTick\|railPop" .` returns only `DESIGN_SYSTEM_NOTES.md:79`. The 2.6s figure is load-bearing and deliberate — the comment at `app/globals.css:5331-5333` explains the choice, and `app/page.tsx:12407` sets a matching 2650ms unmount timer. The documentation is describing a design that was superseded and never revised.

**Resolution:** rewrite L79 to `legValueTick` 620ms / `legProgressGain` 2.6s, and describe the re-key rather than a count-up.

### 3.2 · HIGH — `DESIGN_SYSTEM_NOTES.md:80` names a selector that does not exist and a mechanism that was never built

> A rail that ticks hands itself from its entry keyframes to a transition once they have played (`.pm-progress--live`) … adding the class on a timer beats fighting the keyframes and keeps the grow-in on first paint.

Three separate problems:

- The selector is `.legProgress--live` (`app/globals.css:5380, 5391`). `.pm-progress--live` does not exist; `.pm-progress` survives only in a comment at `app/globals.css:5239` naming the Portfolio prototype it was ported from.
- There is no timer. The class is applied synchronously at first paint — `app/page.tsx:12436` derives it from `live && !settled`, where `live = progressRunning = sportsStateHasRunningClock(gameState)`, true on the first render for any live game.
- The stated benefit is therefore not delivered. `app/globals.css:5381` uses the `animation` **shorthand**, which resets `animation-name`, replacing the entry keyframe `legProgressMarker` (`app/globals.css:5274`) from frame one. On a live rail the marker's grow-in never plays — exactly what the doc says the timer exists to preserve.

The hand-off to a transition *is* implemented (`app/globals.css:5382`, `:5391`); it is the selector name and the mechanism that drifted.

**Resolution:** fix the selector name, and either implement the timer or delete the "keeps the grow-in on first paint" rationale.

### 3.3 · HIGH — `DESIGN_SYSTEM_NOTES.md:83` claims a `FREEZE` flag that does not exist

> The accrual respects `FREEZE` and `prefers-reduced-motion` … so screenshots stay deterministic.

`grep -rn "FREEZE" .` matches only that line. `useLiveLegValue` (`app/page.tsx:12357`) has exactly one gate — `prefers-reduced-motion`. Nothing freezes the interval for capture.

This matters because `docs/handoff/visual-regression-matrix.md:21` requires "deterministic fixture time … Dynamic clock, transcript, price, and chart fixtures must be frozen at the named scenario frame." The VR matrix depends on a mechanism the notes claim exists and the code does not have.

The other half of L83 is accurate: step sizes are cycled, not random (`LEG_STEPS`, `app/page.tsx:12338`, indexed by `beat % steps.length` at `:12380`).

**Resolution:** either strike the `FREEZE` reference, or build the flag the VR matrix already assumes.

### 3.4 · MEDIUM — Two infinite animations fall outside the reserved list

`DESIGN_SYSTEM_NOTES.md:118` quotes the core rule: "Do not add decorative looping motion. Looping is reserved for loading/spinner states and the Streaks milestone hover halo." Two exceptions are documented — the live-audio waveform and the live-dot blink.

Full inventory of `infinite` in the repo — 10 sites, all in `app/globals.css`:

- Permitted (loading/spinner): `:1952` `slipSkeletonSheen`, `:2076` and `:2105` `slipSpin`, `:12563` `transactionShimmer`
- Permitted (Streaks halo): `:10287` `homeStreakHaloSpin` — correctly `animation-play-state: paused` at `:10288`, running only on `:hover` / `:focus-visible` (`:10291-10292`)
- Documented exceptions: `:4169`, `:4170` waveform; `:4138` `detail-live-blink`
- **Undocumented — `app/globals.css:4849`, `heroShimmer 9s linear infinite`** on `.matchupDetailHero::before`: a perpetually rotating conic-gradient border glow, not hover-gated, not a status readout. Purely decorative. No document mentions it.
- **Undocumented — `app/globals.css:5381`, `legProgressPulse 2.4s infinite`**: a looping `box-shadow` halo on every live leg marker. The comment at `:5378` calls it "the faintest white halo". `docs/handoff/feature-requirements.md:154` documents a breathing ring for *chart endpoints* only, never for the leg rail.

Both carry reduced-motion guards (`app/globals.css:4852-4854`, `:5393-5397`), so this is a governance gap rather than an accessibility one.

**Resolution:** add both to the reserved-list exception block, or drop them.

### 3.5 · LOW — `DESIGN_SYSTEM_NOTES.md:28` overstates the reduced-motion behaviour

L28 says reduced-motion preferences "suppress the signal". The code draws a *static* ring rather than none: `draw(1)` with `time` defaulting to 0 yields `signalProgress = 0`, and the ring is still stroked at radius 7, alpha 0.26. Only `pulseEndpoints === false` zeroes it.

`docs/handoff/feature-requirements.md:154` states it correctly ("Reduced motion draws one static frame"). The notes are the imprecise copy.

### 3.6 — Motion scale integrity

- **Easing is healthy overall** — `var(--ease-standard)` 263 uses, `var(--ease-sheet)` 26. The exceptions cluster in one place: `app/globals.css:5334` and `:5372` hardcode `cubic-bezier(.2, .8, .2, 1)`, byte-identical to `--ease-sheet` (`app/design-tokens.css:223`), and `:5382` / `:5391` use `cubic-bezier(.22, .8, .22, 1)`, a near-duplicate appearing nowhere else. Same block as findings 3.1–3.2.
- **Duration has no coherent scale.** Seven tokens (150 / 180 / 200 / 280 / 300 / 320 / 420ms — `app/design-tokens.css:213-220`) against 36 distinct time values in `app/globals.css`. 27 match no token, several frequent enough to be de-facto unnamed steps: 160ms ×6, 240ms ×7, 360ms ×4. A further 28 declarations hardcode a value identical to an existing token.
- **`prefers-reduced-motion` coverage is comprehensive.** `app/globals.css:2430-2432` carries a blanket guard (`animation-duration: .01ms`, `animation-iteration-count: 1`, `transition-duration: .01ms`, `scroll-behavior: auto`), backed by 24 targeted blocks; all 77 `@keyframes` are covered. `public/leaderboard/css/app.css:965-975` self-covers. JS-driven motion is gated at every site checked, and the crypto module's `useTween.js` honours it too (`app/crypto/full/hooks/useTween.js`, `prefersReducedMotion` guard in `start`). **No gaps found — this is the healthiest area of the audit.**

---

## 4 · Component and contract drift

### 4.1 · HIGH — The slip warning contract documents five notices; the live slip ships seven and the catalogue six

`docs/handoff/shared-components.md:412-417` gives a five-item ranked list; `docs/handoff/component-index.md:71` says "Five warnings".

The live slip (`app/page.tsx:6220-6227`) ranks **seven**, with two undocumented conditions ranked *above* `one-game`:

- `:6221` — `{ id: "cross-vertical", title: "These picks can't be combined" }`
- `:6222` — `{ id: "crypto-window-shape", title: "Choose one Crypto window type" }`

Neither string appears in any document. The relative order of the five that *are* documented matches the code, so this is purely two missing entries at the top of the ranking.

The code side is triple-guarded — `tests/rendered-html.test.mjs:2792` pins the crypto-window title, `:4596` pins the cross-vertical branch, and `app/slips/registry.ts:36` registers `crossVerticalConflict` under a comment at `:33` reading *"fixture name to scenarios.json without an adapter here is treated as drift"*. The documentation side has no guard at all, so the drift ran one way only.

Secondary: the specimen catalogue (`app/page.tsx:13473`) ships **six**, omitting `crypto-window-shape`, and titles the cross-vertical notice differently — "Sports and Crypto can't be combined" in the catalogue vs "These picks can't be combined" in the live slip. The catalogue therefore cannot be a faithful copy source, which is what `shared-components.md:411` claims it is.

**Resolution:** extend the ranking in `shared-components.md` to seven, change `component-index.md:71` to six for the catalogue, and reconcile the two titles.

### 4.2 · HIGH — The documented `EntryState` / `EntryShape` split does not exist

`docs/handoff/shared-components.md:12-13, 16`:

> `type EntryState = "none" | "placed";` / `type EntryShape = "single" | "multiple";` … Surfaces that expose a Multiple fixture pair `entryState="placed"` with `entryShape="multiple"` … This keeps placement, composition, and quantity as separate axes.

`grep -rn "EntryShape\b\|entryShape\b" app/ tests/` returns **zero matches**, including in `app/entries/model.ts` (which exports `EntryDomain`, `EntryLifecycle`, `EntryOutcome`, `EntryCondition` — no shape type).

The implementation folds composition into the state:

- `app/page.tsx:172` — `type SportsDemoEntryState = "none" | "placed" | "multiple";`, consumed compositionally at `:11682`
- `app/page.tsx:173` — `type CultureDemoEntryState = "none" | "placed";`

So the documented contract is true for Culture and false for Sports. The one near-match, `entryShapeReview` (`app/page.tsx:17584`), binds to `ENTRY_SHAPES` (`:13656`) = `moneyline | spread | total | prop | combo` — "shape" means market type in code, not single/multiple.

**Resolution:** rewrite `shared-components.md:12-16` to the shipped axes, or refactor the prop to match.

### 4.3 · HIGH — Three Phase 0 Components cards have no rows in `component-index.md`, and nothing checks that they do

`docs/handoff/component-index.md:32-33` lists two Phase 0 rows. `DemoPhaseSpecimen` (`app/page.tsx:12974`) renders four things: `PhaseLobbyHeaderFoundation`, `PhaseTabFoundation` (`:13138`), `PhaseOverlayFoundation` (`:13005`), and a "Chat composer" section wrapping `PhaseChatComposerSpecimen` (`:17443`).

The last three are missing from the index while being cited elsewhere as canonical — `shared-components.md:178` ("The Phase 0 **Overlays** specimen is the canonical visual and interaction reference"), `shared-components.md:379` ("Phase 0 Components is the canonical visual review surface" for `ChatComposer`), and `component-state-manifest.md:94`.

The gap is structural. `tests/rendered-html.test.mjs:2274` builds its `codeCards` map starting at phase 1; Phase 0 has no entry, so nothing compares those cards to the index — even though the code side *is* asserted (`tests/rendered-html.test.mjs:544` requires the composer entry, `:1914` requires `<PhaseOverlayFoundation />`).

**Resolution:** add the three rows, and add Phase 0 to the `codeCards` map.

### 4.4 · MEDIUM — `TopicIconProps` documents three props and eight topics; the component takes one prop and handles fourteen

`docs/handoff/shared-components.md:54-58` declares `{ topic: <8-value union>; size?: "sm" | "md"; tone?: "secondary" | "brand" | "identity" }`.

`app/page.tsx:549` — `function TopicIcon({ topic }: { topic: string })`. No `size`, no `tone`; none of the 10 call sites passes them; no `.topicIcon--sm/--md/--brand/--identity` rules exist in `app/globals.css` (only `.topicIcon` at `:3324` and `.topicIcon--mask` at `:3336`).

The union is wrong in both directions. The implementation branches on `television`, `weather`, `film`, `technology`, `health`, `science`, `energy` and `industrial` — none documented — while the documented `"mentions"` and `"profile"` have no branch and fall through to the `longshot-icon-Star.svg` fallback at `app/page.tsx:613`. Both `shared-components.md:61` ("Use semantic, non-star icons for topics") and `component-state-manifest.md:139` ("`Star` is restricted to unknown or temporary taxonomy") forbid that outcome.

### 4.5 · MEDIUM — The Analytics card phase range disagrees three ways

- `docs/handoff/component-index.md:136` — "2–16"
- `PHASE_ANALYTICS` (`app/page.tsx:319`) — keys 2 through **18**, rendered for any phase with an entry (`:17835`)
- The guard at `tests/rendered-html.test.mjs:2096` loops only `phase <= 15`

There is also a stale literal in the specimen-symbol extraction regex at `tests/rendered-html.test.mjs:2329` — it still matches `2–14`, which no longer appears in the doc, so the Analytics row is matched by neither alternative. A dead guard clause left behind by an earlier edit of this same row.

### 4.6 · MEDIUM — `docs/component-state-manifest.md` has two `### 18` headings and no Phase 19

`docs/component-state-manifest.md:197` reads "### 18 • Your updates" and `:207` reads "### 18 • Final". `app/page.tsx:268-269` defines phase 18 as *Your updates* and phase **19** as *Final*.

The duplicate is why CI stays green: `tests/handoff-docs.test.mjs:228` loops `phase <= 18` requiring `^### ${phase} •`, and the second `### 18` satisfies it twice — while `:81` in the same file asserts `DEMO_PHASES` "must remain a unique ordered 0–19 registry". Every sibling document has Phase 19; the manifest is the only one that does not.

### 4.7 · MEDIUM-LOW — The manifest documents two notification states; five ship

`docs/component-state-manifest.md:112` — "Notification off and on states." `app/page.tsx:7879-7885` — `NOTIFICATION_DEMO_STATES` has five keys (`default`, `granted`, `denied-browser`, `denied-app`, `install`), all five tabbed in the specimen (`:15055`). Unguarded: `grep -rn "NOTIFICATION_DEMO_STATES\|denied-app" tests/` returns nothing.

`component-index.md:82` already lists all five, so the manifest is the stale copy.

### 4.8 · LOW — `CRYPTO_ACTIVITY_SEED` does not exist

Cited at `docs/handoff/component-index.md:76` and `docs/handoff/acceptance-and-handoff.md:187`. `grep -rn "CRYPTO_ACTIVITY_SEED" .` returns only those two lines. The real Phase 7 crypto winner fixtures are `PHASE_CRYPTO_SINGLE_WINNER` and siblings (`app/page.tsx:17247`, dispatched at `:17349`).

It survived because the specimen-symbol guard (`tests/rendered-html.test.mjs:2329`) filters matches through `/^[A-Z][A-Za-z0-9]+$/` — no underscores — so it validates column-3 CamelCase wrappers only and never checks column-5 fixture constants. 81 symbols are checked; none contains an underscore.

### 4.9 · LOW — The Phase 0 Tabs card prints a spec it does not render, and forks the tab contract

`app/page.tsx:13197` renders `<dt>Tab</dt><dd>48px tall</dd>`, but the element resolves to `--tab-section-mobile-height: 44px` (`app/globals.css:110`, applied at `:6673`). 48px appears in no token file and in no contract; `shared-components.md:72` says 44px "at every viewport".

Same card: `PhaseTabFoundation` (`app/page.tsx:13138`) builds raw `.phaseTabFoundation__underlineTab` buttons rather than `UnifiedTabs`, with 24px inter-tab gaps and 52px content-width tabs (`app/globals.css:6668-6669`, tokens at `:109, :111`). `shared-components.md:68` says `UnifiedTabs` is "the one underline-tab implementation" and `:72` says parent containers may not control "internal tab geometry". `--tab-section-height` and `--tab-section-gap` have no other consumer in the repo — the canonical foundation card is the sole renderer of a pattern the contract says does not exist.

---

## 5 · Verified as accurate

Recorded so they are not re-flagged, and because they are the majority.

**Documentation claims that hold exactly as written:**

- `DESIGN_SYSTEM_NOTES.md:45` — `--color-error-action: #e5484d` in all three token layers; the trash uses it (`app/globals.css:1837`) at the documented 64px width (`:1831`). The removal choreography is exactly "slide the leg out, freeze its height, then collapse the slot" (`app/page.tsx:5905-5916`, `SLIP_SLIDE_MS = 180` / `SLIP_COLLAPSE_MS = 220` at `:5844-5845`); the peek is capped at two sessions and skipped under reduced motion.
- `DESIGN_SYSTEM_NOTES.md:51` — the gutter ramp is implemented precisely (100px → `clamp(16px, 7vw, 100px)` at ≤1240px → 16px at ≤900px). Only the `.page` consumer is wrong (2.3).
- `DESIGN_SYSTEM_NOTES.md:59` — `gap: clamp(20px, 1.8vw, 32px)` at `app/globals.css:2566`, hairlines at exactly half via `calc(clamp(...) / -2)` at `:2581-2582`. Verbatim correct.
- `DESIGN_SYSTEM_NOTES.md:74` — `.detailIdentity` prints `--color-text-inverse`; identity hex is applied only as `backgroundColor` from the registry.
- `DESIGN_SYSTEM_NOTES.md:101` (card-shadow half) — all 21 black-alpha shadows sit on popovers, sheets, launchers, menus, toasts and drawers. None on a card.
- `DESIGN_SYSTEM_NOTES.md:108` — `--color-audio-waveform: #626873` exists (`app/design-tokens.css:61`), genuinely is a mid-dark grey between `--color-icon-secondary` and `--color-icon-disabled`, and is used exactly where claimed (`app/globals.css:4170`). No red anywhere in the waveform.
- `DESIGN_SYSTEM_NOTES.md:70` — `.portfolioSpecimenFrame` declares no `transition`; height is applied inline from the postMessage handler.
- `DESIGN_SYSTEM_NOTES.md:133` — `.mentionSaidChip--new` is one-shot, 720ms, removed under reduced motion; the JS clear (`MENTION_SAID_HIGHLIGHT_MS`) matches the CSS exactly.
- `DESIGN_SYSTEM_NOTES.md:141` — `detail-live-blink` is opacity-only (1 → .4 → 1), 2.4s, no ring, scale or ripple, pinned to `opacity: 1` under reduced motion.
- `DESIGN_SYSTEM_NOTES.md:143` — `.contractChance--ticker` rolls up over 320ms and is keyed on the value.
- `DESIGN_SYSTEM_NOTES.md:37` — `tests/rendered-html.test.mjs:3946` does assert the shared tab motion contract via `var(--motion-tab)`, and does **not** assert heights. The note is accurate about its own guard.

**The highest-value containment check passed.** The team and asset palette exception (`DESIGN_SYSTEM_NOTES.md:32, 36, 74`) holds: no team or asset hex appears in any control, status, selection, surface or typography rule in `app/globals.css`, the crypto modules, or `public/leaderboard/css/`. Portfolio's 29+ team hexes are confined to `.pv-teamtile` identity gradients and its topic-tile map. Two edge cases worth a decision rather than a fix: `app/page.tsx:6562-6563` inks a chart legend label with `game.home.chartColor` (defensible as a chart, but L74 carved a written exception for tickers and not for this), and `app/globals.css:7455, 7473` use `#ed1740` / `#073b9b` for `.phaseTeamChip`, which match no team record in the registry (KC is `#e31837`, BUF `#00338d`).

**Other healthy areas:**

- All six `model.ts` union types match their documented enumerations exactly — `SlipDomain`, `EntryDomain`, `PortfolioDomain`, `SocialDomain`, `YourUpdateVariant`, `YourUpdateRankingFamily`, `YourUpdatesFeedId`.
- All 34 markdown link targets across `docs/` resolve, and are machine-guarded by `tests/handoff-docs.test.mjs:200`.
- The crypto CSS modules are the cleanest layer in the repo: zero hardcoded hex and zero `rgba()` colour literals across seven module files, 154 `var()` references.
- Duplicate token definitions inside `app/design-tokens.css` (`--page-gutter` ×3, `--gutter` ×4, `--nav-height` ×2) are legitimate `:root` re-declarations inside descending media queries, not collisions.
- Spacing, radius and font-size scales contain no accidental near-duplicates; radius is a clean 4/8/12/16/24/32 plus a 999 pill.
- The Phase 11/14/15/16 grouped index rows are deliberate and machine-encoded (`tests/rendered-html.test.mjs:2294`), not drift.
- Two dead union members (`SearchLifecycle."closed"`, `PortfolioLifecycle."expired"`) are correctly omitted from the docs — no fixture uses either.

---

## 6 · Suggested order of work

1. **Fix the phantom tokens** (1.1–1.4). These are live rendering defects, including eight controls with no focus ring on surfaces the accessibility and visual-regression documents claim to have verified. Roughly a 50-line find-and-replace.
2. **Get `npm run lint` green** (1.5).
3. **Add a token-layer parity test** (2.1). One test covering all 434 properties across the three files would have caught every divergence in section 2 and prevents the next one.
4. **Correct the leg-progress block in `DESIGN_SYSTEM_NOTES.md`** (3.1–3.2). Five wrong identifiers across two consecutive lines; the fastest high-value documentation fix in the set.
5. **Reconcile the four contract documents** (4.1–4.7), starting with the slip warnings and `EntryState`, which are the two a new implementer would act on directly.
6. **Close the three guard gaps** that let this accumulate: add Phase 0 to the `codeCards` map (4.3), widen the specimen-symbol regex to column-5 constants (4.8), and fix the `phase <= 18` loop bound (4.6).

## 7 · Not covered by this audit

- Rendered or visual comparison — this was a static source audit. The visual-regression matrix's own scenarios were not executed.
- `docs/handoff/evidence/`, the dated `github-handoff-*.md` files, and the JSON baselines (`portfolio-*.json`, `slip-scenarios/*.json`) were not reconciled against code.
- `public/reference/**` (the referral 3D prototype and its six contract documents) was treated as vendored reference material.
- The `.claude/worktrees/jovial-murdock-c2dcb3` copy was excluded throughout.
