# Market context scenario contract

Phase 14 adds market-specific context as a follow-up to the Phase 13 activity feed. This file and the Phase 14 **In context** market-detail pages are normative. If a component specimen, screenshot, or another handoff document disagrees, this file and In context win. Components must mount the same shipping `MarketContextTakes`, `MarketResolutionContext`, `MarketContextTweet`, and `MarketContextMedia` renderers; they are not a parallel implementation.

On desktop and tablet, context appears immediately after the outcome list on eligible market-detail pages. On phone it belongs in the **Info** tab and never extends the **Picks** tab. The default is two opposing X posts in a deterministic authored order. Longshot renders the post anatomy itself so the cards use the product’s dark surfaces, typography, spacing, radii, focus treatment, and responsive rules without card outlines; live X embeds and their white iframe chrome are not used.

Component-review fixtures use the same customer-facing rules and context language as product routes. Internal labels such as `Synthetic component-review content` or `Component-review fixture only` must never render in a review surface.

## Change boundary

### New

- **What people are saying** for eligible open Culture markets.
- **Current evidence** as the explicit one-source exception and complete suppression when no source is valid.
- **What happened** authoritative evidence for resolved single- and multi-question markets.
- Validation that maps every source and evidence post to exact outcome IDs.

### Reuse existing

- The market-detail outcome list and mobile **Info** placement.
- `UnifiedTabs` keyboard behavior, underline, and 44px mobile targets.
- **Final result** as the sole settlement summary.
- Shared dark surfaces, typography, spacing, radii, focus treatment, X mark, and external-link behavior.
- `MarketContextTweet` and `MarketContextMedia` for both open and resolved cards.

Do not copy these into a Phase 14-only version. A shared defect is fixed in its owning renderer so Components and In context update together.

### Unchanged

- **Picks** contains only outcome controls on mobile.
- Phase 13 Activity and Chat behavior.
- Market selection, slip, and entry submission.
- Rules and the existing resolution-source path.
- Source text remains faithful. V1 adds no editorial **Longshot summary**.

### Out of scope

- Live X embeds, third-party scripts, or white iframe chrome.
- Editorial rewriting, balance scoring, or source-curation tooling.
- Settlement logic or probability-derived results.
- Context for markets without reviewed authored sources.

## State and acceptance contract

| State | Trigger | Required behavior | Done means |
| --- | --- | --- | --- |
| Open, both sides, text only | Two reviewed opposing sources pass validation | Show **What people are saying** with one Yes and one No source in authored order; use natural-height borderless dark cards and no media placeholder. | Both faithful posts, identities, dates, and source links remain readable with stance in accessible metadata, no visible **Case for Yes/No** header, no outline, no same-side substitution, and no private data. |
| Open, both sides, with media | A take includes a reviewed image, captioned inline video, or video poster | Keep media inside the native card; images use 16:9, inline video has controls and captions, and posters open the canonical X post. | Media introduces no white embed, autoplay, uncaptained playback, overlap, or reserved blank frame beside text-only content. |
| Open, one-source fallback | Exactly one credible source remains and an authored fallback reason exists | Show one card under **Current evidence** without inventing opposition or implying balance. | The exception has one valid source and reason; two same-side posts and missing-evidence-as-No are rejected. |
| Zero valid sources | No source passes validation, or one source lacks a fallback reason | Remove the complete section and reclaim its space. | No heading, empty card, error shell, synthetic attribution, or reserved gap remains. |
| Loading | Context is fetched separately and has not resolved | Keep Picks and the rest of Info usable; reserve only the expected context footprint and announce loading once. | Loading never blocks outcomes, Activity, Chat, or other Info content and never presents fixture content as live data. |
| Source or media failure | A URL is malformed, duplicated, contradictory, unavailable, or media fails | Fail publishability closed. A failed image or avatar falls back; invalid open context suppresses. Resolved pages keep the existing resolution-source path without fabricated tweet evidence. | No broken frame, dead source card, contradictory result, or uncaptained video reaches the customer. |
| Long content or missing avatar | Copy, identity, or outcome mapping wraps, or artwork is absent | Allow natural-height wrapping, preserve deterministic order, and use the author initial when an avatar is absent. | Content is readable at 1512px, 768px, and 390px with no clipping, overlap, artificial blank height, or horizontal overflow. |
| Resolved, single question | One question has an explicit settled side and one valid authoritative source | Keep **Final result** as the only result summary, replace commentary with **What happened**, and remove pre-resolution takes. | The result is never probability-derived, evidence matches the settled side, and no **Before resolution** or opinion cards remain. |
| Resolved, multi-question | Every settled question has an explicit side and complete evidence | Map each post only to what it proves; support mixed Yes/No and mixed text/image/captioned-video evidence. | Every settled question is covered exactly, duplicates and contradictions fail closed, and the evidence grid stacks without loss. |
| Signed out | The market and context are public | Render the same validated sources, links, and media without account data. | Signed-out viewers receive the same public evidence and no fabricated account or private-entry state. |
| Reduced motion | `prefers-reduced-motion` is enabled | Remove nonessential card and preview motion while preserving native controls and source access. | No information, focus treatment, or destination depends on animation. |

Every state above must be directly reviewable or reproducible at 1512px, 768px, and 390px before handoff.

## Content contract

- Every take has a stable ID, stance, exact author display name, handle, date, faithful post text, canonical X source URL, source-health state, review date, and optional verified profile artwork.
- Media is optional per take. Supported media is a single 16:9 image, an inline video with a supplied playback URL and required caption track, or a video-poster preview that sends playback to the canonical X source. Media always carries meaningful alternative text; video previews may add a duration.
- Binary markets map both takes to the binary outcome.
- Multi-outcome markets list the exact outcome IDs each take informs. A take must not visually imply relevance to unrelated rows.
- Two opposing takes are preferred when credible arguments genuinely exist on both sides. One take is the less-ideal fallback when no credible opposing argument can be sourced or launch timing prevents a responsible pair; the market must store an explicit fallback reason, the section then says **Current evidence**, and it must not imply balance. Never manufacture an opposing argument, treat missing evidence as evidence for No, or substitute two same-side posts merely to fill the layout.
- Zero sourced takes suppresses the complete section. In production, fabricated attribution, a dead source URL, or copy presented as a quotation without a source fails acceptance. Named component-review accounts are synthetic fixtures used only to exercise the presentation contract.
- Source text remains faithful to the linked post. Longshot may trim a trailing link or surrounding thread context for length but must not rewrite, sanitize, or strengthen language while presenting it under the source identity. V1 does not add editorial interpretation or a **Longshot summary** to source cards. A clearly attributed summary outside the tweet anatomy may be considered in a future version if user research shows it adds value without distorting the source.
- Production data is fail-closed. A malformed or duplicate source URL, same-side pair, unknown outcome ID, missing review metadata, uncaptioned inline video, or unexplained one-source state suppresses the section rather than publishing ambiguous attribution.
- The current authored pilot inventory is `more-ai-model-release`. Other markets remain ineligible until Content Operations supplies and reviews their own source pair; component fixtures demonstrate additional shapes but do not create production coverage.
- A resolved market may add one `resolutionEvidence` post or an array of evidence posts. Each must come from an authoritative first-party or declared resolution source, map only to the outcome(s) it proves, retain an exact publication timestamp, and pass the same direct-post, identity, source-health, media-caption, and review-date checks as open-market takes. Every explicitly settled question must have evidence coverage.
- Every evidence-linked outcome requires an explicit `settledSide`; current probability must never infer the official result. The evidence stance must match that settled side.
- Resolution evidence fails closed when its source is unavailable, its handle does not match its direct X URL, it duplicates a pre-resolution take or another evidence post, contradicts the explicit settled side, maps to an unknown outcome, leaves a settled question uncovered, lacks publication/review metadata, or its publication date falls after its recorded review date. If no qualifying post exists, the resolved page keeps the official resolution-source link and does not manufacture tweet-shaped evidence.
- Every In Context market uses customer-facing resolution criteria in the Rules tab. Internal fixture or component-review labels must never appear in the product view. Multi-question examples explain the deadline and qualifying condition for each question independently.

## Presentation contract

- The section heading is **What people are saying**.
- On phone, the section is the first content in **Info**. **Picks** contains only the outcome controls. Desktop and tablet retain the section directly after the outcomes in the main page flow.
- A supporting line says **Selected public commentary; not comprehensive** and records the latest review date. The one-source state replaces the disclosure with **Current evidence** while retaining the review date.
- Desktop and tablet use two equal-width columns while at least 721px is available. Phone stacks the cards in the market’s deterministic authored order. The order never changes by viewer or prediction selection. Cards keep their natural height so a text-only post does not grow an artificial blank media area beside a post with media.
- Each card retains recognizable tweet anatomy: avatar, display name, handle, date, post text, X mark, and **View on X ↗**.
- Opposing stance remains structured metadata and accessible context, but no visible **Case for Yes/No** header is rendered above either card. Color is never the sole stance signal.
- Outcome chips appear only when needed to disambiguate a multi-outcome market; binary cards omit them even though their takes retain source-data outcome IDs.
- Optional media stays inside the dark Longshot card. Images crop to a consistent 16:9 frame; video posters use a restrained play affordance and duration badge; supplied video files use native controls, `preload="metadata"`, and a default caption track rather than autoplay. A failed image or avatar falls back without leaving a broken or empty media frame.
- Text-only, image, and video cards use the same content order and source-link treatment. Missing media never leaves a placeholder or reserved blank space.
- The complete source link has no persistent underline. It uses the design system's subdued-to-primary color change on hover, plus a visible keyboard focus ring and an accessible name that identifies the author and X destination.
- Cards use design-system tokens and never introduce a white embed surface, third-party script, or page-width iframe.

## Action and destination contract

| Control | Destination | Availability | Done means |
| --- | --- | --- | --- |
| Info tab | In-place mobile Info tabpanel for the current market | Mobile market detail | **What people are saying** or **What happened** is the first eligible Info section and never appears in Picks. |
| Picks tab | In-place mobile Picks tabpanel | Mobile market detail | Picks contains outcome controls only and Phase 14 adds no context content there. |
| View on X | The authored canonical direct-post `sourceUrl` in a new tab | Every rendered source or evidence card | The accessible name identifies the author and X destination, focus is visible, and no profile or search URL is substituted. |
| Video poster | The same authored canonical X post in a new tab | Video without an approved inline playback source | The poster and View on X resolve to the same post; the poster’s accessible name identifies its media and author. |
| Inline video controls | No navigation; control approved media in place | Only with a playback source and caption track | Video does not autoplay, uses native controls, preloads metadata only, and exposes captions by default. |
| Outcome mapping chip | No destination; display-only disambiguation | Multi-outcome sources only | Binary cards omit chips and multi-outcome chips name only mapped outcomes without becoming buttons. |

## Resolved presentation

- Resolved markets replace **What people are saying** with **What happened**.
- The public social rail retains its **Activity** tab label after resolution, stops accepting simulated live updates, and lists only entries whose complete set of picks matches the settled results. Winner rows retain the same profile and pick anatomy as the open feed, while their sentence changes to the Crypto pattern: `won [payout] on a [single or multi-pick] entry`. The market header owns the settlement date, so resolved Activity rows do not repeat it.
- The existing **Final result** section is the sole settlement summary. It places each market-question headline first, followed by static subdued `Resolved Yes` or `Resolved No` text and the resolution date. The result is plain text, not a chip or pill, and uses no turquoise/orange text, outlines, all-caps type, or side-colored rails. **What happened** does not repeat the questions, settled sides, or resolution date; it begins directly with the authoritative evidence posts.
- Resolution evidence keeps the same standard dark, borderless X-card surface and optional image/captioned-video behavior as an open-market take. It does not introduce a separate raised surface color.
- Its accessible name identifies it as **Resolution evidence**, never as a Case for Yes/No opinion.
- Pre-resolution opinion takes are removed from the customer-facing page after settlement. Resolved pages contain the final result and authoritative resolution evidence only; they do not render a **Before resolution** disclosure or historical commentary cards.

The authored pilot stores reviewed prototype snapshots of the public profile artwork for [Adam Stirling](https://x.com/Adam_Stirling), [Martin Shkreli](https://x.com/MartinShkreli), and the resolved-state fixture’s [Anthropic](https://x.com/AnthropicAI) evidence post. Production must hydrate and refresh X identity/media through an approved X integration and comply with X display requirements; the local snapshots are handoff evidence, not a permanent synchronization strategy.

## Component review and acceptance

Phase 14 Components contains five presentation specimens: a binary two-sided market, the Ox Alpha multi-outcome example with explicit outcome mapping, the one-source fallback, a resolved 2026 Claude Sonnet 5 example, and a mixed-outcome multi-question resolution example. The binary specimen is the exhaustive state harness: `component=1&componentState=open-text|open-media|one-source|zero-source|loading|source-media-failure|long-missing-avatar|resolved-single|resolved-multi|signed-out|reduced-motion` restores each of the eleven required states in a copied review URL. Every state mounts the same validated shipping renderer; Components has no fixture-only validation bypass. The multi-question fixture pairs the official [Claude Sonnet 5 launch post](https://x.com/claudeai/status/2072017450611142835) with Anthropic’s official [Claude Fable 5 restoration-timing post](https://x.com/AnthropicAI/status/2072106151890809341); each tweet-shaped card labels only the question it proves, and the evidence grid remains two columns at 768px before stacking at 720px and below. In Context exposes **Open / Resolved / Multi-question resolved**; `marketState=resolved` keeps the single-question scenario and `marketState=resolved-multi` switches the complete detail page to the mixed-result scenario. Review 1512px, 768px, and 390px widths; text-only/image/captioned-video combinations, long post copy, long outcome labels, missing avatars, keyboard focus, malformed or duplicate URLs, unavailable sources, deleted-source recovery, complete resolved evidence coverage, and the confirmed absence of pre-resolution history remain required QA.

The Phase 14 In Context demo controls expose **Context media · Text only / With media** and **Context sources · Both sides / One source** for the open market. **With media** adds one representative image inside the native dark Longshot source card; it does not load a white third-party X embed. **One source** demonstrates the explicit less-ideal fallback without inventing false balance. The media toggle is independent of **Selection artwork**, which controls outcome-row thumbnails.

### Acceptance smoke test

1. Done means Components and In context render the same `MarketContextTakes` family and cannot drift independently.
2. Done means all eleven required states are reviewable at 1512px, 768px, and 390px.
3. Done means every rendered control follows the destination table and every source URL is an authored direct X post.
4. Done means open context uses one credible Yes and one credible No source, uses one-source fallback only with a reason, and suppresses when no valid source remains.
5. Done means resolved context derives from explicit settled sides, covers every settled question, and contains no pre-resolution opinion history.
6. Done means source deletion, media failure, missing avatars, long copy, duplicate URLs, contradictions, and uncaptioned video resolve through the documented fail-closed behavior.
7. Done means mobile places context first in Info and keeps Picks limited to outcome controls.
8. Handoff readiness requires passing viewport evidence and resolving or ticketing every open question. Those gates are satisfied for Phase 14; Complete additionally requires engineering-build visual QA and accessibility evidence.

### Source precedence and reconciliation

1. This contract and the Phase 14 In context renderers are authoritative.
2. Components uses those renderers and documents their states, media, validation, destinations, and responsive behavior.
3. Design-system tokens win unless this contract names an approved exception.
4. Screenshots are evidence, not a replacement for state and interaction rules.
5. A QA-discovered rule is added here or ticketed before the phase advances. Prototype, readable contract, executable checks, and QA evidence update together.
