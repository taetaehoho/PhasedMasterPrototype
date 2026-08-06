# Shared component contracts

These contracts describe behavior and ownership. Names are illustrative; engineering may map them to the existing component system without duplicating working components.

## State conventions

```ts
type AsyncState = "idle" | "loading" | "ready" | "empty" | "error";
type InteractionState = "default" | "hover" | "focus" | "pressed" | "selected" | "disabled" | "locked";
type GameState = "pregame" | "live" | "final";
type AuthState = "logged-in" | "logged-out";
type EntryState = "none" | "placed";
```

Every selectable component must expose a visible focus state, a programmatic selected/pressed state, disabled reasoning when relevant, and reduced-motion behavior.

## Section header

```ts
type SectionHeaderProps = {
  id: string;
  title: string;
  action?: { label: string; onActivate: () => void };
};
```

- Use 24px Steradian for product section headings.
- Directional actions move the arrow slightly on hover/focus without elevation.
- The full row may be clickable only when it has one unambiguous destination.

## Topic icon

```ts
type TopicIconProps = {
  topic: "nfl" | "nba" | "nhl" | "crypto" | "culture" | "politics" | "mentions" | "profile";
  size?: "sm" | "md";
  tone?: "secondary" | "brand" | "identity";
};
```

- Use semantic, non-star icons for topics.
- Topic icons use the secondary icon tone unless the icon is identity imagery such as a user avatar.
- Crypto must use a recognizable crypto/Bitcoin glyph, not a blank circle.
- Search, lobby cards, and topic filters share the same mapping.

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
- Suspended selectors use the darker disabled system surface. Locked is not a selector state (decision 2026-08-04): slip conflicts surface in the slip's cannot-combine flow, not on the buttons.
- A suspended selector replaces its label and multiplier with the Icon Library `LockSimple` mark at 16px in `text/disabled` (decision 2026-08-04). It is a lock, not a close, cross, or check-circle glyph. `suspendedReason` carries the reason through `title` and `aria-label`, and through visually hidden text where the selector has no other label.
- The lock applies wherever a selector is suspended: matchup market cells, player prop buttons, and L5 milestone rails all use the same mark.
- `repricing` and `submitting` show their spinner inside the submit button rather than in a provider-state card (decision 2026-08-04). `aria-busy` does not announce, so both states also render a visually hidden `role="status" aria-live="polite"` region next to the button, keeping the polite announcement the lifecycle contract requires.
- Do not use accent green as a generic probability/price color.
- Entire selector is clickable when available.
- Hover, focus, pressed, and selected treatment covers the full selector surface, not only its text or icon.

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
- Subtitle format is `POSITION • STAT`. The jersey number is opt-in: `POSITION • #JERSEY • STAT` renders only while the Jersey numbers demo control is set to Show, which is not the default.
- The primary list contains one prop per player.
- Milestones are horizontally scrollable with sufficiently wide left/right feathering when clipped.

## Matchup header

```ts
type MatchupHeaderProps = {
  gameState: GameState;
  teams: [TeamSummary, TeamSummary];
  schedule?: string;
  score?: [number, number];
  clock?: string;
  period?: string;
  coverage?: string;
  weather?: { temperature: string; icon: string };
};
```

- Pregame future schedule uses date and time on one line; same-day uses time only.
- Live score is inline with team identity and game clock.
- Hide the Matchup stats trigger in live state.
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
- Desktop sidebar, floating drawer, and mobile sheet use the same state contract.
- Leg removal follows the input: pointer surfaces keep the inline remove control, touch surfaces use swipe-to-delete (tap or swipe reveals the trash, a second tap confirms, and revealing one leg closes any other). The two are never rendered together.
- The minimized desktop launcher is a count badge and a multiplier only — no spelled-out count beside the badge, no caret, no payout figure.
- Provider exceptions preserve selections and explain recovery.
- Price changes require explicit acknowledgment before submission.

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
  view?: "components" | "context";
  auth?: AuthState;
  showSlipState?: boolean;
  showInviteState?: boolean;
  featuredContestSet?: "core" | "crypto" | "culture" | "crypto-culture" | "outcast-roster";
};
```

- Phase 0 contains only universal foundations; product components begin in their owning phase.
- Product phases expose `n.a Components` and `n.b In context` when both views are useful.
- `showSlipState` is true only when the NFL slip is visible and expanded.
- `showInviteState` is true only when the account panel is expanded.
- `featuredContestSet` is available only while the Phase 1 Contest surface is active and changes the prototype fixture set, not customer-facing navigation.
- The controller stays above customer scrims and is excluded from production builds and analytics.

## Recent winner card

```ts
type RecentWinnerCardProps = {
  user: UserSummary;
  kind: "market" | "contest";
  context: string;
  picks?: string[];
  stake: number;
  payout: number;
};
```

- Markets filters to `kind: "market"`.
- Home may show the configured mix when it launches.
- Use normalized dark surfaces without internal hairline dividers.
- Build in Phase 5 for reuse by Home in Phase 6, before Social in Phase 9 and Search in Phase 12.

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

- Phase 13 player results open this destination instead of a generic market row.
- Show every currently open prop and all available thresholds for the player.
- Keep the next matchup and injury or availability status visible even when no prop is playable.
- Out, unavailable, or game-less states explain why and offer relevant alternatives instead of ending the flow.

## Upstream Deposit Match

Do not define or fork a new Deposit Match API here. The component is imported from the upstream project and treated as opaque product UI. This project may provide placement/container props only.
