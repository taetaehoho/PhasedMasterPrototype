# GitHub handoff — cumulative prototype updates — August 26, 2026

This follow-up reconciles the August 26 Phase 13 QA review and the subsequent Home, universal-foundation, settings, social, and responsive changes with the shipping prototype, normative contracts, component documentation, and rendered prevention gates.

> Historical snapshot: counts and verification results in this file describe the repository state reviewed on August 26. For current requirements and status, use the normative [Phase 13 activity contract](./phase-13-activity-contract.md), `app/phase-13-audit-manifest.json`, and `app/wip-phase-evidence.json`.

## Published boundary

- Private Sites release: **230**.
- Review URL: `https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&release=230`.
- Published source commit: `e3ba4865012ed7be8471554e9657a1c5a9884fa2`.
- This GitHub preparation does not open a pull request or push to a GitHub remote.

## Home ordering update

The August 26 Home change is a semantic reorder, not a desktop-only visual shuffle. Desktop and mobile now share this primary sequence:

1. Latest updates
2. Featured markets
3. Deposit Match
4. NFL
5. Featured contests
6. Recent winners
7. Crypto
8. Community picks
9. Leaderboard

The meaningful moves are that Deposit Match is anchored immediately before NFL, Recent winners now precedes Crypto, Crypto occupies its own full-width row, and Community picks follows Crypto before the Leaderboard close. Supporting modules remain in their established contextual positions: Trending follows Featured markets; Popular players follows NFL; NBA follows Crypto; Hot streaks and Refer & Earn follow Community picks; NHL remains immediately before Leaderboard. Existing phase, authentication, eligibility, and inventory gates still apply, and a hidden module leaves no blank slot.

## Corrected

- Comment position chips retain their complete Yes/No direction color inside Components as well as Chat. The specimen caption selector no longer reaches the chip, and the rendered gate rejects neutral drift and non-shrinkable flex behavior.
- Short Activity questions content-hug their neutral side indicator with the shared 12px gap. Only measured-overflow questions grow into the available row width and receive the trailing feather.
- Overflow focus uses a paintable inset focus ring rather than an outline erased by the feather mask.
- Reduced motion replaces Activity ticker movement with a static wrapped reveal inside the fixed-height scrollable panel.
- Ticker duration accounts for its paused keyframe share, preserving a real 24px-per-second travel speed.
- Culture Components uses the long-string Moderna fixture, including distinct questions and combo anatomy, so the Activity ticker is demonstrable.
- Loading, no-activity/Chat-only, Activity error/Retry, and resolved winners are URL-backed states on the canonical `MarketSocialPanel` through `componentState=loading|empty|error|resolved`.
- Chat-only keeps the heading screen-reader-only and preserves the feed footprint.
- Readiness copy now consistently specifies one-line measured-overflow tickers rather than wrapping.
- The shared tab restores its typography weight token, and Phase 13 documentation chrome uses the established even-numbered type scale.
- The shared mobile Markets accordion now animates both expansion and collapse with the menu-motion token, rotates its caret over the same duration, and switches instantly for reduced motion without exposing collapsed links to focus or assistive technology.
- The shared mobile footer keeps Terms of Service and Privacy Policy on one horizontal row, with copyright beneath and last. Phase 0 visibly records this as **New · Aug 26**, and Vault remains excluded at every viewport.
- Phase 0 now owns the shared Toast confirmation contract, and Phase 8 settings uses transient save/copy feedback instead of persistent status copy.
- Phase 8 consolidates profile editing and X connection states in one main-panel specimen, documents connected/connecting/disconnected behavior, restores field-level invalid guidance, and removes the unsupported unlink implication.
- Mobile navigation uses an animated Markets accordion only after its phase gate. Child labels remove redundant “markets” suffixes except the explicit **All markets**, while indentation and group hairlines are removed and the header/list surface is unified.
- Historical Aug 26 boundary: mobile header geometry used a stable 16px gutter across the complete compact-header range. The Aug 27 shared-shell refinement supersedes that rule: header and page content now consume the same fluid `--page-gutter` from 901–1099px and resolve together to 16px at 900px and below.
- Market Activity is promoted to a first-level mobile tab alongside Chat, matching the established Crypto pattern. Mobile Activity drops its redundant inset container, pauses feed insertion while a ticker is being read, and uses hover-triggered feathered tickers without resize cursors.
- Chat position chips stack below identity where needed, use the complete direction color, preserve available width before truncating, and show combo count as `+N`.
- Home now uses one desktop/mobile semantic order: Latest updates, Featured markets, Deposit Match, NFL, Featured contests, Recent winners, Crypto, Community picks, then Leaderboard, with supporting modules retaining their documented anchors.
- Featured markets contains three ranked cards—Datadog, flagship AI model, and Moderna—in a desktop/mobile carousel. Its header consumes the Phase 0 `SectionHeader`; mobile cards share one height and use scroll-aware, restrained two-sided overflow feathers. Mention selections stay label-only, while the representative Moderna Culture selection retains its price and shared transparent `+N more` treatment.
- Recent winners now precedes Crypto and uses the same scroll-aware mobile overflow cue for loaded rails only. Featured markets, Recent winners, and Community picks stop at the standard 16px end inset, expose no empty scroll tail, and remove the trailing feather within 8px of the final card.
- Home Crypto exposes five desktop time windows without changing the shared Crypto default. Day-one Community picks caps the Home section at two entries.
- Mobile Home retains all three Featured market cards in the carousel rather than changing inventory at the breakpoint.

## Deliberate decisions

- Activity’s compact Yes/No marker remains neutral metadata to keep dense feeds quiet. It is not the direction-colored full-position chip used in Chat.
- Resolved Activity may show an attributed settled public winnings amount. Submitted stake, projected payout, balance, and private entry/account data remain excluded.

## Verification

- Production build: pass.
- Phase 13 manifest/contract tests: 3/3 pass.
- Rendered Phase 13 gate: 7 canonical scenarios pass at 1512, 901, 900, 768, and 390px.
- Phase 13’s four reported typography violations are removed. The repository-wide typography command still reports older violations outside this remediation and they remain out of scope.
- Visual review confirmed mobile semantic chip colors, `flex: 0 1 auto`, long-string Culture Activity, and the contained error/Retry state.
- Focused rendered checks pass for the animated Markets accordion, the one-line mobile legal row, the dated Phase 0 footer note, and explicit Vault exclusion.
- Focused rendered checks pass for the canonical Phase 0 Featured markets header, three-card cross-breakpoint carousel, label-only Mention selections, equal-height mobile rails, restrained two-sided feathers, bounded 16px endpoints, and feather removal within 8px of the final card.
- Production build passes for the exact published source. The existing large-client-chunk advisory remains non-blocking.

## Reviewer checklist

- At 390px, open and close **Markets** in the mobile drawer. The child destinations and caret animate together; reduced-motion mode changes state immediately.
- At 390px, inspect the footer. Terms of Service and Privacy Policy remain on one line, copyright is beneath them, and Vault is absent.
- In Phase 0 → Footer, confirm the **New · Aug 26** note, mobile specimen, legal-row table rule, and done criteria agree.
- In Phase 13, exercise `componentState=loading|empty|error|resolved` and confirm each state uses the canonical Activity/Chat panel.
- Confirm short Activity questions hug their side indicator and only measured-overflow questions receive the ticker and feather.
- On Home at 390px, confirm Featured markets shows a restrained next-card cue, equal-height cards, and no early clipping; confirm Recent winners and Community picks use the same scroll-aware boundary logic and that the feather disappears at the final card without an empty tail.
- Confirm Featured markets title/support/action geometry matches Phase 0 exactly and the More markets arrow uses the shared directional-link motion.
- Confirm the primary Home section order is identical on desktop and mobile, with Recent winners above Crypto and Deposit Match directly above NFL.

## Repository boundary

- GitHub candidate: the current `codex/phase-20-publish-20260820` branch head after this handoff update. The published product boundary immediately before the handoff-only commit is `e3ba4865012ed7be8471554e9657a1c5a9884fa2`.
- Local QA exports and the unrelated NFL QA edits remain outside the candidate commit; they are preserved in the working tree and must not be swept into the pull request accidentally.
- Phase 13 remains WIP until its evidence ledger receives the required engineering-build visual baseline and accessibility-review artifacts. This remediation does not turn pending evidence into a pass.
