# Recent Winners and market-lobby contract

This document is the canonical Phase 7 contract for Recent Winners. It records the current prototype through the August 17 review and supersedes earlier descriptions of separate Combo and Single card tabs.

Winner selection chips use the compact 12px/16px label style across Sports, Mentions, Crypto, Culture, and Contest cards. Their pill padding and nowrap behavior remain shared; overflow stays represented by the existing `+N` disclosure rather than shrinking chip text.

Market winner titles use a 12px vertical buffer from both the context artwork above and the selection chips below. This spacing is shared across Sports, Mentions, Crypto, and Culture cards.

## Placement and inventory

- `RecentSportsWins` is the shared section renderer. Cards are not forked by destination.
- The all-Markets lobby and league market lobbies remain market-only. They may show Sports, Mentions, Crypto, and Culture winners that are valid for the selected cumulative phase; league lobbies remain league-scoped.
- Home may use the same presentation with a mixed feed that includes one representative contest winner alongside launched market categories.
- Default mixed customer feeds prioritize Combo evidence over Single selections. The visible Crypto example is the multi-window `PHASE_CRYPTO_COMBO_WINNER`; Crypto Singles remain available in the Winner card component controls for focused coverage.
- Every customer-facing Recent Winners section renders at most three cards and links to the Leaderboard.
- Before Phase 10, winner identity is browse-only: no Follow control and no public-profile destination. Phase 10 makes the full avatar/name/date identity target a public-Portfolio link; Follow remains owned by the public profile surface.

## Production feed contract

The hardcoded prototype fixtures demonstrate presentation only. Production must request an already-authorized, ranked feed from the Recent Winners service; clients must not reproduce the prototype array order or rank a full ledger locally.

- **Recency:** eligible entries settled during the trailing seven complete 24-hour periods plus the current customer-local calendar day. The service accepts the account timezone when available and otherwise uses the device timezone supplied with the request. A settlement remains eligible until the next refresh after it leaves that window.
- **Eligibility and consent:** include only final, non-void wins from public profiles whose owner has explicitly opted in to public win sharing. Exclude suspended/deleted accounts, private profiles, self-excluded customers, disputed/recalculated entries, test accounts, and any entry blocked by jurisdictional or responsible-gaming policy. Display name, avatar, stake, and payout must come only from the approved public-winner projection; never infer permission from general profile visibility.
- **Minimum evidence:** payout must exceed stake and be at least `$10`; an eligible entry must retain a resolvable public result and the card/detail facts required by its domain. The threshold is a configurable service policy, not client logic.
- **Ranking:** sort by settlement instant descending. Within the same settlement minute, rank Combo before Single, then higher payout, then stable entry ID. For mixed feeds, take the highest-ranked eligible entry per launched category before filling remaining slots from the global ranking. Home may reserve one slot for the highest-ranked eligible Contest win; market lobbies remain market-only and league lobbies additionally require league affinity.
- **Limit:** the service returns a cursor-capable ranked collection; the section displays the first three eligible results. The Leaderboard owns deeper browsing. Customer clients never fetch four cards merely to hide the fourth.
- **Freshness:** request on initial view, refresh on window focus when the prior success is older than five minutes, and poll every five minutes while visible. Pause polling while hidden or offline. Keep the last successful cards during background refresh; use exponential retry at 15s, 30s, 60s, then five minutes after failures.
- **Stable presentation:** do not reshuffle an already-visible set solely because a background response changes a tie. Replace cards only when an entry becomes ineligible, falls outside the recency window, or a newly settled result ranks above it under the rules above.
- **Analytics/privacy:** impression and open events use opaque winner/entry IDs and placement metadata. They must not emit display names, avatars, wallet addresses, or raw payout values.

The prototype's deterministic array remains acceptable as fixture data only when it is labelled as such and mirrors these priorities.

## Components review structure

Phase 7 Components has four top-level tabs:

1. Winner card
2. Section preview
3. Winner detail modal
4. Analytics & metrics

Section preview renders a complete review-only Recent winners section with all four market examples and all five supported contest examples side by side. It reuses the production card renderers so focused-card changes stay synchronized with the overview. Every customer-facing Recent Winners section, including Home, all-Markets, and league lobbies, renders at most three cards. Four-category coverage belongs only to the Phase 7 review catalogue.

Section preview also owns the feed-state catalogue without adding top-level tabs:

- **Loaded:** one complete three-card example only. Recent Winners does not expose one- or two-card loaded states; it is either a complete three-card row, loading, removed when empty, or recoverable from an error. The shared grid uses two columns at the required 768px review width and stacks cards at mobile widths without reserving empty tracks.
- **Loading:** preserve the section header and the footprint of three cards with non-interactive skeletons. Announce `Loading recent winners` once at section level; skeleton decoration stays outside the accessibility tree.
- **Empty:** remove the entire Recent Winners section, including its Leaderboard action. Do not leave an empty rail, heading, or unexplained gap in the customer feed. The Phase 7 catalogue labels this behavior explicitly rather than rendering fabricated cards.
- **Error:** keep the section header, replace the rail with a concise `Recent winners are unavailable` message and one shared secondary `Try again` button, and announce the failure once. A retry keeps the error footprint until loading begins; a background-refresh failure keeps the last successful cards and does not replace them with the error state.

At 768px and 390px, Section preview and Winner detail modal are long, non-overlay specimens: their review frames grow to measured content height so every one of the nine examples and every one of the nine Sports result rows remains reachable from the outer page. Fixed-height stages remain reserved for actual bottom sheets and overlays.

Inside the true 390px winner bottom sheet, settled selection rows keep their factual result in a compact, right-aligned third column and remove the desktop-only `Result` column heading. Primary market labels may wrap instead of truncating; Sports numeric values and units remain on one line on mobile. Desktop alone may stack a numeric value above its unit in the right-aligned result column.

The review-only winner modal removes its product max-height and internal scrolling, participates in normal document flow, and lets the enclosing frame measure its full content. It uses the standard 844px viewport only as a minimum—not a hardcoded long-frame floor—so no blank tail remains after the final result row.

Winner card owns a URL-backed `winnerCardFamily=market|contest` control. Market cards use `winnerEntryType=single|combo` and `winnerCategory=sports|mentions|crypto|culture`. Contest cards use `winnerContest=roster|survivor|classic-lineups|crypto-twitter|crypto-dailies`. Outcast is intentionally unsupported in Recent Winners.

Additional URL-backed card controls:

- Crypto single cards and the Winner detail modal: `winnerCryptoAsset=btc|eth|sol|btc-combo|multi`. In the modal, BTC, ETH, and SOL provide true single-asset examples; **BTC combo** demonstrates three sequential BTC windows in one entry; Multi-asset retains the grouped three-window combo.
- Every winner identity is one accessible link target spanning the avatar, display name, and result date. It opens that person’s public Portfolio page; framed component reviews use a top-level URL-backed profile route so the interaction is testable outside the specimen iframe.
- Culture single cards: `winnerCultureFormat=yes-no|multi-selection`.
- Survivor cards: `winnerSurvivorFormat=nba|daily`.
- Viewport: Desktop, Responsive · 768px, and Mobile · 390px.

Copied review links must preserve every visible dependent control.

## Shared card anatomy

- Winner avatar, display name, and factual win date lead the card.
- Identity resolves the display name from the people registry; a profile handle never substitutes for the display name. Winner evidence dates cannot be later than the review snapshot, and the August 14, 2026 fixtures stay within August 4–14.
- Payout is the only accent-green value; stake-to-payout copy is secondary.
- Cards and the winner modal share one currency formatter. Every stake and payout uses US-dollar thousands separators. Whole-dollar values omit redundant cents (`$10`, `$1,248`); values with meaningful cents retain two decimal places (`$34.80`).
- Every market winner card opens its settled-entry detail modal, regardless of whether all selections fit in the card preview. The six-chip preview limit controls only visible summary density; it never controls interactivity. Market cards share the same pointer, hover, focus, Enter, and Space behavior. Contest cards remain summaries because their compact result anatomy is already complete and no contest-detail modal belongs to this phase.
- Opening a winner modal records the invoker, locks background scrolling, moves focus into the dialog without scrolling the canvas, contains forward and reverse Tab navigation, closes on Escape or scrim activation, and restores focus to the invoker on close. Desktop retains the 44×44 Close full entry X. The mobile bottom sheet intentionally omits the X and adds drag-down dismissal through the visible shared handle.
- Titles use the shared medium-weight winner-card hierarchy, not heavy display bold.
- Detail chips use the same neutral pill treatment across market and contest families. Do not introduce category-specific chip geometry or green text inside chips.
- Cards have normalized dark surfaces and no internal hairline dividers.
- On desktop, use 20px between the winner profile/payout row and the topic/results block; retain the tighter 12px gap on mobile.
- Context artwork uses a shared 48px height across market cards. Non-sports market artwork uses the same rounded-square container; sports matchups and contest medallions are the shaped exceptions:
  - Sports: show both teams as two 48px bubbles with a small overlap; the full matchup remains in the header, for example `Chiefs @ Bills`.
  - Mentions: the relevant company logo; Nebius uses the official square Nebius mark, edge-to-edge within the rounded tile with no inset frame. Ticker text is a load-failure fallback only and must not appear beside a successfully loaded logo.
  - Crypto: BTC, ETH, or SOL artwork for one asset; the grainy multi-line price-chart artwork for Multi-asset.
  - Culture: the market’s editorial artwork.
  - Contest: render the contest medallion in a 56px box to compensate for its transparent, irregular edge and match the optical size of 48px market artwork. Do not add a grey backing circle.
- Stack the content hierarchy vertically across winner cards: topic image or contest medallion first, title and subheader beneath it, then selections or results on a separate full-width row. Do not place the title beside the image.

## Market winner variants

- Sports cards use exact winning selection labels and compact neutral chips. A combo never stops at a generic pick-count label.
- Mentions cards use the company identity and the earnings-call/event title. Phrase results remain compact chips.
- Crypto cards preserve the shipping timed-window model. Each chip represents one timed window: show the time range once, followed by every asset and its Up/Down direction. A one-window Multi-asset result is one chip such as `10:05–10:10am • BTC ▲ ETH ▼ SOL ▲`, never three chips that repeat the same timeframe. Do not insert bullets between asset results. Single-asset coverage includes BTC, ETH, and SOL; Multi-asset uses the complete BTC + ETH + SOL set. Do not convert these to generic price targets or nest the full trading panel in a winner card.
- Multi-asset Crypto details preserve the source product's window-first model: render one result row per time window, then group that window's BTC/ETH/SOL directions and signed, two-decimal percentage moves as compact chips. A three-window combo is three rows, never nine repeated asset rows. On desktop, the grouped selection chips lead each row and the time range is aligned at the right edge; mobile retains the time-first stacked row. True single-asset detail rows use the canonical textured artwork from `/assets/markets/crypto-price-{bitcoin|ethereum|solana}.png`; their Result column reports the signed settled move (for example `+0.42%`) rather than the generic `Won`. Text initials are fallback content only.
- Culture supports both binary Yes/No and multi-selection markets. Multi-selection review uses the awards fixture and shows the selected film outcome under the multi-outcome market title.
- Culture winner chips lead with the binary decision for faster scanning: **Yes · outcome** or **No · outcome**. Other domains retain their established label order.

## Contest winner variants

- Roster: show the contest title, total points in the subheader, and the five roster selections with their points in a full-width two-column grid. Number and read the roster top-to-bottom in the left column, then top-to-bottom in the right column. Do not show final rank or tiers hit.
- Survivor: show the contest title and a concise finish summary. A winner who completes the schedule uses `Survived all 7 days`. A winner who is also eliminated but outlasts every other entrant uses `Eliminated Day 6 · Outlasted the field`; winning never implies schedule completion. Do not show daily pick boxes or split-winnings callouts in the compact card. NBA demonstrates the outlasted-field result and Daily demonstrates full completion.
- Classic lineups: show normalized selection chips and `10 of 12 correct` using the written `of` form.
- Crypto Twitter: show four selected X personalities as chips, collapse the remaining four into `+4`, and use `8 of 8 correct`. Do not foreground tiebreakers or matchup comparison rows.
- Crypto Dailies: use a concise, asset-first title such as `BTC Daily Close`, then show only the winner's percentage distance from the final price as a concise subheader, for example `0.05% off`. Do not show the full prediction/final-price breakdown, viewer-relative `Your prediction` copy, `Closest prediction`, or rank copy.
- Rank is never repeated on any Recent Winners card; presence in the section already establishes that the entry won.

## Winner detail modal

- The modal is for market entries with hidden selections. Contest cards remain compact and do not open this market-entry modal.
- Use the concise result title. The nine-leg Sports fixture is `9 pick combo`.
- Put Multiplier and Payout directly below the title and do not repeat a payout footer.
- Keep the title and summary as one sticky header while detail rows scroll underneath. On the 390px sheet, the shared handle and summary remain pinned; the title and X remain intentionally absent.
- Desktop uses a transparent 44×44px X target labelled `Close full entry`; X, scrim, and Escape dismiss it. The 390px bottom sheet omits the X and dismisses through its shared drag handle, scrim, or Escape.
- Sports legs reuse the settled My Entries/Portfolio row and retain identity, market, selected line, win mark, and recorded result. Dense lists scroll inside the modal without dropping legs.
- The 390px Components review frame expands enough to expose all nine Sports rows; none may be hidden behind the fixed 844px specimen window.

## Market-lobby composition

- The combined market lobby reuses the Phase 6 matchup discovery and compact combo modules in context; Phase 7 does not re-catalog them.
- With no live Mention cards, the crypto chart uses the full row. One or two Mention cards occupy the adjacent rail; only third-and-later Mention cards continue below.
- A standalone collection with exactly two market cards uses two equal full-width columns and never reserves an empty third track.
- Featured topics appears before Recent Winners in the combined market lobby and contains only Culture inventory—never Sports, Crypto, or Mentions cards. Binary markets use the two quick-pick controls; multi-selection markets preview three named selections plus a `+N more` disclosure so they never imply that only two outcomes are available. Recent Winners follows the primary discovery surfaces and uses only inventory launched by the selected cumulative phase.
