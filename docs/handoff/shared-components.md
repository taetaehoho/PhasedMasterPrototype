# Shared component contracts

These contracts describe behavior and ownership. Names are illustrative; engineering may map them to the existing component system without duplicating working components.

## State conventions

```ts
type AsyncState = "idle" | "loading" | "ready" | "empty" | "error";
type InteractionState = "default" | "hover" | "focus" | "pressed" | "selected" | "disabled" | "locked";
type GameState = "pregame" | "live" | "final";
type AuthState = "logged-in" | "logged-out";
type SportsDemoEntryState = "none" | "placed" | "multiple";
type CultureDemoEntryState = "none" | "placed";
```

The current prototype encodes Sports demo composition in `SportsDemoEntryState`: `placed` is the one-entry fixture and `multiple` is the multiple-entry fixture. Culture exposes only `none` and `placed`; its fixture and entry count provide the visible composition. There is no shipping `EntryShape` prop today. Engineering may separate placement, composition, and quantity later, but handoff must implement the behavior above rather than an aspirational API.

Every selectable component must expose a visible focus state, a programmatic selected/pressed state, disabled reasoning when relevant, and reduced-motion behavior.

## Universal accordion

`UniversalAccordion` is owned by Phase 0 and is the only content-disclosure shell used by product rules. It uses native `details` / `summary`, stable summary and panel IDs, an associated labelled region, the shared `CaretDown` icon, a visible focus treatment, a 44px minimum mobile target, token-owned reveal/caret motion, and a no-motion equivalent. Its `card` and `contained` surfaces change only composition, not semantics or anatomy.

Culture and Mention compose the `contained` surface once per selectable question or term inside the existing desktop/tablet Resolution rules tab and mobile Info destination. The visible question or term uses `font-weight: 400` and clamps to two lines with an ellipsis; at 720px and below it uses 12px / 16px while the trigger remains at least 44px; its complete text remains the accessible name, and expanded content retains the complete rule. The information surface begins directly with the market accordions: it has no shared "How this event resolves" heading, no event-policy paragraphs, and no visible "Market rules" group label. Each accordion owns its exact qualifying criteria, exclusions, cutoff, tie behavior, and source association; no redundant event-level Resolution source row follows the accordions. The expanded body spans the full card width, and a Longshot Qualifying source pins the approved mark at 74×20px on desktop/tablet and 60×16px at 720px and below to the right edge. Every accordion uses the darker `--color-surface-raised` fill rather than `--color-surface-subtle`; spacing and fill separate siblings without outlines, strokes, or divider rules. Outcome rows never contain accordions. Multiple disclosures may remain open, and the complete set persists through every lifecycle—including Live Culture when outcome rows are absent. At 721px and above the rules destination owns internal overflow. At 720px and below, Info owns the section surface and the rules renderer removes its outer fill, radius, and padding so the accordion cards sit directly in the selected tab's natural page flow.

## Page top spacing

Every desktop page starts `--nav-to-content-gap` (20px, revised 2026-08-07 from 24px) below the fixed nav, on top of `--nav-height`. This is the gap to the page's first element — the breadcrumb on detail routes, the section heading elsewhere — and the breadcrumb itself adds no top margin of its own. Desktop detail breadcrumbs use 24px below the breadcrumb before event content; responsive and mobile detail layouts retain the tighter existing 20px gap. Mobile pages start flush under the nav and take their breath from the first element instead.

## Page horizontal alignment

`TopNav` and the standard customer `page` shell share one centered `--page-max` rail and one `--page-gutter`; lobby and event-detail content use that same token. At wide desktop the shared gutter reaches its authored maximum, from 901–1099px it remains fluid, and at 900px and below it resolves to 16px. The compact header may change its height and visible controls at 1099px, but it must not switch to a different horizontal inset. Verify both left and right edges at 1512px, 1100px, 1099px, 901px, 900px, 768px, and 390px. Page-local header padding or a second content gutter is drift.

## Section header

```ts
type SectionHeaderProps = {
  headingId?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  trailing?: ReactNode;
};
```

`SectionHeader` is mandatory for every standard customer section title row. Pages and product verticals may control the space around the component, but must not fork its internal title/support spacing, vertical alignment, action placement, or responsive behavior. The title block and its single destination action or live-status trailing item stay vertically centered on one row at desktop, responsive, and mobile widths. A genuinely different header model, such as an event scoreboard or filtering toolbar, must be added to the Phase 0 inventory before a page ships it; a page-local title/action shell is not an allowed exception.

- Lobby and collection section headings use the shared 20/28 Steradian role. Supporting copy sits 2px below the title; content begins after 16px on desktop and 12px on mobile. The header owns that spacing, so its first grid or list must not add a second top margin.
- Directional actions move the arrow slightly on hover/focus without elevation.
- The full row may be clickable only when it has one unambiguous destination.

## Mobile navigation drawer

The Phase 0 mobile drawer is one shared shell across every cumulative phase. Drawer destinations use a dedicated 24px type size with the established lighter display weight, 32px line height, and 70px minimum row height. The mobile header-to-list inset is 24px; horizontal drawer padding remains 32px. This navigation role does not change the separate 30px mobile page-heading token. Pages may gate or reorder destinations according to the route-state matrix, but must not override drawer typography, row geometry, dividers, or alignment locally.

- Phase 5 and later place **Home** first as its own top-level group, with a hairline immediately after its row; the wordmark remains a second direct Home affordance.
- Destination labels remain left aligned and vertically centered within their shared row.
- Inventory and authentication gates remove the complete destination row rather than leaving disabled or empty navigation.

## Topic icon

```ts
type TopicIconProps = {
  topic: string;
};
```

- `TopicIcon` normalizes the string and resolves these shipping families: NFL/football, NBA/basketball, NHL/hockey, Bitcoin/Crypto/Ethereum/Solana, television, weather, film, technology, health/science, energy, industrial, politics, and culture/music.
- The component does not accept size or tone props. Its consumer owns geometry; mask icons inherit the consumer's current color. Television remains an image export, while Weather, Film, and Technology use the current-color mask treatment.
- Crypto uses the recognizable Bitcoin glyph. Unknown or temporary taxonomy alone falls back to Star.
- Search, lobby cards, topic filters, and the Phase 15 icon guide share this mapping.

## Underline tabs

`UnifiedTabs` is the one underline-tab implementation for market and event surfaces. Activity / Chat, Picks or Markets / My entries / Info / Chat, and Rules / Market context all render through it rather than carrying page-local tab classes.

- The mobile event-section tabs are the visual source of truth: a transparent row, one shared bottom hairline, a 2px selected underline, centered labels, and the shared tab motion token.
- Every tab is `flex: 1 1 0` with `min-width: 0`, so the available row width is divided evenly and the tabs extend across the complete panel. Do not add content-width tabs, inter-tab gaps, or page-specific horizontal padding.
- The row uses a compact 44px section-tab target with 14px/20px labels at every viewport. The full target remains interactive even though the visible type and spacing stay restrained. Parent containers may control sticky positioning or surrounding surface treatment, but not internal tab geometry.
- Use one selected tab in the roving tab order. Arrow Left/Right wrap, Home/End select the first/last tab, and the selected tab controls one visible tabpanel.
- Optional counts reuse the shared compact count pill without changing the tab’s equal-width allocation.

## Contest card

```ts
type ContestCardProps = {
  id: string;
  variant: "roster" | "survivor" | "crypto-daily" | "outcast" | "showdown" | "mentions";
  title: string;
  description: string;
  prizeLabel: string; // "$100 to win"
  entryLabel: string;
  entries?: number;
  free?: boolean;
  status: "open" | "live" | "settled";
  onOpen: () => void;
};
```

- Card is one pointer/keyboard destination.
- Use 24px padding and 12px chip text.
- The featured-card Perfect Slate chip keeps the compact chip geometry and approved double-check asset, then adds the production-matched 1px conic-gradient rail. The rail rotates once every 4.8 seconds; reduced motion preserves the rail at its initial angle without animation. The rail color is the explicitly approved reference value `rgb(122, 232, 0)`, not the label color and not a shared semantic token. Directory-row bonus chips remain static.
- Free entry uses the green/accent label and designated free medallion.
- Avoid elevation-based hover.
- Customer-facing featured sections render at most two cards.
- Demo Controls exposes a card-set selector with five sets — roster & survivor, crypto, culture, crypto + culture, and outcast + roster; the selector is never part of customer UI.
- Variant mechanics remain intact: Crypto Daily owns slider/input and dual actions; Outcast owns its crowd/outcast visualization and single action.
- Use flat system surfaces; do not add a decorative Crypto Daily gradient.
- On mobile, hide secondary `View contest` card actions; retain the primary entry, prediction, or sign-up action when one is required.
- Logged-out Crypto Daily must not submit from the card; use `Sign up to enter`.

## Contest directory row

```ts
type ContestWinner = {
  name: string;
  result: string;
  avatar: string;
  avatars?: string[]; // split winner stack, first avatar layers on top
};
```

- Lifecycle labels are `Open`, `Live`, and `Settled`; the selected pill and panel content transition together.
- Mobile Live uses one compact line: contest identity, `Prize pool` label/value, and `View`; omit entries.
- Mobile Settled uses a compact header, centered winner treatment, a secondary-tone trophy, straight row divider, text-only `View results` action, and settled metadata. It inherits the one 16px page gutter rather than adding another horizontal inset.
- A Survivor split win has an explicit winner count and individual-share copy. Avatar stacks overlap left-to-right, with the leftmost avatar on top.
- Use designated identity artwork: BTC is the mint-on-dark Bitcoin medallion; Outcast is the yellow person medallion. Do not substitute generic coin or Survivor art.

## Combo card

```ts
type ComboLeg = {
  id: string;
  label: string;
};

type ComboCardProps = {
  id: string;
  title: string;
  description: string;
  teamCodes: string[];
  legs: ComboLeg[];
  multiplier: number;
  stake: number;
  pickedCount?: number;
  selected?: boolean;
  onAdd: (id: string) => void;
};
```

- The Home-approved compact combo card is the visual source of truth. The prototype implementation is shared as `HomeComboCard`; production may rename it to the neutral `ComboCard`, but must keep one implementation.
- Markets lobby, league previews, and Home consume the same component. Placement may change data or surrounding layout, never the card's internal hierarchy or styling.
- Preserve the same team marks, title and context hierarchy, leg treatment, multiplier and stake-to-payout treatment, compact circular add action, selector hover/focus states, and responsive behavior in every placement.
- Do not create a Markets-only full-width “Add to slip” treatment, community proof row, different typography scale, or alternate vertical spacing unless a separately named product variant is explicitly approved.
- Selection state and slip behavior are shared; adding the same combo from any placement must produce the same slip payload and acknowledgement.
- Regression-check all placements whenever the component changes so Home and Markets cannot drift independently.

## Market selection

```ts
type MarketSelectionProps = {
  id: string;
  label: string;
  multiplier: number;
  selected: boolean;
  state?: "available" | "suspended" | "settled";
  suspendedReason?: string;
  onSelect: (id: string) => void;
};
```

- Available selectors use the shared dark tertiary surface.
- Collection grids use three equal columns for three or more cards and two equal full-width columns when exactly two cards are available. The two-card state never preserves an empty third track. Existing one-column mobile reflow remains unchanged.
- NFL milestone/O-U outcomes, **scheduled** Mention Yes/No offers, and Culture collection/detail outcomes render through the same `OutcomeSelectorButton` foundation. Scheduled Mention rows keep both selectors at the right of the term on mobile, preserve their 44px targets, and omit the separate probability percentage at that size. Culture cards add a compact horizontal layout variant: a binary card exposes Yes and No, while each visible multi-outcome row is a Yes shortcut for that independently resolving contract. Culture collection selectors use one fixed 44px height and a 14px card-context label; event-detail selectors retain the shared default typography. In the two-column desktop and tablet grids, an intentionally undated card reserves the same visual copy space as a card with known timing so corresponding selector rows align without rendering empty or invented date metadata. Activating a card outcome opens detail with that exact side selected. The `+N more` count is plain supporting text with no pill or independent control; pointer input in that area reaches the card-open target. Geometry, inverse selection, focus, pressed, disabled, and operationally unavailable behavior are shared. After an earnings call starts, Mention rows stop behaving like selectors: live rows report observed progress, closed rows keep confirmed `Mentioned` and `Not mentioned` facts while unresolved phrases report the result-certification gate, and resolved rows report the factual result as `Mentioned` or `Not mentioned`. Closed and Resolved result labels are plain trailing text rather than chips, and a pending Closed phrase uses warning-yellow `Under review`. The reference Closed fixture renders at least one confirmed negative and one phrase still under review. Submitted entries use those same known facts and may settle early when they fully determine the entry; only ambiguous phrases remain `Under review`. `Won` and `Lost` are reserved for entry-level settlement, never phrase-level results.
- Suspended selectors use the darker disabled system surface. Locked is not a selector state (decision 2026-08-04): slip conflicts surface in the slip's cannot-combine flow, not on the buttons.
- A suspended selector replaces its label and multiplier with the Icon Library `LockSimple` mark at 16px in `text/disabled` (decision 2026-08-04). It is a lock, not a close, cross, or check-circle glyph. `suspendedReason` carries the reason through `title` and `aria-label`, and through visually hidden text where the selector has no other label.
- The lock applies wherever a selector is suspended: matchup market cells, player prop buttons, and L5 milestone rails all use the same mark.
- `repricing` and `submitting` show their spinner inside the submit button rather than in a provider-state card (decision 2026-08-04). `aria-busy` does not announce, so both states also render a visually hidden `role="status" aria-live="polite"` region next to the button, keeping the polite announcement the lifecycle contract requires.
- Both busy states also set `disabled` (fixed 2026-08-07). `pointer-events: none` alone stopped the mouse but left the focused button firing on Enter/Space, so a keyboard customer could submit twice. The loading rule is matched on `:disabled` as well so the treatment is unchanged — same fill, same label colour — with `cursor: progress`, because the action is in flight rather than refused.
- Do not use accent green as a generic probability/price color.
- Entire selector is clickable when available.
- Hover, focus, pressed, and selected treatment covers the full selector surface, not only its text or icon.

## Universal overlays

Modal and bottom-sheet shells are Phase 0 foundations. Product phases own the information and actions placed inside them; they do not fork positioning, chrome, keyboard behavior, dismissal, or overflow. The Phase 0 **Overlays** specimen is the canonical visual and interaction reference.

## Universal toasts · New Aug 26

`FeedbackToast` is the Phase 0 transient-confirmation component, promoted from the existing in-app share and share-image prototypes. Use it after a completed, non-blocking action such as save, copy, download, or share. Validation failures and errors that require correction remain beside the relevant field or control instead of using a toast.

- Place the toast fixed at the horizontal center, 36px above the bottom or the device safe area, whichever is greater. Keep it within a 16px viewport gutter and move it above persistent bottom controls rather than covering them.
- Use 8px vertical and 16px horizontal padding, the shared pill radius, raised surface, primary text, 14px/20px medium type, and the shared elevated shadow.
- Enter over 200ms by fading in and translating upward 12px. Remove the translation when reduced motion is requested.
- Announce with one atomic `role="status"` / `aria-live="polite"` region and dismiss after 2.6 seconds.
- Keep confirmation copy concise and past tense, such as **Changes saved**, **Wallet address copied**, **Image downloaded**, or **Image copied**. One immediate instruction may follow in the same message, such as **Image copied. Paste it into your post**.
- A new toast replaces the visible message and restarts the dwell timer. Toasts never stack and do not contain actions.

### Modal

- Use a centered modal at desktop and responsive widths for a focused task that temporarily interrupts the page. The modal owns one labelled `role="dialog"` with `aria-modal="true"`; the scrim is presentation and dismissal, never a second dialog.
- Opening moves focus into the dialog. Tab and Shift+Tab stay inside it, Escape and scrim click dismiss it, background page scrolling is locked while it is open, and dismissal restores focus to the opener.
- A visible top-right X is allowed for the centered modal and keeps a 44px target. The title and close action share one header row. Primary completion actions remain in the content flow.
- The shell caps to the available viewport. Long content scrolls inside the modal and never clips source rows or grows the surrounding component-review frame to a false content height.
- A product phase may document content anatomy or a specialized width, but must reuse the shared overlay layer, scrim, focus lifecycle, and modal surface.

### Bottom sheet

- At mobile widths (`≤720px` unless a component contract explicitly names a narrower breakpoint), disclosure that replaces a desktop modal, popover, or sidepanel uses the shared bottom-anchored sheet.
- The sheet has a scrim, top-only radius, shared grab handle, safe-area bottom padding, and content-height sizing capped to the viewport. Short content hugs its contents; long content scrolls inside the sheet without clipping rows or leaving dead space below a truncated list.
- Bottom sheets never add a redundant top-right X. Dismissal belongs to the scrim, downward handle gesture, Escape/back behavior, and an explicit completion or cancel action when the task needs one.
- The same focus contract applies: focus enters and remains contained, the page behind is inert to keyboard and scroll, and focus returns to the launcher on close.
- Adjacent controls on one mobile toolbar use one disclosure model. If one filter opens a bottom sheet, peer filters use the same sheet family rather than mixing a portaled sheet with an inline absolute listbox.
- A bottom sheet that chooses exactly one value uses the universal single-choice row: a full-width 56px row, label on the left, and the Icon Library `Check` at 20px on the right for the current value. The group exposes `role="radiogroup"`; every row exposes `role="radio"` and truthful `aria-checked`. Selecting a value commits it and dismisses the sheet. Do not substitute a radio circle, filled row, bold-only label, or missing indicator. Action sheets, multi-select sheets, detail sheets, and completion forms do not add this check because they are not single-choice controls.

## Live Mention audio

- A live earnings call replaces scheduled probability history with the shared audio panel. The visible status is **Live**, followed by an elapsed timer in the same optically centered 20px metadata row and one Mute/Unmute action.
- Audio starts muted. Muted renders no waveform; unmuting reveals the bounded rolling waveform between the metadata and toggle. Transcript text remains deferred.
- The live dot uses a calm 2.4-second opacity-only blink. It never grows, pulses a ring, or shifts surrounding content. Reduced motion leaves one fully visible static dot.
- Waveform bars use the dedicated neutral `--color-audio-waveform` token. Red remains reserved for the live indicator, and general primary/secondary icon colors must not be substituted merely to increase prominence.
- At mobile widths, status plus timer remain one metadata group, the toggle stays on that row, and the waveform takes its own full-width row without pushing the action out of view.
- Mention outcome sparklines remain only for unresolved live phrases. Once a phrase is mentioned, both the sparkline and redundant 100% label leave; a **Mentioned** chip is the sole evidence. The newly confirmed term gets one brief inverse highlight/pop before its chip returns to the neutral gray `surface/strong` and `text/primary` treatment. Existing confirmed terms do not replay the update, reduced motion displays the settled chip immediately, and the treatment never flashes green because it communicates a factual result rather than an entry win. Mentioned terms sort ahead of unresolved terms while preserving source order inside both groups. Closed and Resolved rows render no prediction sparkline. A Closed `Under review` result is an explanation trigger: hover or keyboard focus reveals a compact desktop tooltip, while mobile tap opens a focus-managed bottom sheet with an explicit close control, Escape dismissal, focus return, and a concise description of the official-record verification gate.

## L5 visualization

```ts
type LastFiveDatum = {
  opponent: string;
  venue: "vs" | "@";
  value?: number;
  resultLabel: string;
  date: string;
  dnp?: boolean;
};

type LastFiveProps = {
  label: string; // "L5 289.2 avg"
  values: LastFiveDatum[];
  animated?: boolean;
};
```

- Use a dedicated aligned column in player rows.
- Show value label before bars; bars sit to the right of the label.
- Animate bars in sequence unless reduced motion is requested.
- Hover/focus reveals the five-game detail.
- DNP is explicit and does not count as a zero-value performance.
- Do not introduce generic green success color where the source design does not use it.

## Player prop row

```ts
type PlayerPropRowProps = {
  player: { name: string; position: string; jersey: string; team: string };
  stat: string;
  lastFive: LastFiveProps;
  milestones: MarketSelectionProps[];
};
```

- Player name is the primary line.
- **`ATD-03–05` — row labels:** Subtitle format is normally `POSITION • STAT`. The jersey number is opt-in: `POSITION • #JERSEY • STAT` renders only while the Jersey numbers demo control is set to Show, which is not the default. Phase 6's single-priced anytime-touchdown fixture deduplicates its Milestones label because the button itself says **Anytime touchdown**, leaving `POSITION` or `POSITION • #JERSEY`; O/U restores the stat descriptor because its buttons say Over and Under. Multi-choice touchdown rows always retain the descriptor.
- The primary list contains one prop per player.
- **`ATD-03–04` — selector geometry:** Milestones are horizontally scrollable with sufficiently wide left/right feathering when clipped. A two-choice ladder is not treated as a rail: its buttons flex to equal widths with no trailing feather. A single-choice **Anytime touchdown** selector fills the entire selector column instead of hugging its text.
- **`ATD-06–07` — Slip hierarchy and presentation ownership:** Slip copy inherits that single-choice deduplication. The primary slip line is **Anytime touchdown** and the secondary line uses the player's full name whenever it fits (`Derrick Henry`), relying on the shared single-line ellipsis only when the actual row is constrained; the secondary line must not repeat `anytime TD`. Multi-choice threshold selections retain compact touchdown context beneath `1+` or `2+` because those labels are not self-describing. The embedded panel renders `Slip` directly. Floating drawer/collapsed launcher chrome is owned by `SportsDesktopSlipPresentation`; mobile launcher states are owned by `SportsMobileSlipLauncher`; and the modal scrim, focus trap, Escape dismissal, accessible description, drag handle, page-scroll lock, focus return, and `Slip` containment are owned by `SportsMobileSlipSheet`. Documentation and product must call those same presentation owners rather than copy their wrappers.
- **`ATD-10` — responsive boundary:** Identity, L5, and selectors share one row only when the viewport is wider than 900px and the prop list is wider than 840px, including sufficiently wide desktop layouts with the event slip visible. Selectors stack beneath identity when the viewport is 900px or below or the prop list is 840px or narrower. The viewport rule and component-width rule are both required; neither independently authorizes the inline layout.
- **`ATD-05, ATD-11` — availability:** Availability is per side. Phase 6's single-priced touchdown fixture keeps Under present but disabled with the shared lock treatment—icon only—and a concise accessible name ending in **locked** at every stepped line; it adds no visible reason copy or hover tooltip. Adjacent multi-choice touchdown rows retain priced Unders. Consumers must not remove an unavailable side and silently recenter the remaining button.
- **`ATD-08–09` — Portfolio hierarchy:** Portfolio inherits the same single-choice hierarchy. Pregame, live, and resolved summary cards and detail panels use **Anytime touchdown** as the primary label, name the player once in supporting copy, and render a player-only pick row. A live single-player prop retains player identity and game clock but omits game score; game-level markets and combos may retain score. Standalone combo chips retain `PLAYER anytime TD` because they have no adjacent primary market label.

## Matchup header

- Sports event layout uses an explicit shell breakpoint. At 1100px and above, the event content may share the row with the 320–340px embedded slip. At 1099px and below, the event content owns the full row and the shared floating slip launcher/bottom sheet replaces the embedded rail. This is a layout handoff, not a phone-navigation handoff: sticky event-section tabs still begin at 720px and below.
- The major-market grid must never be partially hidden by the responsive handoff. Winner, Spread, and Total headings and both team rows remain fully visible; Over/Under controls cannot be cropped or depend on horizontal page overflow.

```ts
type MatchupHeaderProps = {
  league: "NFL" | "NHL" | "NBA";
  gameState: GameLifecycleState;
  teams: [TeamSummary, TeamSummary];
  schedule?: string;
  score?: [number, number];
  clock?: string;
  period?: string;
  context?: {
    possessionTeam?: string;
    manpower?: string;
    penaltyClocks?: string[];
    emptyNetTeam?: string;
    shotClock?: number;
    bonusTeams?: string[];
    timeouts?: [number, number];
    teamFouls?: [number, number];
    shotsOnGoal?: [number, number];
  };
  coverage?: string;
  weather?: { temperature: string; icon: string };
};
```

- Pregame future schedule uses date and time on one line; same-day uses time only.
- NFL postseason context names the playoff round only. Team records stay in their existing team lanes and do not repeat in the context header; NHL and NBA keep their separately authored series detail.
- Live score is inline with team identity and game clock.
- **New Aug 27 improvement — NFL paired-color resolver:** `Team` owns an optional `secondaryColor` and companion `secondaryInk`; these are identity data, not reusable product-state tokens. `nflMatchupDisplayTeams` compares the two primary fills in OKLab and accepts them at a distance of `0.08` or greater. A collision keeps the home primary and tries the away secondary first. Only when that candidate still misses the threshold does it compare the home secondary against the away primary and select the candidate with greater separation. The resolver returns the display team pair and fallback owner once; consumers must not repeat the comparison or create per-surface overrides. Isolated identity remains primary, every paired NFL surface stays internally consistent, and chart colors retain their existing independent palette. Missing secondary data must be corrected in `TEAM_SOURCE`; it is not a reason to invent a runtime color. The component catalogue's matchup explorer uses the same resolver for all 32 NFL teams and every valid ordered home/away pairing. It prevents duplicate-team matchups, renders the result in the actual scoreboard, names each selected Primary or Secondary role and hex value, and persists both teams in the review URL. Above `980px`, the explorer and result use a two-column workspace with the resolved colors on the right; at `980px` and below, they stack before the scoreboard. Three real-team shortcuts retain the distinct, exact-match, and near-match customer-visible boundaries. The home-secondary escalation remains an automated resolver test; it does not create a synthetic visual fixture.
- On mobile, live/final scores use a compact 28px scale and the clock uses the 18px mobile heading scale, so live state remains subordinate to team identity.
- Live mobile headers omit the repeated full team names; team marks, score, clock, possession, and timeout indicators remain. Final-state team names are retained.
- Mobile live and final states use fixed 76px team lanes so each score is evenly spaced between its team mark and the centred flexible state lane.
- Delayed and rescheduled retain pregame records, form stats, coverage, and a static probability history. Postponed keeps that probability history as a paused snapshot but omits date-bound pregame metadata while its new date is unknown. Canceled and no-contest use the neutral team layout without records or a probability chart. Suspended preserves the live score, quarter, clock, possession, and timeouts but freezes simulation and endpoint motion. Final retains final-score anatomy and static endpoints. Settlement pending and stat correction attach only to affected entries and Portfolio; they never create a separate event-scoreboard state.
- In a live mobile header, the possession indicator sits visually centred beside the team mark toward its score, rather than below the mark.
- NFL live mobile timeout bars span the same 52px width as the team mark above them. NHL never renders possession or timeouts. NBA renders numeric timeouts and a basketball possession mark; it never inherits the NFL bars.
- NHL uses period and clock in the center lane, then a dedicated context row for manpower, power-play team and clock, multiple penalty clocks, empty-net status, intermission, overtime, or shootout. Shots on goal are expanded-only supporting data.
- NBA uses quarter and clock in the center lane, then a dedicated context row for possession, shot-clock urgency, bonus, quarter end, halftime, or overtime. Timeouts are numeric under team identity; team fouls are expanded-only supporting data and reset with overtime fixtures.
- Expanded and collapsed scoreboard presentations are explicit review states. Collapsing removes the probability plot and expanded-only supporting facts, but preserves teams, score, clock, lifecycle status, and the league-specific context row.
- NHL and NBA lifecycle, responsive, probability-motion, market, slip, and Portfolio consequences are canonical in [scoreboard-scenarios.md](./scoreboard-scenarios.md).
- Chart endpoint rings pulse only while an event or market is still active. They are static (without a halo) in sports final and Mention resolved states at every viewport.
- Hide the Matchup stats trigger in live state. It is the only route into the L5 record, so it is present in every other state at every width — on mobile it sits directly below the schedule in the scoreboard's centre column as a compact metadata pair, while retaining a 44px tap target.
- Weather icon uses secondary icon tone and no bullet between temperature and icon.
- Header chart surface uses subtle glassy team-color reflection without a rough/plastic texture.

## Slip

```ts
type SlipProviderState =
  | { kind: "normal" }
  | { kind: "cannot-combine"; selectionId: string; conflictsWith: string[] }
  | { kind: "price-unavailable"; retryable: boolean }
  | { kind: "price-changed"; previousMultiplier: number; nextMultiplier: number; acknowledged: boolean }
  | { kind: "suspended"; selectionId: string }
  | { kind: "repricing" };

type SlipProps = {
  selections: SelectionSummary[];
  stake: number;
  multiplier?: number;
  payout?: number;
  providerState: SlipProviderState;
};
```

- Extend the existing Crypto implementation instead of creating a parallel sports slip.
- The canonical prototype audit surface is `?phase=0&section=slips` under Universal foundations. It is a shared review section, not another slip implementation: numbered section 01 is one `#slip-workspace` whose shared `ScenarioDomainTabs` exposes Core, Conflicts, Recovery, Eligibility, and Funding. The five panels at `#slip-scenarios`, `#slip-composition`, `#slip-recovery`, `#slip-eligibility`, and `#slip-funding` remain mounted behind native `hidden` states; legacy `#slip-states` still selects Conflicts. Inside Core, a nested `ScenarioDomainTabs` uses `slipDomain=sports|mentions|culture|crypto` and one `slip-scenarios-panel` instead of four long domain sections. Its Sports, Mentions, and Culture examples call `Slip` or `MarketSlip` directly; Crypto calls its shipping `BetSlip`, `MobileSlipBar`, and `ParlaySheet`; and warning examples call `SlipProviderNotice` directly. Sports, Mentions, and Culture Ready specimens start with one selection; Crypto restores the source two-window, six-leg, $50 fixture. Culture includes the baby-gender binary market plus an awards multi-outcome example. All four inactive domain specimens also remain mounted but hidden so their local controls survive a tab round trip; normal group or domain changes do not scroll the page. Warnings and domain language are numbered section 02, and the Coverage matrix remains the final numbered section 03.
- The global slip pick-count label uses Steradian Medium at 16px/20px across embedded, floating, and market-detail slips. It is a compact count label, not a heavy Inter heading.
- Desktop sidebar, floating drawer, and mobile bottom sheet use the same state contract. A sticky desktop event sidebar is capped to the visible viewport and scrolls independently when its slip, entries, or chat stack is taller than that space, so the bottom of an entry always remains reachable. A mobile slip never renders as an inline card: it opens from the compact launcher into a bottom-anchored sheet with a scrim, a top grab handle, top corner radius only, and safe-area bottom padding. The sheet hugs short contents, then caps and scrolls only when its picks exceed the available viewport. Mobile slips never add a top-right X; dismissal belongs to the scrim, downward handle gesture, Escape/back behavior, and successful completion. Component documentation must render this sheet presentation at 390px rather than centring or inlining the desktop card.
- A pick boundary has one divider owner. Do not stack an outer reveal-row divider with the pick row's own border; swipe-row siblings retain the one required separator. A one-pick Mention list has no trailing or duplicate hairline.
- The mobile launcher derives its badge and summary from the selected state: empty renders `0`, every chosen combo size renders its real count, and price-changed or repricing feedback remains visible while collapsed. Submitting is an expanded-only state and forces the sheet open.
- When the first pick appears, the mobile launcher rises and settles as one surface; its count badge and copy follow in a short stagger. Later additions or removals roll the digit in the correct direction with a restrained badge response. Reduced motion collapses the sequence to an immediate state change.
- Leg removal follows the presentation. Desktop embedded and floating pointer surfaces reveal the accessible inline **Remove [selection]** X on row hover or control focus. Every mobile bottom sheet—including contained review sheets shown inside desktop documentation—shows no inline X. Tap the row or swipe it left to reveal Trash; revealing is non-destructive; activating **Remove [selection]** confirms. Only one row may be open, vertical sheet scrolling remains available, row focus plus Enter or Space reveals the same named action, and Escape closes it. Locked editing exposes no active removal. Reduced motion removes the educational peek and transitions while preserving both steps.
- The minimized desktop launcher is a count badge and a multiplier only — no spelled-out count beside the badge, no caret, no payout figure.
- **Compact embedded wager allocation:** only the Sports event rail at `1100px`–`1180px` tightens the numerical amount field to 96px with 10px inline padding and an 8px group gap. The three quick-wager controls consume the remaining width and keep a 48px minimum width and height. Wider embedded and floating slips retain the standard 124px amount field; at 1099px and below the event uses the shared launcher and bottom sheet. The editable field yields space before the fixed quick-wager targets do.
- **Content-sized height and long-slip cap** (Wallet/Slip `2342:353`): desktop slips have no minimum-height floor and hug their actual pick rows, notices, and controls, so one-pick states do not leave an empty middle. The slip still caps at 746px, the pick list at 458px with its own scroll, and the footer stays pinned below it. The bottom 32px fades only while more content remains; the top fades only after the list has scrolled. At either boundary the corresponding fade is removed, and a list short enough to fit carries neither. Without the cap a nine-pick combo pushed the payout, stake control and submit button out of the column — the parts the customer has to act on.
- While a price is unknown, a leg's shimmer stops on hover: the remove control sits beside it, and a moving placeholder competes with the gesture being aimed at it.
- Provider exceptions preserve selections and explain recovery.
- A message must not point at a pick with a demonstrative — the pick may be scrolled out of the capped list. Say `There's a pick in this slip…`, not `This pick…`.
- Price changes require explicit acknowledgment before submission.
- A leg carrying a state ring — conflicting or suspended — takes clearance from the leg above it. Flat legs are separated by their own hairline and need no gap, but two rings meeting read as one double-struck box rather than as the two picks in conflict. A cross-vertical composition warning is slip-level only: leave every individual leg neutral rather than singling out one market type.
- A game-level pick belongs to the fixture, not to either club, so it carries the sport's mark rather than team identity: the ball, not the equipment, and matching the other leagues' marks. Two overlapping team discs read as a third club.
- **Submitted state is one component across every market type** (normalized 2026-08-07). Sports and Mention entries settle the same way, so they confirm the same way: the `CheckFat` mark, the heading `Submitted`, the three figures Wager / Multiplier / To win, the share row (Copy link · Download · Post on X) with its off-screen 1200×675 capture target, and a `Done` CTA. Callers vary only the shell class. Mention previously had its own `Entry placed` card with a single payout row, no mark, and no share — do not reintroduce a per-category variant.
- Money is grouped to thousands wherever it renders. A long-odds combo payout runs to seven figures and is unreadable ungrouped.
- Whole-dollar values omit `.00`; cents remain only when the value is not an exact dollar.

### Required slip scenario coverage

The shared review section is the parity checklist for Sports, Mentions, Culture, and Crypto. A state is complete only when the real renderer, its recovery action, and its responsive presentation can all be reviewed there. [Master slip scenarios](./slip-scenarios.md) is the canonical written contract.

The review page has no slip facsimiles. Sports, Mentions, Culture, and Crypto examples render their shipping slip shells directly; documentation controls and explanatory copy remain outside those shells, except for supported in-slip notices and actions.

| Dimension | Required scenarios | Cross-market rule |
| --- | --- | --- |
| Composition | Empty, one pick, multiple compatible picks, every available Mention selected, one to three crypto windows | Count, multiplier, payout, clear/remove controls, and Add more selections derive from the current selection set. Crypto windows contain either one asset or the complete BTC + ETH + SOL set. |
| Combination rules | Valid Sports picks spanning fixtures; mutually exclusive picks within a fixture; partial two-of-three crypto window | Cross-game Sports parlays keep every leg grouped under its fixture and remain submittable without a composition warning. Genuine conflicts preserve picks, block submission, show one highest-priority notice, and make recovery explicit. |
| Cross-market conflict | Attempt to add an incompatible pick from another market | Render both affected legs in the shipping slip, show **These picks can’t be combined**, keep each remove control available, and block submission until one is removed. |
| Account | Logged in; logged out | Logged out preserves the draft and changes the primary action to an enabled, primary sign-up/sign-in CTA without redundant explanatory copy. Authentication is the next action, so empty selection, zero amount, provider, and interruption states do not disable or visually mute that CTA. |
| Stake | Positive amount; zero stake | Zero stake disables submission and keeps the stake control in view. |
| Balance, amount, and bonus checks | Insufficient balance, below minimum, above maximum, bonus ineligible | Render the check through the shipping slip with its real selections, payout, wager controls, bonus control, and footer action. Preserve the configured entry, lock only affected controls, and provide the applicable balance, amount, or funding correction. |
| Price/provider | Price changed, repricing, price unavailable, temporarily unavailable | Preserve picks. Changed price needs acknowledgement; repricing shows progress; unavailable states block. Sports may identify a suspended market; Mentions say `Temporarily unavailable` and do not imply the earnings call itself is suspended. |
| Recovery | Stale live data, disconnected, reconnecting, session expired with a populated slip, unknown submission result | Render each state through the shipping slip with its real legs, payout, quick wager buttons, stake field, bonus control, and footer action. Preserve the draft and last confirmed prices. Unknown-result blocks editing and resubmission, reuses the original idempotency key, and resolves status before any retry is offered. |
| Submission | Ready, submitting, submitted, crypto settling | Submitting is expanded-only on mobile. Submitted uses the shared confirmation component across domains; crypto then exposes its short window-settlement interval. |
| Removal | Desktop hover/focus X; mobile tap/left-swipe reveal → named Trash confirmation | A mobile sheet never renders the inline X, even under a fine-pointer reviewer. Reveal does not delete; only one row opens; vertical scrolling remains available; Enter/Space reveals; Escape closes; reduced motion preserves both steps. Removing the final pick returns to empty and removes the sheet/launcher payload. |
| Desktop presentation | Event-page embedded panel; lobby floating drawer and minimized launcher | Same state contract and selection data; only the shell changes. |
| Mobile presentation | Compact launcher; expanded bottom sheet | Launcher count and price lifecycle stay synchronized. Expanded content is always a bottom sheet, never an inline documentation card. |

Mention-specific content rules are part of the same contract: a pick is `Term • Yes/No`, supporting values use 14px type, and a one-pick list has no trailing hairline. **Add more selections** is only a one-pick nudge when another outcome is available; it is absent from every multiple-pick slip and whenever every outcome on the page is already selected.

Crypto-specific rules are also part of the contract: selections group beneath timed-window headers, Up/Down replaces Yes/No, partial two-of-three asset groups are invalid, and the mobile launcher counts windows while expanded totals disclose the complete leg count.

## My entries sidepanel and mobile activity scenarios

`?phase=0&section=entries` is the canonical submitted-entry audit surface under Universal foundations. It is an orchestration layer, not another card family: one **Entry scenarios** workspace at `#entries-scenarios` exposes Sports, Mentions, Crypto, and Culture as accessible URL-backed tabs and mounts exactly one domain tabpanel. That active panel renders `SportsEntriesPanel`, `MentionEntriesPanel`, the integrated Crypto `EntriesList` / `LiveEntryCard`, or the generic Culture `MarketEntriesPanel` / `MarketEntryCard`. The default `entriesViewport=both` comparison shows the embedded desktop rail/panel beside each domain's mobile **My entries** tab presentation. Mobile entry content is not a dialog and must never inherit the Portfolio bottom sheet's scrim, handle, focus trap, or dismissal behavior.

The shared contract distinguishes entry-level Upcoming/Live/Active/Pending/Settling/Early loss/Data gap/Won/Lost/Void/Recalculated outcomes from pick-level Hit/Miss/Void/In play, Mentioned/Not mentioned/Under review/Pending certification, Correct/Wrong/Upcoming/Live/Settling, and Open/Resolved Yes/Resolved No evidence. Upcoming is the Mention pre-call review state: submitted Yes/No sides stay locked and visible before any transcript fact exists, while the shipping entry card omits a redundant Upcoming badge. In a normal Pending Mention combo, clear phrases keep their factual Mentioned/Not mentioned result and only the ambiguous phrase is Under review; a call-wide source failure uses Pending certification for every phrase. In a resolved Mention entry, every phrase also uses the shared Sports check/miss marker to show whether its submitted Yes/No side matched that factual result; the visible Mentioned/Not mentioned copy remains alongside the mark. Sports covers moneyline/winner, spread/puck line, Over and Under totals, game props, player props, and combos. Mentions covers single Yes, single No, and multi-term combos up to nine legs. Crypto covers all four single-/multi-asset by single-/multi-window shapes with both Up and Down legs. Culture covers binary and independently resolving multi-outcome entries. One content-width segmented pressed-button control owns result selection across all four domains: standard Sports shows four segments, Mentions shows five, Culture shows three, and valid Combo/Crypto additions wrap naturally without being removed or stretched across the documentation column. Every family exposes a separate No entries state, any positive submitted-entry count, all-hit and mixed-result examples where applicable, and deterministic financial values.

All segmented controls use one selected-pill motion contract: a single filled indicator slides between options with `--motion-tab` timing while labels only change color. The indicator switches immediately when reduced motion is requested. Individual options must not independently fade their own filled backgrounds, because that creates a crossfade instead of the shared sliding relationship.

Mention entry hierarchy keeps the phrase primary and its submitted **• Yes/No** side secondary in tone without removing it from the same readable label. In the Phase 3 in-context review, Scheduled preserves a real entry submitted from the open slip. For Live, Closed, and Resolved, the selected Entry control owns the rail and may replace that earlier submission with its deterministic No entry, Placed, or Multiple fixture; Multiple renders two distinct entries rather than one combined card.

Sports, Mentions, and Culture omit both an empty entry panel and its event-section tab; Crypto desktop also omits the panel when no entry exists. Crypto's persistent mobile tab owns the deliberate `No entries yet` / `Make an entry` recovery state. Mention and Culture event pages otherwise share the sports-style mobile section row: Mentions/Results for Mention events or Picks/Results for Culture events, followed by optional My entries, Info, and Chat. Across Sports, Mentions, Culture, and Crypto, selected My entries tab content begins with the cards or empty state and never repeats a visible `My entries` heading; its labelled section retains the accessible name. See [My entries sidepanel scenario contract](./entries-scenarios.md) for the full state, responsive, accessibility, omission, and URL contract.

The coverage matrix at the bottom of the page is an interactive index back into those same controls, not another renderer. Each individually focusable row writes `entriesDomain`, selects its exact type/composition, and preserves viewport, the selected domain's valid result/count, and every other domain's query-backed state; `none` promotes to `1`, Sports `partial` normalizes to `void` outside a combo, and Crypto `early-loss` normalizes to `lost` for a single window. The action preserves a shareable query plus `#entries-scenarios`, scrolls back to the workspace, and focuses the selected `entries-domain-tab-*` control. Ordinary tab clicks and Arrow-key changes swap `entries-scenarios-panel` without moving page scroll. Over and Under, Mention Yes and No, every one-/multiple-window Crypto composition, and Culture binary/multi-outcome shapes remain distinct rows.

## Portfolio card and detail scenarios

`?phase=0&section=portfolio` is the canonical cross-vertical audit surface under Universal foundations. One `#portfolio-scenarios` workspace uses shared `ScenarioDomainTabs`, `portfolioDomain=sports|mentions|crypto|culture|contests|streaks`, and one `portfolio-scenarios-panel` instead of six long domain sections. Sports is first/default, and every category tab renders `PortfolioAuditPair` as in-context evidence; the workspace adds no synthetic reference domain, scenario, fixture, or provenance class. The typed registry supplies exactly 92 live category card/detail keys—67 retained originals after approved retirement `PORT-D007` plus 25 documented additions—coverage metadata, parity expectations, and URL state across six domains; the separate protected snapshot prevents silent removal or remapping of an original record. The workspace does not approve the open PORT-D002 normalization proposal. **Phase 6 is the authoritative NFL Portfolio catalog.** Phase 0 mirrors its fixtures, reviewer labels, market assignments, state mapping, and operational outcomes; four explicitly documented Phase 0-only NFL regression fixtures remain supplemental and cannot redefine Phase 6. Sports uses Scenario family → Selection type → contextual example controls covering Moneyline, Spread/Puck line, Full-game total, Game props, Player props, Combo, and Operations, including supplemental Combo Pregame. **Picks in entry** varies from 2–9 only for the authoritative Phase 6 Live Combo fixture; other combo fixtures retain their authored composition. Mentions derives **Selection composition** from `portfolioMentionsPicks`: one is Single and 2–9 are Multiple, while `portfolioMentions` remains the protected lifecycle fixture. Choosing Single writes one; choosing Multiple restores the last valid in-session 2–9 value or writes two; invalid or missing counts canonicalize to one. Lifecycle is preserved except for the explicit Single Active → Multiple Scheduled and one-pick Partial void → Full entry void transitions. These reviewer rules do not change any protected Mention identity or 1–9 semantic range. Sports Single remains fixed at one pick. Operations explicitly chooses Single or Combo; its supplemental Combo fixture exposes 2–9 picks and applies the selected operational state to the normalized entry without contradicting its count. Zero is invalid, and `comboSize` remains a legacy Sports-link fallback only when the canonical key is absent. Sports, Mentions, Culture, Contests, and Streaks render shipping Portfolio cards with matching shipping details. Culture/general explicitly chooses Single or Multiple selections, market type, and Active/Won/Lost; active single-selection markets also choose Scheduled date or No fixed date; Contests exposes complete **1 entry**/**Multiple entries** Entry shapes across Scheduled/Live/Won/Lost, and Out of money is the Lost result. Culture Void is implemented; Contest Void remains Decision required. The shipping card and detail structures share a registered key but remain independently authored: hook validation proves pairability, and source-derived semantic regression tests enforce required/prohibited anatomy and financial meaning. Browser visual review is a separate obligation that samples only the captured states and must be rerun for affected/current scenarios; it is not inferred from either hook or source-test success. Streaks owns Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended without inheriting market or contest-only anatomy; the voided pick remains Active, so entry-level Void is N/A. Crypto demonstrates Active, Settling, Won, Lost, and Voided under protected `single-window`/`multi-window` review keys while the evidence discloses the actual one-asset/eight-window and three-asset/two-window shipping shapes; unsupported shipping combinations remain labelled local lifecycle audits and PORT-D005 remains open. The viewport group writes `portfolioViewport=both|desktop|responsive|mobile`; **Desktop + mobile** is first/default and stacks fluid full-width desktop card/sidepanel evidence first and true 390px mobile card/bottom-sheet evidence below for all six categories. Focused full-width Desktop, Responsive · 768px, and Mobile · 390px modes remain. State names, money, selection, progress, and recovery meaning remain identical across presentations. Domain and viewport changes retain each family's canonical scenario and dependent composition; direct links normalize impossible combinations before card/detail render. See [Portfolio scenario contract](./portfolio-scenarios.md) for the shared anatomy, complete inventory, and review-link parameters.

Culture event detail uses the shared submitted-entry presentation after a successful binary or multi-outcome submission. The receipt does not replace that record: **My entries** keeps the same selections beside event chat through open and resolved review. Factual market rows say `Resolved Yes` or `Resolved No`; the user's resulting entry alone says `Won` or `Lost`.

Generic market detail pages use the market question as their single page-level `h1`. The embedded Phase component-catalogue specimen renders the same `MarketDetailHeader` title as an `h2` beneath the catalogue page heading. The supporting description occupies the complete title-copy column at every breakpoint; it must not carry a narrower independent width cap.

## Event chat

- `ChatComposer` is a Phase 0 universal component. Sports, Mentions, Culture, and any future product Chat host pass draft/reply/picker state and a submit callback into the same renderer; a domain may not fork its pill, tools, picker placement, auth gate, or send treatment. The current Crypto and appendix surfaces are reference implementations rather than consumers of that renderer, so they must mirror this visual contract until they are consolidated. Phase 0 Components is the canonical visual review surface for the signed-in reply-ready and signed-out gated states.
- Desktop event chat has a finite panel height (380px when a surface does not provide a more specific height). Its message feed scrolls independently and its composer stays pinned to the panel bottom, including when Chat follows My entries in the right rail.
- The composer remains reachable without scrolling the whole event page to the end of the message history. Its emoji and GIF pickers anchor to that pinned control. **Updated Aug 27:** GIF and emoji each retain a 32px target with an 8px gap, while the visible marks step down to an approximately 22×13px GIF wordmark and an 18×18px smiley. The padded canonical GIF export uses a 26×26px mask slot to produce that visible wordmark; the Crypto source asset uses its direct 22×13px dimensions. Logged-in, logged-out, Crypto, and appendix composers share the same perceived accessory scale; the universal composer keeps its pill geometry and 36px send disc. Logged out changes only the prompt/lock content and disabled control colors. When a message is sendable, the disc uses the solid primary fill and the exact filled `PaperPlaneRight` glyph from Icon Library node `1:541`; an empty draft uses the same glyph with the disabled fill.
- Mobile keeps chat in its event tab rather than inheriting the desktop card container. Short chats hug their messages and composer; long chats cap at the available viewport, where the message feed alone scrolls and a safe-area-aware composer remains visible beneath it. Visible reaction controls retain their complete 44px targets without being clipped by the desktop chip-height animation. Logged-out visitors see the same feed with the sign-in gate in place of the composer.

## Sports entry and Portfolio detail

- Phase 6 documents the authoritative NFL Portfolio catalogue: sports market entries only, split into Single and Combo. Phase 0 mirrors its fixtures, labels, market assignments, and card/detail mappings; its four named supplemental NFL regression fixtures are audit-only and do not expand the Phase 6 handoff scope. Contest cards and states remain in the contest-owned catalogue.
- `1 pick voided` is the customer-facing label for a combo whose remaining picks are repriced; `Refunded` is reserved for an all-void combo. Do not expose `Recalculated` as a standalone outcome label.
- Mobile entry details are bottom sheets with the shared grab handle, top-only radius and safe-area padding. Desktop may use the right-hand sidepanel. Mobile hides neighbour navigation. Across both surfaces, scheduled start times belong in the entry subtitle rather than a separate summary metric.
- The summary divider is conditional: omit it when there is no detail below. A live single core-market detail uses one fixed order on desktop and mobile: summary metrics → box score → selected pick/progress → hairline → footer action. Render team names, periods and totals at 14px and preserve a 14px section gap before the selection. The hairline closes the complete score-and-pick block; it must never split the pick from its box score or place the pick above the score.
- Spread picks do not receive a live progress rail or provisional result. Totals and player-stat picks may show numerical progress; hit, miss and void outcomes use the canonical icons and labels wrap rather than truncate.
- A three-metric mobile row distributes all metrics across the available width and centers the middle value. Resolved payouts remain in the metrics row rather than dropping to a new row.
- Every two-metric sports detail summary spans the full available width in every lifecycle state: the first metric is left-aligned and the second is pinned flush right with right-aligned content. Do not leave the second metric floating in a vacant middle column.
- Fully refunded single-entry details collapse the otherwise sparse `Multiplier` + `Refunded` pair: omit the summary row and append the amount to the subtitle (`No contest • $25 refunded`, `Push • $25 refunded`, etc.). Refunded combos keep Picks plus refund data because the leg count remains meaningful.
- Single moneyline detail removes redundant context: use a subtitle such as `vs SF • 3:25pm`, omit the separate `Starts` metric, and show no divider when nothing follows. Other pregame Sports details follow the same rule with matchup-and-time subtitles such as `SF @ PHI • 3:25pm`.

## Slip provider notice

```ts
type SlipNoticeTone = "warning" | "status";

type SlipProviderNoticeProps = {
  tone: SlipNoticeTone;
  title: string;
  body: string;
};
```

- One renderer for every message the slip raises. The slip and the Components-tab catalogue both go through it, so the catalogue cannot drift from the shipped treatment; only the copy is supplied per call, because live copy derives affected product verticals and leg context from the current selections.
- `warning` fills with `--color-warning-bg`, colours its whole message `--color-warning-content`, announces as `role="alert"`, and carries the Icon Library `WarningFill` mark. **The test is whether submission is blocked**, not whether the customer caused it: picks spanning product verticals, incompatible Crypto window shapes, picks that cannot be combined, an unavailable price, a suspended market, and a price change that has not been accepted. Sports picks spanning fixtures are valid and do not enter this warning path. Price acceptance uses the secondary treatment so the filled button stays reserved for the submit that follows it.
- One mark for the whole seven-warning family (updated 2026-08-27 after retiring the same-game-only restriction). Per-case glyphs were rejected because tint and copy already carry severity and resolution.
- `status` keeps the neutral surface with a primary-tone title and secondary-tone body, announces as `role="status"`, and carries no mark. **No slip message currently uses it.** A notice exists only while submission is blocked; once it is unblocked the notice is removed rather than restated in a calmer tone. Accepting a price change is the case that proved it — the button already flips to `Submit entry` and the payout row already carries the new figure, so a `New price accepted` card said the same thing a third time. The acceptance is announced through the visually hidden live region beside the button instead. The tone stays in the component for a future message that genuinely does not block.
- **One message at a time.** Several conditions can be true at once, but the slip shows only the highest-ranked; fixing it reveals the next. Stacking them asked the customer to hold several fixes at once, and the lower ones were usually moot — there is no point pricing a combo that is not yet a legal combo. The ranking, most blocking first, is composition → leg → price:
  1. `These picks can't be combined` — picks span product verticals and need separate entries
  2. `Choose one Crypto window type` — single-asset and multi-asset window shapes conflict
  3. `These picks can't be combined` — picks conflict inside one fixture
  4. `Market suspended` — one sports pick is holding up the rest; in Mentions this customer-facing title is `Temporarily unavailable`
  5. `These picks can’t be quoted together` — Sports provider returned a structured correlation reason; removal, not retry, resolves it
  6. `Price unavailable` — no price came back and no recognized permanent reason was supplied
  7. `Your price changed` — a price came back and needs accepting
- Correlation is initially Sports-only and must be mapped from a stable provider reason/code, never inferred by parsing provider prose. When the response includes implicated selection IDs, highlight those legs using the existing conflict treatment. If it supplies no IDs, show the notice without guessing which legs are implicated. Unknown failures fall through to `Price unavailable`.
- Copy is one line: the title carries the rule, the body carries the fix, and neither restates what the leg list above already shows. Never turn the valid fixture grouping into a warning or count (`picks from 2 games`). Phrase genuine conflicts for any number of picks as `Keep one and remove the rest`, not `Remove one to continue`, because three mutually exclusive picks need two removed.
- The mark sits outside the copy and centres against the whole message; it does not ride the title line.
- The warning treatment is the Deposit & Withdraw project's `.warn` callout at the slip's scale: `--color-warning-bg` fill, whole message in `--color-warning-content`, mark outside the copy — run at 12/16 with a 16px mark because the slip column is 320px wide, where the callout's 14/20 and 20px mark suit its 432px sheet. Keep the two in step if either moves.
- Suspension copy must not promise the market reopens.
- Customer-facing slip language is **Slip**, **pick**, **Entry amount**, and **Submit entry**. Do not surface the implementation names “trade ticket” or “leg.” A single selected Mention outcome is formatted as `Term • Yes/No` rather than as stacked label and side copy. Supporting pick values such as Yes/No use the shared 14px slip-row type rather than the 12px caption scale.

## Invite-count badge

```ts
type InviteCountProps = {
  count?: number | null;
  label: string;
};
```

- Normalize non-finite and negative values to hidden.
- Render only when `count > 0`.
- Do not render an empty container when hidden.
- The accessible name combines the destination label and count meaning.

## Account-panel copy row

```ts
type CopyRowProps = {
  label: string;
  displayValue: string;
  copyValue: string;
  copied: boolean;
  onCopy: () => void;
};
```

- The entire row is one keyboard, pointer, and touch copy target.
- Use the filled copy icon variant and announce successful copying without exposing the full address to analytics.
- Refer & Earn remains a separate destination and routes to the existing referrals page.

## Copy affordance

Use for account-address rows, multiplier/share chips, and any compact control that copies a market or entry.

```ts
type CopyAffordanceProps = {
  value: string;
  label: string;
  presentation: "row" | "chip" | "icon-only";
  onCopy: (value: string) => void;
};
```

- Use the filled copy icon consistently; do not mix outline and filled variants for the same action.
- The complete visible row or chip is the target when the design presents it as one control.
- Provide hover, focus-visible, pressed, copied, and failure states without changing the control's dimensions.
- Announce copy success or failure to assistive technology and do not place copied account data in analytics.

## Demo phase control

```ts
type DemoControlProps = {
  phase: number;
  section: "components" | "context" | "slips" | "portfolio" | "entries";
  auth?: AuthState;
  showSlipState?: boolean;
  showInviteState?: boolean;
  featuredContestSet?: "core" | "crypto" | "culture" | "crypto-culture" | "outcast-roster";
};
```

- Phase 0 contains universal foundations plus the dedicated shared Slip, My entries, and Portfolio audits; product components otherwise begin in their owning phase.
- Product phases expose `n.a Components` and `n.b In context` when both views are useful.
- `showSlipState` is true only when the current sports/league slip is visible and expanded.
- `showInviteState` is true only when the account panel is expanded.
- `featuredContestSet` is available only while the Phase 1 Contest surface is active and changes the prototype fixture set, not customer-facing navigation.
- The controller stays above customer scrims and is excluded from production builds and analytics.

## Recent winner card

```ts
type RecentWinnerCardProps = {
  winner: {
    kind: "market" | "contest";
    handle: string;
    when: string;
    gameId?: string;
    marketId?: string;
    result: string;
    picks?: string[];
    selectionIds?: string[];
    cryptoWindows?: Array<{
      label: string;
      picks: Partial<Record<"btc" | "eth" | "sol", "up" | "down">>;
    }>;
    stake: number;
    payout: number;
  };
  games: GameSummary[];
  onOpen?: () => void; // market entries with hidden picks only
};
```

- The all-Markets and league-lobby feeds filter to `kind: "market"`. Home may mix one representative `kind: "contest"` result into the same shared presentation.
- Components owns four top-level specimens: Winner card, Section preview, Winner detail modal, and Analytics & metrics. Section preview compares all supported market and contest families side by side using the production card renderers. Winner card switches between Market and Contest families; Single/Combo is a dependent Market control rather than a top-level tab.
- Market review exposes Sports, Mentions, Crypto, and Culture. Crypto single cards add BTC/ETH/SOL/Multi-asset and Culture single cards add Yes / No or Multi-selection. Contest review exposes Roster, Survivor, Classic lineups, Crypto Twitter, and Crypto Dailies; Outcast is unsupported.
- `SportsWinnerCard` is the shared card renderer. `WinnerCryptoChips` converts shipping Crypto activity windows into compact `BTC ▲ • {range}` / `ETH ▼ • {range}` selections and never invents price-target markets.
- `WinnerEntryModal` derives the multiplier from payout/stake, places Multiplier and Payout immediately under the title, and omits the old bottom stake/payout block. Desktop uses a transparent 44×44px X target labelled **Close full entry**; the mobile bottom sheet omits the X and uses the shared drag-to-dismiss handle.
- Sports fixtures carry `selectionIds`. Recent-winner cards resolve those IDs through the shared selection map and show the exact winning picks as chips, so a combo never stops at a generic `2 pick combo` label. The modal uses the same IDs to render `SportsSettledPickRow`, the detailed identity/market/line/result row shared with settled My Entries and Portfolio. Long combos scroll inside the modal without truncating the source list. Generic Mention/Crypto fallbacks retain their phrase or window/asset/direction copy.
- The nine-leg Sports fixture uses the customer title **9 pick combo**.
- Sports uses one compact league glyph while the header supplies the full matchup. Mentions uses company identity, Crypto uses asset or Multi-asset artwork, Culture uses market artwork, and Contest uses its medallion without a backing circle.
- Contest cards never repeat rank. Roster puts total points in the subheader; Survivor uses the concise completion summary; Classic lineups and Crypto Twitter use normalized chips plus written `of` accuracy copy; Crypto Dailies shows prediction/final/difference without a redundant `Closest prediction` heading.
- Phase 4 adds the settled Bieber binary Culture fixture and the multi-selection awards fixture to the shared data set. Both become customer-visible when Recent Winners launches in Phase 7. An open Culture market may omit an unknowable date; the winner may show the factual date once the event has resolved.
- Use normalized dark surfaces without internal hairline dividers.
- Build in Phase 7 for reuse on Markets and the existing Home Lobby, before Social in Phase 12 and Search in Phase 15.

## Player search destination

```ts
type PlayerSearchDestinationProps = {
  player: {
    id: string;
    name: string;
    team: string;
    position: string;
    injuryStatus?: string;
  };
  nextMatchup?: MatchupHeaderProps;
  propGroups: Array<{
    stat: string;
    selections: MarketSelectionProps[];
  }>;
  alternatives?: Array<{ label: string; destination: string }>;
};
```

- Phase 20 player results open this destination instead of a generic market row.
- Show every currently open prop and all available thresholds for the player.
- Keep the next matchup and injury or availability status visible even when no prop is playable.
- Out, unavailable, or game-less states explain why and offer relevant alternatives instead of ending the flow.
- Search-row metadata never combines the generic health label **Available** with `0 available options`. Healthy rows with inventory report their open-option count; zero inventory reads **No open options**. Questionable and Out rows use one warning-color status, omit medical detail and market counts, and expose no active props.

## Upstream Deposit Match

Do not define or fork a new Deposit Match API here. The component is imported from the upstream project and treated as opaque product UI. This project may provide placement/container props only.
