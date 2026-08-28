# Portfolio scenario contract

The shared **Portfolio scenarios** section is the canonical review surface for summary cards and entry details across launched Sports, Mentions, Crypto, Culture, Contests, and Streaks. Open it under Universal foundations with `?phase=0&section=portfolio`.

The audit identifies renderer provenance per family. Sports, Mentions, Culture, Contest, and Streaks scenarios render card and panel fixtures from the shipping Portfolio document. Crypto Active and available terminal examples reuse the shipping BTC and multi-window Portfolio fixtures, including their live and settled price graphs. Settling, Voided, and terminal combinations not present in the shipping document remain explicitly labelled **Local lifecycle audit · non-shipping** in the active card/detail pair; they must not be described as shipping Portfolio cards. Those local audits use one pure presentation builder shared by the review card and detail, show submitted amount plus Potential payout, Won, or Refunded as applicable, and preserve every timed-window row. Because they are audit fallbacks rather than shipping UI, they do not invent a customer action. Shipping fixtures are available at a fluid full-width desktop product viewport, a true isolated 768px responsive viewport, and a true isolated 390px mobile viewport. Local lifecycle audits use matching full-width, 768px-wide responsive, and 390px-wide mobile review stages with explicit viewport modifiers; they are host-rendered audits, not embedded shipping pages, and are not described as isolated CSS viewports. **Desktop + mobile** is the default review mode for every category tab: the full-width desktop card/sidepanel renders first, and the mobile card/bottom-sheet follows below at its 390px review width. Focused Desktop, Responsive · 768px, and Mobile · 390px modes remain available and URL-addressable. Dated visual evidence records the representative scenario actually inspected in each domain × viewport cell; availability is not itself a claim that all 225 scenario × focused-viewport combinations received manual inspection.

### Embedded public-profile startup guard

The shipping `public/portfolio/index.html` must invoke `portfolioPruneHiddenZeroOutcomeMetrics(document)` during startup and must never reference the retired `portfolioPruneZeroReturnedMetrics` helper. A startup exception prevents the embedded public profile—especially the 390px mobile surface—from rendering. The rendered-source test guards both conditions; a 390px browser smoke still confirms that profile and portfolio content render.

The rendered page leads with one compact review toolbar and one URL-backed **Portfolio scenarios** workspace at `#portfolio-scenarios`. It does not render six long Sports, Mentions, Crypto, Culture, Contest, and Streaks specimen sections. Instead, one review tablist swaps one category's selector, summary card, and matching detail inside a single mounted panel while every family's previous selection remains available in the review URL. Sports is the first and default category.

The scenario workspace begins directly with its review tabs and active evidence controls; it does not repeat the page title or add a second explanatory intro. It also does not render a separate Coverage matrix. Coverage remains enforced by the registry and automated safeguards without rendering a second matrix beneath the in-context components. The completed implementation audit, drift decisions, and repeatable verification gate are recorded in [Portfolio drift and self-review](./portfolio-drift-and-self-review.md).

## Tabbed scenario workspace

- The **Portfolio scenario views** tablist contains exactly six review tabs: **Sports**, **Mentions**, **Crypto**, **Culture / general**, **Contests**, and **Streaks**. These are the complete registry-family evidence views; Sports is first and selected by default.
- Current handoff readiness is intentionally scoped: **Mentions** and **Culture / general** are complete ready domains. The Sports tab is labelled **NFL Portfolio ready** because Phase 6 is the authoritative NFL Portfolio specification and this Phase 0 audit mirrors it. NHL, NBA, and explicitly labelled supplemental Sports regression scenarios keep the wider Sports audit in progress; they do not alter or expand the Phase 6 handoff claim. **Crypto**, **Contests**, and **Streaks** remain labelled **WIP**. Culture Void/refunded is explicitly covered for every applicable Culture entry shape.
- Exactly one tabpanel is visible and mounted. Its accessible name comes from the active `portfolio-domain-tab-*` tab, and its stable panel ID is `portfolio-scenarios-panel`.
- Selecting a tab changes only `portfolioDomain`; it does not reset the shared viewport or any family's selected scenario. It also preserves the Sports and Mentions composition values.
- Each inactive family retains its existing `portfolioSports`, `portfolioMentions`, `portfolioCrypto`, `portfolioCulture`, `portfolioContests`, or `portfolioStreaks` query-backed setting. `portfolioSportsPicks` and `portfolioMentionsPicks` remain paired with their respective family settings. Returning to a tab restores a valid control combination and matching card/detail pair rather than mixing an inactive family's values into the active family.
- Left and Right Arrow move between tabs and wrap at either end. Home moves to Sports and End moves to Streaks. The tablist uses roving keyboard focus, so only the selected tab is in the ordinary Tab sequence.
- Pointer selection and Arrow-key navigation replace the active panel without moving the page scroll. The six review tabs use one content-width track and remain horizontally scrollable at narrow widths rather than stretching or squeezing their labels.
- Any programmatic domain change reveals the selected tab inside that horizontal track before returning the workspace to view.
- `portfolioViewport` is shared by all six registry families. Its first/default value is **Desktop + mobile**, so changing category immediately retains both surfaces; the desktop specimen fills the review width and renders above the mobile specimen. Focused Desktop, Responsive · 768px, and Mobile · 390px modes remain selectable. Changing the viewport updates the active pair and remains in effect when another review tab is selected.
- Category tabs are the required evidence for customer terminology, metric order, evidence blocks, actions, and renderer provenance. Changing shared shipping behavior still requires the affected in-context category implementation, registry contract, tests, and documentation in one reviewed change.
- Scenario controls are visible labelled pressed-button groups, not native dropdowns. The **Scenario family** group first separates **Single**, **Combo**, and **Operations**. A Single then exposes **Moneyline**, **Spread / puck line**, **Full-game total**, **Game props**, and **Player props** before showing only the applicable lifecycle or example choices. Combo and Operations skip the irrelevant market row and show their own contextual choices.
- Composition is a separate control wherever it can vary. Matching the authoritative Phase 6 catalogue, Sports exposes **Picks in entry** values 2–9 only for the live Combo fixture; the other Combo fixtures retain their authored composition. Mentions first exposes **Selection composition**: **Single selection** always means exactly one pick, while **Multiple selections** means 2–9 and then exposes those valid **Picks in entry** values. `portfolioMentionsPicks` is the canonical source for both controls, so the page can never show Single with 2–9 picks or Multiple with one pick. Sports Single stays fixed at one pick. Phase 0-only operational Combo review remains supplemental and may expose the count for regression coverage. Portfolio documents submitted entries, so zero picks is never a valid state.
- Other families use the same button treatment at the axes they need: Crypto chooses its stable review shape then lifecycle, Culture chooses Entry type, then a single-selection example when applicable, then state/result, Contests chooses **Entry shape**—**1 entry** or **Multiple entries**—then lifecycle/result, and Mentions chooses composition then lifecycle. Internally, Crypto groups by `composition`; Contests groups by `entryCount`. Their visible labels name the actual fixture shape, so neither control collapses into repeated unlabeled lifecycle buttons or implies an unsupported count. Switching between equivalent groups preserves the current lifecycle when that lifecycle exists in the destination group. The explicit exceptions prevent contradictory states: switching the one-pick-only `mentions-single-active` fixture to Multiple selects Scheduled, and reducing `mentions-partial-void` to one pick selects Full entry void because one voided pick is the whole entry. Every segmented track hugs its labels rather than filling the documentation column; buttons wrap only when the available width requires it, retain 44px targets, and use `aria-pressed`; they are filters, not tablists.
- Streaks chooses Active or Resolved and then Ready, Voided pick, Pending pick, Completed 25/25, Time expired, or Incorrect pick. These controls frame the shipping cards and details.

## Shared category anatomy and ownership

The six shipping category views collectively prove the shared Portfolio anatomy. Card and detail remain separate presentations paired by one fixture key; there is no synthetic reference view and no permission to force every category into identical evidence or terminology. The rendered order is invariant unless a product decision explicitly changes it:

| Slot | Required | Shell responsibility | Category responsibility |
| --- | --- | --- | --- |
| Identity | Yes | Image/title/subtitle placement, truncation, and responsive order | The customer-facing title, domain identity, matchup/event/window context |
| Lifecycle/status | Yes | Status position and semantic styling | The valid vocabulary and whether the state is entry-, event-, pick-, or evidence-level |
| Metrics | Yes | Layout, alignment, omission of empty values, and responsive distribution | Applicable values and labels; the shared default order is progress/result, multiplier/rank, amount/entry, then payout/prize/refund, while current archetype-specific shipping order remains preserved under PORT-D002 |
| Summary evidence | Optional | Spacing and overflow behavior | Selection chips, current pick, compact score/progress, or roster summary |
| Detail blocks | At least one | Sidepanel/bottom-sheet order, dividers, scroll, and focus behavior | The approved evidence blocks listed below |
| Actions | Yes when an action exists | Placement, touch target, focus return, and responsive visibility | Capability and copy: details, share, switch entry, history, or make pick |

Metrics appear only when they add unique financial or progress meaning. Start time, live result, official score/stat, operational status, postponed-date copy, and carry-over copy belong in the identity subtitle or evidence block, never in a bespoke fourth summary column. A two-metric row anchors its first value left and its second value right. Fully refunded singles collapse the refund into the subtitle and omit the metric row; refunded combos retain only the useful picks/progress and refund values.

One financial-visibility rule is universal across all six categories and both Portfolio surfaces: omit the **Returned** metric entirely when its value is exactly `$0`, in the summary card and in the matching detail panel. Do not reserve an empty metric slot or substitute a zero-value **Returned** row. A positive winning return remains visible under the category's existing approved label; refunds use **Refunded**. Culture/general voided entries show the refunded stake; Contest Void/refund remains unresolved under PORT-D004.

One mobile placement rule is also universal: a Portfolio summary-card status chip occupies the card's top-right corner. Title and subtitle copy reserve that corner and wrap independently; their length must never push the status chip below the header. Entry-count chips remain separate metadata and may sit immediately beside a status chip where both are required.

One terminal-action rule is universal across desktop sidepanels and mobile bottom sheets: a fully voided entry has no primary or secondary CTA. The detail surface retains dismissal, its void evidence, and clear refund information; it does not add **Back to markets**, **Share**, or another terminal action. A fully refunded single puts the refunded amount in its subtitle and omits the obsolete multiplier/metric row. Recalculated entries with remaining valid selections are not fully voided and retain the action appropriate to their final result.

Portfolio summary cards do not repeat lifecycle or settlement text as a metric when the same fact is already explicit in the identity subtitle or status treatment. For example, a closed Mention entry says **Settlement pending** beneath its title without repeating **Closed**, and it must not also reserve a **Pending / Settlement** value column. That space remains available for meaningful entry data such as picks, multiplier, and amount. The matching detail may retain settlement context where it supports the full evidence view.

The closed detail-block set is `pick-list`, `scoreboard`, `numeric-progress`, `price-chart`, `window-groups`, `phrase-evidence`, `outcome-evidence`, `contest-roster`, `contest-entry-switcher`, `adjustment-notice`, `streak-progress`, and `streak-history`. Adding a new block changes the shared Portfolio contract and requires documentation, registry expectations, an in-context renderer, and parity evidence in the same change.

| Archetype | Domains | Required category blocks | Blocks it must not inherit |
| --- | --- | --- | --- |
| `market-entry` | Sports, Mentions, Crypto, Culture/general | Sports `pick-list`; Mentions `phrase-evidence`; Crypto `window-groups`; Culture `outcome-evidence` | `contest-roster`, `streak-history` |
| `contest-entry` | Contests | `contest-roster`; `contest-entry-switcher` when multiple entries exist | Mention, Crypto, and Streak-specific evidence |
| `streak-entry` | Streaks | `streak-progress`, `streak-history` | Contest rank/roster and market multiplier/window evidence |

`app/portfolio/registry.ts` owns scenario selection, axes, provenance, parity groups, required/prohibited blocks, financial meaning, and viewport coverage for exactly **92 live scenarios** across six domains. That inventory is 67 retained originals after the approved retirement of `PORT-D007`, plus 25 additive records; the immutable original-68 snapshot remains unchanged. The live [Portfolio scenario baseline](./portfolio-scenario-baseline.json) owns the conserved ID → domain/archetype/fixture/provenance mapping; the separately protected 68-record snapshot and approval ledger prevent an unapproved retirement, remap, or provenance change from being hidden by editing the registry and live baseline together. Shipping summary-card markup and detail-template data are separate authored structures in `public/portfolio/index.html`, joined by one fixture key. One gate proves that every shipping registry record has both hooks. A second, independently derived source observer extracts the real card subtree and matching detail template to check shared anatomy, category-owned evidence, contest entry-switcher behavior, and financial meaning. Browser review remains required for pixel-level and responsive parity.

Markdown is not a runtime data source. A behavioral documentation change must therefore update the registry, locked baseline when applicable, affected shipping in-context card/detail, and proving test in one change. Editing this file alone does not update the prototype.

## Additive coverage without state loss

The live inventory is **92 = 67 retained protected originals + 25 additions**. The immutable original 68 remain the fail-closed conservation boundary, with the single approved retirement recorded in the approval ledger. These additions fill missing result, lifecycle, or composition cells without renaming a retained protected ID, removing another scenario, or adding a synthetic reference scenario. Each addition must render the actual in-context Portfolio summary card and matching desktop sidepanel/mobile bottom sheet.

| Added scenario ID | Added coverage and required evidence |
| --- | --- |
| `nfl-combo-pregame` | Supplemental Sports Combo · Pregame regression fixture. Card and detail preserve its authored scheduled picks, amount, multiplier, and potential payout without adding a Phase 6 composition control. |
| `nfl-spread-won` | Sports Spread / puck line · Won. Official score and selected line prove the winning margin. |
| `nfl-spread-lost` | Sports Spread / puck line · Lost. Official score and selected line prove the losing margin. |
| `nfl-total-lost` | Sports Full-game total · Lost. Official score proves the losing combined total. |
| `nfl-game-prop-live` | Sports Game props · Live. First-half score and clock provide in-progress evidence. |
| `nfl-game-prop-won` | Sports Game props · Won. Halftime evidence proves the result and settled return. |
| `nfl-game-prop-lost` | Sports Game props · Lost. Halftime evidence proves the loss without a zero Returned column. |
| `nfl-prop-won` | Sports Player props · Won. Recorded player evidence proves the result and settled return. |
| `nfl-spread-correction-won` | Sports spread · Corrected to Won. The corrected official score and selected line explain the result transition and winning return. |
| `nfl-spread-correction-lost` | Sports spread · Corrected to Lost. The corrected official score and selected line explain the result transition without a zero-return metric. |
| `nfl-total-correction-won` | Sports full-game total · Corrected to Won. The corrected combined score crosses the selected line and exposes the winning return. |
| `nfl-total-correction-lost` | Sports full-game total · Corrected to Lost. The corrected combined score falls below the selected line. |
| `nfl-game-prop-correction-won` | Sports game prop · Corrected to Won. Corrected halftime evidence changes the event-level selection from Lost to Won. |
| `nfl-game-prop-correction-lost` | Sports game prop · Corrected to Lost. Corrected halftime evidence changes the event-level selection from Won to Lost. |
| `nfl-prop-correction-won` | Sports player prop · Corrected to Won. The corrected official player statistic changes the selection from Lost to Won; the protected `nfl-correction` fixture remains the matching corrected-to-Lost case. |
| `general-binary-no-won` | Culture/general standalone No · Won. Card and detail agree on the submitted No side, official factual outcome, settled amount, and entry-level win. |
| `general-binary-no-lost` | Culture/general standalone No · Lost. Card and detail preserve the submitted No side and official factual outcome while showing the entry-level loss without a fabricated win metric. |
| `culture-binary-lost` | Culture binary · Lost. Card and detail retain the submitted Yes/No side and market-specific resolved fact that explains the loss. |
| `culture-awards-lost` | Culture multi-outcome · Lost. Detail retains every submitted film/side and its official fact; at least one mismatch visibly explains the entry result. |
| `contest-lost-one` | Contest · one entry · Lost/out of the money. Card and detail agree on roster, rank, amount, and no-prize result. |
| `contest-won-multi` | Contest · multiple entries · Won. Summary and detail preserve the entry count, winning entry/prize/net result, and the detail entry switcher. |

Result coverage is explicit and category-appropriate:

| Family | User-facing result controls | Void disposition |
| --- | --- | --- |
| Sports single/combo | Won, Lost, Push, Void, and recalculated/refunded variants where applicable | Implemented |
| Mentions | Won, Lost, and Void, with phrase facts kept separate from the entry result | Implemented |
| Crypto | Won, Lost, and Voided | Implemented; unsupported shipping combinations remain labelled local audits |
| Culture/general standalone, binary, and multi-outcome | Active, Won, Lost, and Void/refunded | Every Culture entry shape includes explicit refunded-stake evidence on desktop and mobile |
| Contest one-entry and multiple-entry | Scheduled, Live, Won, and Lost | Contest Void is **Decision required** under PORT-D004; do not add or imply it without approval |
| Streaks | Completed 25/25 maps to Won; Incorrect pick maps to Lost; Time expired maps to the distinct Expired result and may still award its approved bonus | Entry-level Void is **N/A**: `streak-voided` is a voided-pick fact and the streak remains Active |

## Scenario families

### Sports single entries

- Phase 6 is the source of truth for NFL Portfolio. The Phase 0 NFL parity subset must preserve every Phase 6 Single/Combo fixture, its customer-facing label, Single market assignment, card/detail mapping, and the Phase 6 rule that only the live Combo fixture exposes the 2–9-pick size control. The Phase 0 registry also retains four explicitly supplemental regression fixtures—Spread Won, live Anytime TD, live Passing yards, and Player prop Won—because they protect result/evidence coverage; they are not Phase 6 catalogue entries and cannot redefine Phase 6 readiness. Automated checks fail on an unclassified difference in either direction.
- Ordinary **Lost** is a first-class lifecycle state for every single-market type. It is separate from **Corrected to Lost**, which is reserved for a previously settled result changed by an official review.

- Every Sports Single and Operations example represents one submitted pick. Its composition is fixed rather than presented as an adjustable control.
- Pregame/scheduled, live, won, lost, push, and void.
- Moneyline, spread, total, game prop, and player prop examples.
- NFL is the base contract; NBA and NHL specimens verify league-specific labels and data without forking the Portfolio shell.
- Operational event cases: delayed, suspended, rescheduled, postponed, canceled, no contest, final awaiting settlement, and stat correction.
- Delayed, suspended, rescheduled, postponed, and settlement-pending entries remain Active until the provider declares a terminal outcome.
- Canceled and no-contest entries explain the void/refund.

### Sports combo entries

- In the authoritative Phase 6 catalogue, **Picks in entry** varies the live Combo from two through nine picks. Changing the count reuses deterministic selections and updates the summary card and detail together. Other Combo fixtures retain their authored composition and do not gain a Phase 0-only count control.
- Pregame preserves every scheduled pick plus amount, multiplier, and potential payout before any live evidence exists.
- Won and lost resolution.
- `1 pick voided`, with the remaining multiplier and payout recalculated.
- Fully voided/refunded combos.
- Picks retain their own progress and outcomes inside one entry detail; the summary card reports the combo-level lifecycle.

### Earnings-call Mentions entries

- Scheduled date and time form one compact phrase with no separator between them: **Aug 6 4:30pm**. A bullet may separate that phrase from preceding event context, but never split the date from its time.
- Mentions portfolio titles use the source identity **Ulta earnings call**. Do not append **terms** to the title; submitted phrases and sides remain in the subtitle or multi-selection chips.
- Selection-summary chips belong only to unresolved multi-selection entries. Desktop Scheduled, Live, and Closed/pending cards may show them as compact submitted-selection evidence; resolved Won, Lost, recalculated, and refunded summary cards do not. A single-selection card keeps the submitted phrase in its identity and never repeats it as a chip. The matching Details surface remains the source of truth for every resolved phrase and uses the shared outcome symbols: hit for correct, canonical `miss.svg` for incorrect, and the warning-yellow Icon Library `MinusCircle` asset (`void.svg`, source node `1:4363`, fill `#FFB516`) for voided.
- A partial-void multi-selection summary keeps its subtitle to the date, labels the final money **Won**, and stays compact without selection chips. The matching detail rows retain every winning and voided selection, preserve void-first ordering, and mark the voided selection with the same Icon Library `MinusCircle` asset. It never presents this as a voided entry, repeats the void in the subtitle or a separate badge, or describes the result as returned or refunded.
- A fully voided Mentions entry labels the restored stake **Refunded** in the financial metric on both the summary card and detail surface. The card subtitle retains the selection and date context but does not repeat **Refunded**. **Won** is reserved for a successful entry, including a successful entry recalculated after one selection was voided; do not use it for the full-refund state.
- **Selection composition** is reviewer-visible behavior derived from the canonical count: `1` is **Single selection**, and `2` through `9` are **Multiple selections**. Choosing Single writes one pick. Choosing Multiple restores the last valid 2–9 count remembered in the current session or uses two when no such count exists. Missing, unsupported, zero, and out-of-range count values canonicalize to one on first load.
- The protected `mentions-single-active` ID is retained solely to preserve the shipping Nvidia Yes card and detail; its reviewer-visible lifecycle is **Scheduled**, not Active. It is the one-selection Scheduled fixture. `mentions-scheduled` is the two-to-nine-selection Scheduled fixture. Live, Closed, Won, Lost, partial-void, and full-void records remain count-driven across one through nine where semantically valid. This preserves every shipping component without presenting two pre-call lifecycle concepts.
- Lifecycle remains selected when count or composition changes wherever the destination is valid. Switching Scheduled between Single and Multiple swaps the backing Nvidia and Ulta fixtures while keeping **Scheduled** selected. Reducing `mentions-partial-void` to one pick selects Full entry void because voiding the only pick voids the full entry.
- Every reviewer-visible lifecycle resolves to a protected record, and `portfolioMentions` is the source of truth for which one is selected. **Scheduled** is the single pre-call lifecycle: `mentions-single-active` preserves the shipping one-selection Nvidia fixture and `mentions-scheduled` preserves the shipping multi-selection Ulta fixture, but both display as Scheduled and never appear together for the same composition. The remaining records are `mentions-live` (Live), `mentions-closed` (Closed / pending), `mentions-won` (Won), `mentions-lost` (Lost), `mentions-partial-void` (One selection voided), and `mentions-void` (Full entry void).
- A one-selection Mentions card or detail places the selected phrase and submitted side in its identity header/subheader and omits the separate option pill. Two-to-nine-selection entries retain option pills only while unresolved on desktop. Mobile summaries remain compact, and all resolved summaries omit pills across desktop and mobile; Details retains every submitted phrase and outcome.
- Lost multi-selection Mentions details prioritize the incorrect selection before correct selections. The missed phrase and its miss icon remain visible in Details even though the resolved summary card is compact.
- Live entries label only confirmed phrases as Mentioned; unresolved phrases do not add a redundant Listening status. Their summary cards retain the same multi-selection anatomy as live Sports combos: multiplier, amount, and potential payout stay in the header; selection chips remain visible below, with completed predictions marked individually instead of being replaced by one aggregate progress metric.
- Scheduled, Live, and Closed / pending multi-selection summary cards preserve the submitted phrase text in selection chips below the header. Closed / pending keeps those phrases visible as pending evidence rather than replacing them with only an aggregate pick count; the responsive product may still move the complete phrase list into the detail surface at its established mobile breakpoint.
- Won and lost entries keep `Mentioned` / `Not mentioned` as phrase facts; the entry result follows from whether every submitted Yes/No prediction matches those facts.
- A void does not infer phrase facts. Every prediction is marked `Voided`, the source invalidation is explained, and the submitted amount is refunded.
- Closed means the call ended but result certification or settlement is pending; it remains Active and does not show Won/Lost.
- Won and lost entries show phrase facts plus the final combined result; void entries show the refunded amount instead of a payout.
- Operational market availability is expressed as `Temporarily unavailable` in the outcome/slip system. It is not an earnings-call lifecycle state.

### Crypto entries

- The legacy registry axis names `single-window` and `multi-window` are protected identifiers, not customer-facing taxonomy. Reviewer labels are corrected to the actual shipping shapes: `btc` is one-asset BTC across eight windows, while `multi-parlay` is BTC/ETH/SOL across two windows. PORT-D005 is limited to whether the protected keys or fixture mappings should be renamed/remapped; this release preserves those stable keys and URLs, not obsolete visible labels. Local-audit fallbacks continue to use the protected keys solely for stable URLs and renderer selection.
- Both protected review-key groups independently demonstrate Active, Settling, Won, Lost, and Voided lifecycles. They must not be combined with an additional asset/window selector that could claim a shape the selected shipping fixture does not have.
- Single-window Active, Won, and Lost plus multi-window Active and Won use the shipping Portfolio card/detail fixtures. Their live and settled price graphs are part of the proof, not documentation-only redraws.
- Settling, Voided, multi-window Lost, and other unsupported terminal combinations use the labelled local lifecycle renderer until equivalent shipping fixtures exist. An independent test executes that renderer's presentation builder for all five local states and derives identity, status, metrics, timed-window evidence, and financial meaning from the rendered labels rather than from registry expectations.
- Active cards identify the open window and current directions without implying an outcome. Settling keeps the entry Active and explains that close prices are being verified.
- Multi-window details group legs beneath their original window headers and preserve each window's close time, asset directions, and partial resolution.
- Won and Lost cards show the terminal multiplier and return consistently with their detail. Voided entries show the returned stake and provider explanation rather than a zero win.
- Crypto uses the same desktop sidepanel and mobile bottom-sheet shells as every other Portfolio entry; its window grouping is content, not a separate navigation model.

### Culture entries

- The **Culture / general** domain begins with a selectable standalone Yes/No Technology entry using the submitted No proposition. Its Active, Won, and Lost controls render the shipping card and detail and do not reintroduce a Pick metric column.
- For single selections, **Single-selection example** switches between two distinct shipping fixtures: **Scheduled date** uses the standalone Technology example and **No fixed date** uses the Bieber binary example. It demonstrates the two timing treatments; it is not an independent timing axis applied to one market, and changing it intentionally changes the example market.
- Binary and independently resolving multi-outcome entries each expose Active, Won, and Lost. The protected generic `culture-binary-resolved` and `culture-awards-resolved` IDs remain in place as the Won examples; additive Lost IDs make the user-facing result explicit without remapping those protected records.
- The Portfolio tab supplies the active entry state. Active Culture cards and detail identities name the domain without repeating `Active`; documentation controls may still use `Active` to identify the selected fixture.
- The binary Bieber active card deliberately omits timing because no reliable future event date is known. Its terminal card and detail may show the factual confirmation/settlement date after the outcome exists.
- The awards entry preserves every selected film and its Yes/No side. Multiple selections are valid because each film resolves independently.
- Active Culture details report selected Yes/No predictions without earnings-call listening language. Won and Lost details pair every pick with the market-specific fact `Resolved Yes` or `Resolved No`; `Mentioned` / `Not mentioned` remains exclusive to Mentions, while `Won` / `Lost` remains the entry-level financial result.
- Active desktop multi-outcome summaries may show selected-film option pills. Resolved Won, Lost, partial-void, and fully voided Culture summaries omit those pills, matching Sports and Mentions; the Details surface retains every selected film, submitted side, factual outcome, and void evidence.
- Culture Portfolio review uses Active → Won/Lost for entry-level controls in Phase 4 and every later cumulative phase. The underlying Culture market still uses Open/Resolved factual lifecycle language; Portfolio labels the submitted entry as Active, Won, or Lost. A source event that later needs a certification interval may add a pending state, but it must not inherit transcript semantics.
- Culture Void is implemented under the approved PORT-D003 decision: the entry is voided, the full stake is refunded, and no payout is shown.

### Contest entries

- **Entry shape** separates **1 entry** from **Multiple entries**; it is not a numeric count editor and does not imply that every positive count is independently configurable.
- Each entry shape exposes Scheduled, Live, Won, and Lost. A no-prize terminal fixture may say **Out of money** to the customer, but that is the Lost result for the selected shape rather than a fifth lifecycle.
- The protected `contest-resolved-one` ID remains the one-entry Won example and `contest-resolved-multi` remains the multiple-entry Lost/net-loss example; additive `contest-lost-one` and `contest-won-multi` records complete the result × entry-count matrix without remapping either protected record.
- Switching Entry shape preserves the current Scheduled, Live, Won, or Lost meaning by selecting the corresponding registered fixture. The control and URL never combine a one-entry fixture with Multiple entries, or a multiple-entry fixture with 1 entry.
- The selected entry remains stable when the viewport changes or the detail is reopened.
- Contest cards stay contest-owned; they do not inherit sports-market payout or pick-progress rules that do not apply.
- Contest Void is **PORT-D004 · Decision required**. It is not implemented or implied by another category's shell or lifecycle.

### Streak entries

- Active Streaks cover Ready, Voided pick, and Pending pick.
- Terminal Streaks cover Completed 25/25 as Won, Incorrect pick as Lost, and Time expired as the distinct Expired result; an Expired fixture may still show its approved bonus.
- `streak-voided` is not an entry-level Void result: the affected pick is voided and the Streak entry remains Active. Entry-level Void is therefore N/A for Streaks.
- The summary card preserves progress and the next valid action. Detail preserves the same progress, complete pick history, terminal reason, and reward where applicable.
- Streaks has its own archetype. It shares Portfolio containers, focus behavior, responsive destinations, and formatting without inheriting market multiplier or contest rank rules.
- All six states use the shipping in-context Portfolio cards and detail templates rather than documentation-only recreations.

## Desktop behavior

- The summary card is concise and remains in the Portfolio feed.
- When the Phase 12 social profile header is present, its Followers/Following count group ends at the same trailing edge as the feed filters. A visitor's Follow control, when present, occupies the analytics-rail column; the Profit / Loss rail begins 16px above the feed controls to keep the overview compact.
- On mobile, Record is a first-class peer of Active and Resolved. Its Profit / Loss chart and metric tiles render directly and edge to edge in the Record tabpanel, with no additional rounded outer card or outer content padding; the desktop and compacted-tablet analytics summary retains its card treatment outside that tab model.
- The mobile All / Contests / Markets filter preserves a 44px minimum target for every option, but All uses a narrower fixed segment so the two counted categories have more room. The selected background still slides and resizes between segments, and reduced motion still removes that transition.
- Portfolio display names use Steradian in both the shared social profile header and the standalone Portfolio document; handles, joined dates, metrics, and controls remain in the UI face. On mobile, the display-name row stays at its content height unless a linked-X action is present; only that linked state reserves the action's 44px touch height.
- `Details` opens a right-hand sidepanel without replacing or reflowing the feed.
- The panel owns its internal scroll, uses modal dialog semantics while open, places the close control first in its action order, traps Tab/Shift+Tab, closes with Escape, and returns focus to the exact invoking Details control.
- Previous/next entry navigation may appear when adjacent entries exist.
- Missing data removes the metric or section completely, including its divider; it never leaves an empty label or placeholder row.

## Responsive behavior · 768px

- Shipping evidence renders the product inside an actual isolated 768px CSS viewport rather than scaling a desktop specimen. A labelled local lifecycle audit instead fills the equivalent 768px-wide review stage and receives the explicit responsive modifier; it must not be represented as shipping or as an isolated iframe.
- Cards, metrics, and controls use the Portfolio implementation's tablet/narrow-desktop reflow.
- Compact cards retain a keyboard-reachable Details control even when the visible inline CTA is removed; Enter or Space opens the same sidepanel and focus moves to Close.
- `Details` remains a 480px right-hand sidepanel. The 768px state must not receive the phone-only grab handle, safe-area bottom-sheet padding, sheet height cap, or hidden previous/next controls.
- Card and detail specimens stack vertically in the documentation stage so each keeps its full 768px product viewport without introducing page-level horizontal overflow. If the host page is narrower, the fixed-width specimen is contained by a local scroller.

## Mobile behavior

- Every entry is its own full-width card.
- `Details` opens a bottom sheet with the shared grab handle, top-only radius, `env(safe-area-inset-bottom)` padding, and contained scrolling.
- The sheet starts at the bottom edge and may expand to the viewport; it is never presented as a narrow desktop sidepanel inside the page.
- The grab handle is orientation, not an action. Previous/next entry controls and the X are omitted on mobile. Dismissal uses the supported drag-down gesture, backdrop, or Escape where available.
- When the card's visible inline Details button is omitted, a native keyboard Details trigger remains in the card's focus order with dialog relationship and a visible focus outline. Opening moves focus inside the sheet; Tab stays inside the sheet; dismissal returns focus to that exact trigger.
- Multi-entry Contest switcher buttons retain a minimum 44px mobile target.
- Summary metrics distribute across the available width. When only three metrics exist, all three flex evenly and the middle value is centered.
- Sports detail summaries reserve metrics for financial or progress values. Delayed, suspended, rescheduled, postponed, and settlement-pending context appears in the entry subheader or selection detail, never as a redundant fourth `Status`, `Pick`, date, or carry-over column.
- The card and sheet use the same entry data and selected contest entry as desktop.

## Cross-surface parity rules

- Card and detail always agree on entry type, lifecycle, amount, multiplier, payout/refund, affected-pick count, and the universal refund/return visibility rule: omit exact `$0`; retain positive winnings and refunds.
- A single-choice anytime-touchdown Portfolio entry uses **Anytime touchdown** as its card/detail title, includes the player once in the supporting line, and uses the player alone for the pick-row label. On every live single-player prop—not only touchdowns—the supporting line keeps the live game clock but omits game score; score remains available on game-level markets and combos. Combo rows remain self-describing with `PLAYER anytime TD`.
- The scenario registry selects a paired card and detail with one fixture key. Shipping card markup and detail-template data remain independently authored: hook pairing and source-level semantic agreement are enforced by separate observations, while visual parity remains a browser-review obligation. Sports and Mentions composition controls additionally generate both presentations from the same deterministic selection input.
- Desktop, responsive, and mobile change presentation only; they do not change state naming, financial meaning, or available recovery.
- At 1099px and below, Portfolio follows the compact shared-navigation boundary: the analytics rail moves above the tabs and the entry feed receives the full content width. It must not preserve the two-column desktop rail after navigation has collapsed, because that compresses entry identities and metric columns into collisions. The 768px card reflow and 600px bottom-sheet transition remain separate later breakpoints.
- Active Crypto window ranges reserve a 112px non-wrapping desktop rail so compact values such as `11:50–11:55am` remain one readable line even though the card retains its two-row identity-and-live-window anatomy.
- Sports core-market box scores appear before pick details when useful. For a live single total, the box score is followed by the selected pick/progress and then one hairline; the selection never precedes the score or falls below that divider. Spread picks never receive a provisional win rail; totals and player stats may show numeric progress.
- Resolved values ending in `.00` are displayed without cents.
- `Lost` is entry state, not subheader copy or a metric. Resolved-loss card subheaders keep only factual context such as the final score, final total, settlement date, or correction detail; they never reserve a `Result / Lost` column. A dedicated status treatment may carry the entry result where the surface provides one, while value columns remain for meaningful pick, money, score, or progress data.
- Pending settlement is lifecycle context, not a summary-card metric. When it is already named in the subtitle or status treatment, the card omits a redundant `Pending / Settlement` column and retains meaningful entry values instead.
- Mention lifecycles use Scheduled → Live → Closed before an entry settles Won/Lost/Void. Contest entry controls use Scheduled → Live → Won/Lost; source-contest settlement may still be described as resolved in factual context.
- Crypto lifecycles use Active → Settling → Won/Lost/Voided. Culture entry controls use Active → Won/Lost while their underlying market evidence remains Open/Resolved; Culture reuses the Portfolio shell without reusing Mention-specific factual language.
- Streaks uses Active → Won/Lost/Expired, with Voided and Pending pick facts inside the active lifecycle.
- A stat correction or void adjustment includes a plain-language explanation of what changed and how the amount was recalculated.
- Corrected-to-Won sports detail panels use only `Won` in the header subline; the corrected score or statistic and transition explanation remain in the detail body.

## Review controls and URL contract

- `?phase=0&section=portfolio` opens the shared section from Universal foundations.
- `portfolioDomain=sports|mentions|crypto|culture|contests|streaks` selects the visible review tab in the `#portfolio-scenarios` workspace. Sports is the default when the parameter is absent or unsupported; explicit category links remain stable.
- `portfolioViewport=both|desktop|responsive|mobile` changes the card and detail presentation. `both` is the default and stacks the full-width desktop card + sidepanel first, followed by a mobile review row with the 390px card and bottom sheet side by side, for every category. `desktop`, `responsive`, and `mobile` remain focused shareable modes. The selected viewport persists while domain and scenario controls change.
- `portfolioSports=<scenario-key>` remains the source of truth for the selected sports example. Scenario family, selection type, and lifecycle are derived from that value, so older copied links remain valid and impossible type/scenario combinations are not introduced. When a reviewer changes selection type, the control preserves the current lifecycle when the destination type has a matching example.
- `portfolioSportsPicks=2|3|4|5|6|7|8|9` selects the composition for the Phase 6 live Sports Combo and the explicitly supplemental Phase 0 operational-Combo audit. Other Combo fixtures retain their authored composition. Canonical review links write `portfolioSportsPicks`; the legacy `comboSize=2..9` parameter remains accepted when an older Sports link does not already provide the canonical parameter. Single and operational-Single scenarios ignore both count parameters and remain one pick.
- `portfolioMentions=<scenario-key>` selects the protected Mention lifecycle fixture; `portfolioMentionsPicks=1|2|3|4|5|6|7|8|9` is the canonical composition value. Count `1` derives Single selection; `2`–`9` derive Multiple selections. A missing or invalid count resolves to `1`. Choosing Single writes `1`; choosing Multiple restores the last valid in-session value from `2`–`9`, otherwise writes `2`. That explicit control action changes `mentions-single-active` to `mentions-scheduled`, because the Nvidia fixture is one-pick-only. A contradictory direct link that pairs `mentions-single-active` with `2`–`9` instead preserves the requested fixture and canonicalizes its count to `1`; a direct or interactive `mentions-partial-void` + `1` canonicalizes to `mentions-void`. Card and detail always receive the same canonical count and scenario.
- `portfolioCrypto=<scenario-key>` selects a protected `single-window` or `multi-window` review key plus lifecycle. Those stable keys are not literal shipping-shape claims: the shipping `btc` fixture is one asset across eight windows, while `multi-parlay` is three assets across two windows. Unsupported keys canonicalize to a registered option; renaming the keys or remapping fixtures remains PORT-D005, Decision required.
- `portfolioCulture=general-binary-no-active|general-binary-no-won|general-binary-no-lost|general-binary-no-void|culture-binary-active|culture-binary-resolved|culture-binary-lost|culture-binary-void|culture-awards-active|culture-awards-resolved|culture-awards-lost|culture-awards-partial-void|culture-awards-void` selects a standalone, binary, or multi-outcome Culture/general entry in Active, Won, Lost, partial-void, or full-void state. The two protected generic `*-resolved` IDs are the Won fixtures; they remain stable for old links.
- `portfolioContests=<scenario-key>` selects one complete Contest Entry shape × lifecycle/result fixture. Unsupported keys canonicalize to a registered option; changing Entry shape selects the corresponding lifecycle/result fixture instead of retaining a contradictory one-/multiple-entry combination.
- `portfolioStreaks=streak-ready|streak-voided|streak-pending|streak-completed|streak-expired|streak-ended` selects a shipping Streaks card and matching detail.
- Review links preserve the selected domain, shared viewport, every family selector, and the two applicable pick counts so a specific issue can be reopened directly. Changing domains writes `portfolioDomain` without deleting inactive-family parameters. On direct load and refresh, each family canonicalizes its own dependent controls before rendering; copied links therefore reopen a valid combination rather than merely reproducing contradictory query text.

## Acceptance checklist

- Every family above has at least one summary card and matching detail specimen.
- One URL-backed tabbed workspace renders exactly one active family panel; separate per-family documentation sections are not reintroduced.
- The selected review view, shared viewport, all six family scenario selections, and the Sports/Mentions pick counts survive direct load and refresh.
- The six review tabs expose selected state, panel ownership, roving focus, Arrow-key navigation, and Home/End navigation. Sports is first/default; Home focuses Sports and End focuses Streaks.
- Every category tab renders `PortfolioAuditPair` as scenario evidence. The tablist does not add a synthetic reference domain, scenario, fixture, Browse-all record, baseline entry, or provenance class.
- The Portfolio scenario panel contains no scenario dropdown. Sports visibly exposes Single/Combo/Operations and every supported selection type; its contextual example buttons update the existing `portfolioSports` value and matching card/detail pair.
- The Phase 6 live Sports Combo exposes **Picks in entry** values 2–9; other Phase 6 Combo fixtures keep their authored composition. Mentions exposes **Selection composition** with Single fixed at one and Multiple limited to 2–9; its lifecycle-preservation and two explicit canonicalization rules work on direct load, refresh, pointer activation, and keyboard activation. Sports Single and operational Single remain one pick; no Portfolio control can create a zero-pick entry or display a composition/count contradiction.
- Every terminal state has unambiguous customer language and the correct financial result.
- Every nonterminal exception explains whether the entry remains Active and whether the schedule changed.
- Desktop and responsive details are sidepanels; mobile details are bottom sheets.
- The viewport selector is a labelled four-selection pressed-button group with **Desktop + mobile**, **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. **Desktop + mobile** is first and selected by default. Its selected state is exposed programmatically, and each native button supports keyboard activation and visible focus.
- The default combined stage stacks the fluid full-width desktop card + sidepanel first, then presents the 390px mobile card and bottom sheet side by side in one review row, for every category. Focused Desktop remains fluid and full-width. Shipping focused responsive/mobile stages use isolated 768px and 390px product viewports; labelled local lifecycle audits use matching width-specific host stages and explicit surface modifiers. Responsive must never activate phone-only bottom-sheet treatment.
- Every shipping scenario has a registered summary-card hook and matching detail-template hook under the same fixture key. The independent source observer checks the extracted pair's required/prohibited anatomy and financial meaning; multiple-entry contests must expose `entryTabs`, and one-entry contests must not. Sports and Mentions generated composition states also share their selected pick input. Sports, Mentions, Culture, contests, and Streaks use the shipping Portfolio document. Crypto uses shipping BTC/multi-window fixtures for supported Active and terminal cases and labels every remaining local lifecycle audit; local cases are not counted as shipping fixtures. Independently authored card/detail values still require browser visual review.
- Mention documentation covers all four call lifecycles without sports-only suspension states.
- Crypto documents Active, Settling, Won, Lost, and Voided under both protected review keys while identifying the actual one-asset/eight-window and three-asset/two-window shipping shapes; it does not present the legacy keys as reliable customer taxonomy.
- Culture demonstrates standalone, binary, and multi-outcome Active/Won/Lost/Void entry controls, including scheduled and no-fixed-date markets, omitted unknown timing, factual Open/Resolved Yes/No evidence, and refunded-stake void treatment.
- The additive Culture Void records are `general-binary-no-void`, `culture-binary-void`, `culture-awards-partial-void`, and `culture-awards-void`; each maps to a shipping card and matching detail fixture. Multiple-selection Culture entries distinguish **One selection voided** (the remaining selections still settle the entry) from **Full entry void** (every selection is voided and the full stake is refunded).
- Contest documentation covers **1 entry** and **Multiple entries** shapes across Scheduled/Live/Won/Lost, preserves the matching result when shape changes, and treats **Out of money** as customer copy for Lost. Contest Void remains visibly **Decision required**, not implemented.
- Streaks documentation covers Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended through shipping in-context cards and details; the Voided pick stays Active and is not an entry-level Void result.
- The live registry exposes exactly **92 live scenarios** across six domains: 67 retained originals after the approved retirement plus all 25 additions listed in this document.
- Documentation-only Mention fixtures are excluded from the normal Portfolio feed.
- The visible page ends after the component workspace; it does not append a scenario browser or numbered Coverage matrix.
