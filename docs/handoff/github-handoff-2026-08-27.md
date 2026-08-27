# GitHub handoff — August 27 morning updates

This handoff identifies the changes completed on the morning of August 27, 2026 and separates them from the Phase 13 documentation work completed late on August 26. The August 27 source and contracts are cumulative: Phase 0 owns shared foundations, Phase 6 owns the NFL additions, and Phase 13 owns Activity/Chat behavior.

## August 27 product updates

### Phase 0 shared foundations

- Universal Chat composers keep 32px GIF and emoji targets with an 8px gap, while the visible marks are reduced to an approximately 24×14px GIF wordmark and 20×20px smiley. Sports, Mentions, Culture, Crypto, signed-out, and appendix composers share the same perceived scale; the 36px send action is unchanged.
- Footer X and Discord actions use matching mobile target geometry and perceived icon scale. The Discord mark now comes from the dedicated `discord-longshot.svg` asset, with a rendered regression test preventing a return to the mismatched source asset.
- Collapsed mobile slip launchers use the shared approximate-payout copy `$[stake] pays ~$[estimated payout]`. The Phase 6 review starts with a real $5 stake, whole-dollar estimates omit a trailing `.00`, and meaningful cents remain visible. The named Phase 0 zero-stake scenario remains available for validation.
- Market detail pages render their page title as the primary `h1`. The description shares the title copy column and full available width rather than retaining an unrelated 720px cap; reusable nested header contexts may still request `h2`.

### Phase 6 NFL

- Every open NFL event now exposes a non-empty **Touchdowns** category between **Receiving** and **Game props**. Skill-position anytime-touchdown rows offer **1+** and **2+** where priced; quarterback passing-touchdown props remain in **Passing**. NBA and NHL taxonomies are unchanged.
- Paired NFL identity now resolves visually similar primary colors through authored secondary team colors. An OKLab distance below `0.08` keeps the home primary and tries the away secondary first; only when that still misses the threshold does the resolver evaluate home secondary against away primary. One resolved pair drives every paired NFL surface. Single-team identity and probability-chart colors remain unchanged.
- The Phase 6 scoreboard specimen now carries the full visible Aug 27 implementation contract, not only a toggle: decision order, data ownership, shared consumer scope, explicit exclusions, acceptance gates, expected-result copy, and four URL-backed review cases—**Distinct primaries**, **Exact match**, **Near match**, and **Home fallback QA**—at desktop, responsive, and mobile widths.

### Phase 13 Activity and Chat

- Desktop Chat position pills cap at `min(360px, 45% of the identity row)` so the authored message remains primary. Yes/No and `+N` remain fixed, complete position copy remains available through the measured ticker and accessible name, and mobile retains the full-width wrapped treatment.

## Contract and prevention updates

- Feature requirements, acceptance criteria, shared-component ownership, the component index, Phase 13 activity contract, phase coverage, and WIP phase contracts now describe the August 27 behavior.
- Rendered regression coverage verifies NFL touchdown inventory, paired-color fallback and specimen state, mobile payout formatting, composer accessory sizing, footer social assets, header semantics, and responsive behavior.

## Verification

- Production build: pass.
- WIP phase contracts for Phases 13–22: pass.
- Appendix frame contract: pass.
- Focused rendered checks for the August 27 NFL, mobile payout, footer, composer, and handoff contracts: pass.
- Desktop and mobile visual review confirmed the Patriots/Seahawks fallback and the 390px `$5 pays ~$29` launcher without page overflow.
- Repository-wide `pnpm test`: the production build completes, but the legacy source-regex suite remains red in pre-existing Portfolio, Culture/Mentions, component-catalog, and wallet expectations outside the August 27 scope. This candidate does not describe that broader suite as a passing gate.
- The existing large-client-chunk advisory remains non-blocking. The production build does not replace the separately documented TypeScript review boundary.

## Commit map

- `70e31e3b` — August 27 NFL, shared foundation, responsive, and handoff updates.
- `fa8e3526` — whole-dollar mobile payout-preview formatting.
- The GitHub push also contains `30a836f4`, the late-August-26 Phase 13 handoff finalization; it is not part of the August 27 morning product-change list above.

## Reviewer checklist

- Phase 6 event page: confirm **Touchdowns** follows **Receiving**, contains actionable anytime-touchdown rows, and remains absent from NBA/NHL.
- Phase 6 Components → Event scoreboard header: read the visible color contract, then review **Distinct primaries**, **Exact match**, **Near match**, and **Home fallback QA** at desktop, 768px, and 390px. Confirm the expected-result note names the fallback, the pair does not change across lifecycle states, and the synthetic fixture is clearly identified as QA-only.
- At 390px with the preloaded NFL combo, confirm the launcher reads `$5 pays ~$29`, fits without horizontal overflow, and opens the same $5 stake in the sheet.
- Phase 13 Chat: confirm long position pills remain subordinate to the authored message, retain Yes/No and `+N`, and reveal the full position through the documented overflow behavior.
- Check Sports, Mentions, Culture, Crypto, signed-out, and appendix composers for consistent GIF/emoji perceived scale.
- Confirm the footer X and Discord actions have matching mobile target geometry and neither mark appears optically oversized.
- Open a market detail and confirm it has one page-level `h1` and that its description aligns to the same copy column.

## Repository boundary

- Target branch: `main`.
- Candidate source: current local `main` after this handoff note.
- This file records the GitHub boundary only and makes no new Sites publication claim.
