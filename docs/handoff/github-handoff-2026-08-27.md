# GitHub handoff — August 27 morning updates

This handoff identifies the changes completed on the morning of August 27, 2026 and separates them from the Phase 13 documentation work completed late on August 26. The August 27 source and contracts are cumulative: Phase 0 owns shared foundations, Phase 6 owns the NFL additions, and Phase 13 owns Activity/Chat behavior.

## August 27 product updates

### Phase 5 Home

- The standalone Home Crypto module retains its five-window desktop rail but shortens only that card from 600px to 520px, leaving a visible preview of the following Home section below the fold. The shared Crypto route keeps its four-window, 600px desktop default, and the mobile Crypto renderer remains unchanged.

### Phase 0 shared foundations

- Dated documentation-update callouts use the neutral documentation surface and border treatment. Red remains reserved for actual warnings and errors; the date label may remain emphasized without tinting the entire container as a failure state.
- The global product header and standard customer pages now share the same centered `--page-max` / `--page-gutter` rail. Compact navigation keeps the fluid page gutter from 901–1099px and both resolve to 16px at 900px and below, eliminating the visible left/right edge drift without changing the phone margin.
- Universal Chat composers keep 32px GIF and emoji targets with an 8px gap, while the visible marks are reduced to an approximately 22×13px GIF wordmark and 18×18px smiley. Sports, Mentions, Culture, Crypto, signed-out, and appendix composers share the same perceived scale; the 36px send action is unchanged.
- Footer X and Discord actions use matching mobile target geometry and perceived icon scale. The Discord mark now comes from the dedicated `discord-longshot.svg` asset, with a rendered regression test preventing a return to the mismatched source asset.
- Collapsed mobile slip launchers use the shared approximate-payout copy `$[stake] pays ~$[estimated payout]`. The Phase 6 review starts with a real $5 stake, whole-dollar estimates omit a trailing `.00`, and meaningful cents remain visible. The named Phase 0 zero-stake scenario remains available for validation.
- Market detail pages render their page title as the primary `h1`. The description shares the title copy column and full available width rather than retaining an unrelated 720px cap; reusable nested header contexts may still request `h2`.

### Phase 6 NFL

- Every open NFL event now exposes a non-empty, reachable **Touchdowns** category in **All props**. Its relative position is analytics-informed and may change; the current prototype order is illustrative, not normative. In Milestones, a skill-position row with only one priced choice labels it **Anytime touchdown**, fills the complete selector column, and removes the duplicate market label from its identity subheader, leaving position and the optional jersey number. In the shared slip, that selected single choice also prints the market only once: **Anytime touchdown** above the player's full name whenever the row can contain it, with the shared ellipsis reserved for constrained widths and never a second `anytime TD`; 1+/2+ selections retain the compact market descriptor. O/U restores that descriptor because its buttons use Over and Under. The single-priced fixture demonstrates a disabled, locked Under at every stepped line while neighbouring multi-choice fixtures retain priced Unders. Player identity, L5 evidence, and selectors share one horizontal row only when both conditions are true: the viewport is wider than 900px and the prop list is wider than 840px. At a viewport of 900px or below, or a prop-list width of 840px or below, selectors stack below identity. Two-choice ladders flex both selectors to equal widths without an overflow feather. Quarterback passing-touchdown props remain in **Passing**. NBA and NHL taxonomies are unchanged.
- The full-width single-choice treatment is keyed to the rendered milestone count, not a separate binary-market classification. A one-choice fixture such as A.J. Brown therefore cannot silently retain the narrow ladder-rung basis or wrap **Anytime touchdown** onto two lines.
- Portfolio pregame, live, and resolved single-choice touchdown fixtures now follow the same no-repeat hierarchy as the slip: **Anytime touchdown** is primary, player identity appears once in supporting copy, and the detail pick row is player-only. Standalone combo chips and rows retain `PLAYER anytime TD` because their combo heading does not name the market.
- Cross-game Sports parlays are now valid. The slip keeps legs grouped under their own fixture headers, continues pricing and submission across multiple `gameId` values, and no longer renders or catalogues the retired **One game per combo** warning. Cross-vertical, mutually exclusive, Crypto-window, provider, suspension, and price-state blocks remain unchanged.
- Sports event pages now release the embedded slip rail at 1099px instead of waiting until 900px. The 721–1099px compact band gives Winner, Spread, and Total one full-width event column and uses the shared floating slip launcher/bottom sheet; phone-only section tabs remain a 720px-and-below behavior.
- In the narrowest embedded event-slip band, 1100–1180px, the editable amount field now contracts to 96px so `+$5`, `+$10`, and `+$15` retain at least 48px each. Wider slips keep the 124px amount field; the event rail still hands off to the launcher/sheet at 1099px.
- Paired NFL identity now resolves visually similar primary colors through authored secondary team colors. An OKLab distance below `0.08` keeps the home primary and tries the away secondary first; only when that still misses the threshold does the resolver evaluate home secondary against away primary. One resolved pair drives every paired NFL surface. Single-team identity and probability-chart colors remain unchanged.
- The Phase 6 scoreboard specimen now carries the full visible Aug 27 implementation contract plus a contextual matchup explorer. Reviewers can select any two of the 32 NFL teams, see the resolved pair in the actual scoreboard, and read each team's Primary/Secondary role, hex value, OKLab distance, and fallback explanation. On desktop above `980px`, the result sits to the right of the explorer; at `980px` and below, it stacks between the explorer and scoreboard. Same-team pairings are blocked and both selections persist in the review URL. Three real-team quick cases—**49ers / Eagles**, **Patriots / Seahawks**, and **Texans / Titans**—preserve the customer-visible resolver boundaries at desktop, responsive, and mobile widths. The automated home-secondary escalation does not appear as a synthetic prototype matchup.
- NFL postseason scoreboards show only the playoff round in the top context line. Team records remain in their existing team lanes and are not repeated above the matchup; NHL and NBA series detail remains unchanged.
- The color contract sits after the scoreboard specimen so it does not push the component example below the initial review area. Each branch includes a visual primary-pair → resolved-pair comparison before the implementation rule.
- Pregame event pages have one owner for action and history: the actionable slip owns the event rail, submitted pregame history belongs in Portfolio, and neither the desktop entry panel nor mobile **My entries** appears before play. The event-entry specimen therefore starts at Live and continues through Won, Lost, Void, and combo-only **1 pick voided**.
- Settlement pending and stat correction are entry/Portfolio states only. The event scoreboard remains **Final**; neither state appears as an event-header control.
- The event-entry specimen directly includes moneyline, spread, total, game prop, player prop, and combo fixtures. The game-prop case carries event-level progress evidence rather than borrowing a player-stat rail.
- Lineups & injuries is omitted when neither club has a report and when the game is suspended, rescheduled, postponed, canceled, or no-contest.
- Every Phase 6 component card now names its shipping surfaces directly. The player-prop card carries its visible **New Aug 27 improvement** note locally instead of relying on a dated navigation label.

### Phase 13 Activity and Chat

- Desktop Chat position pills cap at `min(360px, 45% of the identity row)` so the authored message remains primary. Yes/No and `+N` remain fixed, complete position copy remains available through the measured ticker and accessible name, and mobile retains the full-width wrapped treatment.
- Resolution rules now use the fixed panel height intentionally: at 721px and above the complete Resolution source row anchors the bottom of the tab body beneath the criteria, without a sticky overlay. The 720px-and-below Info destination retains natural document flow.
- Open Culture outcome rows now hand off before the retained slip rail makes the market column unreadable: 1100px and above stays inline; 1099px through 721px places the equal Yes/No pair beneath question/probability; the compact phone row remains unchanged at 720px and below.
- Culture and Mention tablet Chat now restores the panel-local inset lost to the broader phone flattening rule: 721–900px keeps 18px message-feed padding and 14px composer side margins, while 720px and below retains the existing 16px page gutter.
- Culture and Mention headers now use the same image-first compact composition: at 900px and below the identity image stacks above the full-width question/copy block with a 14px gap; 901px and above retains the desktop inline header.

#### Latest Phase 13 release sequence

The Phase 13 Components tab keeps **Handoff readiness** first and places **Latest Aug 27 handoff updates** immediately after it as component 1. That reviewer-first visual log matches the normative contract below. These releases are cumulative; the later header correction does not replace the earlier resolution, outcome-row, or Chat-spacing corrections.

| Release | Change | Required review boundary |
| --- | --- | --- |
| 267 | Resolution source anchors the bottom of the fixed rules body in normal flow | 721px+ versus 720px-and-below Info flow |
| 268 | Open Culture selectors move below question/probability before the retained slip rail crushes the copy | 1100/1099px and 721/720px |
| 269 | Tablet Chat restores panel-local feed and composer insets | 900px, 768px, 721px, then 720px |
| 270 | Culture/Mention identity image stacks above the complete compact header copy | 901/900px, plus 768px and 390px |

## Contract and prevention updates

- Feature requirements, acceptance criteria, shared-component ownership, the component index, My entries scenarios, phase coverage, publication metadata, Phase 13 activity contract, and WIP phase contracts now describe the August 27 behavior without assigning event states to entry surfaces or vice versa.
- Rendered regression coverage verifies NFL touchdown inventory, paired-color fallback and specimen state, mobile payout formatting, composer accessory sizing, footer social assets, header semantics, responsive behavior, no pregame event-entry state, direct game-prop evidence, lineup suppression, exact component-index labels, and URL-state synchronization between desktop card controls and framed review controls.

## Verification

- Production build: pass.
- WIP phase contracts for Phases 13–22: pass.
- Appendix frame contract: pass.
- Focused rendered checks for the August 27 NFL, Phase 6 ownership reconciliation, mobile payout, footer, composer, and handoff contracts: pass.
- The earlier desktop, 768px, and 390px visual review confirmed the Patriots/Seahawks fallback, scoreboard-first documentation order, all four primary-to-resolved color examples, visible Touchdowns update note, direct game-prop entry fixture, synchronized outer/inner controls, and the `$5 pays ~$29` mobile launcher without page overflow. The later release-255 touchdown refinements—the combined 900px viewport and 840px prop-list inline-row boundary, Milestones subheader deduplication, O/U descriptor restoration, and locked-Under fixture—are source-, regression-, and production-build verified. Release 258 corrects the missed single-choice class trigger and the 1099px event-shell handoff with fixture-level source checks and a production build; this record does not misstate either later boundary as independently visually signed off.
- Repository-wide `pnpm test`: the production build completes, but the legacy source-regex suite remains red in pre-existing Portfolio, Culture/Mentions, component-catalog, and wallet expectations outside the August 27 scope. This candidate does not describe that broader suite as a passing gate.
- The existing large-client-chunk advisory remains non-blocking. The production build does not replace the separately documented TypeScript review boundary.

## Commit map

- Locally recorded GitHub baseline: `508fccec` (`origin/main`, **docs: clarify phase 14 handoff readiness**).
- Candidate range before this final handoff-note commit: `508fccec..2bc51975`, containing three product/documentation commits. After this note is committed, local `main` is four commits ahead of that recorded baseline and contains no uncommitted or untracked files.
- Phase 6 sequence: NFL color-contract clarification and explorer completion; synthetic QA removal; component-doc slip isolation; postseason hairline and duplicate NFL record removal; Touchdowns labels, row geometry, locked-Under evidence, responsive event layout, compact wager allocation, full scorer names, cross-game parlays, and slip/Portfolio label deduplication.
- Shared/Home sequence: universal composer mark sizing, shared shell-gutter alignment, and the Home-only desktop Crypto height reduction.
- Phase 13 sequence: Resolution source anchor, Culture outcome-row handoff, tablet Chat spacing, compact market-header stacking, and the visible releases 267–270 update index.
- Published review boundary: [Sites release 278 · Phase 6 Aug 27 Anytime touchdown updates](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=6&section=components&component=7&viewport=desktop&release=278). This cumulative release removes the remaining representative gaps: it renders the real All props subtree; the shipping embedded `Slip`; the shared desktop drawer/collapsed launcher; the shared mobile launcher and modal sheet, including scrim, focus trap, Escape dismissal, accessible description, drag handle, page-scroll lock, and focus return; shipping Portfolio pregame/live/resolved summary and detail pairs; and the shipping standalone combo. The documentation wrapper supplies headings and containment only and cannot recreate presentation chrome or restyle nested product anatomy or tokens. Touchdowns placement remains explicitly analytics-flexible. [Phase 13 Latest Aug 27 handoff updates](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&section=components&component=1&viewport=desktop&release=278) remains available in the same release; component 0 remains **Handoff readiness**, and Culture, Mention, Comment pick chip, and Analytics are components 2–5 respectively.

## Reviewer checklist

- Phase 6 event page: begin in the dedicated **Aug 27 Anytime touchdown updates** component tab and work through `ATD-01–12`; it is the reviewer-first surface map and visual handoff gate. Do not approve from one player, surface, state, or viewport. The minimum evidence set is A.J. Brown single-choice Milestones, Christian McCaffrey two-choice Milestones, Derrick Henry locked-Under O/U plus single-choice Slip, Portfolio pregame/live/resolved summaries and details, and a QB passing-touchdown regression. Confirm **Touchdowns** is reachable and populated wherever analytics places it, and remains absent from NBA/NHL; do not fail an implementation solely because its neighbouring categories changed. In Milestones, verify the single choice says **Anytime touchdown**, fills the selector column, and does not repeat that label in the subheader; verify the 1+/2+ pair flexes equally. Add the single choice to the slip and confirm its secondary line uses the full player name whenever it fits, truncates only when the row is genuinely constrained, and never repeats `anytime TD` across embedded, floating, and mobile-sheet presentations. In O/U, verify the descriptor returns, the single-priced fixture keeps Under visible with the shared lock treatment and **Market temporarily unavailable** accessible reason at every stepped line, and neighbouring rows retain priced Unders. Identity, L5, and selectors stay inline only when the viewport is wider than 900px **and** the prop list is wider than 840px; either a 900px-or-narrower viewport **or** an 840px-or-narrower prop list must stack the selectors. Verify desktop, 768px, and 390px without clipping or horizontal page overflow.
- Phase 6 Portfolio: review `phi-atd-pre`, `kelce-atd-single`, and `brown-atd-won` as paired summary/detail fixtures. Each must show **Anytime touchdown** as the primary label, name the player once in supporting copy, and use a player-only pick row. Confirm combo chips/rows remain self-describing with `PLAYER anytime TD`.
- Phase 6 event responsive boundary: compare 1100px and 1099px with three picks present. The first keeps the embedded slip only when Winner, Spread, and Total fit; the second uses one full-width event column plus the floating launcher/sheet. Confirm both team rows, both spreads, and both Over/Under controls remain fully visible without page overflow. Sticky event-section tabs must not appear until 720px and below.
- Phase 6 Components → Event scoreboard header: use the home and away selectors to sample real matchups, then review **49ers / Eagles**, **Patriots / Seahawks**, and **Texans / Titans** at desktop, 768px, and 390px. Confirm both selectors contain all 32 teams, the opposite team is disabled, the scoreboard matches the visible swatches/roles/hex values, the URL retains both choices, lifecycle changes do not swap the pair, and no synthetic HME/AWY fixture appears in the visual prototype. Confirm the home-secondary escalation separately through the automated resolver test.
- Phase 6 Components → Event page entry panel: confirm there is no Pregame lifecycle control, Game prop is directly selectable with event-level evidence, and Partial appears only for Combo.
- In-context pregame event page: confirm the slip owns the rail and mobile tabs omit **My entries**; confirm submitted pregame history remains available in Portfolio.
- Check suspended, rescheduled, postponed, canceled, no-contest, and no-report matchups for complete Lineups & injuries omission.
- At 390px with the preloaded NFL combo, confirm the launcher reads `$5 pays ~$29`, fits without horizontal overflow, and opens the same $5 stake in the sheet.
- On Home at desktop width, confirm Crypto shows two past, live, and two upcoming windows in the 520px card and that the following section is visibly discoverable below it. At 390px, confirm the compact Crypto chart remains 220px tall.
- Phase 13 Chat: confirm long position pills remain subordinate to the authored message, retain Yes/No and `+N`, and reveal the full position through the documented overflow behavior.
- Check Sports, Mentions, Culture, Crypto, signed-out, and appendix composers for consistent GIF/emoji perceived scale.
- Confirm the footer X and Discord actions have matching mobile target geometry and neither mark appears optically oversized.
- Open a market detail and confirm it has one page-level `h1` and that its description aligns to the same copy column.

## Repository boundary

- Target branch: `main`.
- Candidate source: current local `main` after this handoff note; working tree and untracked-file checks are clean.
- Recorded comparison: `origin/main` at `508fccec`, with the candidate four commits ahead after this note. Refresh the remote in the authenticated GitHub client immediately before pushing; do not force-push if that refresh reports new remote work.
- Sites release 278 is the published product/documentation evidence for this candidate. Publishing to Sites does not mean the GitHub push has occurred.
