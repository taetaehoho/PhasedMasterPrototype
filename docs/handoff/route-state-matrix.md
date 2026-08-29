# Route and state matrix

## Component-review viewport matrix

| Query value | Rendered width | Purpose | Product presentation |
| --- | ---: | --- | --- |
| `viewport=desktop` | Host canvas | Standard and wide desktop composition | Inline component canvas |
| `viewport=responsive` | 768px | Tablet and narrow-desktop reflow, collision, and density QA | Framed responsive page; no forced phone-only bottom sheet |
| `viewport=mobile` | 390px | Phone layout, touch targets, fixed launchers, and sheets | Framed phone page; expanded slips and entry details use bottom sheets where specified |

The viewport query is part of every copied Components review link and preserves the selected component. Framed controls mirror their active state into `componentState` or the component-specific query key so responsive and mobile links restore the same review.

## Phase-gated routes and destinations

| Surface | Baseline | First phase | Navigation/discovery rule | Default route impact |
| --- | --- | ---: | --- | --- |
| Contests | Existing | 1 refresh | Visible from baseline; denser UI at Phase 1 | Default through Phase 4 |
| Crypto markets | Existing | Baseline | Visible from baseline/current product | No change |
| Mention detail | Net new | 3 | Mentions is absent before launch and whenever zero markets are open; Phase 3 enables earnings calls, and speeches and press conferences follow at Phase 4 | No change |
| Novel/Culture detail | Net new | 4 | Culture is absent from the early shell before launch; the label, topic discovery, destinations, outcomes, slip, and Portfolio then launch together | No change |
| Home Lobby | Net new | 5 | Home is absent from the early shell before launch; its launch inventory excludes NFL | Appears first and becomes the default at Phase 5 |
| NFL Markets slice | Net new/extension | 6 | NFL filter/cards, event routes, slip, Portfolio, and cumulative Home modules launch together; no parent Sports filter yet | No change |
| Recent winners section | Net new | 7 | Shared market-winner section on Markets and Home; first visible Culture winner; appears before Social and Search | No change |
| Settings | Existing | 8 refresh | Existing account-panel destination; work may be picked up any time after foundations | No change |
| Transaction history | Net new signed-in account page | 9 | Account-panel destination between Portfolio and Settings; deposits, withdrawals, Credits activity, and separate Market/Contest entry and Won payout records | No change |
| Public profiles/following | Net new | 12 | Linked from Social feed/cards and public activity | No change |
| Community Picks | Net new | 12 | Launches with profiles and following as one Social phase | No change |
| Culture/Mentions activity and Chat | Net new market-detail support experience | 13 | With public entries, Activity appears before Chat and is selected by default. With no public entries, Activity is removed; desktop and tablet retain Chat plus rules, while phone layouts retain Chat and keep rules in Info. Singles and combos retain complete inline outcomes/sides and derived combo summaries. | No change |
| Market context | Net new market-detail section | 14 | Two opposing market-specific X posts appear directly after outcomes; one-source Current evidence is exception-only; resolved markets use explicit settlement truth and complete per-question authoritative evidence, with all pre-resolution opinion history removed | `component=1&componentState=…` covers all eleven Components states; `marketState=resolved` and `marketState=resolved-multi` are the shareable resolved In-context states |
| Search foundation | Net new | 15 | Search bar absent through Phase 14; indexes launched NFL, markets, contests, and topics | No change |
| Trending markets | Net new Home, Markets, and Search section | 16 | One ranked mixed-domain source; shared Home/Markets cards, wider two-card compact-desktop treatment, and compact focused-Search rows | No change |
| NHL Markets slice | Net new/extension | 18 | Introduces parent Sports filter; NHL discovery, event routes, slip, Portfolio, and Search inventory launch together | No change |
| NBA Markets slice | Net new/extension | 19 | NBA discovery, event routes, slip, Portfolio, and Search inventory launch together | No change |
| Player/team/aggregate search | Net new | 20 | Player pages, team recovery, cross-game market results, and predictive queries | No change |
| People in Search | Net new | 20 | Searches Phase 12 profiles by name or handle | No change |
| Popular players | Net new Home and Markets section | 21 | Six highest-action player lines across the open slate | No change |
| Your updates MVP | Net new Home section | 11 | Eligible owned live Sports, Mentions, and Culture markets only; section omitted when none qualifies or when logged out | No change |
| Your updates fast follow | Expanded Home section | 17 | Ranked results, reminders, achievements, multi-entry summaries, dedupe, and supersession | No change |
| Final release-readiness audit | Validation-only Components route | 22 | `?phase=22&section=components`; no customer navigation entry | No change |
| Portfolio | Existing | Each taxonomy's launch | Crypto remains baseline; each new market type includes lifecycle support at launch | No change |

## Shared shell gating

| Element | Phase 0 | Phase 1 | Phase 5 | Phase 15 |
| --- | --- | --- | --- | --- |
| Top navigation | Private foundation specimen; product header hidden | Flat early shell; Home, Culture, and pre-launch/zero-inventory Mentions absent | Phase 5 prepends Home; available destinations enabled | Search affordance added |
| Footer | Private specimen | Existing placement and launched links | Home-aware links as required | No special change |
| Search bar | Hidden | Hidden | Hidden | Visible |
| Home link | Hidden with the product header | Hidden until launch | Visible and enabled | Visible and enabled |
| Default landing | Private specimen | Contests | Home | Home |

### Navigation order and alignment

- In signed-in product context for Phases 1–5, use one flat desktop row. With open Mention and Culture inventory, Phase 3 uses `Contests, Crypto, Mentions, Portfolio, Leaderboard`; Phase 4 inserts Culture after Mentions; Phase 5 prepends Home to produce `Home, Contests, Crypto, Mentions, Culture, Portfolio, Leaderboard`. With zero open Mention or Culture markets, remove the affected destination from that sequence rather than reserving an inert label. Do not show a Markets parent, NFL/Sports link, category separator, or second navigation tier in this interval.
- Home is absent before Phase 5, then appears first in both desktop navigation and the mobile drawer. Mentions is absent before Phase 3 and whenever zero Mention markets are open; Culture is absent before Phase 4 and whenever zero Culture markets are open. These inventory gates also remove the mobile-drawer, inline-category, and footer destinations; if an active category becomes unavailable, route to the next available market destination while preserving the zero-inventory review control. Contests remains the default through Phase 4; Home appears and becomes the default in Phase 5.
- Logged-out navigation preserves the same early order but omits Portfolio. Phase 0 is a private component catalogue and does not render the product header.
- Phase 6 begins the later Markets-parent navigation and its inline market categories, which remain in the single desktop header row through every later league launch. NHL and NBA extend that group rather than creating a second tier. The standalone topic row is removed at every breakpoint; compact layouts expose the same destinations through the mobile menu. A leading hairline precedes Markets and a trailing hairline closes the desktop category group.
- Search appears only from Phase 15. At constrained desktop widths, the full Search field becomes the canonical 44px search-icon trigger before its label would truncate; activating it opens the same full-width search experience. At the same breakpoint, Deposit Match becomes a 44px gift-icon action. This keeps Markets, its categories, Search, Deposit Match, and the avatar on one row without collisions. Deposit Match and avatar controls remain right-justified as one action group.
- Refer & Earn is excluded from top navigation.
- Beginning in Phase 11, Markets precedes Contests in both desktop navigation and the mobile drawer. Search remains hidden until Phase 15.

### Footer capability gates

| Destination | First visible phase |
| --- | ---: |
| Crypto | Baseline |
| Mentions (earnings calls only) | 3 |
| Culture (novel, weather, awards, and other culture markets) | 4 |
| NFL (labelled Sports from Phase 18) | 6 |
| Docs | Baseline/current availability |

No footer label may appear before its corresponding route or filtered destination exists.

## Sports event state matrix

On mobile the sections below are tabbed rather than stacked on one scroll. **Markets** is present whenever the
state's eligible inventory is visible, including supported live and temporarily paused NHL/NBA states; **My
entries** is added independently when an authenticated customer has submitted activity. A live page may therefore
expose **Markets, My entries, Info, Chat** together. Closed states omit Markets when no read-only inventory is part
of the scenario, and an authenticated no-entry state omits My entries instead of opening an empty panel. The
logged-out post-start recovery may still expose its sign-in surface. The Markets/props column describes Markets,
and the Slip/entry rail column describes the desktop rail or mobile My entries content when present. Game markets
and player props share Markets. Desktop renders the same sections as a single scroll with the slip or event activity
in its own column.

| Auth | Game | Entry | Header | Markets/props | Slip/entry rail |
| --- | --- | --- | --- | --- | --- |
| Logged out | Pregame | None | Scheduled matchup | Browsable/selectable until auth gate | Sign-up/login submission gate |
| Logged in | Pregame | None | Scheduled matchup | Selectable | Empty or populated slip |
| Logged in | Pregame | Placed | Scheduled matchup | Still browsable | Placed-entry confirmation/state |
| Logged out | Live | None | Live inline score and clock | Eligible live inventory visible; submission reaches the auth gate | Login/create-account rail |
| Logged in | Live | None | Live inline score and clock | Eligible live inventory actionable, paused, or disabled according to the state fixture | My entries panel/tab omitted; Markets and useful chat/event content remain |
| Logged in | Live | Placed | Live inline score and clock | Eligible live inventory remains independently available | Live pick progress; Markets and My entries may coexist |
| Logged out | Final | None | Final inline score | Settled/read-only | Login/create-account rail |
| Logged in | Final | None | Final inline score | Settled/read-only | My entries panel/tab omitted; useful chat/event content remains |
| Logged in | Final | Placed | Final inline score | Settled/read-only | Resolved values and payout |
| Logged out | Postponed | None | Postponed; new date pending | Closed/unavailable | Login/create-account rail |
| Logged in | Postponed | Placed | Postponed; new date pending | Closed/unavailable | Entry remains open; timing pending |
| Logged out | Canceled | None | Canceled; refund consequence | Closed/unavailable | Login/create-account rail |
| Logged in | Canceled | Placed | Canceled; refund consequence | Closed/unavailable | Voided; full stake returned |
| Logged in | Delayed | Placed | Delayed; known time or start pending | Temporarily unavailable | Entry remains Active |
| Logged in | Suspended | Placed | Preserve score, quarter, and clock; `Game suspended` | New picks disabled | Entry remains Active |
| Logged in | Rescheduled | Placed | Revised date/time; `Rescheduled` | Closed until reopened; carry/void policy stated | Demo carries pick to new schedule |
| Logged in | Final, awaiting settlement | Placed | Final score; `Settlement pending` | Closed | Entry remains Active until official settlement |
| Logged in | Stat correction | Placed | Corrected official score/stat | No new market action | Affected entry recalculated with explanation |
| Logged in | No contest | Placed | `No contest` | Closed | Voided; full stake returned |

## Earnings-call Mention event state matrix

Lifecycle names are the shared market vocabulary — `scheduled`, `live`, `closed`, `resolved` — not a Mention-only set. In `3.b In context`, opening a Mention detail exposes those four product states. The isolated detail-header specimen groups identical Closed/Resolved anatomy into **Pre-call**, **Live**, and **Post-call** visual moments. (`suspended` also exists in the broader market vocabulary; on an earnings call it is a provider condition rather than a call lifecycle, so it appears only in unavailable-market and slip recovery coverage.)

| Lifecycle | Outcome controls | Right rail | Entry rule |
| --- | --- | --- | --- |
| `scheduled` | Selectable | Shared slip | A selection remains a draft until submitted. |
| `live` | Locked | Submitted entries (if any) and call-specific chat | No new selections or submissions. |
| `closed` | Read-only mix of plain-text confirmed `Mentioned` / `Not mentioned` facts and warning-yellow `Under review` for unresolved phrases | Submitted entries and call-specific chat | The call has ended. The reference fixture includes a confirmed negative result before full settlement. Entries already fully decided by known phrase facts may be Won or Lost; only entries that still depend on unresolved phrases remain Pending. |
| `resolved` | Read-only plain-text `Mentioned` / `Not mentioned` phrase facts | Resolved submitted entries and call-specific chat | Entry-level winners and payouts use the declared market result, not displayed odds. |

## Slip provider-state matrix

The complete cross-market review route is `?phase=0&section=slips` under Universal foundations. Numbered section 01 is one `#slip-workspace` with five accessible group tabs: **Core**, **Conflicts**, **Recovery**, **Eligibility**, and **Funding**. Their panels remain mounted behind native `hidden` states so local controls survive a group-tab round trip. The Core panel retains `#slip-scenarios` and renders the actual market-specific slip implementations, including desktop and mobile shells. Inside it, `slipDomain=sports|mentions|culture|crypto` (`sports` by default) selects one of four tabs in the **Slip scenario domains** tablist and exactly one labelled `slip-scenarios-panel`; all four domain specimens remain mounted so their local edits also survive tab changes. The documentation-driven focused review additionally accepts `slipScenario`, `slipVariant`, and `slipCount`; copying those parameters restores the same documented expectation and shipping fixture, and Back/Forward restores prior scenario selections. Desktop and mobile render together by default. The mobile renderer explicitly selects the production mobile-removal presentation rather than inheriting the reviewer machine's pointer: no inline X; tap/left-swipe reveal without deletion; named Remove confirmation; one-open-at-a-time; vertical-scroll preservation; Enter/Space reveal; Escape close. Legacy `slipSurface` and `slipCompare` values are ignored and removed on the next review update. Warnings and domain language are numbered section 02 at `#slip-messaging`; the Coverage and parity matrix is the final numbered section 03 at `#slip-coverage`.

The outer panels use stable deep links: `#slip-scenarios` selects Core, `#slip-composition` selects Conflicts, `#slip-recovery` selects Recovery, `#slip-eligibility` selects Eligibility, and `#slip-funding` selects Funding. Legacy `#slip-states` remains an alias for Conflicts. Direct hash changes and browser Back/Forward navigation resynchronize the selected outer panel without clearing mounted panel state. `#slip-composition` proves the shared remove-one conflict rule once with the canonical Sports + Mentions pairing: both incompatible picks render in the shipping slip, the standard warning blocks submission, and removing either pick restores the normal slip without a separate-slip CTA. Equivalent vertical pairings are not repeated because their behavior and message do not vary. `#slip-recovery` covers stale/disconnected/reconnecting/session-expired/unknown-result recovery, and `#slip-eligibility` covers insufficient balance, minimum amount, maximum amount, and bonus eligibility. Accessibility remains a cross-cutting contract for announcements, focus, sheet behavior, and reduced motion; there is no separate `#slip-accessibility` panel.

| State | Preserve selections | Submission | Required recovery |
| --- | --- | --- | --- |
| Normal | Yes | Enabled when otherwise valid | None |
| Cannot combine | Yes | Blocked | Identify conflict; remove or replace |
| Correlated picks (Sports) | Yes | Blocked | Structured provider reason; preserve the entry, remove one implicated pick, then re-quote automatically. No retry. Unknown or unstructured failures use Price unavailable. |
| Price unavailable | Yes | Blocked | Retry or view alternatives |
| Price changed | Yes | Blocked until acknowledged | Show updated multiplier/payout; acknowledge |
| Suspended/locked | Yes | Blocked | Sports: identify the affected market. Mentions: say `Temporarily unavailable`; do not turn it into an earnings-call lifecycle. Wait, remove, or view alternatives. |
| Repricing | Yes | Temporarily blocked | Brief in-progress state while entire combo is checked |

## My entries scenario matrix

The complete submitted-entry review route is `?phase=0&section=entries` under Universal foundations. `SharedEntriesScenarioDocumentation` delegates to the shipping Sports, Mentions, integrated Crypto, and Culture renderers. It audits the embedded desktop rail/panel against the shared mobile **My entries** tab treatment; Mention and Culture place that tab in the same event-section row used by sports pages, with Mentions/Results on Mention events or Picks/Results on Culture events, followed by Info and Chat. No mobile specimen is the Portfolio detail bottom sheet.

### URL-backed controls

| Family | Domain/type/composition | Lifecycle/result | Count |
| --- | --- | --- | --- |
| Shared shell | `entriesDomain=sports|mentions|crypto|culture` (`sports` default); `entriesViewport=both|desktop|mobile` (`both` default); `entriesMode=review|compare`; `entriesCompare=<comparison-id>` | — | — |
| Sports | `entriesSportsType=moneyline|spread|total-over|total-under|game-prop|player-prop|combo`; `entriesSportsLegs=1|2|3|4|5|6|7|8|9` | `entriesSportsState=live|won|lost|void|partial`; `entriesSportsEvidence=in-play|all-unresolved|mixed-hit-in-play|all-hit|miss-with-retained-facts|all-void|one-void-valid` | `entriesSportsCount=none|<positive integer>` |
| Mentions | `entriesMentionsSide=yes|no`; `entriesMentionsLegs=1|2|3|4|5|6|7|8|9` | `entriesMentionsState=upcoming|live|pending|won|lost`; `entriesMentionsEvidence=no-facts|all-unresolved|confirmed-and-unresolved|one-under-review|pending-certification|all-match|miss-with-retained-facts` | `entriesMentionsCount=none|<positive integer>` |
| Crypto | `entriesCryptoType=single-single|single-multiple|multi-single|multi-multiple` | `entriesCryptoState=in-play|settling|early-loss|data-gap|won|lost`; `entriesCryptoEvidence=live-upcoming|settling|all-correct|wrong|wrong-with-later-windows|missing-resolution-data` | `entriesCryptoCount=none|<positive integer>` |
| Culture | `entriesCultureType=binary|multi-outcome` | `entriesCultureState=active|won|lost`; `entriesCultureEvidence=open|all-match|mixed-factual-outcomes` | `entriesCultureCount=none|<positive integer>` |

The Crypto type key names asset count first and window count second. `early-loss` is a multiple-window Crypto state; in-page, coverage-row, and hand-authored invalid combinations normalize it to `lost` for a single-window type. `partial` is a combo-only Sports state and normalizes to `void` for a Sports single. Invalid evidence presets normalize to the first valid preset for the canonical shape/state. The query string is rewritten so copied links never disagree with the rendered state. A 768px responsive check renders the route at that browser width; there is no synthetic `entriesViewport=responsive` shell.

The rendered review page has one **Entry scenarios** workspace at `#entries-scenarios`, not four repeated domain sections. Its toolbar selects review/comparison mode and surface. In review mode, `entriesDomain` selects one of four accessible tabs in the **Entry scenario domains** tablist; exactly one labelled `entries-scenarios-panel` mounts that domain's type, Entry state, Evidence preset, count, desktop, and mobile controls. Switching tabs preserves each domain's existing query-backed settings. Comparison mode renders one exact registry scenario or an explicit Unsupported cell for each domain and observes shipping output independently from registry expectations.

The State and evidence index opens named comparison groups. The Market-type coverage matrix remains the route index for every exact domain and type/composition. Activation writes `entriesMode=review`, `entriesDomain`, the valid state/evidence/count, and `#entries-scenarios`; it promotes `none` to `1`, normalizes incompatible state/evidence combinations, scrolls to the workspace, and focuses the matching domain tab. Game total Over and Under, Mention Yes and No, every Crypto single/multiple-window shape, and Culture binary/multi-outcome shapes remain separate rows.

### Coverage and presentation

| Family | Required entry/pick proof | Desktop | Mobile and no-entry rule |
| --- | --- | --- | --- |
| Sports | Moneyline/winner, spread/puck line, total Over/Under, game prop, player prop, combo; Live/Won/Lost/Void/Recalculated; hit, miss, pending, void; No entries plus any positive entry count | `SportsEntriesPanel` in the event rail after play starts/markets close | Full-width cards in My entries tab without a repeated visible heading. Authenticated zero omits tab/panel. |
| Mentions | Single Yes, single No, combo; Upcoming/Live/Pending/Won/Lost; Upcoming retains every submitted Yes/No side without a call result or redundant summary badge; clear Mentioned/Not mentioned facts plus phrase-specific Under review; call-wide evidence failure as Pending certification; unresolved live phrases carry no redundant status label; No entries plus any positive entry count | `MentionEntriesPanel` beneath the actionable slip while Scheduled, then above call chat in the activity rail | Same cards in the optional My entries tab without a repeated visible heading; zero omits the destination while chat remains. |
| Crypto | Single/multiple assets × single/multiple windows; Up/Down; In play/Settling/Early loss/Data gap/Won/Lost; correct, wrong, live, upcoming, settling, missing data; No entries plus any positive entry count | Integrated `EntriesList` beside co-movement when entries exist | Persistent My entries tab uses title-less `EntriesList` in `bare` mode. Zero shows `No entries yet` and `Make an entry`. |
| Culture | Binary and independently resolving multi-outcome; unbadged Active plus Won/Lost; Open and factual Resolved Yes/Resolved No; No entries plus any positive entry count | `MarketEntriesPanel` in the event rail beside chat | Same cards in the optional My entries tab without a repeated visible heading; zero omits the destination while chat remains. No Portfolio sheet. |

Entry-level status and pick-level facts remain separate. A combo needs all-hit, mixed hit/pending, confirmed-miss-with-unresolved, and domain-supported void/recalculation evidence. Crypto Early loss shows a confirmed Wrong leg without hiding later unresolved windows; Data gap preserves last confirmed data and never infers a loss. A Pending Mention entry with phrase-specific review, a settling entry, or a missing-data entry is never labelled Lost merely because its provider result has not arrived. The full behavior contract is maintained in [My entries sidepanel scenario contract](./entries-scenarios.md).

## Portfolio scenario matrix

The complete cross-vertical review route is `?phase=0&section=portfolio` under Universal foundations. One `#portfolio-scenarios` workspace renders the selected card and matching detail together. `portfolioDomain=sports|mentions|crypto|culture|contests|streaks` (Sports by default when absent or unsupported) selects one of six tabs in the **Portfolio scenario views** tablist and exactly one labelled `portfolio-scenarios-panel`. The six tabs expose exactly 92 live scenarios: 67 retained originals after approved retirement `PORT-D007` plus 25 documented additions. The workspace adds no synthetic reference domain, Browse-all record, coverage row, provenance class, or baseline entry. Sports, Mentions, Culture, contest options, all six Streaks states, and supported Crypto Active/terminal cases come from the shipping Portfolio document. Crypto Settling, Voided, and unsupported terminal combinations remain explicitly labelled local lifecycle audits; shipping Crypto cases include live and settled graphs. Phase 6 is authoritative for NFL Portfolio; the Phase 0 NFL parity subset mirrors every Phase 6 fixture, label, market assignment, and card/detail mapping, while four named NFL regression fixtures and later leagues remain explicitly supplemental. Pointer, touch, and Arrow/Home/End tab changes update only `portfolioDomain` without moving page scroll; Home selects Sports and End selects Streaks. Use `portfolioViewport=both|desktop|responsive|mobile` plus `portfolioSports`, `portfolioMentions`, `portfolioContests`, `portfolioCrypto`, `portfolioCulture`, `portfolioStreaks`, and `portfolioSportsOperationEntry` to preserve the shared viewport and every family's selected fixture while another tab is active. `portfolioSportsPicks` and `portfolioMentionsPicks` remain attached to their own family across those changes. `both` is first/default for every review tab and stacks fluid full-width desktop card/sidepanel evidence first, with true 390px mobile card/bottom-sheet evidence below; `desktop`, `responsive`, and `mobile` retain their focused fluid full-width, 768px, and 390px presentations. `portfolioSportsPicks=2..9` controls the Phase 6 live Sports Combo and the supplemental operational-Combo audit; other Phase 6 Combo fixtures retain their authored composition and operational Single remains one pick. For Mentions, `portfolioMentions` selects the protected lifecycle fixture and `portfolioMentionsPicks` canonically derives the visible composition: `1` is Single and `2..9` are Multiple. Missing or invalid counts resolve to `1`; choosing Multiple restores the last valid in-session 2–9 count or writes `2`. Explicitly choosing Multiple from `mentions-single-active` selects `mentions-scheduled`; a direct link that pairs that one-pick-only fixture with `2..9` instead preserves the fixture and canonicalizes its count to `1`. Direct or interactive `mentions-partial-void` + `1` canonicalizes to `mentions-void`. These rules leave the protected registry IDs, axes, fixtures, provenance, and 1–9 ranges unchanged and feed the same valid combination to card and detail. Sports Single and single-entry Operations remain fixed at one pick, and zero or a contradictory Single/Multiple count is not a Portfolio state. Legacy Sports links may supply `comboSize=2..9` only when `portfolioSportsPicks` is absent; canonical links write the current key. `portfolioCrypto` keeps protected `single-window`/`multi-window` keys while the evidence names the actual one-asset/eight-window or three-asset/two-window fixture shape; PORT-D005 remains unresolved. `portfolioCulture` preserves the selected Culture fixture while the controls derive Single/Multiple selection and scheduled/no-fixed-date applicability. `portfolioContests` selects one complete **1 entry**/**Multiple entries** Entry shape × lifecycle/result fixture, so shape changes and unsupported links canonicalize to a registered combination and Out of money remains the Lost result. Shipping card markup and detail-template data remain independently authored; the shared fixture key proves pairability, while semantic and visual agreement remains a separate verification obligation. The 768px state uses responsive card reflow and a right sidepanel; this focused mode remains available alongside the paired default. The 390px focused state alone uses a bottom sheet. The page does not render the former `#portfolio-coverage` matrix; result, shape, viewport, and reverse-closure coverage remain fail-closed registry and automated-test obligations.

| Family | Required scenarios | Desktop detail | Responsive · 768px detail | Mobile detail |
| --- | --- | --- | --- | --- |
| Sports single | Pregame, live, won, lost, push, void; moneyline, spread, total, game prop, player prop; operational event exceptions | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Sports combo | Phase 6: Live 2–9 picks; Pregame, Won, Lost, one pick voided/recalculated, and refunded retain authored composition | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Earnings-call Mentions | Single = exactly 1 pick; Multiple = 2–9; Scheduled, live, closed/settlement pending, won, lost, partial/full void with the documented canonicalizations | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Culture | Standalone, binary, and multi-outcome Active/Won/Lost/Void entry controls; optional unknown timing; factual Open/Resolved Yes/No evidence; Void refunds the full stake and omits payout | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Crypto | Both protected review keys across Active, Settling, Won, Lost, and Voided; evidence discloses actual one-asset/eight-window and three-asset/two-window shapes; PORT-D005 Decision required | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Contests | **1 entry** and **Multiple entries** shapes across Scheduled, Live, Won, and Lost; Out of money = Lost; Void Decision required | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |
| Streaks | Shipping Ready, Voided pick, Pending pick, Completed 25/25, Time expired, and Incorrect/ended states; a voided pick remains Active and entry-level Void is N/A | Right-hand sidepanel | Reflowed card + right sidepanel | Bottom sheet |

The detailed content and parity rules are maintained in [Portfolio scenario contract](./portfolio-scenarios.md).

## Topic visibility matrix

| Topic | Lobby | Detail | Search | Portfolio | Recent Winners |
| --- | ---: | ---: | ---: | ---: | ---: |
| Crypto | Baseline | Baseline | Phase 15 | Baseline | Phase 7 if data exists |
| Earnings calls | Phase 3 | Phase 3 | Phase 15 | Phase 3 | Phase 7+ |
| Mentions (speeches, press conferences) | Phase 4 | Phase 4 | Phase 15 | Phase 4 | Phase 7+ |
| Novel/Culture | Phase 4 | Phase 4 | Phase 15 | Phase 4 | Phase 7+ |
| NFL | Phase 6 | Phase 6 | Phase 15 | Phase 6 | Phase 7+ |
| NHL | Phase 18 | Phase 18 | Phase 18 | Phase 18 | Phase 18+ |
| NBA | Phase 19 | Phase 19 | Phase 19 | Phase 19 | Phase 19+ |

NHL and NBA reuse the shared sports routes, but their scoreboard anatomy and lifecycle states are league-specific. The canonical expanded/collapsed, desktop/mobile, probability-motion, market, slip, and Portfolio acceptance matrix is maintained in [NHL and NBA scoreboard scenarios](./scoreboard-scenarios.md).

## Search destination matrix

| Search result | Introduced | Opens |
| --- | ---: | --- |
| League | 15 | Filtered league markets; only launched leagues are eligible |
| Game/event | 15 | Specific matchup detail |
| Market | 15 | Specific parent-market detail |
| Culture market | 15 | Binary Bieber or multi-outcome awards detail; unknown timing is omitted |
| Resolved market | 15 | Historical detail with explicit Resolved treatment and no actionable offer copy |
| Contest | 15 | Specific contest instance in its Open, Live, or Settled directory state |
| Settled contest | 15 | Specific results row with explicit Settled treatment and no entry action |
| Topic | 15 | Filtered market list, such as Crypto |
| Contract/outcome/asset/subject alias | 15 | Canonical neutral parent market; no side is preselected |
| Player | 20 | Player page with open props, thresholds, next matchup, and injury/availability status |
| Team | 20 | Next scheduled game or relevant alternative; ambiguous terms return every canonical team result |
| Market concept, e.g. Passing yards | 20 | Matching options across all available games |
| Profile | 20 | Public profile from the Phase 12 Social inventory |

The complete eligibility, lifecycle, alias, ranking, recent-history, and drift rules live in [Search coverage and drift contract](./search-coverage.md).

## Demo-control contract

- Every phase is cumulative.
- Demo Controls initialize minimized, and URL-backed review state is applied on the initial render so specimens do not visibly reset after paint.
- Phase 0 demonstrates universal foundations only; product components begin in their owning phase.
- Phase 0 additionally exposes dedicated shared `slips`, `entries`, and `portfolio` audit sections; later-domain fixtures do not enter the foundation-primitives inventory.
- Product phases expose `n.a Components` and `n.b In context` when both are useful.
- The featured Contest card-set selector exists only in Demo Controls while Contests is active.
- The current sports/league slip state appears only while that slip is visible and expanded.
- Mobile component review controls remain in the review bar outside the phone frame; the frame contains only the product component or its shipping bottom sheet.
- In `3.b In context`, opening a Mention detail exposes Scheduled, Live, Closed, and Resolved. Scheduled preserves an entry genuinely submitted from the actionable slip. In Live, Closed, and Resolved, the separate No entry/Placed/Multiple control owns the rail and replaces any earlier Scheduled submission so Multiple deterministically renders two cards. `3.a Components` does not yet provide equivalent outer-toolbar lifecycle control. Every Mention lifecycle keeps Activity/Chat in the desktop support rail. Scheduled orders Slip → My entries when present → Activity/Chat; Live, Closed, and Resolved omit the draft slip and keep My entries ahead of Activity/Chat. The desktop composer remains pinned within the shared social panel.
- Phase 4 and every later cumulative phase apply the Culture Open/Resolved control to Culture detail. Open accepts one or more compatible Yes/No selections; submission persists them into the event detail's **My entries** rail, and Resolved reports factual `Resolved Yes` / `Resolved No` outcomes.
- Phase 8 exposes linked/unlinked X states; linked shows the X handle and profile image and intentionally offers no unlink action.
- Sports phases expose the current league's full supported game-state set, Entry states No entry/Placed/Multiple, and Jersey numbers Show/Hide (defaulting to Hide).
- Invite count appears only while the account panel is expanded; Demo Controls remain above its scrim.
- Phases 3, 4, 6, 8, and 11 introduce or retain the Markets/Portfolio switch in the cumulative shell. Later league phases use that existing switch; they do not introduce a new one. Phase 9 does not: Transaction history is a single Account-ledger destination.
- Social phase 13 opens Home and does not display the Markets/Portfolio switch.
- The final demo is the complete prototype, but earlier phases must not leak final navigation or content.
- Demo Controls are not customer UI and are excluded from production navigation and analytics.

## Cumulative demo manifest

| Phase | Name/default demo destination | Additional controls or states introduced |
| ---: | --- | --- |
| 0 | Universal foundations | Tokens, shell, hover/focus/pressed/selected/disabled/error/reduced motion, plus dedicated shared Slip, My entries, and Portfolio scenario sections; no customer product route |
| 1 | Contest lobby UI refresh (denser UI) — Contests | Open/Live/Settled; logged in/out; Streak progress/reward interactions; compact guest Crypto prediction; canonical contest badges and settled winners; Demo Controls selector for featured-card sets |
| 2 | Referral invite count sidepanel card — Account panel | Invite count positive/zero/missing while panel is open; address-copy regression |
| 3 | Earnings-call Mentions — earnings detail | Markets/Portfolio switch; term selection, settlement, slip, and lifecycle states. Count-threshold Mention markets are unsupported |
| 4 | Novel and culture markets — detail | Markets/Portfolio switch; wider single-phrase Mention outcomes, related markets, slip, and Portfolio states; the Culture winner fixture is prepared here and first appears in Phase 7 |
| 5 | Home Lobby — Home | Logged in/out Home; Home becomes default and includes launched Contest, Crypto, Mention, and Culture content without NFL leakage |
| 6 | NFL market launch • Sep 9 — Markets and Home | Markets/Portfolio switch; event lifecycle; slip/provider states; NFL matchup/combo modules join the existing Home |
| 7 | Market lobby + Recent winners — Markets and Home | Four component tabs: Winner card, Section preview, Winner detail modal, Analytics & metrics. Winner card switches Market/Contest families; market review covers Sports/Mentions/Crypto/Culture plus dependent Crypto/Culture formats, while contest review covers five supported contest types. Customer sections render at most three cards; market lobbies remain market-only and Home may mix one contest winner. |
| 8 | Settings UI refresh (Can pick up whenever) — Settings | Linked/unlinked X, notification, account, and locked-field states |
| 9 | Transaction history — Account | All/Deposits/Withdrawals/Credits/Markets/Contests filters; completed, pending, failed, expired, entered, and won rows; transfer, Credits, Market, and Contest details; loading, filtered-empty, and error/retry states |
| 12 | Following profiles and community picks (social) — Home | Public profiles, follow state, community cards, reactions, and pick disclosure |
| 13 | Culture and Mentions activity — market detail | Canonical Activity / Chat support experience in the 721px-and-above main column and phone market-level sections. Activity is first only when public entries exist. With zero activity, desktop and tablet retain Chat plus rules in the shared panel; phone layouts retain Chat and keep rules in Info. Components 02 combines loaded Culture and Mention fixtures behind one reviewer-only switch and proves single, combo, and phone support behavior. Components 03 proves comment-chip fit, `+2` combo, measured overflow, immediate start, focus, accessibility, and reduced motion. Review loaded single/combo, loading, Activity error, long content, signed out, and reduced motion as the eight core states at 1512px, 768px, and 390px, plus the separately named lifecycle scenarios. See [Phase 13 activity contract](./phase-13-activity-contract.md) |
| 14 | Market context — market detail | Canonical In context review covers two-sided text/media, multi-outcome mapping, one-source fallback, zero-source suppression, loading/failure/long content, signed out, reduced motion, and single-/multi-question resolved What happened. See [Market context scenarios](./market-context.md) |
| 15 | Search foundation — Home/Search | NFL and launched-domain results, recent/suggested results, keyboard flow, destinations, and no-result recovery |
| 16 | Trending markets — Home, Markets, Search | Shared Sports, Crypto, Mentions, and Culture ranking on Home and Markets; focused Search uses the same order and destinations |
| 18 | NHL market launch • Sep 29 — Markets | Uses the existing Markets/Portfolio switch; NHL event, slip, Portfolio, and Search states |
| 19 | NBA market launch • Oct 20 projected — Markets | Uses the existing Markets/Portfolio switch; NBA event, slip, Portfolio, and Search states |
| 20 | Advanced search — Home/Search | Player pages, next matchup/injury status, team alternatives, cross-game results, and people search |
| 21 | Popular players — Home and Markets lobby | Six highest-action open player lines plus the On a hot streak companion rail for qualifying 4-of-last-5 form; both expose default and selected states |
| 11 | Your updates MVP — Home | Live Sports, Mentions, and Culture market updates plus explicit hidden state |
| 17 | Your updates fast follow — Home | Mixed priority, Results, Celebrations, Actions & reminders, Multi-entry, No meaningful change, and logged-out recovery; shared card variants and registry rules |
| 22 | Final | Responsive, keyboard, reduced motion, error, loading, empty, live, and resolved release matrix |
| 10 | Completed contest nudge — embedded reference routes | Handoff-ready Contest, Streaks, and Crypto Dailies submission/cross-sell journey. `?phase=10&appendix=streaks` opens the current contest lobby, `appendix=streaks-internal` opens Streaks, and `appendix=crypto-dailies` opens Crypto Dailies. The selected appendix route is URL-backed; internal state remains owned by the page and master demo controls. |
