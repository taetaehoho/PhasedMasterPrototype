# GitHub handoff — 2026-08-21

## Published review boundary

- **Prototype:** [Phase 14 · revision 81](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&revision=81)
- **Branch:** `codex/phase-20-publish-20260820`
- **Latest commit:** `e116ba15` (`Mirror Culture priority in footer`)

## Navigation update

- The expanded desktop Markets category row keeps launched league links first, then orders the non-sports destinations as **Culture, Crypto, Mentions**.
- The footer Markets column mirrors the same **Culture, Crypto, Mentions** order after its optional **All markets** and Sports/NFL links.
- Culture and Mentions remain inventory-gated. Reordering does not change route availability, active states, or phase gates.
- Early flat navigation in Phases 1–5 is unchanged; this update applies to the post-Phase-6 inline Markets hierarchy and its footer counterpart.

## Verification

- Production build passes.
- The focused navigation-order contract passes for both the desktop category row and footer column.
- Revision 81 is deployed from the exact committed source state.

## Notification tray follow-up

- Notification-row hover feedback spans the full tray width while the row content retains its established 32px horizontal inset.
- Unread rows retain a fixed 8px red status dot beneath the timestamp.
