# Social scenario contract

This document is the Phase 12 source of truth for public Portfolio profiles, following, Social connections dialogs, and Community Picks. It mirrors the canonical fixtures in `app/social/registry.ts`: the registry owns rendered fixture values and order, while this document owns their product meaning, interaction rules, and review expectations.

## Product boundary

- Phase 12 launches public profiles, follow state, follower/following lists, and Community Picks together. Profile search remains out of scope until Advanced Search.
- A public profile is the shipping Portfolio document loaded as `/portfolio/index.html?embed&socialHeader=1&externalSummary=1&phase=12&profile=…&handle=…&avatar=…&joined=…`. `socialHeader=1` suppresses the iframe's duplicate identity header; the parent Phase 12 shell owns the visible identity, counts, and Follow control.
- A profile with an explicitly linked X account shows a compact external-link action beside the display name. Portfolio display names use Steradian Medium at weight 500 so the identity remains prominent without reading as heavy bold. Bob Combos and Fourth and Long are the populated linked-account fixtures. On mobile, identity stacks as avatar, then the display-name/X row, then the handle/joined subtitle, with 16px of separation before the follower/action row. The action opens the canonical `https://x.com/{xHandle}` destination in a new tab and names the destination as **Open @handle on X**. Desktop uses a 28px visible tile; mobile uses a 24px visible tile pulled 6px toward the display name. Both retain a 44px target. Its target stays transparent; hover and focus raise the tile opacity instead of adding a second filled container around the asset. It is omitted without reserving space when `xHandle` is absent; never infer an X account from the Longshot handle.
- The selected identity must drive the Portfolio entries and summary. The performance graph uses the darker shared `--divider` hairline above its stat tiles rather than the brighter border token. Phase-gated league data cannot leak through the embedded document.
- The owned Portfolio identity uses the same linked-account avatar as the top-right account control. If no account image is linked, both surfaces use the same initial fallback.
- Public identities remain Portfolio destinations wherever they appear. In the market Activity feed, the avatar, display name, and prediction summary form one keyboard- and touch-operable link to that person's Portfolio; the timestamp and pick details remain outside the link.
- Community Picks is a mixed-domain authored-entry feed, not a feed filtered only to people already followed and not a second Your updates surface. Eligible entries from followed profiles rank ahead of other entries so those picks remain easy to see.

## New · Aug 25 decisions

Decision provenance: [Community Picks product thread](https://longshotlabsworkspace.slack.com/archives/C0AJ3J716TB/p1787349781536489).

### Bet slip behavior

- The slip auto-opens after any selection, including Copy to slip and tail actions. It must not remain behind a collapsed state after the person acts.
- Treat auto-open as the V1 default. Deferring or burying the slip to support uninterrupted market discovery is a later-stage optimization, not current scope.
- Measure copied-entry submit conversion against the auto-open default. The current rationale is that people lack sufficient clarity that Community Picks can be traded here.

### Community Picks scope

- People can follow another person from that public Portfolio and inspect who the profile follows.
- Community Picks presents active public entries that can be added to the slip or shared externally.
- V1 sharing links to the selected entry in the Portfolio entry sidepanel. Bespoke Community Picks share cards remain an open idea and are not committed scope.
- Eligible entries from followed profiles rank above eligible entries from profiles the person does not follow; mixed-domain discovery remains available after the followed-first group.

### Deferred to V2

- Crypto Community Pick entries are excluded from V1 and deferred to V2.

## Canonical Community feed

The customer feed shows four eligible registry entries. It stable-ranks followed profiles first, preserves source order within followed and unfollowed groups, and covers Sports, Mentions, and Culture before using duplicate-domain inventory. Crypto scenarios remain visible in documentation as deferred V2 fixtures, but are disabled in the component review and cannot enter the V1 feed. Following or unfollowing updates the card control immediately without removing or reranking cards already visible in the session; the new relationship state is applied on the next feed refresh. The feed never hides all unfollowed discovery. Additional fixtures are replacement and component-review inventory; inserting or reordering a fixture is an atomic registry, contract, and test change.

| Order | Scenario ID | Domain | Launch phase | Purpose |
| --- | --- | --- | --- | --- |
| 01 | `feed-mahomes` | sports | 12 | Visible Sports combo and deterministic unavailable-entry refresh trigger |
| 02 | `feed-crypto` | crypto | 12 | Deferred V2 fixture; excluded from V1 |
| 03 | `feed-mentions` | mentions | 12 | Visible two-phrase authored entry |
| 04 | `feed-culture` | culture | 12 | Visible binary Culture entry |
| 05 | `feed-crypto-single` | crypto | 12 | Deferred V2 fixture; excluded from V1 |
| 06 | `feed-hurts` | sports | 12 | Four-pick progressive-disclosure and full-entry dialog |
| 07 | `feed-allen` | sports | 12 | Eligible V1 replacement that preserves the two-card Day 1 Home feed after refresh |
| 08 | `feed-sga` | sports | 19 | Basketball fixture after NBA launch |
| 09 | `feed-jokic` | sports | 19 | Additional basketball replacement inventory |
| 10 | `feed-mcdavid` | sports | 18 | Hockey replacement inventory and no-reactions state |

Eligibility is fail-closed: V1 excludes Crypto Community Pick entries; for included domains, the entry's `introducedInPhase` is at or before the active review phase, every selection ID resolves, no selection is suspended, all selections share one domain, and Sports legs share one event. Phase filtering happens before followed-first ranking and domain diversity, so following, unfollowing, retirement, and replacement can never promote NBA or NHL inventory before those leagues launch. Among eligible entries, picks from profiles the signed-in user follows rank ahead of picks from other profiles; this is behavioral logic and is intentionally not repeated as a user-facing subtitle beneath the **Community picks** heading. The shared market model calls the internal domain `mention`; the Social boundary normalizes it to the registry domain `mentions` before eligibility and diversity checks. **Updated Aug 26 — Day 1 Home cap:** after eligibility and followed-first ranking, Home renders at most two Community Picks on desktop and mobile. The prototype revalidates the deterministic first fixture after 10 seconds. It announces **Refreshing an unavailable combo…**, atomically replaces that card with the highest-ranked eligible non-visible V1 entry, and then announces **Community picks refreshed**. Refresh preserves two visible cards whenever at least two eligible V1 entries exist; it must not leave a blank grid slot. Reduced motion removes movement but not the replacement or announcements.

**Updated Aug 26 — mobile rail geometry:** Community Picks preserves the shared leading page margin. Only its trailing edge extends through the gutter, where a 48px feather signals the next off-screen card. The rail stops when its final card reaches the standard 16px end inset—never reserve the feather width as empty scrollable space.

## New · Aug 28 creator fees

Creator-fee attribution is explicit and fail-closed. It begins only when a customer uses the **Tail** or **Fade** action on one Community Pick entry; manually rebuilding the same selections does not create attribution. The resulting slip carries one immutable source-entry reference and action through submission and settlement. The wager amount may change without breaking attribution because attribution belongs to the picks, not the stake. Eligibility compares the final submitted pick shape with that source; the current model does not retain temporary pre-submission mutation history.

- A **Tail** qualifies only while every source pick is present once with the same market, selection, and side. A **Fade** qualifies only while every source pick is present once with its canonical opposite side.
- A submitted entry with an added, removed, replaced, or duplicated pick is ineligible. Combining two Community Picks, or combining a Community Pick with any independently selected pick, is also ineligible. A temporary slip edit that is removed before submission is not independently tracked; qualification follows the final submitted one-source relationship.
- Copying, opening the slip, and submitting do not notify or pay the creator. Settlement qualifies only when the attributed entry produces positive profit. A loss, break-even return, fully void/refunded entry, or any other non-profit settlement produces neither notification nor fee. A partially voided settlement may still qualify when its settled payout produces positive profit and every remaining attribution invariant holds.
- Each qualifying settled entry counts, including repeated winning entries from the same person. Do not deduplicate by winner identity.
- The creator fee is **2.5% of the winner's gross payout** and is deducted from that payout. The winner's net payout is therefore gross payout minus the creator fee; the platform does not fund this fee separately.
- One qualifying settlement creates one creator notification event and one distinct **Creator fee** Markets transaction for the source-entry owner. Tail and Fade events never share an aggregation bucket.

Creator notifications reuse the account notification system and aggregate only by source creator, original Community Pick entry, and action. Grouped titles say **Bob Combos + 3 others tailed your entry and won** or **Line Watcher + 2 others faded your entry and won**. For one win, the title drops the additional-people clause: **Alex tailed your entry and won** or **Alex faded your entry and won**. No celebration emoji is used. Supporting copy starts with the exact source-entry label. Tail follows with **Here’s $X.XX on top of your original winnings**; Fade follows with **Here’s $X.XX for your trouble** because an exact profitable Fade means the creator’s source entry was on the losing side. The amount uses positive accent green. The `+ N others` count is unique people, while fee accounting still counts every qualifying winning entry independently; two wins from Alex contribute twice without claiming Alex is two people. The row must not call a winner a leader or imply that copying, submitting, or losing helped the creator. The component documentation renders all four examples together: grouped Tail, grouped Fade, single Tail, and single Fade.

## Followers and Following

- `SOCIAL_CONNECTIONS_BY_HANDLE` owns independent Followers and Following seed lists for every named Social profile. North Star is explicitly registered; its Followers and Following fixtures must not be identical.
- On mobile, the Followers value and label share one line, and the Following value and label share one line. The two metrics remain separate equal-width, 44px-safe controls rather than collapsing into unlabelled counts.
- `SOCIAL_DEFAULT_FOLLOWING` is the canonical signed-in seed for the owned account. The owned profile's Following total is derived from that array rather than maintained as a second scalar. Logging out clears private session state; signing back in rehydrates this canonical seed instead of leaving the account with an accidental empty following list.
- Generated people reached from a long connection list use the registry's deterministic fallback rotation. The fallback produces different Followers and Following seeds and never relies on `DEFAULT_FOLLOWING` or a shared hardcoded list.
- Profile counts are totals; the prototype materializes at most 100 rows. The list's accessible name states **Followers/Following, showing N of total**, and a visible **Showing the first N of total** description appears whenever rows are capped.
- A public profile's scalar follower total is seeded with the canonical relationship already reflected. Toggling that relationship adjusts the total by exactly one relative to the canonical seed, and the profile header and open Followers dialog always show the same adjusted total. The owned handle is filtered from every rendered connection list without changing the disclosed total.
- Followers and Following use the standard two-tab keyboard contract: one tab stop, Left/Right and Home/End navigation, explicit tab-to-panel relationships, and one labelled `role="list"` inside the selected tabpanel. The active pill slides between selections using the shared tab motion token rather than snapping. Each person is a `role="listitem"` with an independently operable profile destination and Follow, Following, or Follow back action.
- Follow back appears only on the owned account's Followers tab for a person the owner does not already follow. The shared interactive Follow/Following toggle is not a separate status badge.
- The shared `FollowButton` appears in Community card headers above the 720px compact breakpoint, the public Portfolio profile bar, connection-list rows, and—once Advanced Search launches—profile Search rows. At compact widths the card gives its constrained header to identity and Share; identity opens the public profile, which owns the Follow action. All surfaces read and update the same in-memory session state.
- At compact widths, the Portfolio Followers and Following totals form one content-width group with a 20px gap. Each count sits 4px from its label, and both use the same 14px regular-weight treatment, vertically centered with the Follow action so neither reads as a separate typographic tier. The profile Follow control is a 32px-tall visible pill centered on that metrics row while retaining a 44px touch target. The profile header uses an 8px top inset, a 12px avatar-to-identity gap, a 4px identity-to-connections gap, and no bottom inset, keeping the identity compact and the Active / Resolved / Record tabs visually attached to the connection summary.
- Empty copy is tab- and ownership-aware: Followers never says the viewer is not following anyone, and a public profile's empty state names that profile rather than addressing the viewer.
- The connections modal uses a defined responsive height rather than a content-driven max-height. Its header and tabs keep their intrinsic height, with a 12px header-to-tab gap on mobile; the selected tab panel receives all remaining space, and only the connection list scrolls.
- Scrollable connection lists reserve a trailing scrollbar lane and bottom clearance. Row identity and Follow actions stay inside the normal content column, and the final row scrolls fully above the rounded bottom edge.

## Card and copy contract

- A Community card exposes identity, timestamp, share, reactions, selections, and one multiplier/copy control. Above 720px it also exposes the shared interactive Follow/Following toggle in the header; at compact widths the card omits that control and the linked public profile owns the Follow action. It never becomes a separate non-interactive Following badge.
- On desktop, the two-column Community grid stretches both cards in each row to the height of the taller card. Card contents remain top-aligned and reaction/copy actions pin to the bottom edge so adjacent actions align. At the compact single-column breakpoint, cards return to their natural content height.
- The supported reaction picker is exactly 🔥, 💀, 💯, 😂, 🚀, and 👍. A card may show no more than five active unique reactions. Once five types are visible, the plus-style **Add reaction** control and its picker are not rendered; the five existing reaction chips remain operable so a person can join or leave those reactions. If an existing type disappears and the visible unique count falls below five, Add reaction returns. At 720px and below, the complete five-chip reaction cluster and Copy remain on one line and never wrap, stack, clip, or horizontally scroll. A card may also demonstrate the explicit no-reactions state.
- Executable prevention: with the candidate URL supplied as `PHASE_12_AUDIT_URL`, `pnpm run check:phase-12-reactions-rendered` verifies the five-unique cap, absence of Add reaction at the cap, one-line footer, 44px mobile targets, and absence of horizontal overflow at 1512px, 768px, and 390px. This gate is part of `check:handoff-readiness` and must pass before Phase 12 Social changes are handed off.
- Three picks remain visible. `+N more` opens the complete authored entry in a modal titled **1 pick**, **N pick combo**, or **Multi-asset pick**; copying remains atomic across all missing selections.
- Logged-out cards remove the viewer's seeded reaction from the displayed count and send reaction attempts to authentication. Relative timestamps are deterministic fixture strings for this prototype and do not advance with wall-clock time.
- A complete BTC + ETH + SOL window stays one visual group and counts as three copied picks. Same-interval multi-asset and single-asset Crypto windows remain incompatible under the shared slip contract.
- Distinct Mention phrases remain distinct selections even when their submitted outcome is the same.
- Zero eligible entries suppress the complete Community section.

## Modal and focus contract

Every Phase 12 surface with `aria-modal="true"` follows the same contract as the shared Phase 7 winner modal:

1. Opening records the exact invoking control, locks background scrolling, and moves focus into the dialog without scrolling the page.
2. Forward and reverse Tab remain inside the dialog. CSS-hidden controls are excluded from the loop.
3. Escape, the scrim, and the visible close control dismiss the desktop modal. Supported mobile sheet dismissal remains available at its documented breakpoint.
4. Dismissal restores focus to the exact connected invoking control.

This applies to both the Community `+N more` full-entry dialog and the Followers/Following Social connections dialog. A shipping scrim and `aria-modal="true"` without focus entry, containment, return, and background scroll locking fails Phase 12 acceptance. The contained component-stage specimen keeps the focus contract but intentionally leaves the outer documentation page scrollable.

## Scenario and viewport coverage

- Public account and owned account; Follow, Following, Follow back, linked X, and no-linked-X states.
- The main Portfolio demo and the Phase 12 profile component expose one shared **Portfolio state** control backed by `portfolioState=populated|empty-active|empty-resolved|empty-record`. Selecting an empty list state opens its matching tab and renders empty-state copy in place of entry cards. A populated mobile tab uses a compact 80px All segment and gives the remaining filter width equally to Contests and Markets. A tab with no entries omits the All / Contests / Markets filter. Your own empty Active state leads with Markets in both its recovery guidance and its View markets / View contests actions; on mobile those two actions stack vertically at one shared width and use the universal centered Button treatment. Someone else's Portfolio says only **No active entries.** and never offers an entry CTA. Empty-state guidance uses the compact 14/20 secondary-body treatment on mobile. Empty Resolved and Empty Record replace the desktop performance rail with the canonical ClockCounterClockwise History icon above **No performance history yet.** so no fabricated profit, chart, or win metrics remain. Empty Record represents an account with no entry history: it opens the mobile Record tab with zeroed performance evidence, and Active/Resolved retain their corresponding empty treatments if selected. The control changes only review data and never changes the selected identity or connection state.
- Followers and Following tabs with populated, 0 Followers, and 0 Following review states. A separate both-zero demo control is unnecessary; when live data has both counts at zero, the profile header hides the counter pair, public profiles still expose Follow, and owned profiles retain only a linked-X action when one exists and otherwise omit the empty social row.
- Phase 12 unlocks the existing account-panel Notifications tab and adds a new-follower row. The Deposit Match prototype is the canonical notification-system source: retain its 480px desktop drawer, segmented control, flat edge-to-edge rows, dividers, 40px circular thumbnails, 14px title/body typography, timestamps, and unread indicators. The follower event names and pictures the follower and opens that person’s public Portfolio; it extends that row system and must not become a separate rounded-card pattern. This is an account notification, not a toast, Community entry, Activity item, or Your updates digest; earlier phases keep the Notifications tab unavailable.
- The Aug 28 creator-fee notification reuses that same row system and appears only after a qualifying positive-profit Tail/Fade settlement. It aggregates by source creator, source entry, and action, uses **Display Name + N others** for groups or the display name alone for a single, identifies the exact source entry, and renders the earned fee in positive accent green. Tail frames the fee as additional to the creator’s original winnings; Fade uses **for your trouble**. Tail and Fade remain separate notification groups, and repeat wins from one person still count as separate fee events.
- Phase 12 also provides a demo-only catch-up-summary trigger for the signed-in arrival state. The simplified summary reports the unread count and supporting context with a dismiss control; it does not include a separate “View notifications” row. Activating the summary opens the account tray directly on its Notifications tab, while the close icon only dismisses the summary. Its surface, spacing, typography, and icon treatment use the established notification design system. On desktop it uses a compact 420px maximum width; mobile continues to span the viewport between 16px gutters.
- Notification rows and their hover backgrounds span the full width of the account tray. Row content retains the established 32px horizontal inset, so interaction feedback reaches both tray edges without shifting the text, icons, or timestamps.
- On mobile, the Notifications and Account tabs share the same viewport-bounded sheet height. Switching tabs never resizes the sheet; longer tab content scrolls inside the fixed sheet body.
- Every unread notification row shows the shared fixed 8px red status dot beneath its timestamp; read rows omit it.
- Community collapsed, full-entry dialog, copied, Tail/Fade attribution retained, attribution broken by edited or mixed picks, no reactions, deterministic refresh, and zero-eligible suppression.
- Creator-fee settlement coverage includes Tail and Fade wins, repeated wins from the same person, stake changes, winner-payout deduction, notification aggregation by source creator, source entry, and action, and one creator Transaction-history row per qualifying win. It also proves no event for copy, submit, loss, break-even, fully void/refunded or otherwise non-profit, manually reconstructed, or submitted edited/mixed-source entries.
- Logged-in and logged-out behavior, reduced motion, desktop, responsive 768px, and mobile 390px.
- Public-profile routing, embedded identity conservation, follower/following scroll completion, modal focus entry/trap/return, no background focus leakage, and direct mobile Follow access.

## Engineering integration boundary

- The fixture registry, generated connection people, 100-row cap, static relative times, and 10-second revalidation are prototype mechanisms, not production data requirements.
- Production profile data must provide stable handles, authoritative follower/following totals, paginated connection rows, and the viewer's relationship state from one Social API boundary. Do not recreate follower totals by comparing two independently fetched client fixtures.
- Production Follow/Unfollow should optimistically update every mounted surface from one shared relationship store, prevent duplicate requests, and roll back both the control and follower total with an announced error if persistence fails. Logged-out attempts route to authentication and must not mutate cached relationship state.
- Production Community data must provide stable entry and selection IDs plus created timestamps. Eligibility is recalculated from current market availability; a subscription or normal revalidation replaces the scripted timer. Ranking preserves followed-first visibility and supported-domain diversity without trusting authored display labels as domain identifiers.
- Production Tail/Fade submission data must preserve the source entry ID, source creator ID, action, and exact source-pick identities. Settlement owns the authoritative positive-profit check, gross-payout fee calculation, winner deduction, creator-ledger write, and notification event. These side effects must be idempotent by winning derived-entry ID so a retry cannot charge or pay twice; notification aggregation must never collapse the underlying one-row-per-win ledger records.
- The complete-entry and connections dialogs reuse the shared focus-managed overlay primitive; engineering should not fork their keyboard, scroll-lock, or dismissal behavior.

## Acceptance and change rule

`app/social/registry.ts`, this scenario table, the shipping Phase 12 surfaces, and `tests/social-registry.test.mjs` change atomically. The registry validator must pass, every registry ID/domain/launch-phase/order row must match this table, every named profile must own two non-identical connection fixtures, generated fallbacks must keep the two lists distinct, the reaction set and five-unique-reaction cap must match, Add reaction must be absent at that cap, the Phase 12 visible domains must remain Sports/Crypto/Mentions/Culture after eligibility and retirement, no entry may render before its launch phase, and replacement inventory must remain available beyond the two visible Day 1 Home cards. Creator-fee coverage must additionally prove exact final-shape Tail/Fade matching, submitted edited/mixed-entry rejection, positive-profit settlement, 2.5% gross-payout deduction, repeat-entry counting, creator/source/action notification grouping, and one creator ledger record per qualifying win.

Phase 12 is **Ready for engineering handoff**. Product behavior, responsive ownership, fixtures, and acceptance states are resolved. Saved visual-regression artifacts and named assistive-technology runs remain downstream release evidence; production API, persistence, pagination, and live-market wiring remain engineering integration work rather than open product decisions.
