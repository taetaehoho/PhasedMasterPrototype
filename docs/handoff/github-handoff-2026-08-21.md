# GitHub handoff — 2026-08-21

## Published review boundary

- **Prototype:** [Phase 20 · revision 90](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=20&revision=90)
- **Branch:** `codex/phase-20-publish-20260820`
- **Latest product commit:** `9b9f5a5e` (`Keep launched leagues in one-line desktop nav`)

## Navigation update

- The expanded desktop Markets category row keeps launched league links first, then orders the non-sports destinations as **Culture, Crypto, Mentions**.
- The footer Markets column mirrors the same **Culture, Crypto, Mentions** order after its optional **All markets** and Sports/NFL links.
- Culture and Mentions remain inventory-gated. Reordering does not change route availability, active states, or phase gates.
- Early flat navigation in Phases 1–5 is unchanged; this update applies to the post-Phase-6 inline Markets hierarchy and its footer counterpart.
- NHL and NBA extend the same inline Markets hierarchy when they launch. The desktop header remains one collision-free row: Search and Deposit Match collapse to icon actions at the constrained breakpoint, and the redundant standalone topic row is removed at every width. Compact layouts retain category access in the menu.
- Trending market cards use a slightly wider two-column treatment from 601px through 1180px, then return to the standard inset and horizontal rail on phone.
- Popular players remains a two-column mobile grid; narrow cards stack qualitative avatar proof beneath the player identity to preserve clean names and prop controls.
- The compact hot-streak carousel uses explicit scroll-sized cards, snap points, and a complete trailing gutter so its final card remains fully reachable.
- Mobile Search aligns its visible Close glyph to the content gutter, removes the Trending divider, and orders empty-state groups as Recent, Trending, then Suggested.

## Verification

- Production build passes after the navigation and stable-sheet changes.
- Focused contracts pass for notification presentation, mobile account-sheet dismissal, navigation order, and the post-Phase-6 single-row Markets hierarchy.
- Revision 86 is deployed from the exact product source at commit `9b9f5a5e`.

## Notification tray follow-up

- Notification-row hover feedback spans the full tray width while the row content retains its established 32px horizontal inset.
- Unread rows retain a fixed 8px red status dot beneath the timestamp.
- The landing catch-up summary auto-dismisses after 4 seconds, pauses during pointer or keyboard interaction, and preserves its reveal/dismiss motion.
- On mobile, the Notifications and Account tabs share one viewport-bounded sheet height. Tab changes do not resize the sheet; longer content scrolls inside its body.
