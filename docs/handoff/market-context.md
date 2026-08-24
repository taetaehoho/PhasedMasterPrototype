# Market context scenario contract

Phase 14 adds market-specific context as a follow-up to the Phase 13 activity feed. On desktop and tablet it appears immediately after the outcome list on eligible market-detail pages; on phone it belongs in the **Info** tab and never extends the **Picks** tab. The default is two opposing X posts in a deterministic authored order. Longshot renders the post anatomy itself so the cards use the product’s dark surfaces, typography, spacing, radii, focus treatment, and responsive rules without card outlines; live X embeds and their white iframe chrome are not used.

Component-review fixtures use the same customer-facing rules and context language as product routes. Internal labels such as `Synthetic component-review content` or `Component-review fixture only` must never render in a review surface.

## Content contract

- Every take has a stable ID, stance, exact author display name, handle, date, faithful post text, canonical X source URL, source-health state, review date, and optional verified profile artwork.
- Media is optional per take. Supported media is a single 16:9 image, an inline video with a supplied playback URL and required caption track, or a video-poster preview that sends playback to the canonical X source. Media always carries meaningful alternative text; video previews may add a duration.
- Binary markets map both takes to the binary outcome.
- Multi-outcome markets list the exact outcome IDs each take informs. A take must not visually imply relevance to unrelated rows.
- Two opposing takes are the normal publish requirement. One take is an exception-only fallback for a missing credible opposing source or a time-constrained launch; the market must store an explicit fallback reason, the section then says **Current evidence**, and it must not imply balance.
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
- Opposing stance remains structured metadata and accessible context, but no colored **Case for Yes/No** header is rendered above either card.
- Outcome chips appear only when needed to disambiguate a multi-outcome market; binary cards omit them even though their takes retain source-data outcome IDs.
- Optional media stays inside the dark Longshot card. Images crop to a consistent 16:9 frame; video posters use a restrained play affordance and duration badge; supplied video files use native controls, `preload="metadata"`, and a default caption track rather than autoplay. A failed image or avatar falls back without leaving a broken or empty media frame.
- Text-only, image, and video cards use the same content order and source-link treatment. Missing media never leaves a placeholder or reserved blank space.
- The complete source link has no persistent underline. It uses the design system's subdued-to-primary color change on hover, plus a visible keyboard focus ring and an accessible name that identifies the author and X destination.
- Cards use design-system tokens and never introduce a white embed surface, third-party script, or page-width iframe.

## Resolved presentation

- Resolved markets replace **What people are saying** with **What happened**.
- The public social rail retains its **Activity** tab label after resolution, stops accepting simulated live updates, and lists only entries whose complete set of picks matches the settled results. Winner rows retain the same profile and pick anatomy as the open feed, while their sentence changes to the Crypto pattern: `won [payout] on a [single or multi-pick] entry`. The market header owns the settlement date, so resolved Activity rows do not repeat it.
- The existing **Final result** section is the sole settlement summary. It places each market-question headline first, followed by static subdued `Resolved Yes` or `Resolved No` text and the resolution date. The result is plain text, not a chip or pill, and uses no turquoise/orange text, outlines, all-caps type, or side-colored rails. **What happened** does not repeat the questions, settled sides, or resolution date; it begins directly with the authoritative evidence posts.
- Resolution evidence keeps the same standard dark, borderless X-card surface and optional image/captioned-video behavior as an open-market take. It does not introduce a separate raised surface color.
- Its accessible name identifies it as **Resolution evidence**, never as a Case for Yes/No opinion.
- Pre-resolution opinion takes are removed from the customer-facing page after settlement. Resolved pages contain the final result and authoritative resolution evidence only; they do not render a **Before resolution** disclosure or historical commentary cards.

The authored pilot stores reviewed prototype snapshots of the public profile artwork for [Adam Stirling](https://x.com/Adam_Stirling), [Martin Shkreli](https://x.com/MartinShkreli), and the resolved-state fixture’s [Anthropic](https://x.com/AnthropicAI) evidence post. Production must hydrate and refresh X identity/media through an approved X integration and comply with X display requirements; the local snapshots are handoff evidence, not a permanent synchronization strategy.

## Component review and acceptance

Phase 14 Components contains five presentation specimens: a binary two-sided market with an image/text-only pair, the Ox Alpha multi-outcome example with explicit outcome mapping and a video preview, the one-source fallback, a resolved 2026 Claude Sonnet 5 example, and a mixed-outcome multi-question resolution example. The multi-question fixture pairs the official [Claude Sonnet 5 launch post](https://x.com/claudeai/status/2072017450611142835) with Anthropic’s official [Claude Fable 5 restoration-timing post](https://x.com/AnthropicAI/status/2072106151890809341); each tweet-shaped card labels only the question it proves, and the image/text-only pair becomes a two-column evidence grid that stacks at 720px and below. In Context exposes **Open / Resolved / Multi-question resolved**; `marketState=resolved` keeps the single-question scenario and `marketState=resolved-multi` switches the complete detail page to the mixed-result scenario. Review desktop, 768px, and 390px widths; text-only/image/video combinations, long post copy, long outcome labels, missing avatars, keyboard focus, malformed or duplicate URLs, unavailable sources, deleted-source recovery, complete resolved evidence coverage, and collapsed historical takes remain required production QA.

The Phase 14 In Context demo controls expose **Context media · Text only / With media** for the open market. **With media** adds one representative image inside the native dark Longshot source card; it does not load a white third-party X embed. The toggle is independent of **Selection artwork**, which controls outcome-row thumbnails.
