# Portfolio scenario contract

The shared **Portfolio scenarios** section is the canonical review surface for Portfolio summary cards and entry details across launched sports, earnings-call Mentions, Crypto, Culture, and contests. Open it under Universal foundations with `?phase=0&section=portfolio`.

The audit identifies renderer provenance per family. Sports, Mentions, Culture, and contest scenarios render card and panel fixtures from the shipping Portfolio document. Crypto Active and available terminal examples reuse the shipping BTC and multi-window Portfolio fixtures, including their live and settled price graphs. Settling, Voided, and terminal combinations not present in the shipping document remain explicitly labelled local lifecycle audits; they must not be described as shipping Portfolio cards. Each scenario is reviewed at a true 1200px desktop product viewport, a true 768px responsive viewport, and a true 390px mobile viewport. Desktop and responsive details retain the right-hand sidepanel; only mobile uses the bottom sheet.

The rendered page leads with the shared viewport control and one URL-backed **Portfolio scenarios** workspace at `#portfolio-scenarios`. It does not render five long Sports, Mentions, Crypto, Culture, and Contest specimen sections. Instead, one domain tablist swaps the selector, summary card, and matching detail inside a single mounted panel while every family's previous selection remains available in the review URL.

The scenario workspace begins directly with its domain tabs and active controls; it does not repeat the page title or add a second explanatory intro. The remaining numbered reference sections are **01 Responsive behavior contract** and **02 Coverage matrix**. The demonstrations therefore come first, and the coverage matrix remains the final reference section immediately before the page footer.

## Tabbed scenario workspace

- The **Portfolio scenario domains** tablist contains exactly five tabs: **Sports**, **Mentions**, **Crypto**, **Culture**, and **Contests**.
- Exactly one tabpanel is visible and mounted. Its accessible name comes from the active `portfolio-domain-tab-*` tab, and its stable panel ID is `portfolio-scenarios-panel`.
- Selecting a tab changes only `portfolioDomain`; it does not reset the shared viewport or any family's selected scenario.
- Each inactive family retains its existing `portfolioSports`, `portfolioMentions`, `portfolioCrypto`, `portfolioCulture`, or `portfolioContests` query-backed setting. Returning to a tab restores that family's selector and matching card/detail pair.
- Left and Right Arrow move between tabs and wrap at either end. Home moves to Sports and End moves to Contests. The tablist uses roving keyboard focus, so only the selected tab is in the ordinary Tab sequence.
- Pointer selection and Arrow-key navigation replace the active panel without moving the page scroll. The five tabs use one content-width track and remain horizontally scrollable at narrow widths rather than stretching or squeezing their labels.
- `portfolioViewport` is shared by all five domains. Changing it updates the active card/detail pair and remains in effect when another domain tab is selected.
- Scenario controls are visible labelled pressed-button groups, not native dropdowns. The **Scenario family** group first separates **Single**, **Combo**, and **Operations**. A Single then exposes **Moneyline**, **Spread / puck line**, **Full-game total**, **Game props**, and **Player props** before showing only the applicable lifecycle or example choices. Combo and Operations skip the irrelevant market row and show their own contextual choices.
- Composition is a separate **Picks in entry** pressed-button group wherever it can vary. Sports Combo exposes 2–9 picks; Mentions exposes 1–9 picks for every lifecycle. Sports Single and Operations stay fixed at one pick and do not render a redundant count control. Portfolio documents submitted entries, so zero picks is never a valid state.
- Other families use the same button treatment at the axes they need: Crypto chooses window structure then lifecycle, Culture chooses market type then lifecycle, Contests chooses entry count then lifecycle, and Mentions chooses lifecycle plus **Picks in entry**. Every segmented track hugs its labels rather than filling the documentation column; buttons wrap only when the available width requires it, retain 44px targets, and use `aria-pressed`; they are filters, not tablists.

## Scenario families

### Sports single entries

- Every Sports Single and Operations example represents one submitted pick. Its composition is fixed rather than presented as an adjustable control.
- Pregame/scheduled, live, won, lost, push, and void.
- Moneyline, spread, total, and player prop examples.
- NFL is the base contract; NBA and NHL specimens verify league-specific labels and data without forking the Portfolio shell.
- Operational event cases: delayed, suspended, rescheduled, postponed, canceled, no contest, forfeit, final awaiting settlement, and stat correction.
- Delayed, suspended, rescheduled, postponed, and settlement-pending entries remain Active until the provider declares a terminal outcome.
- Canceled and no-contest entries explain the void/refund. A forfeit names the rule used rather than assuming it settles like an ordinary final.

### Sports combo entries

- **Picks in entry** varies the same selected combo scenario from two through nine picks. Changing the count reuses deterministic selections and updates the summary card and detail together.
- Won and lost resolution.
- `1 pick voided`, with the remaining multiplier and payout recalculated.
- Fully voided/refunded combos.
- Picks retain their own progress and outcomes inside one entry detail; the summary card reports the combo-level lifecycle.

### Earnings-call Mentions entries

- A selectable **Single selection** scenario renders the shipping Nvidia Yes card and detail, proving the same selected-title plus Multiplier, Amount, and Payout anatomy used by NFL singles.
- **Picks in entry** varies every Scheduled, Live, Closed, Won, Lost, and Void fixture from one through nine submitted predictions. One pick uses singular language; two through nine preserve the multi-selection anatomy.
- Scheduled, live, closed, won, lost, and void.
- Live entries show mentioned and listening outcomes against the current call evidence. Their summary cards retain the same multi-selection anatomy as live Sports combos: multiplier, amount, and potential payout stay in the header; selection chips remain visible below, with completed predictions marked individually instead of being replaced by one aggregate progress metric.
- Won and lost entries keep `Mentioned` / `Not mentioned` as phrase facts; the entry result follows from whether every submitted Yes/No prediction matches those facts.
- A void does not infer phrase facts. Every prediction is marked `Voided`, the source invalidation is explained, and the submitted amount is returned.
- Closed means the call ended but result certification or settlement is pending; it remains Active and does not show Won/Lost.
- Won and lost entries show phrase facts plus the final combined result; void entries show the returned amount instead of a payout.
- Operational market availability is expressed as `Temporarily unavailable` in the outcome/slip system. It is not an earnings-call lifecycle state.

### Crypto entries

- Single-window and multi-window entries are independently demonstrated.
- Both shapes cover Active, Settling, Won, Lost, and Voided lifecycles.
- Single-window Active, Won, and Lost plus multi-window Active and Won use the shipping Portfolio card/detail fixtures. Their live and settled price graphs are part of the proof, not documentation-only redraws.
- Settling, Voided, multi-window Lost, and other unsupported terminal combinations use the labelled local lifecycle renderer until equivalent shipping fixtures exist.
- Active cards identify the open window and current directions without implying an outcome. Settling keeps the entry Active and explains that close prices are being verified.
- Multi-window details group legs beneath their original window headers and preserve each window's close time, asset directions, and partial resolution.
- Won and Lost cards show the terminal multiplier and return consistently with their detail. Voided entries show the returned stake and provider explanation rather than a zero win.
- Crypto uses the same desktop sidepanel and mobile bottom-sheet shells as every other Portfolio entry; its window grouping is content, not a separate navigation model.

### Culture entries

- The **Culture / general** domain begins with a selectable standalone Yes/No Technology entry using the submitted No proposition. It renders the shipping card and detail and does not reintroduce a Pick metric column.
- Four fixtures in the shipping Portfolio document prove both Culture shapes: binary Open and Resolved, plus independently resolving multi-outcome Open and Resolved.
- The Portfolio tab supplies the active entry state. Active Culture cards and detail identities name the domain without repeating `Active`; documentation controls may still use `Active` to identify the selected fixture.
- The binary Bieber active card deliberately omits timing because no reliable future event date is known. Its resolved card and detail may show the factual confirmation/settlement date after the outcome exists.
- The awards entry preserves every selected film and its Yes/No side. Multiple selections are valid because each film resolves independently.
- Active Culture details report selected Yes/No predictions without earnings-call listening language. Resolved details pair every pick with the market-specific fact `Resolved Yes` or `Resolved No`; `Mentioned` / `Not mentioned` remains exclusive to Mentions, while `Won` / `Lost` remains the entry-level financial result.
- Culture Portfolio review uses Active → Resolved for these fixtures in Phase 4 and every later cumulative phase. The underlying Culture market may still be Open; Portfolio labels the submitted entry as Active. A source event that later needs a certification interval may add a pending state, but it must not inherit transcript semantics.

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

## Responsive behavior · 768px

- The review renders the product at an actual 768px CSS width rather than scaling or narrowing the documentation canvas around a desktop specimen.
- Cards, metrics, and controls use the Portfolio implementation's tablet/narrow-desktop reflow.
- `Details` remains a 480px right-hand sidepanel. The 768px state must not receive the phone-only grab handle, safe-area bottom-sheet padding, sheet height cap, or hidden previous/next controls.
- Card and detail specimens stack vertically in the documentation stage so each keeps its full 768px product viewport without introducing page-level horizontal overflow. If the host page is narrower, the fixed-width specimen is contained by a local scroller.

## Mobile behavior

- Every entry is its own full-width card.
- `Details` opens a bottom sheet with the shared grab handle, top-only radius, safe-area padding, and contained scrolling.
- The sheet starts at the bottom edge and may expand to the viewport; it is never presented as a narrow desktop sidepanel inside the page.
- Previous/next entry controls are omitted. Dismissal uses the close action, backdrop, Escape where available, or the supported sheet gesture.
- Summary metrics distribute across the available width. When only three metrics exist, all three flex evenly and the middle value is centered.
- The card and sheet use the same entry data and selected contest entry as desktop.

## Cross-surface parity rules

- Card and detail always agree on entry type, lifecycle, amount, multiplier, payout/refund, and affected-pick count.
- Composition controls mutate the one shared fixture consumed by both surfaces. A selected Sports or Mentions count therefore produces exactly the same pick identities, ordering, result facts, and count in the summary card and detail; neither surface owns an independent slice.
- Desktop, responsive, and mobile change presentation only; they do not change state naming, financial meaning, or available recovery.
- At 1099px and below, Portfolio follows the compact shared-navigation boundary: the analytics rail moves above the tabs and the entry feed receives the full content width. It must not preserve the two-column desktop rail after navigation has collapsed, because that compresses entry identities and metric columns into collisions. The 768px card reflow and 600px bottom-sheet transition remain separate later breakpoints.
- Active Crypto window ranges reserve a 112px non-wrapping desktop rail so compact values such as `11:50–11:55am` remain one readable line even though the card retains its two-row identity-and-live-window anatomy.
- Sports core-market box scores appear before pick details when useful. Spread picks never receive a provisional win rail; totals and player stats may show numeric progress.
- Resolved values ending in `.00` are displayed without cents.
- `Lost` is entry state, not a metric. Resolved-loss cards place it in the subtitle or status treatment and never reserve a `Result / Lost` column; value columns remain for meaningful pick, money, score, or progress data.
- Mention lifecycles use Scheduled → Live → Closed → Resolved. Contest lifecycles use Scheduled → Live → Resolved.
- Crypto lifecycles use Active → Settling → Won/Lost/Voided. The current Culture Portfolio fixtures use Active → Resolved and reuse the Portfolio shell without reusing Mention-specific factual language.
- A stat correction or void adjustment includes a plain-language explanation of what changed and how the amount was recalculated.

## Review controls and URL contract

- `?phase=0&section=portfolio` opens the shared section from Universal foundations.
- `portfolioDomain=sports|mentions|crypto|culture|contests` selects the visible domain tab in the `#portfolio-scenarios` workspace.
- `portfolioViewport=desktop|responsive|mobile` changes both the card and detail presentation. The selected viewport persists while domain and scenario controls change.
- `portfolioSports=<scenario-key>` remains the source of truth for the selected sports example. Scenario family, selection type, and lifecycle are derived from that value, so older copied links remain valid and impossible type/scenario combinations are not introduced. When a reviewer changes selection type, the control preserves the current lifecycle when the destination type has a matching example.
- `portfolioSportsPicks=2|3|4|5|6|7|8|9` selects the composition for Sports Combo scenarios. Canonical review links write `portfolioSportsPicks`; the legacy `comboSize=2..9` parameter remains accepted when an older Sports link does not already provide the canonical parameter. Single and Operations scenarios ignore both count parameters and remain one pick.
- `portfolioMentions=<scenario-key>` selects a Mention lifecycle.
- `portfolioMentionsPicks=1|2|3|4|5|6|7|8|9` selects the composition for every Mention lifecycle.
- `portfolioCrypto=<scenario-key>` selects a single-window or multi-window Crypto lifecycle.
- `portfolioCulture=culture-binary-active|culture-binary-resolved|culture-awards-active|culture-awards-resolved` selects the shipping binary or multi-outcome Culture fixture in Open or Resolved state.
- `portfolioContests=<scenario-key>` selects a contest lifecycle and entry-count fixture.
- Review links preserve the selected domain, shared viewport, every family selector, and the two applicable pick counts so a specific issue can be reopened directly. Changing domains writes `portfolioDomain` without deleting inactive-family parameters.

## Acceptance checklist

- Every family above has at least one summary card and matching detail specimen.
- One URL-backed tabbed workspace renders exactly one active family panel; separate per-family documentation sections are not reintroduced.
- The selected domain, shared viewport, all five family scenario selections, and the Sports/Mentions pick counts survive direct load and refresh.
- The five domain tabs expose selected state, panel ownership, roving focus, Arrow-key navigation, and Home/End navigation.
- The Portfolio scenario panel contains no scenario dropdown. Sports visibly exposes Single/Combo/Operations and every supported selection type; its contextual example buttons update the existing `portfolioSports` value and matching card/detail pair.
- Sports Combo exposes **Picks in entry** values 2–9 and Mentions exposes 1–9 across every lifecycle. Sports Single and Operations remain one pick without a count control; no Portfolio control can create a zero-pick entry.
- Every terminal state has unambiguous customer language and the correct financial result.
- Every nonterminal exception explains whether the entry remains Active and whether the schedule changed.
- Desktop and responsive details are sidepanels; mobile details are bottom sheets.
- The viewport selector is a labelled three-selection pressed-button group with **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. Its selected state is exposed programmatically, and each native button supports keyboard activation and visible focus.
- Desktop, responsive, and mobile stages render at true 1200px, 768px, and 390px product widths respectively. Responsive must exercise the 768px reflow without activating any phone-only bottom-sheet treatment.
- Cards and details share one data source within each scenario, including the selected pick count and resulting selection list. Sports, Mentions, Culture, and contests use the shipping Portfolio renderer. Crypto uses shipping BTC/multi-window fixtures for supported Active and terminal cases and labels every remaining local lifecycle audit; local cases are not counted as shipping fixtures.
- Mention documentation covers all four call lifecycles without sports-only suspension states.
- Crypto documents single-window and multi-window Active, Settling, Won, Lost, and Voided states.
- Culture demonstrates all four shipping fixtures: binary Open/Resolved and multi-outcome Open/Resolved, including omitted unknown timing and factual Yes/No resolution semantics.
- Contest documentation covers both one-entry and multiple-entry behavior.
- Documentation-only Mention fixtures are excluded from the normal Portfolio feed.
- Coverage matrix is the sole numbered reference section (`01`) and remains last.
