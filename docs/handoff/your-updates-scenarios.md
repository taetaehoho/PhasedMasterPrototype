# Your updates scenario contract

This document is the source of truth for the personalized **Your updates** section on Home, split into Phase 11 MVP and Phase 17 fast follow. It mirrors the canonical fixtures in `app/updates/registry.ts`; the registry owns rendered fixture values, while this document owns their product meaning, selection policy, and review expectations.

## Phase 11 MVP

**Status: Ready for handoff.** Engineering can implement this phase from the rules and fixtures below without inventing eligibility, ranking, copy, destinations, or empty-state behavior. Phase 17 remains a separate fast follow.

### Handoff boundary

- Place **Latest updates** on signed-in Home directly below the top navigation and before the standard discovery sections. It is conditional content, so the following Home section moves up without reserved space when Latest updates is hidden.
- Render at the top of Home only for a signed-in user who owns at least one eligible Sports, Mentions, or Culture market that is live or starting soon.
- Hide the entire section for logged-out users and when no eligible owned live or starting-soon market exists; do not render a placeholder, empty card, or discovery recommendation.
- Exclude contests, Crypto, completed results, reminders, achievements, generic recommendations, and any market the user does not own.
- Name the section **Latest updates**. Render the established ticker card, not the fast-follow digest grid or a flattened utility row. Preserve its artwork, lifecycle indicator, event-name headline, single market-context line, continuously scrolling selection-status ticker, and destination CTA. Prefix every eligible ticker with **Your selections:**, then format each item as `Selection • Yes/No`; use the existing `hit.svg` icon beside selections that are currently correct, sized to the surrounding text. Do not show odds, percentages, deltas, “pts,” update timestamps, or start times in the ticker. Align every ticker item to the same vertical center and text height. Use a relaxed ticker speed and feather content strongly at both horizontal edges so items enter and leave gradually; include the WebKit mask equivalent for browser parity. Starting-soon cards place `Starts in [time]` in the metadata line directly beneath the title, separated with literal `•`; the ticker remains selections-only. Reuse the Phase 0 `sectionArrowLink` navigation treatment for the destination CTA. At every viewport, place the CTA at the right edge of the same row as the ticker and reserve enough ticker space to prevent overlap. Combo context uses the plain label `2 pick combo`. Do not repeat the context or add explanatory supporting copy. Default to the single highest-priority eligible market and enforce a hard maximum of two cards.
- **Updated Aug 26 — Home hierarchy:** place **Featured markets** immediately after **Latest updates** as its own full-width section. Crypto is no longer paired with Featured markets and retains its later position in the canonical Home sequence. The complete primary order is **Latest updates → Featured markets → Deposit Match → NFL → Featured contests → Crypto → Recent winners → Community picks → Leaderboard** on desktop and mobile. Conditional sections collapse without reserved space.
- On mobile, cards hug their content: do not carry over a desktop minimum height. Preserve the shared mobile padding while tightening internal vertical gaps; place the CTA after the ticker and align it to the card’s bottom-right.
- On desktop, ticker cards also size to content. Do not use a fixed minimum height or an auto spacer between metadata and the selection ticker; keep the ticker directly beneath the metadata using the compact spacing token.
- Use the literal typographic `•` for all inline bullets and dividers in this component. The Live bullet uses the live-content red token; do not substitute a separately drawn circle. Keep only compact spacing on either side of every bullet.
- Use the design-system red live-content token for the visible animated live dot and keep the live selections rolling on a repeating ticker cadence. Place the lifecycle indicator first on the same metadata row as the market-context subheader beneath the event name, separated from the market type with a regular `•` divider. The red dot is exclusive to Live and is not the divider. For a starting-soon card, show only the actionable countdown (`Starts in [time]`) in that position; do not repeat a separate `Starting soon` label. Do not wrap lifecycle in a status chip or pill; honor reduced-motion preferences by showing the same state without animation.
- Preserve the source market's lifecycle and financial language. Do not present projected value as realized value.
- Use the canonical `mvp-live-markets` and `mvp-hidden` feeds from `app/updates/registry.ts`; the registry is the fixture source of truth.
- Keep every ticker card keyboard reachable, visibly focused, and routed to the documented product destination at desktop, tablet, and mobile widths.

- The Phase 11 demo control exposes explicit **Single selection**, **Combo**, **Starting soon**, **Two markets (maximum)**, and **MVP · Hidden** states. Single and Combo use distinct owned-entry copy, evidence, and destinations while sharing the same ticker component. The two-card specimen must use two different markets, with the live market on the left and the starting-soon market on the right.

## Phase 17 fast follow

Add the broader ranked digest documented below: results, reminders, achievements, multi-entry summaries, dedupe, supersession, and return-state coverage.

## Purpose

**Your updates** catches a returning user up on the highest-priority meaningful changes since their last visit. It is a small change digest, not a chronological notification feed, a second Portfolio, a duplicate Activity view, or a discovery rail.

A story is eligible only when it is:

- an action the user must take to preserve an existing entry, streak, or opportunity;
- a material live risk, boundary crossing, or delta affecting something the user owns;
- a newly certified result the user has not acknowledged;
- an earned achievement or closed-period performance milestone; or
- a strong-intent reminder whose underlying market changed meaningfully and remains actionable.

Static balances, unchanged positions, weak page views, generic contests, unrelated recommendations, and unused capacity do not qualify.

## Selection and composition

1. Resolve eligibility and destination availability immediately before render.
2. Escalate a certified result only when its explicit `escalated` flag marks an unseen elimination or settlement whose delay would mislead the user. Otherwise rank the explicit `rankingFamily`: **action due → live risk/boundary/material delta → result → achievement → strong-intent reminder**. Within a family, explicit `priority` precedes numeric `rank`. Ranking family is independent of presentation variant; for example, the visited-matchup reminder uses the Action shell but remains last in ranking.
3. Dedupe by stable `objectId` and keep one story per contest, owned-entry set, market position, streak, matchup intent, or reporting period.
4. Apply `supersedes` and `supersededBy` before sorting. The latest useful truth replaces obsolete intermediate events.
5. Render one primary story and at most two supporting stories. Do not backfill with discovery or unchanged information.

Examples of assembly:

- A correct Survivor result plus the next day's open window becomes one **advanced—continue your run** story.
- A live value move that crosses a payout or danger boundary becomes one boundary story, not separate movement and rank cards.
- Multiple owned entries in one contest become one aggregate story.
- Settlement replaces contest-start, live-movement, danger, and closing-soon stories for the same object.
- A submitted pick removes its action-due reminder; an eliminated entry receives no future pick prompts.

## Shared card contract

Every `YourUpdateCard` contains:

1. status and recency or deadline;
2. a change-led headline;
3. contest, position, streak, matchup, or reporting-period context;
4. exactly one evidence module;
5. optional supporting explanation; and
6. one primary destination action.

The section uses six variants:

| Variant | Typical evidence | Use |
| --- | --- | --- |
| Action | Countdown, completion, recent result, or market delta that explains the next action | A required next step, deadline, exact submission blocker, or qualified revisit. |
| Live delta | Previous value → current value, or qualified pending-resolution timing | A material live change, rank movement, combo movement, or pending state. |
| Boundary | Distance to payout, safety, podium, or elimination | The user's state crossed or approached a consequential line. |
| Multi-entry | Per-entry safe/risk/out/pending summary | Several owned entries in one contest need one aggregate story. |
| Result | Certified placement, outcome, or returned money | A win, loss, elimination, advancement, split, or paid position. |
| Achievement | Earned milestone or closed-period performance | A perfect slate, funded streak reward, personal best, or realized PnL milestone. |

Variant describes the evidence presentation, not the product vertical. Survivor may use Action, Multi-entry, or Result; a roster may use Action, Live delta, Result, or Achievement.

## Lifetimes and financial language

- **Action:** persists until completion, expiry, elimination, or invalidation.
- **Live delta or Boundary:** persists until a later meaningful change, recovery, or settlement. Volatile states must clear their product stability threshold before becoming eligible.
- **Multi-entry:** recomputes at contest milestones and remains one story for the owned set.
- **Ordinary unseen result:** remains eligible once and for no more than 72 hours unless acknowledged sooner.
- **Achievement:** appears once per earned milestone or completed reporting period.
- **Reminder:** expires at lock or after one impression; a page view without stronger intent never qualifies.

Unresolved financial values use **projected**, **estimated**, **potential**, or **current**. Only certified settlement may use **won**, **earned**, **paid**, **profit**, or **realized PnL**. Potential payout and active exposure never contribute to a PnL celebration.

## Golden scenarios

The IDs, variants, priorities, ranks, copy, actions, and lifetimes below match `YOUR_UPDATE_SCENARIOS`.

| Scenario ID | Variant / priority / rank | Meaningful change and displayed story | Evidence and primary action | Lifetime / supersession |
| --- | --- | --- | --- | --- |
| `survivor-pick-due` | Action / Critical / 100 | An alive NBA Survivor entry lacks its required Day 5 pick. **Your Day 5 pick is due in 1h 32m.** | Countdown: `1h 32m left to pick`; Day 5 of 7. **Make today's pick.** | Until submitted, deadline, or elimination. Supersedes the generic day-opened event. |
| `roster-tiebreaker-missing` | Action / Critical / 96 | Five roster players are selected, but the exact submission blocker remains. **Your roster is ready—add a tiebreaker.** | Countdown: `24m until lock`; 5 of 5 picks complete. **Add tiebreaker.** | Until submission or lock; replaces a generic incomplete-draft reminder. |
| `roster-payout-crossing` | Live delta / High / 93 | An owned roster entry crosses into a paid position. **Entry 1 moved into a paid position.** | `5th → 2nd`, +3 places; current $30 payout context. **View standings.** | Until the next meaningful standings change or settlement. |
| `crypto-position-closer` | Live delta / High / 87 | BTC materially moves toward the user's still-unresolved Up position. **BTC moved closer to your Up position.** | `$67,903 → $68,004`, +0.15%. **Follow position.** | Until the position changes side, closes, or settles. |
| `combo-performance-climb` | Live delta / High / 88 | A live four-pick NFL combo's projected completion probability changes materially. **Your 4-pick combo climbed to 68%.** | `41% → 68%`, +27 points. **Track combo.** | Until a later material change, decisive risk boundary, or settlement. Probability remains projected. |
| `crypto-position-moved-away` | Live delta / High / 90 | ETH materially moves against the user's still-unresolved Up position. **ETH moved away from your Up position.** | `$3,421 → $3,386`, −1.02%. **Follow position.** | Until recovery, another side crossing, close, or settlement. |
| `outcast-boundary` | Boundary / High / 91 | An Outcast entry approaches the elimination boundary. **You're $14 from the elimination line.** | `$14 inside safety`; 7th of 8, bottom entry out. **Watch the boundary.** | Until the entry becomes safer, is eliminated, or advances. |
| `outcast-multi-entry` | Multi-entry / High / 89 | Three owned Outcast entries have materially different live states. **Two entries are safe; one is at risk.** | Entry 1 safe; Entry 2 safe; Entry 3 at risk. **View all entries.** | Recomputed at contest milestones; one aggregate story supersedes the individual `outcast-boundary` story. |
| `crypto-win-paid` | Result / High / 82 | A previously unseen ETH position settles and its payout is final. **Your ETH position hit.** | `+$8.30 profit`; $10 stake, 1.83x. **View result.** | Once, until seen, for at most 72 hours. |
| `survivor-advanced-next-pick` | Action / High / 92 | The Day 4 pick resolves correctly and the next required action opens. **Boston won—you advanced to Day 5.** | Five-day run alive; 11 of 17 remain. **Continue your run.** | Until the next pick is made. Combines the correct-result and next-day-open events. |
| `streak-live-next-pick` | Action / High / 95 | An active Streaks run advanced and its next eligible pick opened. **Your 12-pick streak is still alive.** | `2h 14m left to continue`; 12 of 15 correct. **View streak activity.** | Until the pick is made, the slate closes, or the streak ends. The current prototype opens the existing Activity/Portfolio surface; a dedicated Streaks picking route should replace it when available. |
| `survivor-deadline-missed` | Result / Critical / 94 | A required pick deadline passes unseen, eliminating one owned entry. **Entry 2 missed the Day 4 deadline.** | Entry 1 alive; Entry 2 out; Entry 3 alive. **Review your entries.** | Until seen; suppresses every future action reminder for Entry 2. |
| `perfect-roster-win` | Achievement / High / 90 | A settled roster satisfies all five tiers and the tiebreaker. **All five tiers and your tiebreak hit.** | `$550 won`; new biggest win. **View your win.** | Celebrate once after settlement; never while a perfect slate is merely possible. |
| `streak-reward-earned` | Achievement / High / 84 | A Streaks run crosses a funded, certified 15-pick milestone. **Your 15-pick streak hit.** | `15 correct in a row`; $500 reward. **View streak activity.** | Celebrate once; a later active streak is a separate object. |
| `positive-pnl-week` | Achievement / Medium / 80 | A closed seven-day reporting period crosses the meaningful realized-PnL threshold. **You're up $570 this week.** | `+$570 realized PnL`; 18 settled entries. **See performance.** | Once per reporting period; excludes active exposure and projected payout. |
| `visited-matchup-reminder` | Action / Low / 42 | A saved or otherwise strong-intent matchup materially moves while remaining open and has no owned entry. **Buffalo at Kansas City moved since you looked.** | `52% → 56%`, +4 points KC. **Revisit matchup.** | Until lock or one impression. A page view alone does not qualify. |
| `survivor-result-pending` | Live delta / Medium / 67 | An owned call is locked, but official certification is still pending. **Your Day 3 call is locked.** | Estimated `2h 48m` to resolve; pick locked. **View entry.** | Replaced immediately by certification or an operational exception; estimate remains qualified. |
| `survivor-early-win-split` | Result / High / 86 | Survivor settles before Day 7 because the field is fully determined. **The field ended on Day 5—you won $100.** | `$100 won`; two-way split on Day 5. **View final standings.** | Once, until seen, for at most 72 hours. |
| `crypto-position-lost` | Result / High / 85 | A previously unseen BTC position settles as a certified loss. **Your BTC position didn't hit.** | `$0 payout`; $10 stake, final. **View result.** | Once, until seen, for at most 72 hours. |

## In-context fixture feeds

| Feed | Purpose | Candidate IDs |
| --- | --- | --- |
| Mixed priority | Default return state with one primary and two supporting stories. | `survivor-pick-due`, `roster-payout-crossing`, `positive-pnl-week` |
| Live changes | Material positive or adverse live movement, boundary risk, and unresolved certification. | `outcast-boundary`, `crypto-position-moved-away`, `combo-performance-climb`, `crypto-position-closer`, `survivor-result-pending` |
| Results | Newly settled wins and losses, missed-deadline elimination, and early settlement. | `survivor-deadline-missed`, `survivor-early-win-split`, `crypto-position-lost`, `crypto-win-paid` |
| Celebrations | Certified achievements only. | `perfect-roster-win`, `streak-reward-earned`, `positive-pnl-week` |
| Actions & reminders | Required contest and Streaks actions outrank a lower-intent revisit. | `survivor-pick-due`, `streak-live-next-pick`, `visited-matchup-reminder` |
| Multi-entry | One contest-level story summarizes safe, risky, and eliminated entries. | `outcast-multi-entry`, `roster-payout-crossing`, `survivor-deadline-missed` |
| No meaningful change | No candidate clears eligibility. | None |

## Logged-out and no-change behavior

- Logged-out users see a dedicated sign-in recovery state. It may explain that signing in restores active contests, positions, streaks, and results, but it must not display or imply personal history.
- Signed-in users with no meaningful change do not see a blank section, disabled shell, generic discovery card, or stale activity. `YourUpdatesSection` is omitted and the next Home module moves up.
- Logged-out recovery and No meaningful change are different test states: one is authentication recovery; the other proves selection correctly returns zero stories.

## Review checklist

- Every registry ID appears once in the generated scenario matrix and validates without duplicate IDs or unknown feed references.
- Every card has a usable destination, one primary action, one evidence module, a trigger, and a lifetime.
- The selected feed renders no more than three deduped objects and identifies one primary card.
- A volatile live candidate is revalidated immediately before display.
- Copy answers what changed, why it matters, and whether the user can still act.
- No unresolved value is presented as earned money.
- Desktop, 768px, and 390px preserve primary/supporting hierarchy, keyboard order, independently tappable destinations, and 44px touch targets.
