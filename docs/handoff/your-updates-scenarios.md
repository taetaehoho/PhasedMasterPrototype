# Your updates scenario contract

This document is the Phase 11 source of truth for the personalized **Your updates** section on Home. It mirrors the canonical fixtures in `app/updates/registry.ts`; the registry owns rendered fixture values, while this document owns their product meaning, selection policy, and review expectations. The matrix may expand as new return-state families are discovered.

## Delivery split

### MVP

- Render **Your updates** at the top of Home only when a signed-in user owns a live **Sports, Mention, or Culture market**.
- Exclude contests, Crypto, Streaks, settled results, achievements, reminders, recommendations, and inactive market states.
- Show one primary live-market story and at most two supporting live-market stories.
- When no eligible market is live—or when the user is signed out—render nothing. There is no placeholder or empty-state card.

### Fast follow

The broader change digest, ranking system, six evidence variants, contest coverage, results, achievements, reminders, multi-entry aggregation, logged-out recovery, and recommendation-adjacent behavior documented below are the fast-follow target.

## Purpose

For MVP, **Your updates** is a narrow live-market resumption surface. In fast follow, it becomes a broader digest of the highest-priority meaningful changes since the user's last visit. It is never a chronological notification feed, a second Portfolio, a duplicate Activity view, or a discovery rail.

A story is eligible only when it is:

- an action the user must take to preserve an existing entry, streak, or opportunity;
- a material live risk, boundary crossing, or delta affecting something the user owns;
- a newly certified result the user has not acknowledged;
- an earned achievement or closed-period performance milestone; or
- a strong-intent reminder whose underlying market changed meaningfully and remains actionable.

Static balances, unchanged positions, weak page views, generic contests, unrelated recommendations, and unused capacity do not qualify.

## Selection and composition

The selector applies these gates and comparisons in this exact order:

| Step | Decision | Rule |
| --- | --- | --- |
| 1 | Eligibility | Keep only meaningful, still-current, destination-accessible v1 candidates. The user's own loss or elimination remains modeled but is not eligible for the v1 Home digest. |
| 2 | Supersession | Apply `supersedes` and `supersededBy`; the latest useful truth removes obsolete intermediate events before sorting. |
| 3 | Owned live Market lead | Positive material movement in an owned live Market position leads the digest, including ahead of an open Streak continuation. |
| 4 | Lifecycle family | For the remaining candidates, rank **action due → live risk/boundary/material delta → achievement → result → strong-intent reminder**. An actionable retention opportunity outranks passive news, while an earned positive milestone appears before an ordinary result. |
| 5 | Streak and live-Market emphasis | Within Action due, an open Streak continuation ranks before other contest actions. Within Live change, an owned Market change ranks before a live contest change. |
| 6 | Tone within that family | Rank **positive → live/neutral → urgent → negative** after the Streak and live-Market rules. Other entrants' elimination is positive only when it materially advances the user. |
| 7 | Priority | Rank **critical → high → medium → low** among candidates still tied. |
| 8 | Numeric rank | Higher `rank` wins; stable scenario ID is the deterministic final tie-breaker. |
| 9 | Object dedupe | Keep one story per stable `objectId`: contest, owned-entry set, market position, streak, matchup intent, or reporting period. |
| 10 | Composition | Render the best one, two, or three stories. The first is primary; remaining stories are supporting. Never backfill with discovery, unchanged information, a placeholder, or a duplicate object. |

This means recency alone never controls the order. A live Streak continuation leads the v1 action family; a live Market leads a comparable live contest; and an achievement leads an ordinary result. The user's own certified losses and eliminations remain available in Portfolio and Activity but do not enter the v1 Home digest.

Examples of assembly:

- A correct Survivor result plus the next day's open window becomes one **advanced—continue your run** story.
- A live value move that crosses a payout or danger boundary becomes one boundary story, not separate movement and rank cards.
- Multiple owned entries in one contest become one aggregate story.
- Settlement replaces contest-start, live-movement, danger, and closing-soon stories for the same object.
- A submitted pick removes its action-due reminder; an eliminated entry receives no future pick prompts.

## Shared card contract

Every `YourUpdateCard` contains:

1. one concise metadata line combining status with recency or deadline;
2. a change-led headline;
3. contest, position, streak, matchup, or reporting-period context;
4. exactly one evidence module;
5. optional supporting explanation; and
6. one primary destination action.

The section and cards use the shared design-system roles: `SectionHeader` for title/support/action anatomy; `--color-surface-base` and `--color-surface-overlay` for card resting/hover surfaces; `--radius-24` for Home cards; canonical default/emphasis typography tokens for metadata, context, and actions; canonical data typography tokens for financial and progress evidence; the shared focus token; and `secondaryButton` for signed-out recovery. Status belongs in the metadata line and is not repeated as a decorative top chip. Phase-local color treatments, uppercase metadata, bespoke button shapes, and un-tokened evidence-number roles are unsupported.

The section uses six variants:

| Variant | Typical evidence | Use |
| --- | --- | --- |
| Action | Countdown, completion, recent result, or market delta that explains the next action | A required next step, deadline, exact submission blocker, or qualified revisit. |
| Live delta | Previous value → current value, qualified pending-resolution timing, or a scored roster summary with rank movement | A material live change, rank movement, combo movement, roster scoring change, or pending state. |
| Boundary | Distance to payout, safety, podium, or elimination | The user's state crossed or approached a consequential line. |
| Multi-entry | Per-entry safe/risk/out/pending summary | Several owned entries in one contest need one aggregate story. |
| Result | Certified placement, outcome, or returned money | A win, loss, elimination, advancement, split, or paid position. |
| Achievement | Earned milestone, or a trend chart plus final value for closed-period performance | A perfect slate, funded streak reward, personal best, or realized PnL milestone. |

Variant describes the evidence presentation, not the product vertical. Survivor may use Action, Multi-entry, or Result; a roster may use Action, Live delta, Result, or Achievement.

## Home inventory coverage

`YOUR_UPDATES_HOME_COVERAGE` is the required inventory contract. A Home contest or market family may launch only when it maps to at least one meaningful owned-state scenario below; registry validation rejects missing families, unknown scenario IDs, and scenarios that are not assigned to a family. This is coverage of meaningful change, not a promise to manufacture a card for every visit.

| Domain | Home family | Canonical coverage |
| --- | --- | --- |
| Contest | Roster | Incomplete action, payout-line move, perfect result |
| Contest | Survivor | Pick due, advancement from the user's result or other entrants' elimination, pending certification, own elimination, early split |
| Contest | Outcast | Elimination boundary, aggregated multi-entry risk |
| Contest | Classic lineups | Certified placement and payout |
| Contest | Crypto Twitter | Meaningful live rank or payout-line move |
| Contest | Crypto Dailies | Certified placement and payout |
| Contest | Streaks | Next action and funded reward |
| Contest | Weekly leaderboard | Meaningful podium or rank-boundary move |
| Market | Sports singles | Decisive live line, settlement, qualified saved-matchup reminder |
| Market | Sports combos | Material live completion change |
| Market | Crypto singles | Favorable/adverse live move and win/loss settlement |
| Market | Crypto combos | All-leg settlement |
| Market | Mentions | Certified transcript result |
| Market | Culture binary | Certified binary result |
| Market | Culture multi-outcome | Certified per-selection result |
| Performance | Realized PnL | Closed-period milestone |

Discovery-only modules are intentionally excluded: Trending markets, Popular players, Hot streaks, Community Picks, Recent Winners, deposits, and referrals do not become personal updates without owned activity or explicit strong intent.

The adjacent **You may like** rail is deliberately separate from this registry. It cross-sells eligible Markets, leads each card directly with its title without a recommendation-reason row, routes every card to a real market destination, and never masquerades as a change to something the user already owns. It is hidden for signed-out users rather than fabricating personalization.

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
| `survivor-pick-due` | Action / Critical / 100 | An alive NBA Survivor entry lacks its required Day 5 pick. **Your Day 5 pick is due in 1h 32m.** | Countdown: `1h 32m left to pick`; seven discrete day markers with Day 5 current. **Make today's pick.** | Until submitted, deadline, or elimination. Supersedes the generic day-opened event. |
| `roster-tiebreaker-missing` | Action / Critical / 96 | Five roster players are selected, but the exact submission blocker remains. **Your roster is ready—add a tiebreaker.** | Countdown: `24m until lock`; 5 of 5 picks complete. **Add tiebreaker.** | Until submission or lock; replaces a generic incomplete-draft reminder. |
| `roster-payout-crossing` | Live delta / High / 93 | An owned roster entry crosses into a paid position. **Entry 1 moved into a paid position.** | All five roster members with current points and Live/Final state, then `5th → 2nd`, +3 places; current $30 payout context. **View standings.** | Until the next meaningful standings change or settlement. |
| `crypto-position-closer` | Live delta / High / 87 | BTC materially moves toward the user's still-unresolved Up position. **BTC moved closer to your Up position.** | `$67,903 → $68,004`, +0.15%. **Follow position.** | Until the position changes side, closes, or settles. |
| `moderna-combo-climb` | Live delta / High / 89 | Both owned Yes selections in a two-pick Moderna combo move materially toward the user. The headline uses the market name: **What Moderna-related events will occur by end of week?** The canonical logo uses the shared rounded media radius; metadata is only the shared red live dot plus `Live`, and context is `My active entry`. | The exact live market selections run through one flat ticker: Trump posting about the INTerpath-001 trial, `4% → 6%`, and Robert Kennedy Jr posting about the trial, `7% → 9%`. Both are Yes picks; derived `+2 pts` labels are omitted as redundant. The same ticker carries all 3–5 legs without increasing card height and becomes static/scrollable under reduced motion. **View market.** | Until the next material leg change, an early combo result, close, or certified settlement. Routes to the existing Moderna market. |
| `combo-performance-climb` | Live delta / High / 88 | A live four-pick NFL combo's projected completion probability changes materially. **Your 4-pick combo climbed to 68%.** | `41% → 68%`, +27 points. **Track combo.** | Until a later material change, decisive risk boundary, or settlement. Probability remains projected. |
| `crypto-position-moved-away` | Live delta / High / 90 | ETH materially moves against the user's still-unresolved Up position. **ETH moved away from your Up position.** | `$3,421 → $3,386`, −1.02%. **Follow position.** | Until recovery, another side crossing, close, or settlement. |
| `outcast-boundary` | Boundary / High / 91 | An Outcast entry approaches the elimination boundary. **You're $14 from the elimination line.** | `$14 inside safety`; 7th of 8, bottom entry out. **Watch the boundary.** | Until the entry becomes safer, is eliminated, or advances. |
| `outcast-multi-entry` | Multi-entry / High / 89 | Three owned Outcast entries have materially different live states. **Two entries are safe; one is at risk.** | Entry 1 safe; Entry 2 safe; Entry 3 at risk. **View all entries.** | Recomputed at contest milestones; one aggregate story supersedes the individual `outcast-boundary` story. |
| `crypto-win-paid` | Result / High / 82 | A previously unseen ETH position settles and its payout is final. **Your ETH position hit.** | `+$8.30 profit`; $10 stake, 1.83x. **View result.** | Once, until seen, for at most 72 hours. |
| `survivor-advanced-next-pick` | Action / High / 92 | The Day 4 pick resolves correctly and the next required action opens. **Boston won—you advanced to Day 5.** | Five-day run alive; 11 of 17 remain. **Continue your run.** | Until the next pick is made. Combines the correct-result and next-day-open events. |
| `streak-live-next-pick` | Action / High / 95 | An active Streaks run reached two correct picks and its next eligible pick opened. **You’re on a 2-pick streak.** | Canonical Streaks wordmark and discrete product rail: two green completed picks, two upcoming picks, then the canonical gift milestone; `2h 14m left to continue`. The reward remains in the rail's accessible label, while the redundant `Streak live` label, red dot, separator, supporting sentence, and visible `$5 reward at 5` caption are omitted. **Make your 3rd pick.** | Until the pick is made, the slate closes, or the streak ends. The current prototype opens the existing Activity/Portfolio surface; a dedicated Streaks picking route should replace it when available. |
| `survivor-deadline-missed` | Result / Critical / 94 | A required pick deadline passes unseen, eliminating one owned entry. **Entry 2 missed the Day 4 deadline.** | Entry 1 alive; Entry 2 out; Entry 3 alive. **Review your entries.** | Future coverage: v1-ineligible own elimination. Still suppresses every future action reminder for Entry 2. |
| `perfect-roster-win` | Achievement / High / 90 | A settled roster satisfies all five tiers and the tiebreaker. **All five tiers and your tiebreak hit.** | `$550 won`; new biggest win. **View your win.** | Celebrate once after settlement; never while a perfect slate is merely possible. |
| `streak-reward-earned` | Achievement / High / 84 | A Streaks run crosses a funded, certified 15-pick milestone. **Your 15-pick streak hit.** | `15 correct in a row`; $500 reward. **View streak activity.** | Celebrate once; a later active streak is a separate object. |
| `positive-pnl-week` | Achievement / Medium / 80 | A closed seven-day reporting period crosses the meaningful realized-PnL threshold. **You're up $570 this week.** The card omits a leading icon, redundant eyebrow, and post-chart metric block; **Across 18 settled entries** appears once as context. | Seven-day realized-PnL line chart from `−$42` to `+$570`; its accessible summary includes the settled-entry count. **See performance.** | Once per reporting period; excludes active exposure and projected payout. |
| `visited-matchup-reminder` | Action / Low / 42 | A saved or otherwise strong-intent matchup materially moves while remaining open and has no owned entry. **Buffalo at Kansas City moved since you looked.** | `52% → 56%`, +4 points KC. **Revisit matchup.** | Until lock or one impression. A page view alone does not qualify. |
| `survivor-result-pending` | Live delta / Medium / 67 | An owned call is locked, but official certification is still pending. **Your Day 3 call is locked.** | Estimated `2h 48m` to resolve; pick locked. **View entry.** | Replaced immediately by certification or an operational exception; estimate remains qualified. |
| `survivor-early-win-split` | Result / High / 86 | Survivor settles before Day 7 because the field is fully determined. **The field ended on Day 5—you won $100.** | `$100 won`; two-way split on Day 5. **View final standings.** | Once, until seen, for at most 72 hours. |
| `survivor-field-narrowed` | Live delta / High / 92 | Other entrants are eliminated while the user's entry survives and materially improves. **Three other entries were eliminated—you moved into 4th.** | `7th → 4th`, +3 places. **View remaining field.** | Until the next round, required pick, elimination, or settlement. |
| `crypto-position-lost` | Result / High / 85 | A previously unseen BTC position settles as a certified loss. **Your BTC position didn't hit.** | `$0 payout`; $10 stake, final. **View result.** | Future coverage: v1-ineligible own loss. |
| `classic-lineup-result` | Result / High / 83 | An NFL Classic lineup receives a certified placement. **Your Classic lineup finished in the money.** | `+$32 profit`; 18th of 214, final. **View lineup result.** | Once, until seen, for at most 72 hours. |
| `crypto-twitter-rank-move` | Live delta / High / 86 | A Crypto Twitter entry makes a meaningful live rank move. **Your Crypto Twitter entry moved into 3rd.** | `7th → 3rd`, +4 places. **View live standings.** | Until the next meaningful move or settlement. |
| `crypto-daily-result` | Result / High / 81 | A Crypto Daily entry receives a certified placement. **Your BTC Daily entry placed 5th.** | `$24 won`; 5th of 96, final. **View contest result.** | Once, until seen, for at most 72 hours. |
| `sports-prop-near-line` | Boundary / High / 88 | An owned late-game player prop approaches its decisive line. **Josh Allen is 18 yards from your line.** | `18 yds to hit`; 232 of 250 yards. **Follow the matchup.** | Until a later decisive change or settlement. |
| `sports-single-result` | Result / High / 84 | An owned sports single receives a certified final outcome. **Your Kansas City moneyline pick hit.** | `+$9.40 profit`; $10 stake, final. **View sports result.** | Once, until seen, for at most 72 hours. |
| `crypto-combo-result` | Result / High / 83 | Every leg of a multi-asset Crypto combo resolves. **Two of your three Crypto picks hit.** | `2 of 3 picks hit`; $12 stake, final. **Review combo result.** | Future coverage: v1-ineligible non-paying combo. |
| `mention-call-result` | Result / High / 82 | Transcript review certifies an owned Mention position. **“Cash” was mentioned on the Nebius call.** | `+$4.50 profit`; certified transcript. **View Mention result.** | Once, until seen, for at most 72 hours. |
| `culture-binary-result` | Result / High / 80 | A binary Culture position receives a certified result. **Your Bieber baby-gender pick hit.** | `+$7.40 profit`; $10 stake, final. **View Culture result.** | Once, until seen, for at most 72 hours. |
| `culture-multi-result` | Result / High / 79 | Every selection in a multi-outcome Culture entry resolves. **Two of your three awards selections won.** | `2 of 3 selections won`; all outcomes certified. **Review selections.** | Future coverage: v1-ineligible non-paying multi-selection result. |
| `weekly-leaderboard-podium` | Live delta / Medium / 72 | The user crosses the weekly podium boundary. **You moved into the weekly PnL top 3.** | `6th → 3rd`, +3 places. **View leaderboard.** | Until the next meaningful move or final result. |

## In-context fixture feeds

| Feed | Purpose | Candidate IDs |
| --- | --- | --- |
| Mixed priority | V1 return state with one primary and two supporting stories. | `moderna-combo-climb`, `streak-live-next-pick`, `positive-pnl-week` |
| One highlight | Proves a single qualifying action expands naturally with no empty tracks or filler. | `survivor-pick-due` |
| Two highlights | Proves two qualifying actions balance naturally with no invented third card. | `survivor-advanced-next-pick`, `roster-tiebreaker-missing` |
| Contest coverage | Review path across every contest family represented on Home. | Roster, Survivor, Outcast, Classic lineups, Crypto Twitter, Crypto Dailies, Streaks, weekly leaderboard |
| Market coverage | Review path across every market family represented on Home. | Sports singles/combos, Crypto singles/combos, Mentions, Culture binary/multi-outcome |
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
- Every required Home contest and market family has a coverage row, and every scenario belongs to at least one row.
- Comparable candidates prefer the user's positive progress; their own loss or elimination is retained as supporting truth but never receives an escalation override. Other entrants' elimination may lead only when it is genuinely the user's advancement.
- Every card has a usable destination, one primary action, one evidence module, a trigger, and a lifetime.
- The selected feed renders no more than three deduped objects and identifies one primary card.
- One- and two-highlight feeds render exactly their qualifying story count, collapse unused grid tracks, and never create filler content.
- A volatile live candidate is revalidated immediately before display.
- Copy answers what changed, why it matters, and whether the user can still act.
- No unresolved value is presented as earned money.
- Closed-period PnL stories show the deterministic trend chart as evidence, retain the final value in text, expose an accessible chart summary, and use the shared positive chart token.
- Desktop uses one balanced three-card row; priority is communicated through order and restrained typography rather than a double-height lead card. One- and two-story states expand to one or two columns. At 768px and 390px, cards stack without restoring the oversized lead treatment. Every width preserves keyboard order, independently tappable destinations, and 44px touch targets.
