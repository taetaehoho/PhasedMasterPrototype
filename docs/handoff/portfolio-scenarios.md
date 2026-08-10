# Portfolio scenario contract

The shared **Portfolio scenarios** section is the canonical review surface for Portfolio summary cards and entry details across launched sports, earnings-call Mentions, Crypto, Culture, and contests. Open it under Universal foundations with `?phase=0&section=portfolio`.

It renders the shipping Portfolio document rather than redrawn catalogue stand-ins. Each scenario can be reviewed as a desktop card and right-hand sidepanel or as a mobile card and bottom sheet.

The rendered page leads with the shared viewport control and the Sports, Mentions, Crypto, Culture, and Contest scenario selectors and specimens. Responsive behavior follows those demonstrations, and the coverage matrix closes the page as the final reference section.

## Scenario families

### Sports single entries

- Pregame/scheduled, live, won, lost, push, and void.
- Moneyline, spread, total, and player prop examples.
- NFL is the base contract; NBA and NHL specimens verify league-specific labels and data without forking the Portfolio shell.
- Operational event cases: delayed, suspended, rescheduled, postponed, canceled, no contest, forfeit, final awaiting settlement, and stat correction.
- Delayed, suspended, rescheduled, postponed, and settlement-pending entries remain Active until the provider declares a terminal outcome.
- Canceled and no-contest entries explain the void/refund. A forfeit names the rule used rather than assuming it settles like an ordinary final.

### Sports combo entries

- Live combos from two through nine picks.
- Won and lost resolution.
- `1 pick voided`, with the remaining multiplier and payout recalculated.
- Fully voided/refunded combos.
- Picks retain their own progress and outcomes inside one entry detail; the summary card reports the combo-level lifecycle.

### Earnings-call Mentions entries

- Scheduled, live, closed, and resolved.
- Live entries show mentioned and listening outcomes against the current transcript.
- Closed means the call ended but transcript certification or settlement is pending; it remains Active and does not show Won/Lost.
- Resolved entries show mentioned/not-mentioned outcomes and the declared payout.
- Operational market availability is expressed as `Temporarily unavailable` in the outcome/slip system. It is not an earnings-call lifecycle state.

### Crypto entries

- Single-window and multi-window entries are independently demonstrated.
- Both shapes cover Active, Settling, Won, Lost, and Voided lifecycles.
- Active cards identify the open window and current directions without implying an outcome. Settling keeps the entry Active and explains that close prices are being verified.
- Multi-window details group legs beneath their original window headers and preserve each window's close time, asset directions, and partial resolution.
- Won and Lost cards show the terminal multiplier and return consistently with their detail. Voided entries show the returned stake and provider explanation rather than a zero win.
- Crypto uses the same desktop sidepanel and mobile bottom-sheet shells as every other Portfolio entry; its window grouping is content, not a separate navigation model.

### Culture entries

- One explicit Culture fixture proves the Phase 11 reuse contract from discovery through live tracking and resolved Portfolio detail.
- Live Culture entries use the Mentions-derived listening/mentioned treatment with Culture event identity and outcome copy.
- Resolved Culture entries show the declared outcome, payout, and evidence label without inheriting earnings-call transcript language when no transcript exists.
- Culture uses Scheduled → Live → Closed → Resolved when the source event has a certification interval. Operational unavailability remains a provider state, not a lifecycle tab.

### Contest entries

- Scheduled, live, and resolved contests.
- One-entry and multiple-entry variants.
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
- Mention lifecycles use Scheduled → Live → Closed → Resolved. Contest lifecycles use Scheduled → Live → Resolved.
- Crypto lifecycles use Active → Settling → Won/Lost/Voided. Culture follows its source event lifecycle while reusing the Mention-derived card/detail foundation.
- A stat correction or void adjustment includes a plain-language explanation of what changed and how the amount was recalculated.

## Review controls and URL contract

- `?phase=0&section=portfolio` opens the shared section from Universal foundations.
- The coverage matrix is the scenario index. Selecting a row opens its matching demo, scrolls to the family section, and moves keyboard focus to that section's scenario control.
- Sports single, Sports operations, and Sports combo rows keep a currently selected scenario when it already belongs to that family; otherwise they open representative pregame, delayed, and live-combo examples respectively.
- Mentions, Crypto, Culture, and Contest rows retain the last selected scenario in their family.
- `portfolioFamily=sports-single|sports-operations|sports-combo|mentions|crypto|culture|contest` records the active matrix row for shareable review links.
- `portfolioViewport=desktop|mobile` changes both the card and detail presentation.
- `portfolioSports=<scenario-key>` selects a sports single, combo, or operational edge case.
- `portfolioMentions=<scenario-key>` selects a Mention lifecycle.
- `portfolioCrypto=<scenario-key>` selects a single-window or multi-window Crypto lifecycle.
- `portfolioCulture=<scenario-key>` selects the explicit Culture live or resolved fixture.
- `portfolioContests=<scenario-key>` selects a contest lifecycle and entry-count fixture.
- Review links preserve the viewport and every family selector so a specific issue can be reopened directly.
- Matrix navigation respects reduced-motion preferences and uses a native button in every row for keyboard activation.

## Acceptance checklist

- Every family above has at least one summary card and matching detail specimen.
- Every terminal state has unambiguous customer language and the correct financial result.
- Every nonterminal exception explains whether the entry remains Active and whether the schedule changed.
- Desktop details are sidepanels; mobile details are bottom sheets.
- Cards and details share the shipping Portfolio renderer and data source.
- Mention documentation covers all four call lifecycles without sports-only suspension states.
- Crypto documents single-window and multi-window Active, Settling, Won, Lost, and Voided states.
- Culture demonstrates at least one live and one resolved entry using the shared Portfolio renderer.
- Contest documentation covers both one-entry and multiple-entry behavior.
- Every coverage-matrix row routes to its matching scenario family and leaves a shareable URL.
- Documentation-only Mention fixtures are excluded from the normal Portfolio feed.
