# Phase 0 universal components

Phase 0 owns the shared contract for Tabs, Accordion, Chips, Avatars, Links, and Footer. This file is the canonical searchable Phase 0 contract. Later phases may compose these components with feature-specific data, but must not recreate their geometry, semantics, responsive behavior, or accessibility locally. Other handoff documents may summarize ownership and link here; they must not duplicate these detailed rules.

The live Phase 0 System foundations page is the rendered source of truth. If it and this contract disagree, reconcile them before handoff; do not ask engineering to choose. Mandatory evidence widths are exactly **1512px desktop**, **768px responsive**, and **390px mobile**. Older 1400px or 1440px captures are historical QA evidence, not current acceptance widths.

The handoff gate is behavioral, not a sentence-presence check. `check:phase-zero-specimens` verifies the foundations page demonstrates this contract; it is not evidence that product routes comply. `check:product-rendered` audits semantic controls on real routes supplied through `PRODUCT_AUDIT_URL` and optional `PRODUCT_AUDIT_ROUTES`. Run `pnpm run check:handoff-readiness` with both the Phase 0 specimen URL and product candidate URL configured. Handoff requires both gates to pass.

## 390px interactive-target invariant

Every interactive element rendered at exactly 390px must have a rendered interactive box at least 44px wide and 44px tall. This applies to buttons, links, tabs, switches, icon actions, disclosure summaries, selectable outcomes, prop milestones, and custom elements with interactive roles. Visible artwork may be smaller, but its clickable and focusable wrapper may not be.

Measure the element's rendered bounding box at 390px. Adjacent targets may not overlap, and the focus outline must describe the complete target. Desktop density does not waive the rule for a component that also renders at 390px. `propMilestoneButton` is a canonical example: both `height` and `min-height` are 44px.

Done means an automated 390px audit finds zero interactive elements with rendered width or height below 44px, excluding only documented non-interactive elements or browser-native controls whose accessible hit area is controlled by the platform.

## Color token sheet

Phase 0 presents the canonical semantic color grid grouped into Foundation, Text and icons, Brand and actions, and Status and market direction. Every swatch shows the semantic name, CSS custom property, current reference value, and intended role.

Components consume semantic token names rather than copying hex values. Interactive families must preserve their documented default, hover, pressed, disabled, and focus ramp. Market-up/down colors communicate authored direction, not generic success/error. Warning, error, and live colors remain purpose-specific and are never selected by visual resemblance alone.

The color audit allows semantic tokens and documented derived colors such as token-based `color-mix()`, opacity, chart series, overlays, and market visualizations. It reports unexplained literal colors; it does not reject every computed value that differs from a base-token value. Every derived-color exception must name its selector or owning component, property, token inputs, purpose, and approver. Avatar fallback is not part of this contract, and entity artwork is audited with its owning team, league, market, or contest component.

## Tabs

- **Segmented selector:** swaps sibling views inside one module. Used by Games / Player props, filters, and compact state selectors.
- **Underline section tabs:** navigates peer page or panel sections. Used by market detail, Activity / Chat, Picks / Info / Chat, and Portfolio.
- **Responsive full-width:** mobile adaptation of either pattern, preserving order and meaning.
- All options in one set have equal height. Changing selection must not resize the tab row or its owning panel.
- Minimum mobile target is 44px. Keyboard selection, visible focus, selected semantics, and label order are required.

## Accordion

- `UniversalAccordion` is the one disclosure shell for product rules and expandable content. Phase 0 Components renders the exact shipping component in collapsed, expanded, and grouped-contained states; feature phases may supply content and choose the `card` or `contained` surface but may not copy its anatomy or tokens.
- Use native `details` and `summary`. Every instance has a stable unique summary ID and panel ID; the panel exposes `role="region"` and names itself from its summary. Enter and Space use native toggle behavior, focus remains on the summary, and disclosures are collapsed by default unless a documentation specimen explicitly demonstrates the open state.
- The summary is full width, keeps its caret fixed and unclipped, shows the shared `CaretDown` icon, and provides a visible focus ring. Standalone/default labels wrap; a feature may use a documented visual clamp only when the complete summary remains the accessible name. At 390px the summary is at least 44px tall and 44px wide.
- Each instance owns independent state. Multiple sibling accordions may remain open for comparison, and selecting, locking, closing, or settling nearby market controls does not reset an open disclosure.
- Use semantic surface, text, divider, focus, radius, spacing, and motion tokens only. Reduced motion removes the caret and reveal transitions without hiding expanded content. Do not place buttons, links, or other interactive controls inside the summary.
- `card` is a standalone rounded surface. `contained` groups one or more disclosures inside an existing information surface. A feature wrapper may control only placement and available width; it must not override the nested component anatomy or tokens. Trading/data rows do not own disclosures.
- Culture and Mention place one simple contained accordion per market inside Resolution rules on desktop/tablet and Info on mobile. The visible question or term uses `font-weight: 400` and clamps to two lines with an ellipsis; at 720px and below it uses 12px / 16px while the trigger remains at least 44px; its complete, unclamped text remains the accessible name, and expanding reveals the complete rule content. No shared "How this event resolves" heading, event-policy paragraphs, or visible "Market rules" group label precedes the accordions. Every market accordion uses the darker `--color-surface-raised` surface, never the lighter `--color-surface-subtle`; spacing and the raised fill separate siblings without strokes or divider rules. Its expanded body spans the available card width, and a Longshot Qualifying source uses the approved mark at 74×20px on desktop/tablet and 60×16px at 720px and below pinned to the right edge. No redundant event-level Resolution source row follows the accordions. At phone widths, Info already supplies the section container, so the rules renderer removes its own outer fill, radius, and content padding and places the raised accordion cards directly in the selected tab. The set persists across lifecycles, including Culture Live when outcome rows are absent.
- Required evidence covers collapsed and expanded states at 1512px, 768px, and 390px with no horizontal overflow, clipped content, duplicate IDs, undersized touch targets, or page-local accordion renderer.

## Chips

- **Neutral metadata, text only:** status, count, category, or non-directional metadata when its label is self-explanatory.
- **Neutral metadata, leading icon:** the same chip may add one approved 14px decorative icon before the label, separated by 4px, when it materially improves scanning. It retains the exact text-only height, padding, radius, colors, and semantics; an icon does not create a new status meaning.
- **Yes / positive:** authored Yes selection using shared positive tokens. Every text fragment inside the chip inherits the positive content token.
- **No / negative:** authored No selection using shared negative tokens. Every text fragment inside the chip inherits the negative content token.
- **Overflowing position:** Market Chat only; Yes/No remains fixed while only a measured-overflow statement moves. The prefix, statement, and optional `+N` count always share one direction color.
- **Activity side indicator:** the compact Yes/No marker in a dense public Activity feed is intentionally neutral metadata, not the authored-position chip used in Chat. Its label remains explicit while the subdued treatment prevents a long feed from becoming a field of competing direction colors.
- Chips are display-only. Interactive filters and other controls do not belong to this component family. Page-local lookalikes are not allowed.

## Avatars

- **Account avatar, no notification:** current-account control with no unread notification; no dot or reserved dot space, with a 44px minimum target.
- **Account avatar, notification:** the same account control with the shared dot on the top-right edge when at least one unread notification exists. The accessible name also communicates the unread state.
- **Public profile avatar:** person identity linking to the same public Portfolio destination as the adjacent name.
- Avatars represent people only. Team, league, market, contest, and organization artwork belongs to its corresponding entity component, not this family.
- Notification presence never changes the avatar's size, target, alignment, or destination.

## Links

- **Identity / profile:** person name or avatar that opens the same public Portfolio destination. It uses `text/primary` at rest and neutral `text/secondary` on hover or keyboard focus.
- **Neutral navigation:** named peer, parent, footer, or account destination. It uses `text/secondary` at rest and `text/primary` on hover or keyboard focus.
- **Directional:** a related collection or detail destination paired with ArrowRight. The label and icon change from `text/secondary` to `text/primary` together, and the arrow moves 3px right on hover or keyboard focus. Reduced-motion mode suppresses the transition.
- **External:** explicitly names the outside service and includes its approved brand or external cue. It uses the neutral color behavior and does not recolor after it has been visited.
- No link variant gains an underline on hover, active, or keyboard focus. Keyboard focus uses the shared 2px focus ring; it is never represented by hover color alone.
- Product copy must not contain an ambiguous prose link distinguished only by a hover color. Use an explicit destination label or a persistent directional/external cue.
- At 390px, the complete clickable and focusable box is at least 44px by 44px even when the visible label or icon is smaller.

Done means every link maps to a named variant, names or clearly cues its destination, uses the documented semantic color transition, remains underline-free on hover, preserves its visited color, and has a visible focus ring plus a 44px target at 390px.

## Footer

- **Full navigation:** shared customer footer with all eligible launched destinations.
- **Gated navigation:** unavailable destinations are removed without reserving space; header and footer read one availability registry.
- **Mobile stacked:** the Phase 0 page includes a dedicated 390px visual specimen. At 390px, navigation is one column, every link target is at least 44px, the navigation and legal sections are separated by 48px, and legal content remains last.
- **Legal row:** Terms and Privacy precede copyright; copyright is always last. On mobile, Terms and Privacy remain together on one horizontal line, with copyright on the row below.
- Markets precedes Contests. The footer is a shared component, not page-specific markup.
- Vault is not a footer destination at any viewport. Do not render it or reserve space for it on desktop, responsive, or mobile footers.

## Handoff acceptance

Done means every product use maps to one named variant, renders the shared component, follows the documented responsive and accessibility rules, passes the rendered checks at 1512px, 768px, and 390px, consumes semantic colors from the Phase 0 token sheet, and introduces no page-local geometry override. The rendered checks prove: 390px interactive targets are at least 44×44; icon-only controls have accessible names; tab height, owning-panel height, and label weight remain stable across selection; link decoration does not change on hover or focus; footer order, eligibility, mobile targets, and explicit Vault absence are correct; and chip semantics and interactive targets are correct. Any new variant must be added to Phase 0 with a visual specimen, use case, surface list, prohibited use, and acceptance line before a feature phase consumes it.
