# Search coverage and drift contract

This document is the canonical coverage contract for Phase 14 Search foundation and Phase 19 Advanced search. Component cards demonstrate representative behavior; the generated coverage audit accounts for the complete source inventory available in the selected cumulative phase.

## Eligibility

Search includes public, launched content with a useful destination. Open and live content is indexed alongside resolved markets and settled contests when their historical detail remains useful. Private activity, content without a route, and players without enough identity data for a destination are excluded with an explicit reason.

The source-to-index pipeline is:

`source registries → candidate inventory → indexed or explicitly excluded`

The audit is not calculated from the final index alone. Candidates are derived independently from leagues, games, detail markets, contest instances, teams, player/team mappings, Social profiles, topics, and aggregate concepts.

## Canonical entities by phase

| Phase | First-class result entities | Alias-only entities |
| --- | --- | --- |
| 14 | NFL league and games/events, launched markets, specific contests, topic | Contracts, outcomes, thresholds, assets, organizations, subjects, team names within launched events |
| 15 | Phase 14 plus shared Trending market destinations | Phase 14 aliases plus the ranked mixed-domain source |
| 16 | Same Search inventory as Phase 15; Culture/Mentions activity does not add Search entities | Same aliases as Phase 15 |
| 17 | Phase 16 plus NHL league and games/events | Phase 16 aliases plus NHL team names within events |
| 18 | Phase 17 plus NBA league and games/events | Phase 17 aliases plus NBA team names within events |
| 19 | Phase 18 plus team, player, profile, and market concept | Concept synonyms and all foundational aliases |

Aliases never create a standalone Contract, Outcome, Asset, Organization, or Subject result. They return the canonical parent and may add supporting copy such as `Matched outcome: Above $70,000`.

## Lifecycle contract

Search recognizes `open`, `live`, `closed`, `resolved`, `settled`, and `unavailable`.

The generated source audit is authoritative for shipping lifecycle coverage. A component specimen may demonstrate a lifecycle absent from current inventory only when both its control and supporting label say **Illustrative, non-shipping**; it does not satisfy a shipping acceptance gate. Illustrative rows omit invented factual dates.

- Open and live results may carry current, actionable context.
- Closed, resolved, and settled results are non-actionable and show an explicit lifecycle label.
- Historical subtitles use factual language such as `Final result available`; they never show current odds, entry fees, or countdowns.
- Unavailable results explain that state and never imply that a selection can be placed.
- The resolved multi-outcome awards market and settled contests are shipping historical examples: each opens its own result or contest page from Search rather than a review-only facsimile.
- An exact historical title or alias match remains findable. For otherwise equivalent broad matches, live and open results rank above historical results.

Standard result rows do not append their entity kind (`League`, `Topic`, `Contest`, `Event`, `Player`, and similar) as a trailing label. The section heading and row content already supply that context. A meaningful non-open lifecycle label remains visible; profile rows retain their Follow control, and aggregate concept rows use the shared navigation arrow with an accessible **View all** label.

Player health and market availability are separate inputs but must produce one coherent subtitle. Healthy players with playable markets report the number of **open options** without a redundant **Available** label. A zero-market player reads **No open options**. Questionable and Out rows show only that warning-color status, omit market counts, and expose no active prop inventory. On the player destination, that status stays in the identity subheader and unavailable props recover with up to three healthy players who have markets in the same matchup, prioritizing a similar position and then the same team. Those recommendation rows reuse each player's team identity bubble and show their position instead of a market count.

## Destinations

Every indexed result has a typed destination: sports game, detail market, specific contest instance and lifecycle tab, league filter, market section, team, player, public profile, or aggregate concept. Selecting a specific contest opens its matching Open, Live, or Settled directory state and focuses the named row.

Contest subtitles avoid repeating a type already present in the title. Basketball Daily Roster uses the shared basketball glyph in Search and the concise `Open Contest • timing` pattern; other contest families retain their canonical contest artwork.

Contract and outcome aliases open the neutral parent market. They do not preselect a side.

Aggregate market destinations lead directly with the searched concept title and option count; they do not repeat a generic **Search results** eyebrow.

## Ranking and ambiguity

Text tiers are exact title, exact alias, title prefix, alias prefix, title contains, alias contains, then all-query-token coverage. A group containing an exact title match is promoted ahead of the standard group order; therefore an exact `NFL` League result precedes broader NFL Event matches. Otherwise, result groups follow Players, Events, Teams, Leagues, Markets, Contests, Profiles, Topics, then Concepts. An exact player-title match remains first; otherwise, players with open markets rank above unavailable player matches so broad searches lead with actionable destinations. Lifecycle is a tie-breaker inside the same text tier. Results are capped per entity group after ranking so one family cannot consume the entire overlay. Broad contest queries collapse same-title lifecycle instances to the highest-ranked current row; lifecycle-intent queries such as `live` or `results` may expose the separate instance.

Ambiguous team terms return every canonical match. `Dallas`, for example, may return the Cowboys and Stars; Search must not silently choose the first registry entry.

## Recent searches

Recent history stores stable canonical result IDs, keeps at most four items, moves reopened results to the front, and restores dynamic team, player, profile, and concept results. The versioned storage contract maps supported legacy IDs to their canonical replacement and safely drops unknown IDs.

## Component documentation

Phase 14 representative specimens cover input states, overlay anatomy, recent history, league, event, topic, lifecycle and alias rows, keyboard navigation, recovery, and the Phase 14 coverage audit. Phase 15 adds the shared Trending source, Phase 16 conserves the same Search inventory, and the registry expands at Phase 17 for NHL and Phase 18 for NBA; unsupported future-league queries return no result rather than leaking inventory.

Phase 19 representative specimens cover predictive completion, team ambiguity, player availability, profile follow state, market concepts, dynamic recent history, advanced recovery, player and aggregate destination molecules, and the cumulative Phase 19 coverage audit. Demo Controls also expose runnable example queries for player availability, ambiguous teams, aggregate concepts, profiles, and contests; choosing one collapses the controls and opens the populated Search overlay.

The carousel does not reproduce every indexed row. `PhaseSearchCoverageSpecimen phase={11|16}` renders the complete foundation or advanced candidate ledger with canonical ID, kind, category, phase, lifecycle, aliases, destination, coverage status, source, and exclusion reason. Phases 12–15 in-context Search use the same cumulative registry gates.

## Overlay interaction and review

Search remains visible in the shared desktop header at the 1440px review width and compresses its optional navigation before the product moves to its compact shell. At responsive and mobile widths, the Search trigger is at least 44×44px and sits in the top-right action cluster immediately before account or authentication controls; the menu and Longshot wordmark remain grouped on the left.

Opening Search moves focus to the field, locks background scrolling, and contains Tab/Shift+Tab within the overlay. Escape and the visible close action clear the query, close the overlay, and return focus to the invoking Search control. Result rows retain combobox/listbox active-descendant navigation: Arrow Up/Down changes the active row, Enter selects it, Arrow Right alone accepts a predictive completion, and Tab keeps its normal exit behavior.

The listbox contains only grouped option rows. Notices and empty recovery are announced beside the listbox rather than masquerading as options. Visual clipping is deliberate: a result title or subtitle may truncate to one line at narrow widths, while the result's full text remains available to assistive technology through its accessible name.

Phase 14 review captures are required at 1440px, 768px, and 390px: an empty/focused field, a populated query, keyboard active-row contrast, normal Tab exit, lifecycle and alias rows, and no-result recovery. The shared `docs/handoff/evidence/visual/` directory is the handoff location for those captures; no phase is marked visually verified without all three viewport records.

## Acceptance gates

- Candidate and indexed IDs are unique.
- Every eligible candidate is indexed or explicitly excluded.
- Every exclusion has a reason.
- Every indexed result has a valid destination.
- Phases 11–14 contain no first-class Team, Player, Profile, or Concept results.
- Phase 14 contains NFL but not NHL or NBA league/event inventory; Phase 15 adds Trending destinations, Phase 16 adds no Search entities, Phase 17 adds NHL, and Phase 18 adds NBA.
- Phase 19 is cumulative.
- Historical results are visibly non-actionable.
- Every alias resolves to one canonical parent.
- Specific contest results preserve the selected contest and lifecycle.
- The generated audit has zero unexplained missing entities.
- Keyboard review verifies combobox/listbox semantics, active descendant, Arrow Up/Down, Enter, Escape, and normal Tab exit.
- The Phase 14 Search review records 1440px, 768px, and 390px evidence before engineering handoff.
