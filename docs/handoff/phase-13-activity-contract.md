# Phase 13 activity contract

This is the normative handoff for **Culture and mentions activity feed**. If another handoff document, a component specimen, or a screenshot disagrees with this file, this file and the Phase 13 **In context** market pages win. Components mount the shipping `MarketSocialPanel`; In context mounts that shell at 721px and above and reuses its `MarketPredictionActivity`, `EventChat`, and `MarketInfoPanel` content as flat market-level sections at 720px and below. No breakpoint may introduce a second Activity or Chat implementation.

## Outcome

Public Culture and Mention market pages help people understand what others picked without leaving the market. At 721px and above, Activity, Chat, and Resolution rules share one main-column panel. At 720px and below, Chat and eligible Activity are market-level destinations and rules stay inside Info. Activity appears only when the current market has at least one qualifying public entry.

## Per-market Rules accordion · New Aug 28

In this contract, **market** means one selectable Culture question or Mention term—not the grouped event. The existing desktop/tablet **Resolution rules** tab and mobile **Info** destination render exactly one simple Phase 0 `UniversalAccordion` per market. The five-question Moderna example therefore renders five independent disclosures together in that information section. Outcome rows contain no accordion.

The two rules surfaces have separate, non-conflicting ownership:

- The rules content begins directly with the per-market accordions. Remove the shared "How this event resolves" heading, both event-policy paragraphs, and the visible "Market rules" group label; do not replace them with another introductory or all-caps label.
- Each market accordion owns the exact qualification for its question or term: accepted variants, exclusions, cutoff, tie behavior, and source association. Its **Qualifying source** is a flat line on the same accordion surface—no inset fill, extra container padding, or nested radius. The expanded body spans the card width; a Longshot source uses the approved logo at 74×20px on desktop/tablet and 60×16px at 720px and below pinned to the source row’s right edge rather than a floating or text wordmark. No redundant event-level Resolution source row follows the accordions.
- Every accordion uses the darker `--color-surface-raised` fill, never the lighter `--color-surface-subtle`. Spacing and the raised fill distinguish siblings without outlines, strokes, enclosing borders, or divider rules. The question remains sentence case, uses `font-weight: 400`, and visually clamps to two lines with an ellipsis. At 720px and below, summary type is 12px / 16px while its trigger remains at least 44px. Its complete unclamped text remains the accessible name, and expanding the disclosure reveals the complete rule content.
- The existing Resolution rules tab at 721px and above, or Info at 720px and below, owns the complete hierarchy. It never repeats the accordions beneath outcome rows. On phone, Info already supplies the section container, so the rules renderer removes its outer fill, radius, and padding and places the accordion cards directly in the selected tab.
- Shared or event-wide copy must not replace, contradict, or repeat question-specific criteria. Missing per-contract rules or source data fails closed rather than silently inheriting an ambiguous generic rule.

Disclosures default collapsed, expand independently, and allow multiple siblings to remain open. The complete group persists through Scheduled, Live, Closed, and Resolved states for both Culture and Mention. Live Culture removes the complete outcome region by design but still retains every market accordion in Resolution rules / Info. Collection cards, slips, Portfolio, Community Picks, related-market rows, and other derivative surfaces do not render the disclosure.

Done means the exact shipping `MarketInfoPanel` and Phase 0 `UniversalAccordion` are used in Phase 13 Components and In context at 1512px, 768px, and 390px; the first visible rules content is a sentence-case market summary; there is no shared intro, visible group label, enclosing stroke, or inter-accordion divider; every accordion uses `--color-surface-raised`, not `--color-surface-subtle`; outcome rows contain zero accordions; and every visible summary uses `font-weight: 400`, clamps to no more than two lines with an ellipsis, retains its complete accessible name, is 12px / 16px at 720px and below while remaining at least 44px tall, uniquely associates with its panel, and remains keyboard/focus complete, reduced-motion safe, and free of horizontal overflow. Expanded panels retain the complete rule content. The 721px-and-above tab scrolls internally when needed; mobile Info stays in natural page flow with no nested rules surface, radius, or padding.

## Handoff quick reference

### Latest Aug 27 release sequence

These corrections are cumulative and all four are part of the current Phase 13 handoff. Phase 13 **Components → Handoff readiness + latest updates** combines this visible reviewer index with the readiness evidence; the shipping **In context** fixtures remain the visual source of truth.

| Release | Update | Boundary | Expected behavior | Explicitly unchanged |
| --- | --- | --- | --- | --- |
| 267 | Resolution source anchor | 721px and above | Criteria stay at the top; the complete source row anchors the fixed-height rules body bottom in normal flow | At 720px and below, Info keeps natural source flow |
| 268 | Culture outcome-row handoff | 1100/1099px and 721/720px | Inline at 1100px+; equal Yes/No selectors move below question/probability from 1099px through 721px | The established compact phone row remains at 720px and below |
| 269 | Tablet Chat spacing | 721px through 900px | Feed keeps 18px horizontal padding; composer keeps 14px side margins | Page-level Chat keeps one 16px gutter at 720px and below |
| 270 | Compact market header | 901/900px | Image stays beside question at 901px+ and stacks above the complete copy block at 900px and below with a 14px gap | Heading semantics, metadata order, authored image, and market content do not change |

Phase 13 has two independent responsive boundaries. The **900px boundary changes Activity question typography and panel height**. The **720px boundary changes the In-context composition** from one panel to flat market-level sections. Do not use one boundary as a substitute for the other.

The **900px boundary also changes the market header composition**. At 901px and above, the authored identity image and question/copy block share one row. At 900px and below, the identity image stacks first with the complete question, date/status, and description in one full-width block beneath it. Use a 14px image-to-copy gap; do not leave the compact question beside the image.

Open Culture outcomes add one presentation boundary without changing those support-panel rules. At **1100px and above**, question, probability, and Yes/No selectors share one row. From **1099px through 721px**, question and probability form the first row and the equal Yes/No pair spans the row beneath it. At **720px and below**, the existing compact phone row hides probability and places the question beside the fixed binary pair. The 1099px stack is required before a long question can collapse into a word-by-word column beside the retained desktop slip.

The **721px–900px tablet Chat panel retains panel-local spacing**: the scrollable message feed has 18px horizontal padding and the composer has 14px side margins. The rows, timestamps, position chips, and composer pill must not touch the rounded panel edge. At 720px and below, Chat leaves the panel and continues to use the separate 16px page gutter; do not apply the tablet inset as a second mobile gutter.

| In-context viewport | Support presentation | Panel height | Submitted My entries | Resolution rules |
| --- | --- | --- | --- | --- |
| Above 900px | Main-column `MarketSocialPanel` | 440px | Dedicated right rail | Third panel tab |
| 721px–900px | Main-column `MarketSocialPanel` | 520px | Main flow before the support panel | Third panel tab |
| 720px and below | Flat Chat plus eligible Activity market-level sections; no `MarketSocialPanel` shell | Not applicable | Optional My entries market-level destination | Info |

Component specimens intentionally keep `MarketSocialPanel` visible at every review width so its own responsive behavior can be inspected: 440px above 900px and 520px at 900px and below. Above 900px, the specimen uses the same up-to-848px main-content-column measure as In context rather than the 360px trade-rail width; smaller review canvases use their full available width. This does not override the phone In-context composition.

## Change boundary

### New

- Public, market-specific Activity history inside the shared community panel.
- The Culture and Mention public-activity data adapter.
- Measured overflow behavior for comment position chips.
- Main-column Activity, Chat, and Resolution rules placement.
- Lifecycle-specific Culture and Mention Live presentation.
- Full-width Live/Resolved layout when no right-rail entry exists.
- Non-redundant Culture single-entry financial anatomy.
- Compact desktop Chat position-chip allowance.

### Reuse existing

- `MarketSocialPanel` shell and fixed-height tab behavior.
- `UnifiedTabs` visuals, roving focus, underline, and 44px targets.
- `MarketPredictionActivity` row renderer.
- `EventChat` messages, composer, authentication gate, validation, and send states.
- `MarketInfoPanel` resolution criteria and source.
- Public profile identity, avatar, and navigation.
- Shared typography, spacing, radius, surface, and focus tokens.

Do not copy these components into a Phase 13 variant. Fix a shared defect in the owning shared component so Components and In context change together.

Every item in the on-page **New**, **Reuse existing**, and **Unchanged** lists has a **View example** link. New Activity and reused support-panel behavior point to the Culture or Mention component specimen; ticker behavior points to the Comment pick chip specimen; unchanged market-detail behavior points to the Phase 13 In context page; pre-Phase-13 absence points to Phase 12. A change-boundary item is incomplete if it cannot be demonstrated by its linked surface.

### Unchanged

- Scheduled Culture and Mention selection semantics.
- Chat message data and composer behavior.
- Private stake, projected payout, balance, and private-entry data remain private. A resolved winners feed may show the settled public winnings amount as an attributed result; it never exposes the submitted stake or account data.
- Phases before 13 do not render Activity.
- Phase 14 owns source-linked X posts and resolved-market evidence.

## State contract

The eight required core states are Loaded single, Loaded combo, Loading, No activity, Activity error, Long content, Signed out, and Reduced motion. Resolved winners and the Open / Live / Resolved entry matrix are additional lifecycle scenarios: they are required coverage, but they do not change the core-state count used by the readiness contract and evidence ledger.

### Executable prevention IDs

- **P13-RULES-PER-MARKET-01** — exact Phase 0 accordion ownership, one disclosure per selectable market, five-question Moderna coverage, distinct contract criteria/source association, independent and multiple-open state, lifecycle persistence, unique labelled regions, 44px mobile targets, reduced-motion behavior, and derivative-surface exclusion.
- **P13-CHIP-01** — comment-chip geometry, measured overflow, complete accessible name, normal motion, and reduced-motion fallback.
- **P13-PANEL-CULTURE-01** — canonical Culture loaded-single panel, Activity/Chat order, responsive typography, privacy, keyboard behavior, and stable height.
- **P13-PANEL-MENTION-01** — canonical Mention loaded-combo panel, grouped question-to-side mapping, privacy, keyboard behavior, and stable height.
- **P13-PANEL-RESOLVED-01** — resolved winners rail, attributed public winnings boundary, private-data exclusion, and stable height.
- **P13-STATE-LOADING-01**, **P13-STATE-EMPTY-01**, and **P13-STATE-ERROR-01** — routed loading, Chat-plus-rules empty, and contained-retry states using the canonical panel.
- **P13-CULTURE-LIVE-01** — Culture Live metadata, hidden outcomes/Picks, and removed selection/Slip affordances.
- **P13-MENTION-LIVE-01** — Mention Live audio and phrase evidence without selection controls.
- **P13-NO-ENTRY-WIDTH-01** — full-width Live/Resolved desktop layout when no entry rail exists.
- **P13-CULTURE-ENTRY-01** — non-redundant single-entry anatomy, multiplier, and stake-to-payout summary.

These IDs connect this normative contract to `app/phase-13-audit-manifest.json`, `check:phase-13-contract`, and `check:phase-13-rendered`. Automated boundary widths are 1512px, 901px, 900px, 768px, 721px, 720px, and 390px. Loading, no-activity, and Activity-error are URL-backed states on the shipping panel through `componentState=loading|empty|error`. Signed-out evidence remains a named manual scenario until the product adapter exposes a deterministic routed fixture.

### Canonical review routes

Use these query keys exactly. A missing key means the prototype default, not a separately reviewed state.

| Review target | Route contract |
| --- | --- |
| Handoff readiness + latest updates | `?phase=13&section=components&component=0&embed=component-review` |
| New Aug 28 · Per-market Rules accordions | `?phase=13&section=components&component=1&embed=component-review` |
| Culture + Mention panel | `?phase=13&section=components&component=2&embed=component-review` plus optional `componentState=loading|empty|error|resolved`; use the internal Culture/Mention reviewer switch |
| Comment position chip | `?phase=13&section=components&component=3&embed=component-review` |
| Analytics | `?phase=13&section=components&component=4&embed=component-review` |
| Culture In context | `?phase=13&section=context&marketState=scheduled|live|resolved&cultureEntry=none|placed` |
| Mention In context | `?phase=13&section=context&callState=scheduled|live|resolved&mentionEntry=none|placed|multiple` |

The numbered Components order above is the normative Aug 29 handoff order. Component 0 combines readiness and the Aug 27 release log; component 2 combines Culture and Mention through reviewer-only controls while the product renderers remain separate data states of the same shared panel. Adding or moving a component requires updating this table, every `visualExamples` and `changeVisualExamples` destination in `app/wip-phase-contracts.json`, the component index, and the published handoff links together. A route that loads a valid but different specimen is a handoff failure.

The executable manifest supplies one exact value per route rather than literal pipe-separated values. Signed out remains manual; reduced motion is exercised by the rendered comment-chip scenario with `prefers-reduced-motion: reduce`.

### Non-negotiable tab-height invariant

Whenever the shared `MarketSocialPanel` is rendered, Activity, Chat, and Resolution rules must have the same outer panel height within a viewport. The shell is 440px above 900px and 520px at 900px and below. In context, that shell is used at 721px and above; at 720px and below, Activity and Chat become flat market-level sections and resolution rules remain in Info. Switching panel tabs must not change the shell height. Longer Activity history or Chat conversation scrolls inside the active view; content length never determines the panel height.

Done means the panel's measured outer height is identical before and after switching Activity → Chat → Resolution rules → Activity in the 1512px and 768px In-context layouts and in the 1512px, 768px, and 390px component specimens. At 390px In context, done means the peer market-level sections render without a nested panel or tablist.

### Aug 27 resolution-source anchor

At 721px and above, the embedded Resolution rules view is a full-height, internally scrolling column inside the fixed support panel. The market accordions begin at the top and no common Resolution source row follows; each disclosure carries its own flat Qualifying source attribution. At 720px and below, the accordions remain in the selected Info destination without a nested outer rules surface or content padding.

Done means the source row forms the bottom visual anchor in both the 440px desktop shell and 520px tablet shell, remains fully visible after switching tabs, and retains ordinary Info flow at 390px.

### Aug 27 Culture outcome-row handoff

For open Culture markets, the three-column desktop row is valid only at 1100px and above. From 1099px through 721px, keep the complete question and probability together on the first grid row and place the equal Yes/No selector pair on a full-width second row. This is a layout change only: question copy, probability, labels, multipliers, selection state, and destinations do not change. At 720px and below, retain the established compact phone anatomy with hidden probability and 44px Yes/No targets beside the question.

Done means the longest authored Culture question remains readable without word-by-word wrapping at 1099px, 1010px, 901px, and 768px; both selectors remain equal width and fully visible; 1100px retains the approved inline desktop row; and 390px retains the approved compact phone row.

| State | Trigger | Required behavior | Done means |
| --- | --- | --- | --- |
| Loaded, single | At least one public single-pick entry exists | Activity is first and Chat is second. Omit the redundant “predicted” subheader. Vertically center the avatar, display name, and timestamp within the identity header because there is no combo summary beneath the name. Put the exact question before a content-hugging Yes or No chip. | The newest single is first with a vertically centered identity header, relative time, exact question, and an adjacent side chip at 1512px, 768px, and 390px, with no private money data. |
| Loaded, combo | A public multi-pick entry exists | Keep the identity header top-aligned so the display name and multi-line pick-count/multiplier summary form a stable reading stack. Show every authored question and side inline. Never flatten one combo into unrelated singles. | The combo identity begins at the top, and every authored leg remains mapped to its side and readable at 1512px, 768px, and 390px. |
| Loading | The public Activity request has not returned | Keep the tab row and Chat available. Reserve the Activity feed footprint, announce loading once, and never use seeded demo rows as product data. | Loading does not block Chat, move the support panel, or present fake activity. |
| No activity → Chat + Resolution rules | The current market has zero public Activity entries. This includes a new account with no qualifying entries. | Remove the Activity tab and tabpanel. Keep Chat and Resolution rules available with no Activity placeholder or gap. | Activity is absent until the first public entry arrives; Chat remains usable and the resolution criteria remain available. |
| Activity error | Activity fails while the market and Chat remain available | Keep both tabs. Contain the error and Retry inside Activity. Preserve the working Chat panel and composer. | Retry repeats only the Activity request and never reloads or disables Chat. |
| Long content | An Activity question or comment position exceeds available width | Keep each Activity question on one line and the Yes/No chip fixed. Only a question with measured overflow becomes a ticker on hover or keyboard focus. While that ticker is hovered or focused, pause incoming Activity entries; resume after both interactions leave and restart the full 12-second interval. Comment chips retain the same measured-overflow rule. | The final glyph is reachable without changing row height, moving the side chip, adding a browser tooltip, losing the complete accessible name, or having the row displaced while it is being read. |
| Signed out | The market is public and the viewer is unauthenticated | Public Activity remains readable. Chat uses its existing sign-in gate only for account-required actions. | No private or fabricated personal data appears, and public Activity is unchanged. |
| Reduced motion | `prefers-reduced-motion` is enabled | Remove entrance and ticker motion. Expand overflowing chip text statically within the viewport. | All content remains readable and focusable without motion-dependent disclosure. |
| Resolved winners | A Culture or Mention market is resolved and has qualifying public winners | Keep the shared Activity/Chat shell. Activity filters to winning public entries and may show an attributed settled winnings amount; never show submitted stake, projected payout, balance, or account data. | The resolved route is audited separately and the public-result exception cannot leak into open Activity. |

### Aug 26 lifecycle and entry matrix

Phase 13 **In context** exposes the same two review axes for Culture and Mentions. **Market state** provides Open, Live, and Resolved. **Entry** provides No entry plus a lifecycle-aware entry-present state: Active entry for Open and Live, Settled entry for Resolved. This produces six reviewable combinations per domain without describing a resolved record as active.

| Domain | Open | Live | Resolved |
| --- | --- | --- | --- |
| Culture | No entry · Active entry | No entry · Active entry | No entry · Settled entry |
| Mentions | No entry · Active entry | No entry · Active entry | No entry · Settled entry |

The controls drive the shipping market lifecycle, Slip availability, My entries destination, entry placement, and Activity/Chat panel together. They do not swap in documentation-only cards. Open is the only actionable Culture/Mention state. Culture Live renders the inline red-dot status on the same row as date/time and removes every new-selection and slip affordance while preserving submitted entries. Culture Live also removes the complete outcome/probability region and its empty mobile Picks destination; Mention Live retains its evidence rows but removes selection controls. Entry absence removes My entries rather than leaving an empty destination. Entry presence keeps My entries in the dedicated rail above 900px, stacks it in the main flow before the support panel from 721px through 900px, and adds the existing My entries market-level tab at 720px and below. Resolved entry fixtures use settled/result presentation; open and live fixtures use active/in-progress presentation. A single Culture entry states its selection only once and uses the shared multiplier plus `stake → payout` financial summary; only multi-selection entries repeat individual leg rows.

Above 900px, Live and Resolved with no submitted entries collapse the empty right rail and expand the main market column to the full content width. A submitted entry preserves the two-column grid and dedicated rail; Open also preserves it for the actionable slip. From 721px through 900px the page uses one column, so a submitted entry moves into the main flow instead of disappearing with the rail.

## Action and destination contract

| Control | Destination | Availability | Done means |
| --- | --- | --- | --- |
| Activity tab | In-place Activity tabpanel for the current market | Only when at least one public Activity entry exists | Selection changes only the support panel and preserves the current market state. |
| Chat tab | In-place `EventChat` tabpanel for the current market | Always; remains alongside Resolution rules when Activity is absent | The existing message feed and composer appear without a second support card. |
| Resolution rules tab | In-place `MarketInfoPanel` rules content for the current market | At 721px and above, including when Activity is absent; at 720px and below the same rules remain in Info | Each accordion keeps its declared criteria and flat Qualifying source; no common bottom source row renders. Mobile Info removes the nested outer rules surface and padding so the cards sit directly in the selected tab. |
| Activity avatar or display name | That person’s public Portfolio profile | When the public identity is navigable | Avatar and name resolve to the same person and never to a fallback profile. |
| Comment position chip | No destination; display-only context | Only for an explicit current-market position | The chip never navigates or infers a position from message copy. At 721px and above it shares the vertically centered identity row without displacing the display name or timestamp; at 720px and below it may wrap beneath identity. |
| Comment pick chip documentation link | Phase 13 Components, **Comment pick chip** | Phase 13 handoff checklist | The behavior requirement opens the dedicated desktop/mobile geometry, ticker timing, reduced-motion, and accessibility specimen. |
| Retry | Repeat this market’s public Activity request | Activity error only | Chat stays usable and the whole page does not reload. |
| Send | Existing `EventChat` send flow | Signed in with valid content; otherwise existing authentication behavior | Phase 13 does not fork composer validation, send states, or authentication. |

## Comment position chip

- A single-pick entry shows its side and market statement only.
- A combo shows the lead side and statement followed by `+N`, where `N` is the number of additional picks in that user's placed entry. The count comes from entry data, not message copy.
- The accessible name expands the shorthand (for example, “plus 2 more picks”).
- At 721px and above, place the position chip on the same line as the avatar, display name, and timestamp, with all four vertically centered. The display name and timestamp remain fixed while only the chip label may shrink into its measured-overflow treatment. At 720px and below, allow the chip to wrap beneath identity so narrow screens do not force name or time truncation. The message follows beneath the identity row.

The dedicated Components specimen is the geometry and motion reference for desktop and mobile.

- Height: 24px. Horizontal padding: 10px. Type: 12px / 16px.
- Standalone specimen maximum width: `min(220px, 60% of its review row)`. At 721px and above, the inline Chat identity-row position chip caps its resting width at `min(360px, 45% of the row)` before measured overflow begins. This keeps the authored message visually primary while preserving the fixed display name and timestamp. At 720px and below it wraps to its own line and may use the full row width.
- “Short” and “long” are measured after layout, never inferred from character count. A statement is short when `statement.scrollWidth - viewport.clientWidth ≤ 1px`; it is long when that difference is greater than 1px. Only the long case receives ticker behavior.
- Yes or No is fixed at 700 weight. Only the statement may move.
- The fixed Yes or No prefix, market statement, and optional `+N` combo count all use the same market-direction content token: turquoise throughout for Yes and orange throughout for No. Components and In context must not introduce a neutral or primary text override inside the chip.
- Measure overflow after layout and again on resize, pointer hover, and keyboard focus. Pointer entry starts the ticker without a click; keyboard focus provides the equivalent non-pointer trigger.
- Animate only when measured overflow is positive: begin immediately with no percentage-based start hold, travel at 24px per second with a 3.5-second minimum leg, and retain the 12% far-end hold.
- Travel the full overflow distance plus 2px so the final glyph is visible; reset when hover or focus ends.
- Use the normal arrow cursor. At rest, measured overflow has a persistent trailing feather; during travel, feather both edges so the moving statement remains visibly clipped inside the chip.
- Keep all moving content clipped inside the chip. The author, timestamp, and chat row do not move.
- The complete side and statement are the chip’s accessible name. Overflowing chips enter the tab order. Do not add a browser `title` tooltip.
- Under reduced motion, do not animate; expand statically up to `min(720px, 80vw)` on desktop and the full available row width on mobile.

## Behavior-to-specimen map

Every product-behavior bullet in the Phase 13 readiness report includes a separate **View example** link. The link opens the authoritative component specimen at the viewport where the rule is easiest to verify; the prose and the visual must agree.

| Behavior family | Visual reference | What to verify |
| --- | --- | --- |
| Per-market rules ownership and Moderna five-question coverage | Components 01, **New Aug 28 · Per-market Rules accordions**, Desktop, Responsive, and Mobile | Exact shipping `MarketInfoPanel` renders one Phase 0 disclosure per selectable market inside Resolution rules / Info and none beneath rows. Verify the surface begins with sentence-case market summaries; no shared intro, visible group label, strokes, dividers, or common bottom source row remain; every accordion uses darker `--color-surface-raised` instead of lighter `--color-surface-subtle`; summaries use `font-weight: 400`, switch to 12px / 16px at 720px and below, and clamp to two lines with an ellipsis; complete accessible names and expanded rule content remain available. Open multiple disclosures; verify unique labelled regions, complete distinct criteria/source association, 44px mobile targets, reduced motion, and no duplicated policy. |
| Activity before Chat, single-pick anatomy, adjacent short-question chip, and public identity | Components 02, **Culture + Mention prediction activity**, Desktop | Select Culture. The shipping `MarketSocialPanel` shows Activity first, omits “predicted,” keeps the side chip beside short copy, and preserves public identity. |
| Desktop placement and customer-state priority | In context, **Culture or Mention**, Desktop | Place the shared Activity / Chat / Resolution rules panel in the main column immediately before Related markets / More mention markets. Keep the right rail limited to the actionable Slip and My entries. When Live or Resolved has no entry rail, expand the main column to the full desktop content width. |
| Activity question typography above 900px | Components 02, **Culture + Mention prediction activity**, Desktop | Question copy is 14px / 20px. |
| Activity question typography at 900px and below | Components 02, **Culture + Mention prediction activity**, Responsive or Mobile | Question copy switches once to 12px / 16px at 900px; it remains that size at 768px and 390px. |
| In-context Culture Picks typography | In context, **Culture**, Mobile | Open Culture market questions use 14px / 20px at 720px and below beside the fixed Yes/No controls; the desktop market rows retain 16px. This does not change Activity-chip typography or Mention rows. |
| Mobile section hierarchy | In context, **Culture or Mention**, Mobile | Reuse the Crypto market-level section pattern: Picks/Results when applicable, optional My entries, Info, Chat, then Activity. Culture Live removes the inapplicable Picks destination with its hidden outcome region. Selecting either support destination reveals its content directly; no nested Activity/Chat tablist renders. Activity is omitted when no qualifying public entries exist, while Chat remains. Resolution rules remain available through Info on mobile. |
| Universal mobile Chat | In context, **Culture or Mention**, Mobile | Render the shared `EventChat` and `ChatComposer`, keep the message surface and composer on the 16px edge grid, and use the canonical filled `PaperPlaneRightFill` send glyph. Do not add a phase- or domain-specific composer. |
| Zero activity | Components 02, **Culture + Mention prediction activity**, Mobile | Select Culture or Mention with the reviewer switch. With zero qualifying public entries, Activity and its tabpanel are absent. Chat remains in the specimen panel beside Resolution rules; In context keeps Chat as a market-level section and rules in Info. |
| Combo anatomy | Components 02, **Culture + Mention prediction activity**, Desktop | Select Mention. One public combo stays one activity entry and retains every authored question-to-side mapping. |
| Short versus long classification, fixed Yes/No prefix, clipping boundary, ticker timing, hover/focus remeasurement, reset, and no browser tooltip | Components 03, **Comment pick chip**, Desktop | Compare the fit, `+2` combo, measured-overflow, and long-combo examples, then hover and keyboard-focus an overflowing chip. Motion begins immediately with no percentage-based start hold. |
| Accessible full name and reduced-motion fallback | Components 03, **Comment pick chip**, Mobile | The full side and statement remain exposed; reduced motion replaces animation with static expansion inside the viewport. |

The report’s **Handoff gates** are process checks, not UI behavior. They are shown separately and do not substitute for a visual product example.

## Activity selection row

- Single-pick identity headers vertically center the 32px avatar, one-line display name, and timestamp. They must not inherit the combo's top alignment.
- Combo identity headers remain top-aligned because the display name is followed by a pick-count and multiplier summary. The timestamp aligns with the top of that multi-line identity stack.
- This single-versus-combo distinction applies identically in Components and In context at 1512px, 768px, and 390px.

- Above 900px, Activity question copy uses 14px type with a 20px line height.
- At exactly 900px and every narrower viewport, it changes to 12px type with a 16px line height. This includes the 768px responsive and 390px mobile review widths. The rule does not interpolate between sizes.
- The row is content-hugging at every viewport. If the question and 12px gap plus the Yes or No chip fit, the chip sits immediately after the final glyph rather than at the far edge of the card.
- The question uses one line and the Yes or No chip never shrinks. Long questions use the remaining width and become a measured-overflow ticker; the side chip stays anchored. A persistent 28px trailing feather at rest signals that more text is available.
- Measure after layout and resize. Overflow greater than 1px adds keyboard focus and hover behavior; fitting copy stays static and outside the tab order.
- Hovering anywhere on the selection row or keyboard-focusing its overflowing question starts the ticker. During travel, 18px feathers at both edges show text entering and leaving the viewport.
- While an overflowing ticker is pointer-hovered or keyboard-focused, pause incoming entries for the entire Activity feed. Track pointer and focus independently so leaving one does not resume updates while the other remains active.
- Resume only after both pointer and focus leave. Start a fresh 12-second update interval; do not insert a queued entry immediately after the reader disengages.
- Ticker motion holds at rest for only the first 3% after hover or focus, then travels at 24px per second with a four-second minimum leg and pauses for the final 12% at the far edge. Travel the full measured overflow plus 2px so the final glyph is visible, then reset when interaction ends.
- The question wrapper exposes the complete label as its accessible name. Do not add a browser `title` tooltip. Under reduced motion, focus or hover replaces ticker motion with a static wrapped reveal inside the fixed-height scrollable panel.
- Activity side indicators intentionally use the neutral metadata treatment. They are not Chat position chips; Chat keeps the direction-colored full-position treatment.
- The same rule applies to single-pick rows and every combo leg in Components and In context.

## Responsive and accessibility acceptance

- At 1512px, the social panel is a 440px main-column surface before Related markets / More mention markets. Its three tabs and Chat composer stay visible while only the selected feed scrolls. The independent right rail retains the natural height of the Slip and My entries and disappears for Live/Resolved when neither is present.
- At 900px and below, the event detail, Activity, Chat, and expanded slip remain fully scrollable by touch, wheel, and keyboard, but the native document scrollbar chrome is hidden. Continuation is communicated by the clipped content viewport rather than a persistent browser track.
- At 768px, the same renderer and state are preserved without creating an intermediate-only component.
- At 390px, tabs remain equal-width 44px targets with 14px / 20px labels, one hairline, and one 2px selected underline. No page-local inset or gap is allowed.
- On mobile In context, Activity is already contained by its market-level tab. Remove the nested card treatment: no Activity background surface, rounded corners, or additional horizontal inset. Rows use the existing 16px page gutter, and the document owns vertical scrolling.
- All interactive targets have visible focus. Tabs support Arrow Left/Right and Home/End. Status changes are announced without moving focus.
- A state is handoff-ready only when its review link or demo control can reproduce it at all required widths.

## Acceptance smoke test

1. Done means Components and In context use the same shipping Activity, Chat, and rules renderers: Components and the 721px-and-above In-context layout mount `MarketSocialPanel`, while the 720px-and-below In-context layout presents its child renderers as flat market-level sections.
2. Done means Culture and Mention differ only through market data and customer copy.
3. Done means all eight core states are reviewable at 1512px, 768px, and 390px, and the additional lifecycle scenarios have their named executable coverage.
4. Done means every link and button follows the destination table; no control has an undocumented destination.
5. Done means shared tabs, profiles, and Chat behavior pass their existing regression checks without page-local overrides.
6. Done means the phase stays WIP until design evidence passes at all widths and all open questions are resolved or ticketed.
7. Done means the phase becomes Complete only after engineering-build visual QA and accessibility evidence are attached.

## Open-question decision record

The August 26, 2026 handoff audit found no remaining Phase 13 product, responsive, destination, privacy, lifecycle, or accessibility decisions awaiting resolution. Every issue discovered during review is either incorporated into this normative contract and its executable checks or identified as a later Complete-stage evidence requirement. Reopen this gate only when a new unresolved decision is documented with an owner and blocking ticket.

## Source precedence and reconciliation

1. This contract and the Phase 13 In context renderers are authoritative.
2. The Components page must use those renderers and document their state, geometry, motion, and destinations.
3. Design-system tokens win unless this contract names an approved exception.
4. Screenshots are evidence, not a substitute for state or interaction rules.
5. Any QA-discovered rule is added here or ticketed before the phase advances. Update prototype, readable contract, executable checks, and QA evidence together.
