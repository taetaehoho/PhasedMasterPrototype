# Market context scenario contract

Phase 14 adds market-specific context as a follow-up to the Phase 13 activity feed, immediately after the outcome list on eligible market-detail pages. The default is two opposing X posts in a deterministic authored order. Longshot renders the post anatomy itself so the cards use the product’s dark surfaces, typography, spacing, radii, focus treatment, and responsive rules without card outlines; live X embeds and their white iframe chrome are not used.

## Content contract

- Every take has a stable ID, stance, exact author display name, handle, date, faithful post text, canonical X source URL, source-health state, review date, and optional verified profile artwork.
- Media is optional per take. Supported media is a single 16:9 image, an inline video with a supplied playback URL and required caption track, or a video-poster preview that sends playback to the canonical X source. Media always carries meaningful alternative text; video previews may add a duration.
- Binary markets map both takes to the binary outcome.
- Multi-outcome markets list the exact outcome IDs each take informs. A take must not visually imply relevance to unrelated rows.
- Two opposing takes are the normal publish requirement. One take is an exception-only fallback for a missing credible opposing source or a time-constrained launch; the market must store an explicit fallback reason, the section then says **Current evidence**, and it must not imply balance.
- Zero sourced takes suppresses the complete section. In production, fabricated attribution, a dead source URL, or copy presented as a quotation without a source fails acceptance. Named component-review accounts are synthetic fixtures used only to exercise the presentation contract.
- Source text remains faithful to the linked post. Longshot may trim a trailing link or surrounding thread context for length but must not rewrite, sanitize, or strengthen language while presenting it under the source identity. Editorial interpretation belongs outside the tweet anatomy and must be labelled **Longshot summary**.
- Production data is fail-closed. A malformed or duplicate source URL, same-side pair, unknown outcome ID, missing review metadata, uncaptioned inline video, or unexplained one-source state suppresses the section rather than publishing ambiguous attribution.
- The current authored pilot inventory is `more-ai-model-release`. Other markets remain ineligible until Content Operations supplies and reviews their own source pair; component fixtures demonstrate additional shapes but do not create production coverage.

## Presentation contract

- The section heading is **What people are saying**.
- A supporting line says **Selected public commentary; not comprehensive** and records the latest review date. The one-source state replaces the disclosure with **Current evidence** while retaining the review date.
- Desktop and tablet use two equal-width columns while at least 721px is available. Phone stacks the cards in the market’s deterministic authored order. The order never changes by viewer or prediction selection. Cards keep their natural height so a text-only post does not grow an artificial blank media area beside a post with media.
- Each card retains recognizable tweet anatomy: avatar, display name, handle, date, post text, X mark, and **View on X ↗**.
- Opposing stance remains structured metadata and accessible context, but no colored **Case for Yes/No** header is rendered above either card.
- Outcome chips appear only when needed to disambiguate a multi-outcome market; binary cards omit them even though their takes retain source-data outcome IDs.
- Optional media stays inside the dark Longshot card. Images crop to a consistent 16:9 frame; video posters use a restrained play affordance and duration badge; supplied video files use native controls, `preload="metadata"`, and a default caption track rather than autoplay. A failed image or avatar falls back without leaving a broken or empty media frame.
- Text-only, image, and video cards use the same content order and source-link treatment. Missing media never leaves a placeholder or reserved blank space.
- The complete source link has a visible keyboard focus ring and an accessible name that identifies the author and X destination.
- Cards use design-system tokens and never introduce a white embed surface, third-party script, or page-width iframe.

The authored pilot stores reviewed prototype snapshots of the public profile artwork for [Adam Stirling](https://x.com/Adam_Stirling) and [Martin Shkreli](https://x.com/MartinShkreli). Production must hydrate and refresh X identity/media through an approved X integration and comply with X display requirements; the local snapshots are handoff evidence, not a permanent synchronization strategy.

## Component review and acceptance

Phase 14 Components contains three clearly synthetic presentation specimens: a binary two-sided market with an image/text-only pair, the Ox Alpha multi-outcome example with explicit outcome mapping and a video preview, and the one-source fallback. They test presentation only and never enter production source validation. In Context opens the authored pilot Culture market whose cards link to individual public X posts rather than account profiles. Review desktop, 768px, and 390px widths; text-only/image/video combinations, long post copy, long outcome labels, missing avatars, keyboard focus, malformed or duplicate URLs, unavailable sources, and deleted-source recovery remain required production QA.
