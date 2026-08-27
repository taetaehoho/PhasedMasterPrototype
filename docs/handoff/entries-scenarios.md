# My entries sidepanel scenario contract

The shared **My entries scenarios** section is the canonical review surface for submitted-entry tracking inside Sports, Mentions, Crypto, and Culture event experiences. Open it under Universal foundations with `?phase=0&section=entries`.

This surface is deliberately separate from both adjacent systems:

- A **slip** is an editable draft before submission. My entries contains submitted entries only.
- **Portfolio** is the account-wide history and detail experience. Its desktop detail is a sidepanel and its mobile detail is a bottom sheet. My entries stays in the current event or market context: it is an embedded rail/panel on desktop and content inside the mobile **My entries** tab for Sports, Mentions, Crypto, and Culture. It is never a Portfolio bottom sheet.

The review page must render the product implementations rather than redraw documentation cards:

| Family | Shipping renderer | Ownership rule |
| --- | --- | --- |
| Sports | `SportsEntriesPanel` and its entry/pick rows | Use the same sports entry data and progress helpers as the event page. NFL establishes the contract; NBA and NHL supply league-specific terminology. |
| Mentions | `MentionEntriesPanel` and `MentionEntryCard` | Use the same submitted selections, market lifecycle, and declared Mention results as the call detail rail. Resolved predictions use the shared Sports hit/miss marks to compare each submitted Yes/No side with its phrase fact. |
| Crypto | `app/crypto/full/components/EntriesList.jsx` and `LiveEntryCard.jsx` | The integrated Crypto module is the rendered source of truth. The standalone `cryptomarket` source may be used to verify origin behavior, but must not become a second rendered implementation. |
| Culture | `MarketEntriesPanel` and `MarketEntryCard` | Reuse the generic market-detail entry implementation with the binary Bieber and multi-outcome awards fixtures. Culture is stored internally as `More`, but customer-facing documentation remains Culture. |

Documentation wrappers may choose deterministic source fixtures, viewport shells, and scenario controls. They may not fork card anatomy, settlement logic, labels, grouping, or empty-state behavior. Derived entry values must come from the shipping helpers: Crypto documentation builds snapshots with `buildEntrySnapshot` and resolves them with `resolveEntry`; Sports uses `multiplierFor` and the shipping entry renderer; Mentions and Culture use the same declared-result helpers as their event pages.

The compact resolved-summary rule belongs to Portfolio, not to this event-level surface. Across Sports, Mentions, and Culture, Portfolio Won, Lost, partial-void, and refunded combo cards omit option pills and place per-selection outcomes in Details. My entries may continue to render its shipping pick or phrase rows after resolution because those rows are the event-context evidence, not duplicated Portfolio summary pills. Components review and in-context pages must mount those same owning renderers rather than reproduce either treatment.

## Terms and outcome hierarchy

- An **entry** is one submitted wager. A single contains one pick; a combo contains multiple picks or timed-window legs.
- A **pick** or **leg** is one predicted outcome inside an entry.
- The **entry result** answers whether the submitted wager won, lost, remains unresolved, or was returned/recalculated.
- The **pick result** explains why. It must remain visible for every leg of a combo, including legs that are still pending after another leg has already missed.
- A displayed probability, price, live score, transcript observation, or current asset price is never itself a declared settlement result.

Entry-level and pick-level language must not be collapsed into one status:

| Entry-level state | Required meaning | Pick-level evidence |
| --- | --- | --- |
| Upcoming | The entry is submitted and locked, but the event or call has not started. | Mentions: retain every submitted Yes/No side and show no transcript fact yet. |
| Live / In play / Active | At least one required result is unresolved and no terminal result has been declared. | Sports: `In play`; Mentions entry cards omit redundant status for unresolved phrases while confirmed facts show `Mentioned`/`Not mentioned` with a correct or missed-pick mark; Crypto: Upcoming/Live legs; Culture: `Open`. |
| Pending / Settling | The event, call, or window ended, but an official result is still being verified. It is not a loss. | Sports: `Pending`; Mentions entry: `Pending`, with verified `Mentioned`/`Not mentioned` facts plus phrase-specific `Under review`; Crypto: `Settling`. A call-wide source failure uses `Pending certification` for phrase evidence without changing the entry result. |
| Won | Every non-void prediction required by the entry is correct and the result is official. | Sports: Hit; Mentions: the selected Yes/No agrees with `Mentioned`/`Not mentioned`; Crypto: Correct; Culture: every selected side agrees with `Resolved Yes`/`Resolved No`. |
| Lost | At least one required prediction is officially wrong under the all-picks-must-win rule. | Sports: Miss; Mentions: the selected Yes/No disagrees with the phrase fact; Crypto: Wrong; Culture: at least one selected side differs from its factual result. Other unresolved legs remain visible where the domain supports them. |
| Void / Refunded | No active pick remains. Return the stake and state the provider or event reason. | Every affected pick is Void; no pick is shown as a miss. |
| Recalculated | One or more combo picks were voided while at least one valid pick remains. Recalculate multiplier and potential/final return from the remaining picks. | Voided picks remain labelled Void; remaining picks retain Hit, Miss, or Pending. |

Customer-facing cards may use the compact pill `Win` while the lifecycle control and documentation use `won`. That copy difference does not change the state meaning.

## Shared anatomy and financial meaning

Every non-empty implementation preserves this hierarchy where applicable:

1. **My entries** heading on desktop and, when the shipping surface provides it, an accessible entry count. Mobile tab content omits the redundant visible heading because the selected tab already names the region.
2. One card per submitted entry, ordered newest first.
3. Entry identity: market/pick name for a single, pick count for a Sports, Mention, or Culture multi-outcome entry, asset symbol for single-asset Crypto, or `Multi combo` for multi-asset Crypto. Count-based customer labels use **N pick combo** without a hyphen.
4. Entry-level lifecycle, multiplier, stake, and potential or settled return. Result tags such as `Win`, `Lost`, `Void`, `Settling…`, and `Pending` lead the card head on the left, ahead of the entry identity, in every family and for singles and combos alike. A recalculated Sports combo omits a redundant result tag; its revised multiplier becomes the interactive explanation trigger. Multiplier and return stay right-aligned. A card with no result shows no tag and leaves that position empty rather than moving the numbers.
5. One row per pick, phrase, asset leg, or timed window, with its own observable or declared result.
6. Optional progress, close time, placed time, bonus-credit mark, or Portfolio footnote supplied by the shipping renderer.

Financial copy follows these rules:

- Live and pending cards show the locked multiplier and potential return; they do not imply the amount has been won.
- Won cards show the settled return.
- Lost cards show the stake and a zero return where the renderer exposes return; they do not present the unused multiplier as an earned value.
- Voided cards show the returned stake, not a `$0` win. They replace the redundant stake-to-return arrow (`$5 → $5`) with concise returned-stake copy (`$5 returned`) and omit the unused multiplier. Recalculated entries keep the arrow line because their return genuinely differs from the stake.
- Player-prop entry headers use first initial plus last name (for example, `J. Hurts`) to remain readable in narrow sidebars. Supporting pick and stat subheaders retain the full player name.
- Recalculated Sports cards show the revised multiplier and return, plus which pick was voided. The multiplier is hoverable, focusable, and tappable; its explanation states that the voided pick was removed and reconciles the original and revised multiplier and payout.
- Whole-dollar values omit redundant `.00`; fractional values retain the precision needed to reconcile card and entry data.

Missing optional data removes its label, value, and divider together. The renderer must not leave an empty placed-time row, progress rail, payout label, or status column.

## Interactive market-coverage index

The **Market-type coverage** matrix at the bottom of the rendered page is an interactive index and the page's final reference, not a static summary table. A **State and evidence coverage** index precedes it and opens canonical cross-category comparisons. The finder and consolidated workspace appear first so reviewers can begin with a named state or the product specimen. Every row is a direct route back to one valid, deterministic Sports, Mentions, Crypto, or Culture scenario in that workspace.

The index exposes one row for every selectable market/composition variant. Do not merge variants that have different controls, labels, evidence, or settlement behavior:

| Domain | Individually selectable rows | Destination |
| --- | --- | --- |
| Sports | Moneyline/Winner; Spread/Puck line; Game total · Over; Game total · Under; Game prop; Player prop; Multi-pick combo | `entriesDomain=sports#entries-scenarios` |
| Mentions | Prediction side: Yes/No; leg count: 1–9, with 2+ derived as a multi-term combo | `entriesDomain=mentions#entries-scenarios` |
| Crypto | Single asset · 1 window; Single asset · Multiple windows; BTC + ETH + SOL · 1 window; BTC + ETH + SOL · Multiple windows | `entriesDomain=crypto#entries-scenarios` |
| Culture | Binary market; Multi-outcome market | `entriesDomain=culture#entries-scenarios` |

Activating a row must perform one coordinated navigation:

1. Select the row's domain through `entriesDomain=sports|mentions|crypto|culture`, then change only that domain's type/composition control to the row's exact variant. For Mentions, this means prediction side plus leg count rather than a type dropdown. Preserve `entriesViewport`, that domain's current result and exact numeric count, and every other domain's controls.
2. If that domain's count is `none`, promote it to `1` so navigation opens a visible specimen rather than an omitted-state explanation. Otherwise preserve its exact positive-integer value.
3. Normalize an invalid preserved result after the type changes: Sports `partial` becomes `void` outside `combo`; Crypto `early-loss` becomes `lost` for `single-single` and `multi-single`. All other valid results remain unchanged.
4. Write `entriesDomain`, the resulting normalized `entriesSports*`, `entriesMentions*`, `entriesCrypto*`, or `entriesCulture*` values, and `#entries-scenarios` to the URL. Preserve `phase=0`, `section=entries`, `entriesViewport`, and every unrelated domain's query values.
5. Re-render the consolidated Entry scenarios tabpanel from that state, scroll to `#entries-scenarios`, and move keyboard focus to the selected domain tab (`entries-domain-tab-sports`, `entries-domain-tab-mentions`, `entries-domain-tab-crypto`, or `entries-domain-tab-culture`) after the selection is committed. Use smooth scrolling only when reduced motion is not requested. The matrix never mounts a second result card or documentation-only substitute.
6. Leave the resulting URL shareable: opening or refreshing it restores the normalized type, result, count, and fragment, so a reviewer lands on the same Sports, Mentions, Crypto, or Culture example.

Each row contains one semantic link or button with a visible focus treatment and an accessible name that includes the domain and full market/composition label. The current row is visibly and programmatically identifiable. Enter, Space where appropriate, pointer, and touch trigger the same navigation. Do not make a bare `<tr>` the only interactive target, move focus to an unlabelled container, or replace browser history with a fragment that omits `entriesDomain` and the selected query values.

## Consolidated Entry scenarios workspace

The rendered review page uses one URL-backed **Entry scenarios** section at `#entries-scenarios`. It does not render four long Sports, Mentions, Crypto, and Culture specimen sections in sequence.

- A searchable finder precedes the workspace. It accepts customer and internal vocabulary, groups results by intent, and routes each result to one exact registry scenario.
- The workspace toolbar contains **Review one category / Compare categories** and the shared **Desktop + mobile / Desktop only / Mobile only** selector.
- In review mode, the compact bordered control panel's tablist contains exactly four tabs: **Sports**, **Mentions**, **Crypto**, and **Culture**. The active domain's market/composition controls follow in the same panel: dropdowns for Sports, Crypto, and Culture; a pick-count range plus single-pick Yes/No controls for Mentions. Entry state, evidence preset, and entry-count controls follow the same shared layout. `entriesDomain=sports|mentions|crypto|culture` selects the tab and is preserved in copied links.
- Exactly one tabpanel is visible and mounted for the active domain's `EntriesScenarioPair` desktop/mobile specimen.
- Changing domains swaps those controls and the shipping specimen inside the same panel. Sports renders `SportsEntriesPanel`; Mentions renders `MentionEntriesPanel`; Crypto renders the integrated `EntriesList` / `LiveEntryCard` implementation; Culture renders `MarketEntriesPanel` / `MarketEntryCard`.
- Each domain retains its existing `entriesSports*`, `entriesMentions*`, `entriesCrypto*`, or `entriesCulture*` settings while inactive. Switching tabs never resets another domain's market, result, or count.
- The shared `entriesViewport` setting lives in the workspace toolbar and applies to review and comparison modes.
- **01 State and evidence coverage** and **02 Market-type coverage** are the numbered reference sections; Market-type coverage remains last.

The tablist follows the standard accessible tab pattern and has the accessible name **Entry scenario domains**. The tab ids are `entries-domain-tab-sports`, `entries-domain-tab-mentions`, `entries-domain-tab-crypto`, and `entries-domain-tab-culture`; each exposes `role="tab"`, `aria-selected`, roving keyboard focus, and `aria-controls="entries-scenarios-panel"`. The single visible panel uses `id="entries-scenarios-panel"`, `role="tabpanel"`, and `aria-labelledby` pointing to the selected tab. Arrow keys move between tabs, Enter/Space activate when activation is not automatic, and focus never lands in hidden domain controls. Ordinary tab clicks and Arrow-key changes update the URL and panel in place without moving page scroll; only coverage-matrix navigation performs the documented scroll and selected-tab focus.

The **Entry state** control is a labelled pressed-state button group presented as a segmented toggle, never a dropdown. A separate **Evidence preset** dropdown exposes every meaningful pick-level arrangement valid for the selected shape and state. A standard Sports market has four visible selections: **Live**, **Won**, **Lost**, and **Voided**. Mentions exposes **Upcoming**, **Live**, **Pending**, **Won**, **Lost**, and **Full entry void** for a single selection; multiple selections additionally expose **One selection voided**. Culture exposes **Active**, **Won**, **Lost**, and **Full entry void** for a binary entry; multiple-outcome entries additionally expose **One selection voided**. Partial void is never offered for a one-selection entry. Market-specific exceptions remain reachable without changing semantics: Sports Combo adds **Recalculated**, Crypto single-window compositions show five valid results, and Crypto multiple-window compositions show six. Each compact segment retains the full descriptive state as its accessible name, the selected segment exposes `aria-pressed="true"`, and the selected state's explanatory note labels the group.

## Sports scenario family

The sports controls cover NFL, NBA, and NHL language without inventing league-specific entry shells. Each market family must be reviewable at any positive submitted-entry count.

| Market control | Required specimen | Live pick treatment | Resolved pick treatment |
| --- | --- | --- | --- |
| Moneyline / Winner | One selected team to win | `In play`; use the event score for context, not a provisional progress rail. | Hit or Miss from the official winner; Void when the event rule returns the pick. |
| Spread / Puck line | Team plus handicap | Keep the line visible. Do not use a live rail that can imply the pick settled before the final margin. | Hit, Miss, Push/Void, or Pending from the official adjusted score. NHL uses `Puck line` where the product uses that label. |
| Game total | Over or Under the event total | Numeric progress shows the current combined score and distance to the line. An Under remains in play only while the score is at or below its line; crossing it is irreversible, so the entry immediately shows Lost with a zero return. | Hit, Miss, Push/Void, or Pending. |
| Game prop | A game- or team-level statistic such as first-period total or team total | Show a numeric rail only when that exact statistic has a reliable feed; otherwise show `In play`. | Hit, Miss, Void, or Pending against the named statistic. |
| Player prop | Player, statistic, direction, and line | Show current value, target, and plain-language distance such as `9.5 yds to go` when available. | Hit, Miss, Void, or Pending against the official player statistic. |
| Combo | Compatible mixture of the market families above | Every pick keeps its own result/progress. Entry remains Live unless an irreversible hit or miss makes the product rule terminal. | All hit → Won; any miss → Lost; one or more void with active picks → Recalculated; all void → Refunded. |

### Required sports lifecycle combinations

- Single Live, Won, Lost, and Void for every applicable market type, with unresolved/pending pick evidence retained inside Live until settlement.
- Combo Live with every pick unresolved.
- Combo Live with a mixed set of Hit and In play picks.
- Combo Lost with at least one Miss and the remaining Hit/Pending facts still visible.
- Combo Won with every non-void pick marked Hit.
- Combo `1 pick voided` / Recalculated, with the new multiplier and return.
- Combo fully voided / Refunded.
- One-entry through nine-entry panels. The renderer creates exactly the selected number of deterministic cards so list density and scrolling can be reviewed at both endpoints and every value between them.

Event-level settlement applies to the complete event-entry collection, not only to the entry submitted during the current session. When an event is **Canceled** or declared **No contest**, every affected current, earlier, and seeded card uses the Void treatment, every affected pick says `Voided`, and each card shows the stake refunded unchanged. No card in that event may retain Win styling or a payout greater than its stake. Final and overtime-final states still use their declared result, while live, suspended, settlement-pending, and correction-review states remain unresolved until a result is certified.

Live numerical fixtures are league and metric aware. An NBA points prop may use a basketball-scale value and scoring cadence; an NHL player-points prop starts from a plausible hockey value and advances only in one-point increments. A `1+ point` hockey fixture must not begin at `21 of 1 point` or settle immediately merely because it matched the generic word `point`. NHL totals and line explanations use **goals**, and NHL margin markets use **Puck line** in customer-facing copy. The internal shared market key may remain `spread` so selection, slip, analytics, and Portfolio routing do not fork by league.

A sports event-page entry panel has no pregame documentation variant on desktop or mobile. Before play, the actionable slip owns the event rail; pregame submitted history belongs in Portfolio. Once the event starts or new picks close, the desktop rail may show entries and the mobile surface may expose **My entries** when at least one submitted entry exists.

## Mentions scenario family

Mention selection language and phrase-result language are intentionally different:

- The customer predicts **Yes** or **No**.
- The transcript fact is **Mentioned** or **Not mentioned**.
- The entry result derived from that comparison is **Won** or **Lost**.

| Derived composition | Required fixtures | Pre-call/live/closed treatment | Resolved treatment |
| --- | --- | --- | --- |
| 1 leg · Yes | One phrase predicted Yes | Upcoming: the entry is locked and shows the selected Yes side with no transcript fact. Live: the entry card carries no redundant phrase status; confirmed mention evidence remains in the call outcome stream. Closed/Pending: a clear phrase retains `Mentioned`/`Not mentioned`, an ambiguous phrase says `Under review`, and a call-wide evidence failure says `Pending certification`. | Mentioned → Won; Not mentioned → Lost. |
| 1 leg · No | One phrase predicted No | Upcoming: the entry is locked and shows the selected No side with no transcript fact. Live: the entry card carries no redundant phrase status; confirmed mention evidence remains in the call outcome stream. Closed/Pending: a clear phrase retains `Mentioned`/`Not mentioned`, an ambiguous phrase says `Under review`, and a call-wide evidence failure says `Pending certification`. | Not mentioned → Won; Mentioned → Lost. |
| 2–9 legs · multi-term combo | Multiple phrases, each retaining its submitted Yes/No side | Upcoming: every submitted side remains visible and no phrase has a transcript result. Live entry rows omit redundant phrase status. Closed/Pending clear phrases retain `Mentioned` or `Not mentioned`; only the ambiguous phrase says `Under review`, so the entry remains Pending without hiding known evidence. | All selected sides correct → Won; any selected side wrong → Lost; voided phrases remain explicit and recalculate when allowed. |

A single-term card states the phrase and selected Yes/No side once in its header. The phrase remains the primary label; the adjacent **• Yes/No** side uses the secondary text tone while remaining part of the same readable and accessible label. The card does not repeat either value in a one-leg row; `Under review`, `Pending certification`, `Mentioned`, or `Not mentioned` appears as supporting header copy when applicable. Once resolved, that supporting copy carries the same shared check or miss marker used by Sports. Multi-term combos retain one row per phrase; every resolved row pairs its factual `Mentioned`/`Not mentioned` result with a check when the submitted Yes/No side matched or the dedicated `miss.svg` mark when it did not. The mark is explanatory evidence, not a replacement for either the selected side or the factual phrase result.

Every Mention entry preserves the market's canonical phrase order. Multi-entry fixtures may vary submitted Yes/No sides, stake, or lifecycle evidence, but they never rotate the phrase sequence from card to card.

The required Mention lifecycle is:

- **Upcoming:** the entry was submitted before the call. The card omits a redundant Upcoming badge while retaining the locked multiplier, potential return, and every original Yes/No side. No row says Mentioned, Not mentioned, In play, or Under review because the transcript has not started.
- **Live:** the entry remains in the Live state without repeating `Live` in a summary chip. Unresolved phrase rows do not repeat `In play`; the mixed confirmed-and-unresolved fixture deliberately includes one correct and one incorrect submitted side so reviewers can see both marks before the remaining phrases settle.
- **Closed:** keep every live-confirmed `Mentioned` fact. A known mismatch can make the entry Lost immediately, and an entry whose every selection is already decided can be Won; only entries that still depend on an ambiguous phrase remain Pending. In the standard Pending multi-term fixture, clear phrases retain their `Mentioned` or `Not mentioned` facts while exactly one genuinely ambiguous phrase says `Under review` and no confirmed mismatch is present.
- **Call-wide certification exception:** when the full transcript or settlement source is unavailable, every phrase says `Pending certification`. Do not label every phrase `Under review`, because that would imply each term was independently ambiguous.
- **Resolved won:** entry-level Won and every phrase shows the declared `Mentioned`/`Not mentioned` fact.
- **Resolved lost:** entry-level Lost and every phrase still shows its factual result, including correct legs in a losing combo.
- **Void/refund:** provider or event invalidation returns the stake and never reports `Not mentioned` as a substitute for a void.
- **One selection voided:** multi-selection entries identify the voided phrase while valid phrases retain their facts and the entry is recalculated.

The scheduled call keeps the actionable slip in the rail. Once an entry is submitted, its pre-call card appears beneath that slip on desktop and in the mobile **My entries** tab without an Upcoming badge; the customer can distinguish the locked entry from the editable draft. Live, Closed, and Resolved calls keep submitted entries in the desktop call activity rail and the mobile **My entries** tab. A draft selection is never promoted into My entries. When there are no submitted Mention entries, omit the entries panel and its tab while preserving the event chat.
In the Phase 3 review surface, Scheduled intentionally preserves a real in-session submission from that actionable slip. Once the lifecycle control moves to Live, Closed, or Resolved, the separate Entry control becomes authoritative so **No entry**, **Placed**, and **Multiple** remain inspectable even after a prior Scheduled submission. Multiple produces two distinct deterministic entry cards; it does not merge them into one combo or leave the previous submission masking the selected review state.
On mobile, Scheduled, Live, Closed, and Resolved calls use the shared event-section tabs. **Mentions** becomes **Results** after the call; **My entries** appears only when a submitted entry exists; **Info** contains rules and related markets; **Chat** contains the call-specific feed. The header and scheduled chart or live audio remain above the tab row. Desktop retains its existing slip or activity rail and must not acquire a duplicate mobile copy in the accessibility tree.

## Culture scenario family

Culture uses the generic market-entry renderer, not the Mention renderer. Its customer-facing market controls cover exactly two launched shapes:

| Composition control | Required fixture | Open treatment | Resolved treatment |
| --- | --- | --- | --- |
| Binary market | `more-bieber-baby` with one explicit Yes/No selection | No redundant `Active` summary chip; the selected outcome fact is `Open`. Unknown event timing remains omitted. | Entry summary is `Won` or `Lost`; the outcome fact is `Resolved Yes` or `Resolved No`. |
| Multi-outcome market | `more-awards-winners` with multiple independently resolving Yes/No selections | Every selected film remains a separate leg labelled `Open`; this is not a single-choice poll. | Entry summary is `Won` only when every selected side matches. Every film retains its own `Resolved Yes` or `Resolved No` fact in both winning and losing entries. |

The required Culture entry states are **Active**, **Won**, **Lost**, **Full entry void/refunded**, and—only for a multiple-outcome entry—**One selection voided**. Active is a review state rather than a customer-facing chip. Open rows and the potential return already communicate that the entry is unresolved. The market lifecycle itself is Open or Resolved; Culture uses only the general-market vocabulary above and never borrows call-domain result language. A full Culture void returns the stake and omits payout; a partial void marks the affected selection in warning yellow and calculates the win from the remaining valid selections. The declared resolution source and market-specific fact determine Won/Lost; those remain entry-summary language only.

On desktop, `MarketEntriesPanel` and its shipping `MarketEntryCard` rows remain in the event rail beside event chat. On mobile, Culture uses the same **Picks/Results · My entries · Info · Chat** event-section tabs as the other event families while the trade ticket stays in its separate mobile sheet. It never reuses the Portfolio bottom sheet for entries. With no submitted entries, omit both the entry panel and its tab while preserving the rest of the event experience.

## Crypto scenario family

Crypto entries group predictions by timed window. The composition matrix is complete only when all four shapes are independently reviewable:

| Composition control | Required grouping | Direction coverage | Identity |
| --- | --- | --- | --- |
| Single asset · single window | One BTC, ETH, or SOL leg under one window | At least one Up and one Down fixture across the state set | Asset symbol |
| Single asset · multiple windows | The same asset in two or more close windows | Include an Up/Down mix so direction replacement and resolution are visible | Asset symbol |
| All 3 assets · single window | BTC + ETH + SOL grouped beneath one close time | Include both Up and Down legs | `Multi combo` |
| All 3 assets · multiple windows | BTC + ETH + SOL repeated across two or more close windows | Include mixed directions and partially resolved windows | `Multi combo` |

A submitted window contains either one asset or the complete BTC + ETH + SOL set. A partial two-of-three asset window is invalid at slip validation and therefore must not appear as a valid My entries fixture; document the invalid draft in the Slip scenarios rather than fabricating a submitted entry.

Crypto uses window and leg states together:

| Window/leg state | Required presentation |
| --- | --- |
| Upcoming | Empty status ring, asset-and-direction chips, and the original window label. |
| Live | Live indicator beside the active window label; the entry remains in play. |
| Settling | `Settling` at the affected window and `Settling…` at entry level when resolution is pending. |
| Correct | Resolved window uses the positive mark when every leg in that window is correct. |
| Wrong | Wrong leg remains identifiable; the resolved window uses the negative mark and the entry may become Lost even while later windows remain unresolved. |
| Void | Preserve the window and affected asset identity, state why it was voided, and return or recalculate according to whether valid legs remain. |

Required entry-level Crypto cases are In play, Settling, Early loss, Data gap, Won, Lost, plus Void/Refunded and recalculated mixed-void where supported by product settlement. All-correct resolves Won. **Early loss** proves that one confirmed Wrong leg can make the all-picks-must-win entry Lost while later Upcoming, Live, or Settling windows remain visible. **Data gap** preserves the card, window identity, last confirmed facts, and unresolved treatment when resolution data is absent; it must not infer a loss. No unresolved entry is labelled Lost merely because a feed is delayed.

## No entries and unbounded submitted entries

The native numeric stepper accepts any positive integer and deliberately has no maximum. Its visible output and accessible value text use the singular `1 entry` and plural `N entries`. Counts describe submitted entry cards, not picks, phrases, assets, or Crypto windows, and the renderer creates exactly the selected number. A separate **No entries** control writes `none`, disables the stepper, and opens the omission/empty behavior audit below rather than fabricating a zero-entry card. Returning from `none` restores the documented one-entry baseline.

| Surface | No submitted entries | One or more submitted entries |
| --- | --- | --- |
| Sports desktop | Omit the My entries panel. The appropriate slip, chat, sign-in, or event content keeps the rail. | Render `SportsEntriesPanel` in the event rail. |
| Sports mobile | Omit the My entries tab for an authenticated customer. A post-start signed-out recovery tab may remain as a separate auth contract. | Show the My entries tab and one full-width card per entry; selecting it displays inline tab content. |
| Mentions desktop | Omit `MentionEntriesPanel`; keep call-specific chat. | Render the entries panel above the same chat in the event rail. |
| Mentions mobile | Omit empty entry content and its tab; keep Mentions/Results, Info, and Chat available. | Render the same entry cards and facts in the optional My entries tab without repeating its heading. |
| Crypto desktop | Omit the My entries panel from the co-movement row. | Render `EntriesList` with its title/count treatment beside the co-movement card. |
| Crypto mobile | Keep the persistent My entries tab. Its shipping empty state reads `No entries yet`, explains that a placed entry will appear there, and offers `Make an entry`. | Render `EntriesList` with `bare` presentation and one full-width `LiveEntryCard` per entry. |
| Culture desktop | Omit `MarketEntriesPanel`; preserve the market slip or resolved context and event chat. | Render `MarketEntriesPanel` in the event rail beside chat. |
| Culture mobile | Omit the entry block and its tab while preserving Picks/Results, Info, and Chat. | Render the same `MarketEntryCard` facts in the optional My entries tab without repeating its heading or using a Portfolio sheet. |

An omitted state is not a blank white-space reservation. An empty state is a deliberate rendered recovery surface. Documentation must demonstrate the Crypto mobile empty state and explain the omission rules for the other cases without fabricating generic empty cards.

## Responsive presentation

### Desktop · 1440px

- My entries is embedded in the current Sports, Mention, or Culture rail or the Crypto lower panel; it does not cover the page.
- The list scrolls inside its allocated region when necessary and preserves card width, readable multipliers, and visible status copy.
- Sports, Mentions, and Culture may stack event chat beneath the entries list. The entry list must not absorb chat semantics or controls.
- At every submitted-entry count, entries remain individual cards; they are not merged into one large entry detail.

### Responsive · 768px

- Exercise the actual intermediate breakpoint. Do not scale a desktop screenshot and do not force a phone-only bottom sheet.
- Controls wrap without page-level horizontal overflow. Entry cards may stack with surrounding event content while retaining the same data and status language.
- Segmented toggles keep content-width labels and remain a single row when space permits; longer groups wrap naturally without stretching to the documentation column or truncating a label.
- Long player names, phrase labels, directions, multipliers, and payout values wrap or truncate according to the shipping renderer without hiding the result.

### Mobile · 390px

- Sports, Mentions, Crypto, and Culture render My entries as a normal tab panel with full-width cards and page/tab scrolling.
- Result toggles reflow to two columns so all choices keep readable labels and usable touch targets without horizontal scrolling.
- The mobile entry surface is **not** a dialog, drawer, launcher, modal, or bottom sheet; it has no scrim, drag handle, focus trap, or dismiss action.
- Sports, Mentions, and Culture expose the tab when entries exist and omit it when there is nothing to track. Crypto keeps the tab so its empty recovery remains reachable. Omitting an entry tab never removes the surrounding Results/Markets, Info, or Chat destinations.
- A Mention call places entries in the mobile **My entries** tab when submissions exist. The tab content starts directly with entry cards and does not repeat a visible heading; **Chat** owns its separate tab. With no entries, both the entry destination and its content are omitted while Chat remains available.
- Entry facts, ordering, lifecycle, stake, multiplier, and return remain identical to desktop. Presentation changes, settlement meaning does not.
- Respect the 16px page gutter and safe-area bottom padding. No card, progress rail, or amount may create horizontal page overflow.

## Accessibility and motion

- The region is a labelled `<section>` with the accessible name **My entries**. Desktop may supply that name through its visible heading; mobile tab content keeps the accessible name while omitting the redundant heading.
- All four mobile My entries controls expose `role="tab"`, selected state, and the associated tab panel. A count badge is included in the tab's accessible name without being announced twice. Entry cards remain labelled regions inside that panel and do not claim tab semantics themselves.
- Each entry is a semantic article. Do not add `role="button"` unless the entire card performs an action. Crypto cards that open Share support Enter and Space and show a visible focus indicator.
- Entry status and pick status use visible text in addition to color, check, X, ring, or live-dot icons. Decorative duplicate icons and asset artwork have empty alternative text.
- Numeric progress exposes current value, target, unit, and state in one concise accessible name. Continuous feed ticks are not individually announced.
- Announce meaningful transitions—entry moved to Settling, Early loss, Data gap, Won, Lost, Void, or Recalculated; pick moved to Hit, Miss, Correct, Wrong, or Mentioned—through one polite, debounced live region. A correction or result change that requires immediate attention may use an alert.
- Announcements include the affected entry/pick identity and changed financial result where applicable. They never announce only `green`, `red`, `check`, or `X`.
- Changing a documentation control moves neither product focus nor scroll unexpectedly. Clicking a documentation domain tab or changing it with Arrow keys swaps `entries-scenarios-panel` in place without scrolling the page; coverage-matrix activation is the deliberate exception and scrolls to `#entries-scenarios` before focusing the selected domain tab. In product, switching any My entries tab follows the shared tab focus pattern and preserves the event's normal reading order. Updates never steal focus from the customer.
- Reduced-motion mode removes pulse, number-slide, live-dot, and progress-transition animation while preserving the final value and status.
- Newest-first visual order matches DOM and reading order. Multiple-entry lists remain navigable without nested focus traps.

## Review controls and URL contract

- `?phase=0&section=entries` opens the shared section from Universal foundations.
- `entriesMode=review|compare` selects the single-category workspace or canonical cross-category comparison. `entriesCompare=<comparison-id>` selects the named comparison intent.
- `entriesDomain=sports|mentions|crypto|culture` selects the one visible domain tabpanel inside `#entries-scenarios`; the default is the documented Sports tab unless a valid URL value is present.
- `entriesViewport=both|desktop|mobile` selects the comparison shell. `both` is the default and places the desktop rail beside the active domain's mobile My entries tab; `desktop` and `mobile` isolate one presentation. Responsive QA still renders the route at 768px rather than inventing an `entriesViewport=responsive` value.
- `entriesSportsType=moneyline|spread|total-over|total-under|game-prop|player-prop|combo` selects the sports market shape.
- `entriesSportsLegs=1|2|3|4|5|6|7|8|9` selects picks per Sports entry. One leg keeps a single market; two or more legs use the multi-pick combo fixture. Nine legs is the product maximum.
- `entriesSportsState=live|won|lost|void|partial` selects the sports entry result. `partial` is the combo-only `Recalculated` case and normalizes to `void` for a single.
- `entriesSportsEvidence=in-play|all-unresolved|mixed-hit-in-play|all-hit|miss-with-retained-facts|all-void|one-void-valid` selects a valid pick arrangement for the chosen Sports shape and entry state.
- `entriesSportsCount=none|<positive integer>` selects omitted behavior or the exact number of Sports entry cards, with no maximum imposed by the documentation control. Legacy `single` and `multiple` review links normalize to numeric values.
- `entriesMentionsSide=yes|no` selects the prediction side for a one-leg Mention entry.
- `entriesMentionsLegs=1|2|3|4|5|6|7|8|9` selects phrases per entry. One leg is a single-term entry; two or more legs derive a multi-term combo automatically, with each phrase retaining its own submitted side.
- `entriesMentionsState=upcoming|live|pending|won|lost|void|partial` selects Upcoming/Pre-call, Live, Closed/Pending, Won, Lost, Full entry void, or One selection voided behavior. `partial` is available only for entries with two or more selections and normalizes to `void` for a single. Upcoming retains submitted sides without transcript facts. The seeded Pending combo preserves known phrase facts and marks exactly one phrase `Under review`; `Pending certification` is reserved for a call-wide evidence failure.
- `entriesMentionsEvidence=no-facts|all-unresolved|confirmed-and-unresolved|one-under-review|pending-certification|all-match|miss-with-retained-facts|all-void|one-void-valid` independently selects the valid phrase evidence arrangement.
- `entriesMentionsCount=none|<positive integer>` selects omitted behavior or the exact number of Mention entry cards, with no maximum imposed by the documentation control. Legacy `single` and `multiple` review links normalize to numeric values.
- `entriesCryptoType=single-single|single-multiple|multi-single|multi-multiple` selects asset count first and window count second.
- `entriesCryptoState=in-play|settling|early-loss|data-gap|won|lost` selects the Crypto lifecycle/result or recovery case. `early-loss` is offered only for a multiple-window composition because its purpose is to prove that a later window stays visible after an earlier confirmed Wrong leg.
- `entriesCryptoEvidence=live-upcoming|settling|all-correct|wrong|wrong-with-later-windows|missing-resolution-data` preserves the pick/window evidence identity in copied links.
- `entriesCryptoCount=none|<positive integer>` selects the desktop omission/mobile empty state or the exact number of Crypto entry cards, with no maximum imposed by the documentation control. Legacy `single` and `multiple` review links normalize to numeric values.
- `entriesCultureType=binary|multi-outcome` selects the binary Bieber market or the independently resolving awards market.
- `entriesCultureState=active|won|lost|void|partial` selects Active, Won, Lost, Full entry void, or One selection voided while the shipping renderer keeps valid pick facts as `Open`, `Resolved Yes`, or `Resolved No`. `partial` is available only for the multi-outcome shape and normalizes to `void` for a binary entry.
- `entriesCultureEvidence=open|all-match|mixed-factual-outcomes|all-void|one-void-valid` preserves the factual or void evidence preset in copied links.
- `entriesCultureCount=none|<positive integer>` selects omission or the exact number of Culture entry cards, with no maximum imposed by the documentation control. Legacy `single` and `multiple` review links normalize to numeric values.
- The standard `entriesMentionsState=pending&entriesMentionsEvidence=one-under-review` fixture shows known phrase facts plus exactly one `Under review` phrase. `pending-certification` is the separate source-wide evidence preset, not a competing entry state.
- Copied review links preserve every family control so a particular market, entry result, pick result, count, and viewport can be reopened without manual setup.
- Activating a Market-type coverage row writes `entriesDomain`, its type plus the preserved or normalized result/count, and `#entries-scenarios`; direct page load restores valid selected values, the visible tab/panel, and the anchored workspace, while row activation also focuses the matching `entries-domain-tab-*` control after scrolling. Direct load does not manufacture a second focus move, and ordinary domain-tab interaction does not scroll.
- In-page and hand-authored invalid combinations are rewritten to canonical query values instead of leaving the URL in disagreement with the rendered state. Examples: a single sports pick cannot be `Recalculated`; a resolved Mention cannot contain `In play`; a Crypto Won entry cannot contain a Wrong leg.

`app/entries/registry.ts` owns stable scenario identity, valid semantic combinations, search terms, comparison mappings, surface expectations, and canonical routing. `SharedEntriesScenarioDocumentation` owns the finder, controls, comparison, indexes, and tabpanel. `SportsEntriesScenarioSpecimen`, `MentionsEntriesScenarioSpecimen`, `CryptoEntriesScenarioSpecimen`, and `CultureEntriesScenarioSpecimen` translate registered routes into deterministic shipping fixtures; `EntriesScenarioPair` supplies its desktop/mobile comparison shell. Expectations remain separate from rendered observation. See [My Entries state conservation](./entries-state-conservation.md) and [My Entries drift and self-review](./entries-drift-and-self-review.md).

## Acceptance checklist

- Sports visibly covers moneyline/winner, spread/puck line, game total, game prop, player prop, and combo entries.
- Crypto visibly covers single asset/single window, single asset/multiple windows, all three assets/single window, and all three assets/multiple windows, with both Up and Down legs represented.
- Mentions visibly covers single-term Yes, single-term No, and multi-term Yes/No combos.
- Culture visibly covers binary and independently resolving multi-outcome entries using `MarketEntriesPanel` / `MarketEntryCard`, with an unbadged Active state, Won and Lost summaries, plus `Open`, `Resolved Yes`, and `Resolved No` pick facts.
- Culture also covers full-entry void/refund and multi-outcome partial void; Mentions covers the same distinction for single- and multi-selection entries.
- Every family distinguishes its applicable entry-level Live/In play, Pending/Settling, Early loss/Data gap, Won/Lost, and Void/Recalculated meaning from pick-level result facts.
- Combo review includes all-hit, mixed hit/pending, one-miss, one-void/recalculated, all-void/refunded, and settlement-pending cases where the domain supports them.
- Every family is reviewable with the separate No entries state and any positive submitted-entry count, using omission or the intentional Crypto mobile empty state as specified.
- Omitted states and the Crypto mobile empty state follow the table above.
- Desktop uses the embedded rail/panel; mobile uses the domain's My entries tab content and never the Portfolio bottom sheet.
- Desktop, 768px responsive, and 390px mobile use the shipping renderers and the same deterministic data.
- Status, multiplier, stake, potential/final return, and pick outcomes reconcile within every card and across viewports.
- Tab semantics, card semantics, keyboard actions, live announcements, focus behavior, reduced motion, and no-horizontal-overflow checks pass.
- The Entry state control is a labelled segmented pressed-button group; the separate Evidence preset exposes every valid pick-level arrangement without collapsing it into the entry state.
- Every stable registry ID is conserved or explicitly migrated, and every registered scenario declares both surface expectations.
- Finder results, State and evidence coverage, Market-type coverage, copied URL state, visual baselines, and this written contract are updated together whenever a market, lifecycle state, evidence condition, or surface rule changes.
- Cross-category comparison statuses come from independent rendered observations. Intentional differences and unsupported states are explicit; registry expectations cannot self-report Pass.
- A confirmed shared-invariant drift is flagged to the product owner and fixed in every affected shipping component and in-context page in the same change.
- Every coverage-index row selects `entriesDomain` and its exact type/composition, preserves the positive entry count except for `none` → `1` promotion and invalid-state normalization, updates the shareable query plus `#entries-scenarios`, scrolls to the consolidated workspace, and focuses the selected `entries-domain-tab-*` control; Over/Under, Yes/No, and one/multiple-window variants remain separate rows.
- Sports, Mentions, Crypto, and Culture are four accessible tabs controlling one visible tabpanel; only the active domain's controls and desktop/mobile specimen are mounted, while every domain's query-backed settings survive tab switches.
