# Phase 0 universal components

Phase 0 owns the shared contract for Tabs, Chips, Avatars, Icon variants, and Footer. Later phases may compose these components with feature-specific data, but must not recreate their geometry, semantics, responsive behavior, or accessibility locally.

The live Phase 0 System foundations page is the visual and behavioral source of truth. This document is the searchable handoff index. If the two disagree, reconcile them before handoff; do not ask engineering to choose.

## 390px interactive-target invariant

Every interactive element rendered at exactly 390px must have a rendered interactive box at least 44px wide and 44px tall. This applies to buttons, links, tabs, switches, icon actions, disclosure summaries, selectable outcomes, prop milestones, and custom elements with interactive roles. Visible artwork may be smaller, but its clickable and focusable wrapper may not be.

Measure the element's rendered bounding box at 390px. Adjacent targets may not overlap, and the focus outline must describe the complete target. Desktop density does not waive the rule for a component that also renders at 390px. `propMilestoneButton` is a canonical example: both `height` and `min-height` are 44px.

Done means an automated 390px audit finds zero interactive elements with rendered width or height below 44px, excluding only documented non-interactive elements or browser-native controls whose accessible hit area is controlled by the platform.

## Color token sheet

Phase 0 presents the canonical semantic color grid grouped into Foundation, Text and icons, Brand and actions, and Status and market direction. Every swatch shows the semantic name, CSS custom property, current reference value, and intended role.

Components consume semantic token names rather than copying hex values. Interactive families must preserve their documented default, hover, pressed, disabled, and focus ramp. Market-up/down colors communicate authored direction, not generic success/error. Warning, error, and live colors remain purpose-specific and are never selected by visual resemblance alone.

## Tabs

- **Segmented selector:** swaps sibling views inside one module. Used by Games / Player props, filters, and compact state selectors.
- **Underline section tabs:** navigates peer page or panel sections. Used by market detail, Activity / Chat, Picks / Info / Chat, and Portfolio.
- **Responsive full-width:** mobile adaptation of either pattern, preserving order and meaning.
- All options in one set have equal height. Changing selection must not resize the tab row or its owning panel.
- Minimum mobile target is 44px. Keyboard selection, visible focus, selected semantics, and label order are required.

## Chips

- **Neutral metadata:** status, count, category, or non-directional metadata.
- **Yes / positive:** authored Yes selection using shared positive tokens.
- **No / negative:** authored No selection using shared negative tokens.
- **Interactive filter:** button with selected state, visible focus, and 44px touch target.
- **Overflowing position:** Market Chat only; Yes/No remains fixed while only a measured-overflow statement moves.
- A chip is display-only unless its documented variant explicitly owns interaction. Page-local lookalikes are not allowed.

## Avatars

- **Account avatar:** current-account control, optional presence indicator, 44px minimum target.
- **Public profile avatar:** person identity linking to the same public Portfolio destination as the adjacent name.
- **Initial fallback:** stable initial when artwork is absent; preserves size and destination.
- **Entity mark:** non-person team, league, market, contest, or organization identity; never receives profile semantics.

## Icon variants

- **Standalone action:** close, share, search, add, or composer tools. The button supplies the accessible name.
- **Leading:** reinforces a visible text label without repeating it to assistive technology.
- **Trailing directional:** ArrowRight for navigation; CaretDown for disclosure.
- **Status:** reinforces success, warning, locked, pending, or timing state and is always paired with text.
- **Brand / service mark:** approved external-service artwork inside a destination-named link.

## Footer

- **Full navigation:** shared customer footer with all eligible launched destinations.
- **Gated navigation:** unavailable destinations are removed without reserving space; header and footer read one availability registry.
- **Mobile stacked:** same information architecture and order at 900px and below, with 44px link targets.
- **Legal row:** Terms and Privacy precede copyright; copyright is always last.
- Markets precedes Contests. The footer is a shared component, not page-specific markup.

## Handoff acceptance

Done means every product use maps to one named variant, renders the shared component, follows the documented responsive and accessibility rules, passes the 390px 44px-target audit, consumes semantic colors from the Phase 0 token sheet, and introduces no page-local geometry override. Any new variant must be added to Phase 0 with a visual specimen, use case, surface list, prohibited use, and acceptance line before a feature phase consumes it.
