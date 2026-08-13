# NHL and NBA scoreboard scenario contract

This is the canonical acceptance contract for the NHL and NBA scoreboard extensions. Phase 9 and Phase 11 reuse one sports scoreboard foundation, but they do not reuse football-only possession art, down-and-distance copy, field position, or timeout bars.

## Shared anatomy

Every sport keeps the same five-part hierarchy:

1. team identity and score;
2. centered lifecycle status, clock, and period/quarter;
3. one league-specific context row;
4. live probability history while the market is active;
5. the market, entry, info, and chat sections below the hero.

The Components specimen demonstrates desktop, mobile, expanded, and collapsed presentations. The In context event route consumes the same renderer and state model. Collapsing removes the probability plot, not the score, clock, lifecycle label, or league-specific context.

On mobile, team marks and scores occupy fixed side lanes, the status and clock own the center lane, and league context gets a dedicated centered row below it. Nothing may overlap a score. Expanded-only facts are deliberately removed from the compact header.

Every named state owns a coherent fixture snapshot. A period break uses a score plausible for that completed period rather than reusing a fourth-quarter score; NHL and NBA overtime use overtime-specific scores and clocks; Final OT/2OT/SO fixtures remain distinct from regulation finals. Frozen screenshot fixtures and running simulations derive from that same snapshot so the scoreboard, probability history, live markets, and entry evidence cannot disagree.

Event chat is league- and matchup-aware on both desktop and mobile. NFL language such as kickoff, football players, football spreads, and football totals may appear only for NFL games. NHL and NBA event pages use their own teams, players, market vocabulary, and game situations; Mention and general-market chat remain separate fixtures.

## NHL states

| State | Scoreboard | Context row | Market and slip | Portfolio |
| --- | --- | --- | --- | --- |
| Pregame | Teams, records, start time | Expected goalies, when known | Open | Scheduled |
| Live, even strength | Score, period, running clock | `5-on-5` | Open live markets only | Active |
| Power play | Preserve score and clock | `5-on-4 · [TEAM] PP 1:12` | Eligible live markets only | Active |
| Multiple penalties | Preserve score and clock | Independent manpower and penalty clocks | Eligible live markets only | Active |
| Empty net | Preserve score and clock | Empty-net team | Eligible live markets only | Active |
| Intermission | Preserve score and completed period | `Intermission` | Pause repricing and probability motion | Active |
| Regular-season OT | Score and OT clock | `3-on-3` | Eligible live markets only | Active |
| Playoff OT / 2OT | Score and overtime label | `5-on-5 · Playoffs` | Eligible live markets only | Active |
| Shootout | Score and `SO` status | `Shootout` | Closed except explicitly supported shootout markets | Active |
| Final / Final OT / Final SO | Final score and explicit ending | No active-game context | Closed | Settled, or settlement pending on the affected entry |
| Delayed / postponed / rescheduled | Neutral pregame layout and timing consequence | No score; paused pregame probability history remains visible | Temporarily unavailable or rescheduled per rule | Active with updated schedule |
| Suspended | Preserve score, period, and clock | `Game suspended` | Disable new picks | Existing entries stay Active |
| No contest / canceled | Neutral status layout | Settlement consequence | Closed | Void affected picks and return stake |
| Stat correction | Corrected final anatomy | Explanation in entry detail | No new action | Recalculate affected entries with explanation |

NHL never shows football possession or timeout bars. Shots on goal are expanded-only supporting data. The season-type control changes overtime and shootout behavior: regular season permits 3-on-3 and shootout; playoffs permit full-strength continuous overtime and 2OT+.

NHL customer-facing market copy says **Puck line**, **goals**, and **Total goals**. Alternate-line explanations describe a team winning by goals, never points. Player-points progress uses hockey-scale values and one-point changes; it never inherits the NBA points fixture or cadence.

Required NHL controls: lifecycle/period, manpower, power-play team, penalty clock, empty-net team, season type, viewport, and expanded/collapsed presentation.

## NBA states

| State | Scoreboard | Context row | Market and slip | Portfolio |
| --- | --- | --- | --- | --- |
| Pregame | Teams, records, start time | Coverage when useful | Open | Scheduled |
| Live | Score, quarter, running clock | Possession, numeric timeouts | Open live markets only | Active |
| Low shot clock | Preserve live anatomy | Shot clock receives warning emphasis | Open live markets only | Active |
| Bonus / both in bonus | Preserve score and clock | `Bonus` for the eligible team(s) | Open live markets only | Active |
| End of quarter / end of third | Preserve score | Explicit period-end label | Pause repricing and probability motion | Active |
| Halftime | Preserve score | `Halftime` | Pause repricing and probability motion | Active |
| OT / 2OT | Score, OT clock | Possession, reset timeouts and team fouls | Eligible live markets only | Active |
| Final / Final OT / Final 2OT | Final score and explicit ending | No live context | Closed | Settled, or settlement pending on the affected entry |
| Delayed / postponed / rescheduled | Neutral pregame layout and timing consequence | No score; paused pregame probability history remains visible | Temporarily unavailable or rescheduled per rule | Active with updated schedule |
| Suspended | Preserve score, quarter, clock, and possession | `Game suspended` | Disable new picks | Existing entries stay Active |
| No contest / canceled | Neutral status layout | Settlement consequence | Closed | Void affected picks and return stake |
| Stat correction | Corrected final anatomy | Explanation in entry detail | No new action | Recalculate affected entries with explanation |

NBA uses the basketball possession mark, never football possession artwork. Timeouts are numeric and live under each team identity; they are never rendered as NFL bars. Team fouls are expanded-only supporting data. Shot-clock urgency belongs beside the clock/context, not inside either team score lane.

Required NBA controls: lifecycle/quarter, game clock, shot clock, possession team, timeouts, team fouls, bonus state, overtime count, viewport, and expanded/collapsed presentation.

## Probability motion

- NHL history moves through event-driven jumps: goals, penalties, empty-net situations, and goalie pulls. It pauses during intermission.
- NBA history uses more frequent small changes with larger late-game swings. It pauses at quarter breaks and halftime.
- Team series update asynchronously; they must not jump in unison.
- A final state preserves the complete path and resolves to the final result instead of replacing history with flat 100/0 lines.
- Endpoint rings pulse only while the event is actively changing. Final, settled, interrupted, and reduced-motion presentations are static.

## Downstream behavior and parity

The event lifecycle is not decorative. The same state drives all dependent surfaces:

- **Markets:** availability, disabled reason, closing, and settlement labels. The mobile **Markets** tab remains present whenever the state exposes eligible live or paused markets, and it may coexist with **My entries**. Pregame-only selections never reopen merely to populate that tab. Intermission, quarter breaks, halftime, shootout, suspension, and terminal states follow the availability rule stated in the NHL/NBA matrices above.
- **Slip:** unavailable selections, repricing, submission blocking, carry-over, void, and refund copy.
- **Portfolio:** scheduled, Active, settlement-pending, settled, recalculated, void, and refunded outcomes with explanations.
- **Mobile:** a slip or Portfolio detail opens as a bottom sheet; the collapsed scoreboard remains visible above the section tabs when appropriate.

Settlement pending is intentionally absent from event-page lifecycle controls. The event remains `Final`; only affected entries carry the pending-settlement status in My entries and Portfolio.

Components and In context must use the same fixtures and helpers for scores, clock, league context, probability history, market availability, and entry outcomes. A state is not accepted when it appears only as a Components control without producing the corresponding event, slip, and Portfolio behavior.

Canceled and No-contest settlement is collection-wide. Every affected event-page entry—including earlier and seeded fixtures as well as the newest submission—must be Void with the original stake returned. A mixed list containing a newly voided card beside a seeded Win is a failing state.

## Accessibility and QA

- Announce lifecycle and score changes without repeatedly announcing every simulated clock tick.
- Expose possession, manpower, penalties, bonus, timeouts, fouls, and shot clock as text; icon-only information needs an accessible name.
- Preserve logical reading order: away team, center state, home team, league context, probability, then page sections.
- Reduced motion disables score rolls, probability pulses, and animated transitions while preserving every state distinction.
- Regression test desktop and 390px mobile at every named state, plus the collapsed presentation, with no score collision or clipped league context.
