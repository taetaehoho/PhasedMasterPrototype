# GitHub handoff — Phase 13 QA remediation — August 26, 2026

This follow-up reconciles the August 26 Phase 13 QA review with the shipping prototype, normative contract, readiness report, evidence manifest, and rendered prevention gate.

## Published boundary

- Private Sites release: **204**.
- Review URL: `https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&release=204`.
- Published source commit: `3dce424094543047d504821c142951ee672de886`.
- This GitHub preparation does not open a pull request or push to a GitHub remote.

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
- Production build passes for the exact published source. The existing large-client-chunk advisory remains non-blocking.

## Reviewer checklist

- At 390px, open and close **Markets** in the mobile drawer. The child destinations and caret animate together; reduced-motion mode changes state immediately.
- At 390px, inspect the footer. Terms of Service and Privacy Policy remain on one line, copyright is beneath them, and Vault is absent.
- In Phase 0 → Footer, confirm the **New · Aug 26** note, mobile specimen, legal-row table rule, and done criteria agree.
- In Phase 13, exercise `componentState=loading|empty|error|resolved` and confirm each state uses the canonical Activity/Chat panel.
- Confirm short Activity questions hug their side indicator and only measured-overflow questions receive the ticker and feather.

## Repository boundary

- GitHub candidate commit: `3dce424094543047d504821c142951ee672de886` plus this final handoff reconciliation commit.
- Local QA exports and the unrelated NFL QA edits remain outside the candidate commit; they are preserved in the working tree and must not be swept into the pull request accidentally.
- Phase 13 remains WIP until its evidence ledger receives the required engineering-build visual baseline and accessibility-review artifacts. This remediation does not turn pending evidence into a pass.
