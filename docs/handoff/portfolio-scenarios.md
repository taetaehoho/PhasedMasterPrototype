# Portfolio scenario contract

The shared **Portfolio scenarios** section is the canonical review surface for Portfolio summary cards and entry details across launched sports, earnings-call Mentions, Crypto, Culture, and contests. Open it under Universal foundations with `?phase=0&section=portfolio`.

Every family renders through the shipping `public/portfolio/index.html` card and detail implementation rather than a redrawn catalogue stand-in. Culture uses documentation-only fixture data inside that same renderer, carrying the declared Mentions-derived evidence contract into Culture-specific language and identity. Each scenario can be reviewed as a desktop card and right-hand sidepanel or as a mobile card and bottom sheet.

The rendered page leads with the shared viewport control and one URL-backed **Portfolio scenarios** workspace at `#portfolio-scenarios`. It does not render five long Sports, Mentions, Crypto, Culture, and Contest specimen sections. Instead, one domain tablist swaps the selector, summary card, and matching detail inside a single mounted panel while every family's previous selection remains available in the review URL.

The numbered page order is deliberately short and stable: **01 Portfolio scenarios**, **02 Responsive behavior contract**, and **03 Coverage matrix**. The demonstrations and their controls therefore come first, and the coverage matrix remains the final reference section and interactive index immediately before the page footer.

## Tabbed scenario workspace

- The **Portfolio scenario domains** tablist contains exactly five tabs: **Sports**, **Mentions**, **Crypto**, **Culture**, and **Contests**.
- Exactly one tabpanel is visible and mounted. Its accessible name comes from the active `portfolio-domain-tab-*` tab, and its stable panel ID is `portfolio-scenarios-panel`.
- Selecting a tab changes only `portfolioDomain`; it does not reset the shared viewport or any family's selected scenario.
- Each inactive family retains its existing `portfolioSports`, `portfolioMentions`, `portfolioCrypto`, `portfolioCulture`, or `portfolioContests` query-backed setting. Returning to a tab restores that family's selector and matching card/detail pair.
- Left and Right Arrow move between tabs and wrap at either end. Home moves to Sports and End moves to Contests. The tablist uses roving keyboard focus, so only the selected tab is in the ordinary Tab sequence.
- Pointer selection and Arrow-key navigation replace the active panel without moving the page scroll. The five tabs remain horizontally scrollable at narrow widths rather than squeezing their labels.
- `portfolioViewport` is shared by all five domains. Changing it updates the active card/detail pair and remains in effect when another domain tab is selected.
- Every Coverage row is a native-button navigation target. Selecting one activates its matching domain and representative scenario, writes both values to the URL, scrolls back to `#portfolio-scenarios`, and focuses the selected domain tab. The three Sports rows open distinct single, operations, and combo examples inside the same Sports tab.

## Scenario families

Lifecycle completeness is judged by applicability, not by forcing every Sports result onto every domain. `N/A` below is an intentional product rule: the catalogue must state it rather than fabricate a card, status, financial result, or recovery path that the domain cannot produce.

| Family | Before / in play | Awaiting result | Terminal result | Exception or explicit N/A |
| --- | --- | --- | --- | --- |
| Sports single | Pregame → Live | Final · settlement pending | Won · Lost · Push | Void/refund · corrected · event operations |
| Sports combo | Pregame → Live, 2–9 picks | Final · settlement pending | Won · Lost | One pick pushed/voided → reprice; stat corrected; all picks void → refund |
| Mentions | Scheduled → Live | Closed · settlement pending | Won · Lost | Invalidated/refunded; Push N/A |
| Crypto · BTC entry | Live | Settling | Won · Lost | Scheduled, Push, and entry-level Void are N/A |
| Crypto · Multi entry | Live | Settling | Won · Lost | Scheduled, Push, and entry-level Void are N/A |
| Culture | Scheduled → Live | Closed · settlement pending | Won · Lost | Invalidated/refunded; Push N/A |
| Contest | Scheduled → Live | Final · results pending | Won · Out of the money | Canceled/refunded; Push and Void N/A |

### Sports single entries

- Pregame, live, final awaiting settlement, won, lost, push, void/refund, and corrected results.
- Moneyline, spread, total, and player prop examples.
- NFL is the base contract; NBA and NHL specimens verify league-specific labels and data without forking the Portfolio shell.
- Operational event cases: delayed, suspended, rescheduled, postponed, canceled, no contest, forfeit, final awaiting settlement, and stat correction.
- Delayed, suspended, rescheduled, postponed, and settlement-pending entries remain Active until the provider declares a terminal outcome.
- Canceled and no-contest entries explain the void/refund. A forfeit names the rule used rather than assuming it settles like an ordinary final.

### Sports combo entries

- Pregame, live combos from two through nine picks, and final awaiting settlement.
- Won and lost resolution.
- `One pick pushed` and `1 pick voided`, with the affected pick removed and the remaining multiplier and payout recalculated.
- Stat-corrected combos explain which official result changed and how the return was recalculated.
- Fully voided combos are Refunded.
- Shared event operations propagate at pick level: delayed, suspended, rescheduled, postponed, and final-awaiting-settlement conditions keep affected picks pending and the combo Active; canceled or no-contest events void the affected picks; remaining valid picks reprice the combo; no valid picks refund the entry; and forfeits follow each affected market's explicit settlement rule.
- Picks retain their own progress and outcomes inside one entry detail; the summary card reports the combo-level lifecycle.

### Earnings-call Mentions entries

- Scheduled, live, closed/settlement pending, resolved Won, resolved Lost, and invalidated/refunded.
- Live entries show mentioned and listening outcomes against the current transcript.
- Closed means the call ended but transcript certification or settlement is pending; it remains Active and does not show Won/Lost.
- Resolved entries keep `Mentioned` / `Not mentioned` as phrase facts while the entry summary reports Won or Lost.
- Invalidation voids every affected phrase, returns the full amount, and never substitutes `Not mentioned` for a missing official result.
- Push is N/A because a Yes/No phrase prediction cannot land exactly on a numeric line.
- Operational market availability is expressed as `Temporarily unavailable` in the outcome/slip system. It is not an earnings-call lifecycle state.

### Crypto entries

- BTC and Multi entries each cover Live, Settling, Won, and Lost.
- A BTC entry owns eight five-minute windows. The live card shows the current window, Up/Down direction, countdown, price movement, and sparkline. Detail preserves completed-window sparklines, the expanded live sparkline, and upcoming Pending rows.
- Resulted BTC details show the open-to-close price, delta, static sparkline, and hit/miss result for every window. They do not invent one overall history graph.
- A Multi entry owns two timed windows, each containing the complete BTC + ETH + SOL direction set. The card shows the current window's direction chips.
- Multi detail uses the three-line co-movement graph, legend, and window boundaries. Live paths reveal left to right; Settling freezes the completed plot while verification is pending; Won and Lost render complete settled paths.
- Scheduled is N/A: the Portfolio entry contract begins after a timed-window submission is in play. Push is N/A because Up/Down has no tie-at-the-line outcome. Entry-level Void is N/A in this contract; do not fabricate a void/refund specimen from a price or data-recovery condition.
- Crypto uses the same desktop sidepanel and mobile bottom-sheet shells as every other Portfolio entry; its graph and window grouping are content, not a separate navigation model.

### Culture entries

- Culture covers Scheduled, Live, Closed/settlement pending, Won, Lost, and invalidated/refunded through the shipping Portfolio renderer.
- Its documentation-only fixtures reuse the Mentions-derived evidence model with Culture event identity and copy; they do not introduce a second React card or detail implementation.
- Live entries use `Mentioned` and `Monitoring`. Closed entries use `Under review` while official event evidence is certified.
- Resolved entries show `Mentioned` / `Not mentioned` evidence and the declared Won or Lost result without earnings-call or transcript language.
- Invalidation voids every phrase and returns the full amount. Push is N/A for the same reason it is N/A in Mentions.

### Contest entries

- Scheduled, live, final/results pending, won, out-of-the-money, and canceled/refunded contests.
- One-entry and multiple-entry variants.
- Results-pending cards preserve provisional score and placement without claiming a prize. Won and out-of-the-money are the two competitive terminal outcomes.
- Cancellation returns the entry fee and omits score and placement; it is never presented as a competitive loss.
- Push and Void are N/A as Contest placement outcomes. Cancellation/refund is the domain-specific exception.
- The selected entry remains stable when the viewport changes or the detail is reopened.
- Contest cards stay contest-owned; they do not inherit sports-market payout or pick-progress rules that do not apply.

## Desktop behavior

- The summary card is concise and remains in the Portfolio feed.
- `Details` opens a right-hand sidepanel without replacing or reflowing the feed.
- The panel owns its internal scroll, places the close control first in its action order, closes with Escape, and returns focus to the invoking card.
- Previous/next entry navigation may appear when adjacent entries exist.
- Missing data removes the metric or section completely, including its divider; it never leaves an empty label or placeholder row.

## Mobile behavior

- Every entry is its own full-width card.
- `Details` opens a bottom sheet with the shared grab handle, top-only radius, safe-area padding, and contained scrolling.
- The sheet starts at the bottom edge and may expand to the viewport; it is never presented as a narrow desktop sidepanel inside the page.
- Previous/next entry controls are omitted. Dismissal uses the close action, backdrop, Escape where available, or the supported sheet gesture.
- Summary metrics distribute across the available width. When only three metrics exist, all three flex evenly and the middle value is centered.
- The card and sheet use the same entry data and selected contest entry as desktop.

## Cross-surface parity rules

- Card and detail always agree on entry type, lifecycle, amount, multiplier, payout/refund, and affected-pick count.
- Desktop and mobile change presentation only; they do not change state naming, financial meaning, or available recovery.
- Sports core-market box scores appear before pick details when useful. Spread picks never receive a provisional win rail; totals and player stats may show numeric progress.
- Resolved values ending in `.00` are displayed without cents.
- Mention lifecycles use Scheduled → Live → Closed → Won/Lost, with Invalidated/Refunded as a terminal exception. Culture uses the same shape with event-specific evidence language.
- Contest lifecycles use Scheduled → Live → Final/results pending → Won/Out of the money, with Canceled/Refunded as a terminal exception.
- Crypto BTC and Multi entries use Live → Settling → Won/Lost. Scheduled, Push, and entry-level Void remain explicitly N/A.
- A stat correction or void adjustment includes a plain-language explanation of what changed and how the amount was recalculated.

## Review controls and URL contract

- `?phase=0&section=portfolio` opens the shared section from Universal foundations.
- `portfolioDomain=sports|mentions|crypto|culture|contests` selects the visible domain tab in the `#portfolio-scenarios` workspace.
- `portfolioViewport=desktop|mobile` changes both the card and detail presentation.
- `portfolioSports=<scenario-key>` selects a sports single, combo, or operational edge case.
- `portfolioMentions=<scenario-key>` selects a Mention lifecycle.
- `portfolioCrypto=<scenario-key>` selects a BTC or Multi Live, Settling, Won, or Lost fixture.
- `portfolioCulture=<scenario-key>` selects a Culture Scheduled, Live, Closed, Won, Lost, or Refunded fixture.
- `portfolioContests=<scenario-key>` selects a contest lifecycle and entry-count fixture.
- Review links preserve the selected domain, shared viewport, and every family selector so a specific issue can be reopened directly. Changing domains writes `portfolioDomain` without deleting inactive-family parameters.
- Selecting a Coverage row updates `portfolioDomain` plus that row's family parameter, preserves the shared viewport and all unrelated family parameters, and keeps `#portfolio-scenarios` as the destination.

## Acceptance checklist

- Every family above has at least one summary card and matching detail specimen.
- One URL-backed tabbed workspace renders exactly one active family panel; separate per-family documentation sections are not reintroduced.
- The selected domain, shared viewport, and all five family scenario selections survive direct load and refresh.
- The five domain tabs expose selected state, panel ownership, roving focus, Arrow-key navigation, and Home/End navigation.
- Every terminal state has unambiguous customer language and the correct financial result.
- Every nonterminal exception explains whether the entry remains Active and whether the schedule changed.
- Desktop details are sidepanels; mobile details are bottom sheets.
- Sports, Mentions, Crypto, Culture, and Contest cards and details share the shipping Portfolio renderer; documentation-only fixtures are excluded from the normal Portfolio feed.
- Sports singles cover Pregame, Live, settlement pending, Won, Lost, Push, Void/Refunded, corrected, and applicable event operations. Sports combos cover Pregame, 2–9-pick Live, settlement pending, Won, Lost, pushed/voided-pick repricing, corrected, and full refund.
- Mentions cover Scheduled, Live, Closed/pending, Won, Lost, and Invalidated/Refunded without sports-only suspension or Push states.
- Crypto BTC and Multi entries each cover Live, Settling, Won, and Lost, including per-window sparklines or live/completed graph behavior. Scheduled, Push, and entry-level Void are visibly documented as N/A rather than rendered.
- Culture covers Scheduled, Live, Closed/pending, Won, Lost, and Invalidated/Refunded through the shipping renderer without earnings-call language.
- Contests cover Scheduled, Live, results pending, Won, Out of the money, and Canceled/Refunded for one or multiple entries; Push and Void remain N/A.
- Responsive behavior is section 02 and the coverage matrix is section 03 and remains last.
- Each Coverage row opens its matching scenario in the shared workspace, exposes pressed state for the active family, and returns keyboard focus to the selected domain tab after navigation.
