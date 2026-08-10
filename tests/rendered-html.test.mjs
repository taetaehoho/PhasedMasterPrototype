import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function sliceBetween(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing start marker: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end marker after: ${start}`);
  return source.slice(startIndex, endIndex);
}

function sliceTopLevelFunction(source, name) {
  const marker = `function ${name}`;
  const startIndex = source.indexOf(marker);
  assert.ok(startIndex >= 0, `Missing function: ${name}`);
  const nextFunctionIndex = source.indexOf("\nfunction ", startIndex + marker.length);
  return source.slice(startIndex, nextFunctionIndex > startIndex ? nextFunctionIndex : source.length);
}

function portfolioCardSource(source, key) {
  const panelHook = source.indexOf(`data-panel="${key}"`);
  const specimenHook = source.indexOf(`data-specimen="${key}"`);
  const hook = panelHook >= 0 ? panelHook : specimenHook;
  assert.ok(hook >= 0, `Missing Portfolio card source hook: ${key}`);
  const start = source.lastIndexOf('<div class="card ', hook);
  const end = source.indexOf('\n    <div class="card ', hook + 1);
  assert.ok(start >= 0, `Missing Portfolio card start: ${key}`);
  return source.slice(start, end > start ? end : source.length);
}

function portfolioTemplateSource(source, key) {
  const quotedMarker = `'${key}':{`;
  const bareMarker = `\n  ${key}:{`;
  const quotedStart = source.indexOf(quotedMarker);
  const bareStart = source.indexOf(bareMarker);
  const start = quotedStart >= 0 ? quotedStart : (bareStart >= 0 ? bareStart + 3 : -1);
  assert.ok(start >= 0, `Missing Portfolio detail template: ${key}`);
  const next = source.slice(start + 1).match(/\n  (?:'[^']+'|[A-Za-z_$][\w$]*):\{/);
  const end = next ? start + 1 + next.index : source.length;
  return source.slice(start, end > start ? end : source.length);
}

test("Mention slip specimen uses a phrase outcome, not a count threshold", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseSlipSpecimen", "function PhaseSearchRowsSpecimen");

  assert.match(specimen, /id === "earnings-datadog-terms"/);
  assert.match(specimen, /contract\.id === "ddog-bits"/);
  assert.doesNotMatch(specimen, /earnings-conoco-buyback/);
  assert.match(css, /\.phaseActualComponent--trade-ticket \.slip \{ min-height: 0; \}/);
});

test("Mention slips use Add more selections only as a one-pick nudge", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const ticket = sliceBetween(page, "function MarketSlip", "function propCategoryFor");

  assert.match(ticket, /canAddMore && legs\.length === 1 && <button className="emptySlipAdd tradeTicket__addMore"/);
});

test("slip secondary pick values use the shared readable 14px row type", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.slipLeg > span small \{[^}]*font-size: var\(--type-desktop-default-sm-font-size\); line-height: 18px;/);
});

test("mobile prop-surface control uses destination-specific canonical icons", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const arrowsIcon = await readFile(new URL("../public/assets/icons/longshot-icon-ArrowsDownUp.svg", import.meta.url), "utf8");
  const fadersIcon = await readFile(new URL("../public/assets/icons/longshot-icon-FadersHorizontal.svg", import.meta.url), "utf8");
  const toggle = sliceBetween(page, "function PropSurfaceIconToggle", "function GiftIcon");

  assert.match(toggle, /const icon = twoSided \? "FadersHorizontal" : "ArrowsDownUp"/);
  assert.match(toggle, /propSurfaceIconToggle__glyph--milestones/);
  assert.match(toggle, /propSurfaceIconToggle__glyph--higherLower/);
  assert.match(toggle, /<LibraryIcon name=\{icon\} className=\{iconClassName\}/);
  assert.match(css, /\.propSurfaceIconToggle__glyph--milestones \{ width: 20px; height: 20px; \}/);
  assert.match(css, /\.marketListControls > \.propSurfaceIconToggle \.propSurfaceIconToggle__glyph--milestones \{\s*width: 20px;\s*height: 20px;/);
  assert.match(css, /\.propSurfaceIconToggle__glyph--higherLower \{ width: 22px; height: 22px; \}/);
  assert.doesNotMatch(css, /\.marketListControls > \.propSurfaceIconToggle\[aria-pressed="true"\]/);
  assert.match(arrowsIcon, /viewBox="0 0 22\.0016 22\.0016"/);
  assert.match(fadersIcon, /viewBox="0 0 32 32"/);
});

test("alternate-line arrows use the darker neutral icon treatment", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.altLineStepper > button \{[^}]*color: var\(--color-text-tertiary\);/);
  assert.match(css, /\.altLineStepper > button:hover:not\(:disabled\) \{ color: var\(--color-text-secondary\); \}/);
});

test("Mention outcomes reuse selectors while scheduled and become factual lifecycle rows after the call", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const sharedSelector = sliceBetween(page, "function OutcomeSelectorButton", "function MarketButton");
  const propSelector = sliceBetween(page, "function PropMilestoneRow", "function AltTreatmentBody");
  const mentionSelector = sliceBetween(page, "function MarketContractRow", "function MarketInfoPanel");

  assert.match(sharedSelector, /outcomeSelector/);
  assert.match(sharedSelector, /LibraryIcon name="LockSimple"/);
  assert.match(propSelector, /<OutcomeSelectorButton/);
  assert.match(mentionSelector, /market\.category === "Mention" && lifecycle === "closed"/);
  assert.match(mentionSelector, /Reviewing transcript/);
  assert.match(mentionSelector, /market\.category === "Mention" && lifecycle === "resolved"/);
  assert.match(mentionSelector, /const factualResult = mentionSettledSide\(contract\) === "yes" \? "Mentioned" : "Not mentioned"/);
  assert.match(mentionSelector, /aria-label=\{`\$\{contract\.label\}: \$\{factualResult\}`\}/);
  assert.doesNotMatch(mentionSelector, /"Won"|"Lost"/, "resolved Mention market rows must use factual phrase results, not entry settlement language");
  assert.match(mentionSelector, /<OutcomeSelectorButton className="contractAction" label="Yes"/);
  assert.match(mentionSelector, /<OutcomeSelectorButton className="contractAction" label="No"/);
  assert.match(css, /\.outcomeSelector--selected \{ background: var\(--color-text-primary\); \}/);
  assert.match(css, /\.propMilestoneButton,\s*\.contractAction \{ height: 44px; min-height: 44px;/);
});

test("single generic outcome sections omit redundant helper copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");

  assert.doesNotMatch(detail, /Choose Yes or No\./);
  assert.match(detail, /market\.contracts\.length > 1[\s\S]*?\? "Choose one\."[\s\S]*?: null/);
  assert.match(detail, /outcomeHelper && <p>\{outcomeHelper\}<\/p>/);
});

test("culture event pages provide decision-useful header context", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detailMarkets = sliceBetween(page, "const DETAIL_MARKETS", "const FEATURED_TECH_MARKET_IDS");
  const market = sliceBetween(detailMarkets, 'id: "more-bieber-baby"', 'id: "more-ai-model-release"');

  assert.match(market, /next publicly confirmed birth/);
  assert.match(market, /confirmation required from the family or a representative/);
  assert.match(market, /remains open through year-end unless a qualifying birth is confirmed sooner/);
  assert.match(market, /pregnancy announcements and unverified reports do not/);
});

test("non-Mention event pages keep market-specific chat beside the slip", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const messages = sliceBetween(page, "function marketChatMessagesFor", "const EVENT_CHAT_EMOJI");

  assert.match(detail, /const showMarketChat = market\.category !== "Mention"/);
  assert.match(detail, /detailTradeRail--market-chat/);
  assert.match(detail, /aria-label=\{showMentionActivity \? "Entries and chat" : showMarketChat \? "Slip and chat" : "Slip"\}/);
  assert.match(detail, /<EventChat[\s\S]*?seedMessages=\{marketChatMessagesFor\(market\)\}/);
  assert.match(messages, /lead\.chance/);
  assert.match(messages, /market\.context/);
  assert.match(messages, /market\.resolutionSource/);
  assert.match(messages, /market\.closes/);
  assert.match(css, /\.detailTradeRail--market-chat \{ display: flex; flex-direction: column; gap: 24px; \}/);
  assert.match(css, /\.detailTradeRail--market-chat > \.tradeTicket \{ display: none; \}/);
});

test("Mention lifecycle removes an actionable draft slip after Scheduled", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const lifecycleHandler = sliceBetween(page, "const selectMentionDemoCallState", "const removeTradeSelection");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");

  assert.match(lifecycleHandler, /if \(state === "scheduled"\) return/);
  assert.match(lifecycleHandler, /clearTradeTicket\(\)/);
  assert.match(lifecycleHandler, /setMobileTradeOpen\(false\)/);
  assert.match(page, /onMentionCallState=\{selectMentionDemoCallState\}/);
  assert.match(detail, /market\.lifecycle === "live" \|\| market\.lifecycle === "closed" \|\| market\.lifecycle === "resolved"/);
  assert.match(detail, /showMentionActivity\s*\?\s*<MentionEventRail/);
  assert.match(requirements, /The actionable slip is Scheduled-only/);
});

test("scheduled Mention event pages keep call-specific chat alongside the actionable slip", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const messages = sliceBetween(page, "function mentionChatMessagesFor", "function EventChat");

  assert.match(detail, /const isScheduledMention = market\.category === "Mention"/);
  assert.match(detail, /isScheduledMention && <div className="mentionEventChatPre"><EventChat/);
  assert.match(messages, /market\.lifecycle === "scheduled" \|\| market\.lifecycle === undefined/);
  assert.match(messages, /Building my picks before the call starts\./);
  assert.match(css, /\.mentionEventChatPre \{ --sports-support-panel-height: 380px; \}/);
  assert.match(requirements, /call-specific chat appears in the main event-page flow/);
});

test("completed Mention headers collapse to factual call date and duration", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const header = sliceBetween(page, "function MarketDetailHeader", "const WAVEFORM_BAR_DURATIONS");

  assert.match(page, /callDate\?: string/);
  assert.match(page, /callDuration\?: string/);
  assert.match(page, /callDate: "Aug 11, 2026"/);
  assert.match(page, /callDuration: "58 min"/);
  assert.match(header, /const isCompletedMention/);
  assert.match(header, /market\.callDate \?\? market\.closes/);
  assert.match(header, /market\.callDuration \?\? "Duration unavailable"/);
  assert.match(header, /!isCompletedMention && <p>\{market\.description\}<\/p>/);
  assert.doesNotMatch(header, /Call complete|Results under review|Results confirmed/);
  assert.match(requirements, /one factual metadata line: `\{call date\} • \{call duration\}`/);
});

test("Mention cards name the tracked earnings call, not the prediction prompt", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const card = sliceBetween(page, "function mentionEventLabel", "function CollectionMarketCard");
  const related = sliceBetween(page, "function RelatedMarketRow", "/* A market is available");

  assert.match(card, /function mentionEventLabel/);
  assert.match(card, /<strong>\{mentionEventLabel\(market\)\}<\/strong>/);
  assert.doesNotMatch(card, /<strong>\{market\.title\}<\/strong>/);
  assert.match(related, /market\.category === "Mention" \? mentionEventLabel\(market\) : market\.title/);
  assert.match(requirements, /Mention collection and related-market cards identify the tracked event as `Company earnings call`/);
});

test("Mention details omit Market context", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");
  const panel = sliceBetween(page, "function MarketInfoPanel", "function RelatedMarketRow");
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 9 ? <>");

  assert.match(panel, /const showMarketContext = market\.category !== "Mention"/);
  assert.match(panel, /showMarketContext && <div className="rulesTabs"/);
  assert.match(phaseThree, /actualCard\("Rules panel"/);
  assert.doesNotMatch(phaseThree, /Rules and context panel/);
  assert.match(requirements, /does not include a Market context tab or context section/);
  assert.match(index, /\| 3 \| Rules panel \|/);
});

test("the mobile review bar owns every specimen control, and the phone frame owns none", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  // The frame is a product preview: catalogue chrome stays outside it.
  assert.match(
    css,
    /\.phaseSpecimen--componentReviewEmbed \.phaseStateTabs,[\s\S]*?\.phaseSpecimen--componentReviewEmbed \.sportsPortfolioSpecimen__controls \{ display: none; \}/,
    "The embedded frame must hide every specimen control row",
  );

  // Which means each one has to exist in the bar instead. These are the four
  // that are not covered by the phaseThreeStateOptions map.
  const browser = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");
  for (const [label, control] of [
    ["Picks", "slipPicksReview"],
    ["Market", "entryShapeReview"],
    ["Entries", "entryCountReview"],
    ["Entry type", "portfolioCardReview"],
  ]) {
    assert.match(browser, new RegExp(`<span[^>]*>${label}</span>`), `The review bar must carry a ${label} control`);
    assert.match(browser, new RegExp(`\\b${control}\\b`), `${label} must be backed by ${control}`);
  }

  // Gated on the label, not the index: the index map already drifted once when
  // a card was inserted ahead of the entry specimen.
  assert.match(browser, /normalizedComponentLabel\.includes\("live and settled entry"\)/);
  assert.match(browser, /normalizedComponentLabel === "nfl portfolio cards"/);
  assert.match(browser, /normalizedComponentLabel === "nfl portfolio sidepanel"/);

  // Every control reaches the frame through the URL, so each must re-key it.
  assert.match(browser, /portfolioCardReview\.key\}-\$\{portfolioPanelReview\.key\}/);
});

test("mobile Mention slip review uses the shared bottom-sheet presentation", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const contracts = await readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseSlipSpecimen", "function PhaseSearchRowsSpecimen");

  assert.match(specimen, /phaseMentionSlipSpecimen__sheet mobileSheet/);
  assert.match(specimen, /<MobileSheetHandle onDismiss=\{\(\) => \{\}\} \/>/);
  assert.match(css, /\.appShell--componentReviewEmbed \.phaseActualComponent--trade-ticket \{/);
  assert.match(contracts, /mobile slip never renders as an inline card/i);
});

test("shipping mobile slips move, trap, dismiss, and restore keyboard focus", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const hook = sliceBetween(page, "const BOTTOM_SHEET_FOCUSABLE", "// Swipe-to-delete for slip legs");

  assert.match(page, /const sportsSlipSheet = useBottomSheetFocus\(mobileSlipOpen/);
  assert.match(page, /const marketSlipSheet = useBottomSheetFocus\(mobileTradeOpen/);
  assert.match(page, /ref=\{marketSlipSheet\.ref\}[^>]*role="dialog"[^>]*onKeyDown=\{marketSlipSheet\.onKeyDown\}/);
  assert.match(page, /className="mobileSheetClose" aria-label="Close slip"/);
  assert.match(hook, /querySelector<HTMLElement>\(BOTTOM_SHEET_FOCUSABLE\)/, "opening must move focus into the sheet");
  assert.match(hook, /event\.key === "Escape"/, "Escape must dismiss the sheet");
  assert.match(hook, /event\.key !== "Tab"/, "Tab navigation must be trapped");
  assert.match(hook, /launcher\?\.isConnected[^\n]*launcher\.focus\(\)/, "dismissal must return focus to the launcher");
});

test("compact Mention controls retain 44px touch areas through tablet widths", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const phoneTargets = sliceBetween(css, "/* Keep compact visual controls compact", ".homeMarketCard__actions button");
  const tabletTargets = css.slice(css.indexOf("/* Tablet layouts still use the mobile sheet"));

  assert.match(css, /\.mentionCollectionCard__more \{[^}]*min-height: 36px;[^}]*display: inline-flex;[^}]*align-items: center;/s);
  assert.match(phoneTargets, /\.mentionCollectionCard__option::after/);
  assert.match(phoneTargets, /\.mentionCollectionCard__more::after/);
  assert.match(phoneTargets, /inset: -7px -4px/);
  assert.match(phoneTargets, /inset: -12px -8px/);
  assert.match(tabletTargets, /@media \(min-width: 721px\) and \(max-width: 900px\)/);
  assert.match(tabletTargets, /\.mentionCollectionCard__option::after/);
  assert.match(tabletTargets, /\.mentionCollectionCard__more::after/);
});

test("mobile sports slip review opens through the shared bottom-sheet presentation", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(specimen, /mobilePreview = false/);
  assert.match(specimen, /phaseSlipVariants--mobileReview/);
  assert.match(specimen, /phaseMobileSlipLayer sheetLayer/);
  assert.match(specimen, /phaseMobileSlipSheet mobileSheet/);
  assert.match(page, /mobilePreview=\{reviewViewport === "mobile"\}/);
  assert.match(page, /reviewPicks=\{isFramedComponentReview\(reviewViewport\) \? slipPicksReview\.key : undefined\}/);
  assert.match(css, /\.appShell--componentReviewEmbed \.phaseSlipVariants--mobileReview \.phaseMobileSlipLayer \{ min-height: 100%; height: 100%; \}/);
});

test("component review supports desktop, intermediate responsive, and phone viewports", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const viewport = await readFile(new URL("../app/review-viewport.ts", import.meta.url), "utf8");

  assert.match(page, />Responsive • 768px<\/button>/);
  assert.match(page, /phaseComponentMobileFrame--responsive/);
  assert.match(css, /\.phaseComponentMobileFrame--responsive \{ width: min\(100%, 768px\); height: 900px; \}/);
  assert.match(viewport, /value === "mobile" \|\| value === "responsive"/);
  assert.match(viewport, /return viewport !== "desktop"/);
});

test("a collapsed mobile slip reflects price lifecycle changes", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(page, /slipDemoState === "price-changed" \? " mobileSlipBar--priceChanged"/);
  assert.match(specimen, /specimenState === "price-changed" \? " mobileSlipBar--priceChanged"/);
  assert.match(specimen, /baseMultiplier \* 0\.94/);
  assert.match(page, /Price changed\. Open the slip to accept the updated price\./);
  assert.match(css, /\.mobileSlipBar--priceChanged \{ animation: mobileSlipPriceChanged 720ms/);
  assert.match(css, /@keyframes mobileSlipPriceChanged/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.mobileSlipBar--priceChanged/);
  assert.match(page, /slipDemoState === "repricing" \? " mobileSlipBar--repricing"/);
  assert.match(specimen, /specimenState === "repricing" \? " mobileSlipBar--repricing"/);
  assert.match(page, /Checking the updated combo price\./);
  assert.match(css, /\.mobileSlipRepricing i \{[^}]*?animation: slipSpin/);
});

test("mobile submitting slips remain expanded", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(specimen, /const mobileSheetExpanded = mobileExpanded \|\| specimenState === "submitting";/);
  assert.match(specimen, /\{mobileSheetExpanded \? \(/);
  assert.match(specimen, /specimenState !== "submitting" && <button type="button" className="sheetScrim"/);
  assert.match(specimen, /forceSubmitting=\{specimenState === "submitting"\}/);
});

test("mobile pregame scoreboard uses the compact Stats label and spacing", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const mobileRules = sliceBetween(css, "@media (max-width: 520px) {\n  /* The 44px stats target", "\n}\n");

  assert.match(page, /className="matchupFormStats__view"[\s\S]*?<img src="\/assets\/icons\/ChartBar\.svg" alt="" \/>Stats<\/button>/);
  assert.doesNotMatch(page, /<img src="\/assets\/icons\/ChartBar\.svg" alt="" \/>Matchup stats<\/button>/);
  assert.match(mobileRules, /\.matchupScoreboard:not\(\.matchupScoreboard--active\)[\s\S]*?\.matchupFormStats--detail \{\s*margin-top: -10px;/);
});

test("mobile live scoreboard uses compact scores and clock", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.scoreboardMobileScoreline > b \{[\s\S]*?font-size: 28px;/);
  assert.match(css, /\.scoreboardMobileScoreline__state strong \{[^}]*?font-size: var\(--type-mobile-heading-xs-font-size\);/);
});

test("mobile player-prop cards use a compact L5 chart without shrinking its target", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.propMilestoneIdentity \.playerLastFive__bars \{ height: 18px; gap: 3px; \}/);
  assert.match(css, /\.propMilestoneIdentity \.playerLastFive__bar \{ width: 3px; min-height: 5px; max-height: 18px; \}/);
  assert.match(css, /\.playerLastFive__trigger::before \{ inset: -12px -10px; \}/);
});

test("mobile player-prop milestone buttons fit the 44px control rhythm", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.propMilestoneButton,\s*\.contractAction \{ height: 44px; min-height: 44px; padding: 4px 12px; gap: 0; \}/);
  assert.match(css, /\.outcomeSelector > span:not\(\.srOnly\) \{[^}]*line-height: 20px;/);
  assert.match(css, /\.outcomeSelector > strong \{[^}]*line-height: 16px;/);
});

test("expanded mobile prop spotlights put their closing action after the prop list", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const spotlight = sliceBetween(page, "function PropSpotlightCard", "const PROFILE_AVATARS");

  assert.match(spotlight, /!expanded && <button[\s\S]*?>View props/);
  assert.match(spotlight, /<\/div>\n      \{expanded && <button[\s\S]*?>Hide props/);
  assert.match(css, /\.propSpotlight:not\(\.propSpotlight--collapsed\) \.propSpotlight__body > div \{ padding-bottom: 0; \}/);
});

test("cannot-combine slip reviews support every available combo size", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(specimen, /phaseStateControlGroup__label">Leg count/);
  assert.match(specimen, /aria-label="Leg count"/);
  assert.match(specimen, /const cannotCombinePool = \[/);
  assert.match(specimen, /next === "cannot-combine" \? cannotCombinePool\.slice\(0, nextPickCount\)/);
  assert.match(specimen, /const keepConflict = specimenState === "cannot-combine" && next >= 2/);
  assert.match(specimen, /setSelections\(keepConflict \? cannotCombinePool\.slice\(0, next\) : comboPool\.slice\(0, next\)\)/);
  assert.match(specimen, /specimenState === "cannot-combine" \? cannotCombinePool\.slice\(0, reviewSizedPickCount\)/);
});

test("slip leg lists feather only the edges that continue beyond the scroll", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const slip = sliceBetween(page, "function Slip(", "const SLIP_SUBMIT_MS");

  assert.match(slip, /const \[legListEdges, setLegListEdges\] = useState\(\{ above: false, below: false \}\)/);
  assert.match(slip, /above: list\.scrollTop > 2/);
  assert.match(slip, /list\.scrollTop \+ list\.clientHeight < list\.scrollHeight - 2/);
  assert.match(slip, /slipLegs--fade-top/);
  assert.match(css, /\.slipLegs--fade-bottom \{/);
  assert.match(css, /\.slipLegs--fade-top\.slipLegs--fade-bottom \{/);
});

test("submitted slips omit redundant cents from whole-dollar amounts", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const slip = sliceBetween(page, "function SlipSuccessState(", "function MobileSheetHandle(");

  assert.match(page, /const formatEntryAmount = \(value: number\) => `\$\$\{Number\.isInteger\(value\) \? value : value\.toFixed\(2\)\}`/);
  assert.match(slip, /<span>Wager<\/span><span>\{formatEntryAmount\(stake\)\}<\/span>/);
  assert.match(slip, /<span>To win<\/span><span>\{formatEntryAmount\(payout\)\}<\/span>/);
});

test("mobile floating-slip specimen labels clear the bar", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.phaseSlipEmbedded \{ display: grid; gap: 16px; \}/);
  assert.match(css, /\.phaseSlipEmbedded h3 \{ margin: 0; \}/);
});

test("mobile slip launchers reveal smoothly and animate pick-count changes", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<SlipCountTicker count=\{slip\.length\}/);
  assert.match(page, /aria-label=\{`Open slip, \$\{slip\.length\}/);
  assert.match(page, /<strong>\{slip\.length === 1 \? "Pick" : "Picks"\}<\/strong>/);
  assert.match(page, /<strong>\{detailTradeLegs\.length === 1 \? "Pick" : "Picks"\}<\/strong>/);
  assert.doesNotMatch(page, /formatMultiplier\(displayedSlipMultiplier, 1\)\} combo/);
  assert.match(page, /count > 0[\s\S]*?\{ id: 0, from: 0, to: count, direction: "up" \}/);
  assert.match(page, /setTransition\(\{ id: transitionId\.current, from: previous, to: count, direction: count > previous \? "up" : "down" \}\)/);
  assert.match(page, /setTransition\(\(current\) => current\?\.id === activeId \? null : current\)/);
  assert.match(css, /\.mobileSlipBar \{[\s\S]*?animation: mobile-slip-bar-reveal 360ms/);
  assert.match(css, /\.slipCountTicker\.is-ticking \.slipCountTicker__current \{ animation: slip-count-tick-in 420ms/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.slipCountTicker\.is-ticking \.slipCountTicker__current/);
  assert.doesNotMatch(css, /\.mobileSlipCount:has\(\.slipCountTicker\.is-ticking\)/);
  assert.match(css, /@keyframes mobile-slip-count-reveal/);
});

test("slip groups mixed-event picks under each matchup header", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const slip = sliceBetween(page, "function Slip(", "const SLIP_SUBMIT_MS");

  assert.match(slip, /renderedSelectionGroups/);
  assert.match(slip, /GAMES\.find\(\(candidate\) => candidate\.id === gameId\)/);
  assert.match(slip, /renderedSelectionGroups\.map\(\(\{ game: selectionGame, selections: groupSelections \}\)/);
  assert.match(slip, /selectionGame\.home\.abbr\} @ \{selectionGame\.away\.abbr/);
  assert.match(css, /\.slipLegReveal \+ \.slipGame--grouped/);
});

test("empty slip reviews use a zero-pick control and a zero-pick floating bar", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(page, /const SLIP_EMPTY_PICK_OPTION = \{ key: "0", label: "0" \}/);
  assert.match(page, /useSpecimenUrlState\("slipPicks", SLIP_PICK_COUNT_OPTIONS\)/);
  assert.match(specimen, /const pickCountOptions = SLIP_PICK_COUNT_OPTIONS/);
  assert.match(specimen, /<SlipCountTicker count=\{shownSelections\.length\} \/>/);
  assert.match(specimen, /shownSelections\.length \? \(shownSelections\.length === 1 \? "Pick" : "Picks"\) : "No picks"/);
});

test("sports and Mentions share the same zero-to-nine leg count control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const sports = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");
  const mentions = sliceBetween(page, "function MentionsSlipScenarioSpecimen", "type PortfolioAuditOption");

  assert.match(page, /const SLIP_PICK_COUNT_OPTIONS = \[SLIP_EMPTY_PICK_OPTION, SLIP_ONE_PICK_OPTION, \.\.\.COMBO_SIZE_OPTIONS\]/);
  assert.match(sports, /pickCountOptions\.map/);
  assert.match(mentions, /SLIP_PICK_COUNT_OPTIONS\.map/);
  assert.match(mentions, /phaseStateControlGroup__label">Leg count/);
  assert.match(mentions, /aria-label="Leg count"/);
  assert.match(mentions, /MENTION_SLIP_SCENARIO_EXTRA_CONTRACTS/);
  assert.match(page, /const MENTION_SLIP_SCENARIO_EXTRA_CONTRACTS: BinaryContract\[\] = \[[\s\S]*?ddog-platform[\s\S]*?ddog-enterprise[\s\S]*?ddog-llm[\s\S]*?\];/);
});

test("live mobile scoreboards omit only the repeated team-name labels", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsGameCardSpecimen");

  assert.match(scoreboard, /hasLiveScore \? `matchupScoreboard matchupScoreboard--active matchupScoreboard--live/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam__copy strong \{ display: none; \}/);
});

test("mobile active scoreboards distribute scores between team marks and centre state", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.matchupScoreboard--active \{[\s\S]*?grid-template-columns: 76px auto minmax\(68px, 1fr\) auto 76px;/);
});

test("live mobile scoreboard places possession beside the team mark", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam__name \{ position: absolute; top: 12px; \}/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam--away \.scoreboardTeam__name \{ left: 56px; \}/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam--home \.scoreboardTeam__name \{ right: 56px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam__copy \{ display: contents; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam__name \{ top: 7px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam--away \.scoreboardTeam__name \{ left: 38px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam--home \.scoreboardTeam__name \{ right: 38px; \}/);
});

test("collapsed live scoreboard reserves separate lanes for team marks and scores", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--active \{\s*grid-template-columns: 52px auto minmax\(0, 1fr\) auto 52px;/);
});

test("mobile entries panels omit the redundant visible heading", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entriesPanel__head \{ display: none; \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entriesPanel \{ padding: 0; gap: 0; border-radius: 0; background: transparent; \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entriesPanel__list \{[\s\S]*?gap: 12px;[\s\S]*?mask-image: none;[\s\S]*?\}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard \{ padding: 20px; border-radius: var\(--radius-24\); background: var\(--color-surface-base\); \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard \+ \.entryCard \{ margin-top: 0; padding-top: 20px; border-top: 0; \}/);
});

test("mobile entry headers vertically center a short market label beside the stats stack", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.entriesScenarioSurface--mobile > \.entriesPanel \.entryCard__ident \{ align-self: center; gap: 8px; \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard__head \{ align-items: flex-start; \}[\s\S]*?\.entryCard__ident \{ align-self: center; \}/);
});

test("sports slips compact anytime-touchdown detail without truncating the player", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const compactDetail = sliceBetween(page, "function slipLegDetail", "function TeamChip");
  const slip = sliceBetween(page, "function Slip(", "const SLIP_SUBMIT_MS");

  assert.match(compactDetail, /nameParts\[0\]\.charAt\(0\)\.toUpperCase\(\)/);
  assert.match(compactDetail, /nameParts\.at\(-1\)/);
  assert.match(compactDetail, /replace\(\/anytime touchdown\$\/i, "anytime TD"\)/);
  assert.match(slip, /<small>\{slipLegDetail\(selection\)\}<\/small>/);
});

test("live mobile timeout bars align to the team-mark width", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.scoreboardTeam \{ --scoreboard-chip-size: 52px;/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTimeouts \{ width: var\(--scoreboard-chip-size\); justify-content: space-between; \}/);
});

test("mobile overlay reviews stage sheets by default", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const statsSpecimen = sliceBetween(page, "function SportsMatchupStatsSpecimen", "function SportsCompactMatchupSpecimen");
  const browser = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");

  assert.match(statsSpecimen, /useState<"closed" \| "open">\("open"\)/);
  assert.match(browser, /4: \[\{ key: "open", label: "Open" \}, \{ key: "closed", label: "Closed" \}\]/);
  assert.match(browser, /const isBottomSheetReview = normalizedComponentLabel === "matchup stats overlay" \|\| isSlipReview;/);
  assert.match(browser, /phaseComponentMobileFrame phaseComponentMobileFrame--bottomSheet/);
  assert.match(css, /\.phaseComponentMobileFrame--bottomSheet \{ height: 520px; \}/);
  assert.match(statsSpecimen, /defaultOpen=\{state === "open"\}/);
  assert.match(statsSpecimen, /reviewPreview=\{Boolean\(reviewState\)\}/);
  assert.match(page, /reviewPreview \? <div className="matchupFormStats__reviewSheet">\{statsPopover\}<\/div>/);
  assert.match(css, /\.appShell--componentReviewEmbed \.matchupFormStats__reviewSheet \.matchupFormStats__popover \{ width: 100%; max-height: none;/);
  assert.match(page, /The catalogue's Open state deliberately mounts the popover immediately/);
  assert.match(page, /setPopoverPosition\(\{ top: rect\.bottom \+ 8/);
});

test("final sports and resolved Mention charts do not pulse endpoint dots", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const sportsChart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const oddsChart = sliceBetween(page, "function OddsLineChart", "function MultiOddsLineChart");
  const marketDetail = sliceBetween(page, "function GenericMarketDetail", "function phaseMarketFor");

  assert.match(sportsChart, /const pulseEndpoints = gameState === "pregame" \|\| sportsStateHasRunningClock\(gameState\);/);
  assert.match(sportsChart, /prefersReducedMotion \|\| !pulseEndpoints/);
  assert.match(oddsChart, /pulseEndpoints = true/);
  assert.match(oddsChart, /prefers-reduced-motion: reduce\).*?\|\| !pulseEndpoints/s);
  assert.match(marketDetail, /const pulseChartEndpoints = market\.lifecycle !== "resolved";/);
  assert.match(marketDetail, /pulseEndpoints=\{pulseChartEndpoints\}/);
});

test("final sports charts preserve probability swings before resolving to the winner", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const finalHistory = sliceBetween(page, "function buildSportsFinalProbabilityHistory", "type DemoGameScores");
  const sportsChart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");

  assert.match(finalHistory, /const genericAnchors = \[/);
  assert.match(finalHistory, /const anchors = league === "NHL" \? \[/);
  assert.match(finalHistory, /pregameAwayChance - outcomeDirection \* 14/);
  assert.match(finalHistory, /pregameAwayChance \+ outcomeDirection \* 10/);
  assert.match(finalHistory, /pregameAwayChance - outcomeDirection \* 20/);
  assert.match(finalHistory, /if \(index === points - 1\) return finalAwayChance;/);
  assert.match(finalHistory, /league === "NHL"/);
  assert.match(finalHistory, /league === "NBA"/);
  assert.match(sportsChart, /isFinal\s*\? buildSportsFinalProbabilityHistory\(game\.id, game\.league, pregameAwayChance, finalAwayChance\)/);
});

test("final sports probability lines extend through a tighter label gutter", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const sportsChart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");

  assert.match(sportsChart, /const chartLeftInset = 8;/);
  assert.match(sportsChart, /const chartRightInset = isFinal \? 76 : 78;/);
  assert.match(sportsChart, /const endLabelGap = isFinal \? 10 : 16;/);
  assert.match(sportsChart, /const right = chartRightInset;/);
  assert.match(sportsChart, /const endLabelX = endX \+ endLabelGap;/);
  assert.match(sportsChart, /isFinal \? " sportsProbabilityChart--resolved" : ""/);
  assert.equal((sportsChart.match(/bounds\.width - chartLeftInset - chartRightInset/g) ?? []).length, 2, "pointer hit testing must follow the same extended plot width");

  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.sportsProbabilityChart--resolved \.sportsProbabilityPlot \{ padding-right: 0; \}/);
});

test("live sports charts preserve probability swings before landing on the current chance", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const liveHistory = sliceBetween(page, "function buildSportsLiveProbabilityHistory", "function buildSportsFinalProbabilityHistory");
  const sportsChart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");

  assert.match(liveHistory, /const genericAnchors = \[/);
  assert.match(liveHistory, /const anchors = league === "NHL" \? \[/);
  assert.match(liveHistory, /pregameAwayChance \+ swingDirection \* 12/);
  assert.match(liveHistory, /pregameAwayChance - swingDirection \* 17/);
  assert.match(liveHistory, /currentAwayChance \+ swingDirection \* 16/);
  assert.match(liveHistory, /if \(index === points - 1\) return clamp\(currentAwayChance\);/);
  assert.match(liveHistory, /league === "NHL"/);
  assert.match(liveHistory, /league === "NBA"/);
  assert.match(sportsChart, /isLive\s*\? buildSportsLiveProbabilityHistory\(game\.id, game\.league, pregameAwayChance, awayChance\)/);
});

test("active chart endpoints keep a fixed dot beneath an outward radio-signal ring", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const signal = sliceBetween(page, "const RING_PULSE_MS", "function SportsProbabilityChart");
  const sportsChart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const oddsChart = sliceBetween(page, "function OddsLineChart", "function MultiOddsLineChart");
  const multiChart = sliceBetween(page, "function MultiOddsLineChart", "function MentionLiveAudio");

  assert.match(signal, /ringSignalProgress = \(time: number\) => \(time % RING_PULSE_MS\) \/ RING_PULSE_MS/);
  assert.doesNotMatch(signal, /Math\.cos/);
  assert.match(sportsChart, /context\.arc\(endX, pointY, 5,[\s\S]*?context\.arc\(endX, pointY, ringRadius\(signalProgress\)[\s\S]*?context\.stroke\(\)/);
  assert.match(oddsChart, /context\.arc\(padding \+ width, endY, 4\.5,[\s\S]*?context\.arc\(padding \+ width, endY, ringRadius\(signalProgress\)[\s\S]*?context\.stroke\(\)/);
  assert.match(multiChart, /context\.arc\(padding \+ width, endY, isHighlighted \? 5 : 4\.5,[\s\S]*?context\.arc\(padding \+ width, endY, ringRadius\(signalProgress\)[\s\S]*?context\.stroke\(\)/);
});

test("the desktop multi-outcome chart uses a compact trailing inset", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.oddsLineChart--multi \{ min-height: 0; padding-bottom: 12px; \}/);
});

test("live Mention probability sparklines use a contained desktop column", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.contractRow--mentionLive \{[^}]*grid-template-columns: minmax\(0, 1fr\) 240px 64px;/);
  assert.match(css, /\.mentionTermSparkline \{ width: 240px; max-width: 100%;/);
  assert.doesNotMatch(css, /\.mentionTermSparkline \{ width: 100%;/);
});

test("desktop demo controls widen without allowing control rows to escape", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.sportsDemoControls \{[^}]*width: 640px;[^}]*max-width: calc\(100vw - 32px\);/);
  assert.match(css, /\.sportsDemoControls__body \{ min-width: 0;/);
  assert.match(css, /\.sportsDemoControls__row > div \{ width: 100%; min-width: 0;[^}]*flex-wrap: wrap;/);
});

test("server-renders the Longshot prototype", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Markets • Longshot<\/title>/i);
  assert.match(html, /Primary navigation/);
  assert.match(html, />Home<\/button>/);
  assert.match(html, /Claim deposit match/);
  assert.match(html, /Search leagues, matchups, stats, markets, contests, profiles, and topics/);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/);
});

test("canonical icon exports exclude Figma canvas scaffolding", async () => {
  const iconDirectory = new URL("../public/assets/icons/", import.meta.url);
  const iconFiles = (await readdir(iconDirectory)).filter((name) => name.startsWith("longshot-icon-") && name.endsWith(".svg"));
  assert.ok(iconFiles.length > 0, "Expected canonical Icon Library exports");

  for (const file of iconFiles) {
    const svg = await readFile(new URL(file, iconDirectory), "utf8");
    assert.doesNotMatch(svg, /<rect width="32" height="32" fill="#1E1E1E"/, `${file} must not include the Figma canvas background`);
    assert.doesNotMatch(svg, /<path d="M-\d+ -\d+C-\d+/, `${file} must not include the Figma page-boundary path`);
  }
});

test("renders Streaks symbols from canonical exported assets", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const wordmark = await readFile(new URL("../public/assets/home/streaks-logo.svg", import.meta.url));
  const banner = sliceBetween(page, "function HomeStreaksBanner", "function MatchupOddsSparkline");
  const iconRenderer = sliceBetween(page, "const STREAKS_ICON_ASSETS", "function HomeStreaksBanner");

  assert.match(page, /function StreaksIcon/);
  assert.match(banner, /<img className="homeStreaks__wordmark" src="\/assets\/home\/streaks-logo\.svg(?:\?v=[^"]+)?" alt="Streaks" \/>/);
  assert.doesNotMatch(banner, />STREAKS</, "The Streaks wordmark must never be recreated as styled text");
  assert.doesNotMatch(portfolio, /assets\/figma\/streaks-logo\.svg/, "Portfolio must use the same canonical wordmark as Home");
  assert.match(portfolio, /\/assets\/home\/streaks-logo\.svg/);
  assert.equal(createHash("sha256").update(wordmark).digest("hex"), "9047fe4967eea691604317aba8376718c95c2609e48b6b7e2938c2a947d217b9", "The canonical supplied Streaks SVG must remain byte-for-byte intact");
  for (const icon of ["arrow", "check"]) {
    assert.match(banner, new RegExp(`<StreaksIcon name=[{\"]${icon}`), `Streaks banner must render its ${icon} source symbol`);
  }
  assert.match(banner, /<StreaksIcon name=\{item\.kind\}/, "Milestones must render their canonical gift and trophy symbols");
  assert.match(iconRenderer, /streaks-arrow-right\.svg/);
  assert.match(iconRenderer, /streaks-check\.svg/);
  assert.match(iconRenderer, /streaks-gift\.svg/);
  assert.match(iconRenderer, /streaks-trophy\.svg/);
  assert.match(iconRenderer, /<img\b/);
  assert.doesNotMatch(iconRenderer, /<svg\b|<path\b|const paths/);

  for (const asset of ["streaks-arrow-right.svg", "streaks-check.svg", "streaks-gift.svg", "streaks-trophy.svg"]) {
    await readFile(new URL(`../public/assets/home/${asset}`, import.meta.url));
  }
  await readFile(new URL("../public/assets/home/featured-contests/checks.svg", import.meta.url));
});

test("Streaks restores the source hover interactions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const banner = sliceBetween(page, "function HomeStreaksBanner", "function MatchupOddsSparkline");

  assert.match(banner, /homeStreaks__slotNumber/);
  assert.match(banner, /homeStreaks__pickTooltip/);
  assert.match(banner, /homeStreaks__rewardTooltip/);
  assert.match(banner, /homeStreaks__halo/);
  for (const reward of ["$5 in bonus cash", "$50 in bonus cash", "$500 in bonus cash", "$25K"]) assert.match(page, new RegExp(reward.replace("$", "\\$")));
  assert.match(styles, /homeStreaks__railPill:not\([\s\S]*?:hover[\s\S]*?homeStreaks__slotNumber/);
  assert.match(styles, /homeStreaks__railMilestone:hover \.homeStreaks__halo[\s\S]*?animation-play-state: running/);
  assert.match(styles, /homeStreaks__railPill--complete:hover \.homeStreaks__pickTooltip/);
});

test("perfect-slate chips use the approved exported double-check icon", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.equal((page.match(/<StreaksIcon name="double-check" \/>\$500 perfect slate/g) ?? []).length, 2, "Both featured and directory perfect-slate chips need the double-check icon");
  assert.match(page, /"double-check": "\/assets\/home\/featured-contests\/checks\.svg(?:\?v=[^"]+)?"/);
  assert.match(css, /\.contestFlag--bonus \.homeStreaks__icon/);
  assert.match(css, /\.homeContestCard__bonus \.homeStreaks__icon/);
});

test("settled contests surface winners in the directory instead of hiding them behind Results", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const lobby = sliceBetween(page, "function ContestsLobby", "function FeaturedMarketCard");
  const row = sliceBetween(page, "function ContestDirectoryRow", "function ContestsLobby");

  assert.match(row, /contestDirectoryRow__winner/);
  assert.match(row, /data-label="Winner"/);
  assert.match(row, /<ContestDirectoryBadge badge=\{contest\.badge\}/, "Settled rows must keep the contest's canonical badge instead of inventing a winner icon");
  assert.match(lobby, /state === "settled" \? <><span>Winner<\/span><span>Prize pool<\/span><span \/><\/> :/);
  assert.match(row, /contest\.state !== "settled" && <span data-label="Entries"/);
  assert.match(row, /contest\.state !== "settled" && <span className=/);
  assert.match(css, /\.contestDirectory--settled \.contestDirectory__columns,[\s\S]*?grid-template-columns: minmax\(420px, 1fr\) minmax\(220px, 320px\) 120px 94px;/);
  assert.match(css, /\.contestDirectoryRow__identity > img,[\s\S]*?\.contestDirectoryBadge \{[\s\S]*?width: 48px;[\s\S]*?height: 48px;/);
  assert.match(css, /\.contestDirectoryRow__winnerAvatar \{[\s\S]*?width: 36px;[\s\S]*?height: 36px;/);
  assert.match(css, /\.contestDirectory--settled \.contestDirectory__columns span \{[\s\S]*?text-align: left;/);
  assert.match(page, /function ContestDirectoryBadge/);
  const badgeRenderer = sliceBetween(page, "function ContestDirectoryBadge", "type FeaturedContestSet");
  assert.match(badgeRenderer, /<img[^>]+src=\{badge\}[^>]+alt=""/);
  assert.match(badgeRenderer, /contestDirectoryBadge--medallion/);
  assert.doesNotMatch(badgeRenderer, /badge\.endsWith|contestDirectoryBadge--icon/);
  assert.match(page, /badge: "\/assets\/contests\/badge-football\.png"/);
  assert.match(page, /badge: "\/assets\/contests\/badge-golf\.png"/);
  assert.doesNotMatch(badgeRenderer, /<svg\b|<path\b|<circle\b/);
  await readFile(new URL("../public/assets/contests/badge-football.png", import.meta.url));
  await readFile(new URL("../public/assets/contests/badge-golf.png", import.meta.url));
});

test("contest identities use canonical badge artwork across Search, Contests, and Portfolio", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const searchAssets = sliceBetween(page, "const SEARCH_CONTEST_ASSET", "function searchResultIcon");

  for (const [id, asset] of [
    ["search-streaks", "/assets/home/streaks-trophy.svg"],
    ["search-daily-btc", "/portfolio/assets/figma/topic-btcguess.png"],
    ["search-survivor", "/assets/contests/badge-survivor-holo.png"],
    ["search-roster", "/assets/home/featured-contests/badge-roster-nba.png"],
  ]) {
    assert.match(searchAssets, new RegExp(`"${id}": "${asset.replaceAll("/", "\\/").replace(".", "\\.")}"`), `${id} must use its real contest artwork`);
  }
  assert.match(page, /Contest result \$\{result\.id\} is missing its canonical badge asset/, "Unknown contests must fail loudly instead of receiving a fabricated glyph");

  for (const asset of [
    "/assets/home/featured-contests/badge-roster-nba.png",
    "/assets/contests/badge-x.png",
    "/assets/contests/badge-football.png",
    "/assets/contests/badge-golf.png",
  ]) {
    assert.match(portfolio, new RegExp(asset.replaceAll("/", "\\/").replace(".", "\\.")), `${asset} must be represented in Portfolio`);
    await readFile(new URL(`../public${asset}`, import.meta.url));
  }
  assert.doesNotMatch(portfolio, /pbrandTile|topictile|topic-roster-nba\.png|FootballHelmet\.svg|FlagPennant\.svg/, "Portfolio must not reconstruct contest badges from glyphs or legacy placeholders");
});

test("the Live contest tab does not repeat Live in every row", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const lobby = sliceBetween(page, "function ContestsLobby", "function FeaturedMarketCard");
  const row = sliceBetween(page, "function ContestDirectoryRow", "function ContestsLobby");

  assert.match(lobby, /state === "open" && <span>Locks in<\/span>/);
  assert.match(row, /contest\.state === "open" && <span data-label="Locks in"/);
  assert.doesNotMatch(row, /contestDirectoryRow__live|state === "live" \? "Status"/);
  assert.doesNotMatch(page, /entered: "Still alive"/, "Survivor progress belongs in supporting copy, not a non-canonical chip");
  assert.match(css, /\.contestDirectory--live \.contestDirectoryRow \{\s*grid-template-columns: minmax\(320px, 1fr\) 90px 110px 90px 94px;/);
});

test("contest directory tabs and columns have no leading hairline", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /\.contestDirectory__rows\s*\{[^}]*border-top:/, "The directory must begin with content, not a divider below its tabs and column labels");
  assert.match(css, /\.contestDirectoryRow\s*\{[\s\S]*?border-bottom: 1px solid var\(--divider\);/, "Separators between actual contest rows must remain");
});

test("contest entry chips stay grouped with the contest identity", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const flagsStart = css.indexOf(".contestDirectoryRow__flags {");
  assert.notEqual(flagsStart, -1);
  const flags = css.slice(flagsStart, css.indexOf("}", flagsStart) + 1);
  assert.match(flags, /margin-left: var\(--space-8\);/);
  assert.match(flags, /margin-right: auto;/);
  assert.doesNotMatch(flags, /margin-left: auto;/);
});

test("keeps every phase component page wired to in-context renderers", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  for (const phase of [1, 2, 4, 5, 6, 7, 9, 11, 12, 13, 14, 15]) {
    assert.match(specimen, new RegExp(`phase === ${phase} \\?`), `Phase ${phase} must own an explicit component branch`);
  }
  assert.match(specimen, /phase === 4 \? nflComponents/);
  assert.match(specimen, /\[8, 10\]\.includes\(phase\) \? leagueDeltaComponents/, "NHL and NBA must use a delta-only component contract");

  const phaseThree = sliceBetween(specimen, ": phase === 3 ? <>", ": phase === 9 ? <>");
  const phaseSeven = sliceBetween(specimen, ": phase === 7 ? <>", ": phase === 3 ? <>");
  const phaseFourteen = sliceBetween(specimen, ": phase === 14 ? <>", ": phase === 15 ? <>");
  const phaseFifteen = sliceBetween(specimen, ": phase === 15 ? <>", ": null;");
  for (const renderer of ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMentionLiveAudioSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseSlipSpecimen", "EarningsPortfolioCardsSpecimen", "EarningsPortfolioDetailSpecimen"]) {
    assert.match(phaseThree, new RegExp(`<${renderer}\\b`), `Phase 3 must render ${renderer}`);
  }
  for (const renderer of ["PhaseSettingsProfileSpecimen", "PhaseSettingsConnectedAccountSpecimen", "PhaseSettingsNotificationSpecimen", "PhaseSettingsAccountFieldSpecimen", "PhaseSettingsHandleDialogSpecimen"]) {
    assert.match(phaseSeven, new RegExp(`<${renderer}\\b`), `Phase 7 must render ${renderer}`);
  }
  for (const renderer of ["SportsPopularPlayersSpecimen", "SportsHotStreaksSpecimen"]) {
    assert.match(phaseFourteen, new RegExp(`<${renderer}\\b`), `Phase 14 must render ${renderer}`);
  }
  for (const renderer of ["PhasePickBackUpContestSpecimen", "PhasePickBackUpPositionSpecimen", "PhasePickBackUpSportsSpecimen", "PhasePickBackUpLoggedOutSpecimen"]) {
    assert.match(phaseFifteen, new RegExp(`<${renderer}\\b`), `Phase 15 must render ${renderer}`);
  }

  const legacyReplicaClasses = [
    "phaseStreakPreview", "phaseContestPreview", "phaseInviteRow", "phaseWinnerCard",
    "phaseProfileRow", "phaseCommunityStack", "phaseSearchRow", "phaseActivity",
    "phaseSettings", "phaseCollectionCard", "phaseMarketDetail",
  ];
  for (const className of legacyReplicaClasses) {
    assert.doesNotMatch(specimen, new RegExp(className), `Component pages must not retain the parallel .${className} renderer`);
  }

  for (const pageAssembler of ["ContestsLobby", "SportsLeaguePreview", "HomeFeaturedContests", "HomeMarketsFeature", "HomeLeaderboard", "SettingsPage", "MarketCollectionLobby"]) {
    assert.doesNotMatch(specimen, new RegExp(`<${pageAssembler}\\b`), `Component tabs must not render the assembled ${pageAssembler} surface`);
  }
});

test("shared ownership prevents the Phase 2 and Home matchup regressions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const accountPanel = sliceBetween(page, "function AccountPanel", "function HomeOverview");
  const referralSpecimen = sliceBetween(page, "function PhaseReferralSpecimen", "function PhaseContestDirectoryRowSpecimen");
  assert.match(accountPanel, /<AccountReferralRow inviteCount=\{inviteCount\}/);
  assert.match(referralSpecimen, /<AccountReferralRow inviteCount=\{inviteCount\}/);

  const homeOverview = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const allMarketsLobby = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const leaguePreview = sliceBetween(page, "function SportsLeaguePreview", "function HomeMatchupCard");
  assert.match(homeOverview, /<SportsLeaguePreview\b/);
  assert.doesNotMatch(homeOverview, /<article className="homeMatchupCard"/, "Home must not maintain a second matchup-card implementation");
  assert.match(leaguePreview, /<HomeMatchupCard\b/);
  assert.match(homeOverview, /<RecentSportsWins[\s\S]{0,180}mixedCategories/, "Home must show a cross-category Recent winners row");
  assert.match(allMarketsLobby, /<RecentSportsWins[\s\S]{0,180}mixedCategories/, "All Markets must show a cross-category Recent winners row");

  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  assert.match(appShell, /<GlobalSearchField\b/);
  assert.match(appShell, /<GlobalSearchEmptyState\b/);
  assert.doesNotMatch(appShell, /<div className="globalSearchField"/, "The app shell must not maintain a second search-field implementation");

  const phaseSix = sliceBetween(page, ": phase === 6 ? <>", ": phase === 5 ? <>");
  const recentSportsWins = sliceBetween(page, "function RecentSportsWins", "function PlayerHotStreaks");
  const winnerSpecimens = sliceBetween(page, "type WinnerCategoryReview", "function flattenPhaseComponentNodes");
  const winnerCryptoChips = sliceBetween(page, "function WinnerCryptoChips", "function RecentWinners");
  const winnerCard = sliceBetween(page, "function SportsWinnerCard", "function WinnerEntryModal");
  const componentBrowser = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  assert.match(phaseSix, /<PhaseWinnerCardSpecimen variant="combo" category=\{winnerCategoryReview\.key\}/);
  assert.match(phaseSix, /<PhaseWinnerCardSpecimen variant="single" category=\{winnerCategoryReview\.key\}/);
  assert.match(phaseSix, /actualCard\("Winner detail modal", <PhaseWinnerModalSpecimen key=\{winnerCategoryReview\.key\} category=\{winnerCategoryReview\.key\}/);
  assert.doesNotMatch(phaseSix, /Mentions winner card|Crypto winner card/, "Market categories must be subfilters, not top-level component tabs");
  assert.match(page, /ACTIVITY_SEED as CRYPTO_ACTIVITY_SEED/);
  assert.match(winnerSpecimens, /result: "BTC price up"/);
  assert.match(winnerSpecimens, /result: "3-window crypto combo"/);
  assert.match(page, /result: "9 pick combo"/);
  assert.doesNotMatch(page, /9-pick same-game combo/);
  assert.match(winnerSpecimens, /cryptoActivityWindows\("a2"\)/);
  assert.match(winnerSpecimens, /cryptoActivityWindows\("a3"\)/);
  assert.doesNotMatch(winnerSpecimens, /Bitcoin above|crypto-btc-targets/, "Crypto winner fixtures must not be translated into price-target markets");
  assert.match(winnerSpecimens, /category === "mentions"/);
  assert.match(winnerSpecimens, /<SportsWinnerCard\b/, "Every documented market category must use the shared winner card");
  assert.match(winnerSpecimens, /function PhaseWinnerModalSpecimen[\s\S]*?<WinnerEntryModal\b/, "Components must document the shipping winner detail modal");
  assert.match(winnerCard, /<WinnerCryptoChips\b/, "Crypto winner cards must use the compact winner-chip treatment");
  assert.doesNotMatch(winnerCard, /<CryptoWindowSummary\b/, "Crypto winner cards must not nest the full trade-window panel");
  assert.match(winnerCryptoChips, /<WinnerPickChips\b/, "Crypto details must reuse the shared Sports and Mentions chip renderer");
  assert.match(winnerCryptoChips, /asset\.toUpperCase\(\)[\s\S]*?direction === "up"[\s\S]*?window\.label/, "Crypto chips must retain the asset, direction, and time window");
  assert.match(componentBrowser, /useSpecimenUrlState\("winnerCategory", WINNER_CATEGORY_OPTIONS\)/);
  assert.match(componentBrowser, /aria-label="Winner market type"/);
  assert.match(componentBrowser, /WINNER_CATEGORY_OPTIONS\.map/);
  assert.match(componentBrowser, /\["combo winner card", "single winner card", "winner detail modal"\]\.includes\(normalizedComponentLabel\)/);
  assert.doesNotMatch(phaseSix, /<RecentSportsWins\b/, "Phase 6 components must show card variants, not the assembled carousel");
  assert.match(recentSportsWins, /<SportsWinnerCard\b/, "The in-context section must assemble the shared winner card");
  assert.match(recentSportsWins, /<WinnerEntryModal\b/, "Recent-winner cards must keep their full-entry modal");
  assert.match(recentSportsWins, /const mixedCategoryWinners = \[sportsWinners\[0\], mentionWinner, PHASE_CRYPTO_SINGLE_WINNER\]/, "The in-context row must include Sports, Mentions, and Crypto fixtures");
  assert.doesNotMatch(recentSportsWins, /fallbackWinners/, "League-scoped winner rows must not backfill from unlaunched leagues");
  const winnerModal = sliceBetween(page, "function WinnerEntryModal", "function RecentSportsWins");
  assert.doesNotMatch(winnerModal, /<p>Recent winner<\/p>/, "The modal must not repeat an all-caps Recent winner eyebrow");
  assert.match(winnerModal, /winner\.cryptoWindows[\s\S]*?Object\.entries\(window\.picks\)/, "Crypto winner modals must enumerate their timed-window picks");
  assert.match(winnerModal, /pickCount === 1 \? "pick" : "picks"/, "Winner modals must use a singular pick count when appropriate");
  assert.match(winnerModal, /winnerEntryModal__summary[\s\S]*?Multiplier[\s\S]*?Payout/, "The modal must lead with multiplier and payout");
  assert.ok(winnerModal.indexOf("winnerEntryModal__summary") < winnerModal.indexOf("winnerEntryModal__person"), "Win totals must appear above the player and picks");
  assert.doesNotMatch(winnerModal, /winnerEntryModal__payout/, "The modal must not bury a duplicate payout block below the picks");
  assert.match(winnerModal, /winner\.selectionIds[\s\S]*?<SportsSettledPickRow/, "Sports winner modals must reuse the settled My Entries leg treatment");
  assert.match(page, /selectionIds: \["kc-ml", "kc-over", "mahomes-275"[\s\S]*?"cook-65rush"\]/, "The nine-pick winner must retain the source selection for every leg");
  const settledPickRow = sliceBetween(page, "function SportsSettledPickRow", "function SportsSettledEntry");
  assert.match(settledPickRow, /selection\.detail/, "Detailed winner legs must show the market");
  assert.match(settledPickRow, /selection\.label/, "Detailed winner legs must show the selection");
  assert.match(settledPickRow, /settledPickValue/, "Detailed winner legs must show the result");
});

test("winner modal close icon has no circular fill", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const closeStyles = sliceBetween(css, ".winnerEntryModal__close {", ".winnerEntryModal__close .libraryIcon");
  assert.match(closeStyles, /background: transparent/);
  assert.doesNotMatch(closeStyles, /border-radius/);
});

test("styles every phase-specific specimen class", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const classNames = [...specimen.matchAll(/className="([^"]+)"/g)]
    .flatMap((match) => match[1].split(/\s+/))
    .filter((className) => className.startsWith("phase"));

  for (const className of new Set(classNames)) {
    assert.ok(css.includes(`.${className}`), `Missing specimen styles for .${className}`);
  }
});

test("component specimens use a single-card tab browser", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  assert.match(specimen, /role="tablist"/);
  assert.match(specimen, /role="tab"/);
  assert.match(specimen, /role="tabpanel"/);
  assert.match(specimen, /flattenPhaseComponentNodes\(content\)/);
  assert.match(specimen, /componentCards\[selectedComponentIndex\]/);
  assert.match(specimen, /Previous component/);
  assert.match(specimen, /Next component/);
  assert.doesNotMatch(specimen, /phaseSpecimen__grid phaseSpecimen__grid--components">\{content\}/);
});

test("analytics and metrics tabs begin with phase 2", async () => {
  const [page, css, manifest] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../docs/component-state-manifest.md", import.meta.url), "utf8"),
  ]);
  const analytics = sliceBetween(page, "const PHASE_ANALYTICS", "const FINAL_DEMO_PHASE");
  const analyticsCard = sliceBetween(page, "function PhaseAnalyticsCard", "function PhaseComponentSpecimen");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  for (let phase = 2; phase <= 14; phase += 1) {
    assert.match(analytics, new RegExp(`\\n  ${phase}: \\{`), `Phase ${phase} must define analytics recommendations`);
  }
  assert.doesNotMatch(analytics, /\n  1: \{/, "Phase 1 does not need an analytics review card");
  for (const section of ["Recommended events", "Success metrics"]) {
    assert.match(analyticsCard, new RegExp(section));
  }
  assert.doesNotMatch(analyticsCard, /Required properties|phaseAnalyticsChips/, "Analytics guidance should not prescribe an implementation property schema");
  assert.match(specimen, /PHASE_ANALYTICS\[phase\]/);
  assert.match(specimen, /<PhaseAnalyticsCard\b/);
  assert.match(specimen, /card\.type === PhaseAnalyticsCard/);
  assert.match(analytics, /sports_matchup_impression/);
  assert.match(analytics, /referral_signup_completed/);
  assert.match(analytics, /community_pick_copied/);
  assert.match(analytics, /search_zero_results_viewed/);
  assert.match(analytics, /pickup_submission_completed/);
  assert.match(analytics, /Do not send raw query text or PII/);
  assert.match(analytics, /Do not send raw query text, names, handles, or PII/);
  assert.match(css, /\.phaseAnalyticsEvent code \{[^}]*font-size: 12px;/s);
  assert.match(css, /\.phaseAnalyticsLayout \{[^}]*grid-template-columns:/s);
  assert.match(manifest, /Analytics & metrics tabs begin with Phase 2/);
});

test("component specimen hosts preserve their in-context widths", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.phaseSpecimen__grid--components > article\.phaseComponentCard--actual \{[^}]*padding: 0;[^}]*border: 0;[^}]*background: transparent;/s, "Component specimens must sit directly on the page canvas instead of inside a second card surface");
  assert.match(css, /\.phaseActualComponent--combo \{[^}]*max-width: 477px/s);
  assert.match(css, /\.phaseActualComponent--slip \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--entry \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--account \{[^}]*max-width: 388px/s);
  assert.match(css, /\.phaseActualComponent--search \{[^}]*max-width: 720px/s);
  assert.match(css, /\.phaseActualComponent--advanced-search \{[^}]*max-width: 848px/s);
  assert.match(css, /\.phaseActualComponent--winner-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--crypto-chart \{[^}]*max-width: 862px/s);
  assert.match(css, /\.phaseActualComponent--featured-market-card \{[^}]*max-width: 354px;[^}]*height: 292px/s);
  assert.match(css, /\.phaseActualComponent--settings \{[^}]*max-width: 760px/s);
  assert.match(css, /\.phaseActualComponent--settings-dialog \{[^}]*max-width: 440px/s);
  assert.match(css, /\.phaseActualComponent--market-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--pickup-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--community-card \{[^}]*max-width: 610px/s);
  assert.match(css, /\.phaseActualComponent--market-main \{[^}]*max-width: 848px/s);
  assert.match(css, /\.phaseActualComponent--trade-ticket \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--portfolio-follow \{[^}]*max-width: 1240px/s);
  assert.match(css, /\.phaseScoreboardSpecimen \{[^}]*max-width: 848px/s);
  assert.doesNotMatch(css, /\.phaseActualComponent--page > \.settingsContent,[\s\S]*?max-width: none/);
});

test("Recent-winners component tabs isolate the same discovery and winner molecules used in context", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const preview = sliceBetween(page, "function SportsLeaguePreview", "function HomeMatchupCard");
  const phaseSix = sliceBetween(page, ": phase === 6 ? <>", ": phase === 5 ? <>");

  assert.match(preview, /featuredPrebuilt === undefined \? PREBUILTS\[league\]\?\.\[0\] : featuredPrebuilt/);
  assert.match(preview, /homeSportsGrid--no-parlay/);
  assert.match(preview, /homeSportsGrid--single-matchup/);
  assert.match(preview, /homeMatchupRail--single/);
  assert.match(phaseSix, /<PhaseHomeMatchupSpecimen\b/);
  assert.match(phaseSix, /<PhaseWinnerCardSpecimen\b/);
  assert.doesNotMatch(phaseSix, /<SportsLeaguePreview\b/, "Components must not recreate the assembled league section");
});

test("Home component tabs isolate the shared feature molecules", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseFive = sliceBetween(page, ": phase === 5 ? <>", ": phase === 7 ? <>");

  for (const renderer of ["PhaseContestFeaturedSpecimen", "HomeDepositOffer", "HomeReferralBanner", "PhaseHomeLeaderboardSpecimen"]) assert.match(phaseFive, new RegExp(`<${renderer}\\b`));
  assert.doesNotMatch(phaseFive, /<HomeOverview\b/, "The component page must not show the assembled Home page");
});

test("Home leaderboard preserves both contest conditions in one responsive tabbed module", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const leaderboardModule = sliceBetween(page, "function HomeLeaderboardModule", "function HomeLeaderboard()");

  assert.match(page, /HOME_LEADERBOARD_CONDITIONS/);
  assert.match(leaderboardModule, /role="tablist"/);
  assert.match(leaderboardModule, /Highest weekly PnL/);
  assert.match(leaderboardModule, /Highest weekly combo/);
  assert.match(leaderboardModule, /dataset\.columns/);
  assert.match(leaderboardModule, /dataset\.rows/);
});

test("Settings components are catalogued individually and assembled by the page", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const settingsPage = sliceBetween(page, "function SettingsPage", "// Account side panel");
  const phaseSeven = sliceBetween(page, ": phase === 7 ? <>", ": phase === 3 ? <>");
  const sharedSettingsComponents = ["SettingsProfileCard", "SettingsNotificationRow", "SettingsAnonymousModeRow", "SettingsAccountField"];

  for (const component of sharedSettingsComponents) {
    assert.match(settingsPage, new RegExp(`<${component}\\b`), `SettingsPage must assemble ${component}`);
  }
  assert.doesNotMatch(phaseSeven, /<SettingsPage\b/, "The Settings component page must not recreate the full destination");
  for (const label of ["Profile editor", "Connected account row", "Notification preference row", "Read-only account field", "Copyable account field", "Change-handle dialog"]) {
    assert.match(phaseSeven, new RegExp(label));
  }

  const profileSpecimen = sliceBetween(page, "function PhaseSettingsProfileSpecimen", "function PhaseSettingsConnectedAccountSpecimen");
  const connectedSpecimen = sliceBetween(page, "function PhaseSettingsConnectedAccountSpecimen", "function PhaseSettingsNotificationSpecimen");
  const dialogSpecimen = sliceBetween(page, "function PhaseSettingsHandleDialogSpecimen", "function PhaseCommunityPickCardSpecimen");
  for (const state of ["default", "edited", "invalid", "saved"]) assert.match(profileSpecimen, new RegExp(`"${state}"`));
  for (const state of ["disconnected", "connecting", "connected"]) assert.match(connectedSpecimen, new RegExp(`"${state}"`));
  for (const state of ["default", "invalid", "valid"]) assert.match(dialogSpecimen, new RegExp(`"${state}"`));
});

test("Mention and culture phases catalogue molecules instead of recreating destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 9 ? <>");
  const phaseEleven = sliceBetween(page, ": phase === 11 ? <>", ": phase === 12 ? <>");
  const collection = sliceBetween(page, "function MarketCollectionLobby", "function buildOddsHistory");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEntriesPanel");

  for (const branch of [phaseThree, phaseEleven]) {
    assert.doesNotMatch(branch, /<MarketCollectionLobby\b|<GenericMarketDetail\b/, "Component phases must not render full market destinations");
    for (const component of branch === phaseThree ? ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseSlipSpecimen"] : ["PhaseMarketCardSpecimen"]) {
      assert.match(branch, new RegExp(`<${component}\\b`));
    }
  }
  assert.match(collection, /<MentionMarketCard\b/);
  assert.match(collection, /<CollectionMarketCard\b/);
  for (const component of ["MarketDetailHeader", "MarketContractRow", "MarketInfoPanel", "RelatedMarketRow"]) {
    assert.match(detail, new RegExp(`<${component}\\b`), `GenericMarketDetail must assemble ${component}`);
  }

  const marketLifecycleSets = sliceBetween(page, "const MARKET_HEADER_LIFECYCLES", "function phaseMarketFor");
  const headerSpecimen = sliceBetween(page, "function PhaseMarketHeaderSpecimen", "function PhaseMarketChartSpecimen");
  const outcomeSpecimen = sliceBetween(page, "function PhaseMarketContractRowSpecimen", "function PhaseMarketInfoSpecimen");
  const ticketSpecimen = sliceBetween(page, "function PhaseSlipSpecimen", "function PhaseSearchRowsSpecimen");
  assert.match(headerSpecimen, /MARKET_HEADER_LIFECYCLES\[section\]\.map/, "Market headers must use their category-specific lifecycle set");
  assert.match(outcomeSpecimen, /MARKET_OUTCOME_LIFECYCLES\[section\]\.map/, "Market outcomes must use their category-specific lifecycle set");
  for (const state of ["scheduled", "live", "closed", "resolved"]) {
    assert.match(marketLifecycleSets, new RegExp(`"${state}"`), `Market components must expose ${state}`);
  }
  assert.match(marketLifecycleSets, /more: \["scheduled", "live", "suspended", "closed", "resolved"\]/, "Culture components retain their wider lifecycle coverage");
  assert.match(outcomeSpecimen, /"Not mentioned yet"[\s\S]*"Not mentioned"[\s\S]*>Mentioned</, "Mention outcomes must expose live and resolved mentioned/not-mentioned variants");
  assert.match(outcomeSpecimen, /said=\{state === "live" && mentioned\}/, "the live Mentioned variant must drive the production row state");
  for (const state of ["empty", "selected", "logged-out", "zero-stake", "price-changed", "unavailable", "suspended", "submitting", "success"]) {
    assert.match(ticketSpecimen, new RegExp(`"${state}"`), `Slips must expose ${state}`);
  }
});

test("Phase 3 component review shares one accessible, URL-backed earnings lifecycle", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");

  // The review vocabulary is customer-facing, while each option also carries
  // the underlying market lifecycle consumed by the shipping renderers.
  for (const [key, label, marketLifecycle] of [
    ["pre-call", "Pre-call", "scheduled"],
    ["live", "Live", "live"],
    ["settlement-pending", "Settlement pending", "closed"],
    ["resolved", "Resolved", "resolved"],
  ]) {
    assert.match(
      page,
      new RegExp(`key: "${key}", label: "${label}", marketLifecycle: "${marketLifecycle}"`),
      `${label} must map to the shipping ${marketLifecycle} lifecycle`,
    );
  }
  assert.match(specimen, /useSpecimenUrlState\("mentionsLifecycle", MENTION_COMPONENT_LIFECYCLES\)/, "copied and reloaded review URLs must restore the selected lifecycle");

  // Reuse the shared tab contract so the lifecycle is named, associated with
  // the specimen panel, roving-focus keyboard operable, and not just a row of
  // visually selected buttons.
  assert.match(specimen, /<ScenarioDomainTabs[\s\S]*?ariaLabel="Earnings component lifecycle"[\s\S]*?options=\{mentionLifecycleOptionsForReview\}[\s\S]*?value=\{mentionLifecycleValueForReview\}/);
  const tabs = sliceBetween(page, "function ScenarioDomainTabs", "type ScenarioDomainOption");
  for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) assert.match(tabs, new RegExp(`event\\.key === "${key}"`));
  assert.match(tabs, /role="tablist" aria-label=\{ariaLabel\}/);
  assert.match(tabs, /role="tab" aria-selected=\{value\.key === item\.key\} aria-controls=\{panelIdFor\(item\)\} tabIndex=\{value\.key === item\.key \? 0 : -1\}/);
});

test("Phase 3 Earnings detail header documents only Scheduled, Live, and Closed", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const lifecycleSets = sliceBetween(page, "const MENTION_COMPONENT_LIFECYCLES", "const MENTION_COMPONENT_OUTCOME_VARIANTS");
  const headerLifecycles = sliceBetween(lifecycleSets, "const MENTION_HEADER_LIFECYCLES", "];", true);
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");
  const applicability = sliceBetween(page, "const MENTION_COMPONENT_APPLICABILITY", "function PhaseComponentSpecimen");

  assert.match(headerLifecycles, /key: "pre-call", label: "Scheduled", marketLifecycle: "scheduled"/);
  assert.match(headerLifecycles, /key: "live", label: "Live", marketLifecycle: "live"/);
  assert.match(headerLifecycles, /key: "settlement-pending", label: "Closed", marketLifecycle: "closed"/);
  assert.doesNotMatch(headerLifecycles, /resolved|Resolved/, "the header must not offer a visually duplicate resolved state");
  assert.equal((headerLifecycles.match(/marketLifecycle:/g) ?? []).length, 3, "the header must expose exactly three lifecycle choices");

  assert.match(specimen, /const mentionLifecycleOptionsForReview = componentLabel === "Earnings detail header" \? MENTION_HEADER_LIFECYCLES : MENTION_COMPONENT_LIFECYCLES;/);
  assert.match(specimen, /const mentionLifecycleValueForReview = mentionLifecycleOptionsForReview\.find\(\(item\) => item\.key === mentionsLifecycleReview\.key\) \?\? mentionLifecycleOptionsForReview\.at\(-1\)!;/);
  assert.match(specimen, /componentLabel === "Earnings detail header" && mentionsLifecycleReview\.key === "resolved"[\s\S]*?setMentionsLifecycleReview\(MENTION_COMPONENT_LIFECYCLES\[2\]\)/, "a stale or copied resolved header URL must normalize to the shared pending key that the header labels Closed");
  assert.match(applicability, /"Earnings detail header": \["pre-call", "live", "settlement-pending"\]/);

  for (const label of ["Earnings outcome row", "Earnings Portfolio card", "Earnings Portfolio detail"]) {
    assert.match(
      applicability,
      new RegExp(`"${label}": \\["pre-call", "live", "settlement-pending", "resolved"\\]`),
      `${label} must retain the distinct resolved lifecycle`,
    );
  }
});

test("Phase 3 Earnings detail header composes transcript audio only for the shared live lifecycle", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const header = sliceBetween(page, "function PhaseMarketHeaderSpecimen", "function PhaseMentionLiveAudioSpecimen");

  assert.match(header, /const state = lifecycle\?\.marketLifecycle \?\? localState;/, "the detail-header specimen must consume the shared lifecycle mapping");
  assert.match(header, /section === "mentions" && state === "live" && <MentionLiveAudio \/>/, "only the mapped live lifecycle may compose transcript audio beneath the Mention header");
  assert.equal((header.match(/<MentionLiveAudio \/>/g) ?? []).length, 1, "Scheduled and Closed must not gain separate audio branches");
});

test("Phase 3 component lifecycle declares applicability instead of showing stale specimens", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");

  // Every Phase 3 component is deliberately assigned to its real lifecycle.
  // These focused assertions preserve the important boundaries: discovery,
  // charts and drafting stop before the call; audio exists only while live;
  // outcome/rules/related and Portfolio span the full progression. The header
  // stops at Closed because its Closed and Resolved anatomy is identical.
  const applicability = sliceBetween(page, "const MENTION_COMPONENT_APPLICABILITY", "function PhaseComponentSpecimen");
  const allStates = /\["pre-call", "live", "settlement-pending", "resolved"\]/;
  for (const label of ["Earnings outcome row", "Rules panel", "Related market row", "Earnings Portfolio card", "Earnings Portfolio detail"]) {
    assert.match(applicability, new RegExp(`"${label}": ${allStates.source}`), `${label} must follow the whole lifecycle`);
  }
  assert.match(applicability, /"Earnings detail header": \["pre-call", "live", "settlement-pending"\]/, "the header must stop at Closed instead of duplicating Resolved");
  for (const [label, states] of [
    ["Earnings market card", '["pre-call"]'],
    ["Embedded live transcript audio", '["live"]'],
    ["Earnings odds chart", '["pre-call"]'],
    ["Slip", '["pre-call"]'],
  ]) {
    assert.match(applicability, new RegExp(`"${label}": ${states.replaceAll("[", "\\[").replaceAll("]", "\\]")}`), `${label} must not appear outside ${states}`);
  }

  assert.match(specimen, /MENTION_COMPONENT_APPLICABILITY\[[^\]]+\]/, "applicability must follow the selected component rather than its fragile numeric index");
  const unavailable = sliceBetween(page, "function MentionComponentLifecycleUnavailable", "function PhaseMarketCardSpecimen");
  assert.match(unavailable, /role="note" aria-label=\{`\$\{component\} lifecycle availability`\}/);
  assert.match(unavailable, /Not applicable · \{lifecycle\.label\}/, "an inapplicable state needs an explicit explanation, not a stale component");
});

/* The component index drifted for two days without anything noticing: it listed
   the documented card count against the code and named three specimen symbols
   that do not exist. This asserts the doc against the source it documents. */
test("the component index matches the built specimen lists", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");

  /* Two shapes in the source: the sports phase writes its cards out longhand
     with a <strong> title, the others go through the actualCard() helper. */
  const cardTitles = (source) =>
    [...source.matchAll(/<strong>([^<]+)<\/strong>|actualCard\("([^"]+)"/g)]
      .map((match) => (match[1] ?? match[2]).replaceAll("&amp;", "&"));

  const codeCards = {
    1: cardTitles(sliceBetween(page, "phase === 1 ? <>", "</>")),
    2: cardTitles(sliceBetween(page, "phase === 2 ? <>", "</>")),
    3: cardTitles(sliceBetween(page, ": phase === 3 ? <>", ": phase === 9 ? <>")),
    4: cardTitles(sliceBetween(page, "const nflComponents", "const leagueDeltaComponents")),
  };

  for (const [phase, cards] of Object.entries(codeCards)) {
    const rows = [...index.matchAll(new RegExp(`^\\| ${phase} \\| ([^|]+)\\|`, "gm"))].map((match) => match[1].trim());
    assert.deepEqual(rows, cards, `Phase ${phase} component-index rows must match the cards the Components tab renders`);
  }

  // Every specimen wrapper the index names for phases 0-4 has to be real.
  const cited = [...index.matchAll(/^\| [0-4] \| [^|]+\| `([A-Za-z]+)`/gm)].map((match) => match[1]);
  assert.ok(cited.length > 10, "expected the index to cite specimen symbols for phases 0-4");
  for (const symbol of new Set(cited)) {
    assert.match(page, new RegExp(`function ${symbol}\\b|const ${symbol}\\b`), `${symbol} is cited by component-index.md but does not exist`);
  }
});

test("Phase 3 launches multi-term earnings calls and their Portfolio lifecycle only", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 9 ? <>");

  // A slate, not a single call: the lobby is a heading above one card without it.
  for (const ticker of ["NBIS", "DDOG", "CEG", "COP", "PH"]) {
    assert.match(page, new RegExp(`identity: \\{ symbol: "${ticker}"`), `${ticker} earnings market missing`);
  }
  assert.match(page, /What will Nebius say during its Q2 2026 earnings call\?/);
  // The date is the Phase 3 anchor; the time format is copy and free to change
  // (it has already gone from "8:00 AM ET" to "8am").
  assert.match(page, /closes: "Aug 12 • /);

  // Launch is one coherent shape: a company call with several word/phrase
  // outcomes. Count thresholds and standalone cards wait for Phase 11.
  assert.match(page, /id: "earnings-datadog-terms"/);
  assert.doesNotMatch(phaseThree, /Single-term mention card|Binary odds chart|variant="single"/);
  assert.match(phaseThree, /Earnings market card/);
  assert.match(phaseThree, /Embedded live transcript audio/);
  assert.match(phaseThree, /<PhaseMentionLiveAudioSpecimen\b/);
  assert.match(phaseThree, /Earnings Portfolio card/);
  assert.match(phaseThree, /Earnings Portfolio detail/);
  assert.match(page, /const MARKET_HEADER_LIFECYCLES:[\s\S]*?mentions: \["scheduled", "live", "closed"\],[\s\S]*?more: \[/, "an earnings-call header must expose exactly Scheduled, Live, and Closed");
  assert.match(page, /const MARKET_OUTCOME_LIFECYCLES:[\s\S]*?mentions: \["scheduled", "live", "closed", "resolved"\]/, "an earnings outcome row must use the same real call lifecycle");
  assert.match(page, /MARKET_HEADER_LIFECYCLES\[section\]\.map/, "the header specimen must use its category-specific lifecycle set");
  for (const id of ["earnings-conoco-buyback", "earnings-parker-tariff"]) {
    const market = sliceBetween(page, `id: "${id}"`, "resolutionSource");
    assert.match(market, /minPhase: 11/, `${id} must wait for the wider Mention taxonomy`);
  }
  assert.match(portfolio, /data-panel="ulta"[^>]*data-min-phase="3"/);
  assert.match(portfolio, /data-panel="ulta-won"[^>]*data-min-phase="3"/);
  assert.match(portfolio, /'ulta-won':\{ kind:'resolved'/);
  assert.match(page, /\[3, 4, 7, 8, 10, 11\]\.includes\(phase\)/, "Phase 3 must expose the Markets / Portfolio switch");

  // The wider mention category is deferred, and the gate is honoured everywhere
  // a market can be reached - related markets was the site filtering on category alone.
  const fedMarket = sliceBetween(page, 'id: "mention-fed-inflation",\n    category: "Mention"', "resolutionSource");
  assert.match(fedMarket, /minPhase: 11/);
  const mayorMarket = sliceBetween(page, 'id: "mention-mayor-transit"', "resolutionSource");
  assert.match(mayorMarket, /minPhase: 11/);
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEntriesPanel");
  assert.match(detail, /const related = [\s\S]{0,160}marketAvailable\(item, demoPhase\)/);
  assert.match(detail, /const showMarketChart = market\.category !== "Mention" \|\| market\.lifecycle === "scheduled" \|\| market\.lifecycle === undefined/, "earnings probability charts must be limited to the scheduled state");
  assert.match(detail, /isLiveMention[\s\S]*?<MentionLiveAudio \/>[\s\S]*?: showMarketChart[\s\S]*?: null/, "live calls use transcript audio while closed and resolved calls omit the probability chart");
  assert.match(page, /market\.category === "Mention" && lifecycle === "closed"[\s\S]{0,500}Reviewing transcript/, "closed Mention rows must communicate transcript review without retaining offers");
  assert.match(page, /market\.category === "Mention" && lifecycle === "resolved"[\s\S]{0,500}"Mentioned" : "Not mentioned"/, "resolved Mention rows must report the factual phrase result rather than render offer controls");
  assert.match(page, /const resolvedPhraseResult = mentionSettledSide\(contract\) === "yes" \? "Mentioned" : "Not mentioned";/, "entry legs must report the phrase result separately from the entry win/loss");

  // The build milestone is specific while the product destination stays concise.
  assert.match(page, /\{ id: 3, name: "Earnings mentions"/);
  assert.match(page, /const mentionSectionLabel = \(_phase: number\) => "Mentions"/);

  // Cut 2026-08-06: schedule, its fixtures, its demo control and its specimen.
  assert.doesNotMatch(page, /EARNINGS_SCHEDULE/);
  assert.doesNotMatch(page, /demo-earnings-schedule/);
  assert.doesNotMatch(phaseThree, /PhaseEarningsScheduleSpecimen/);
});

test("live Mention audio keeps elapsed time unadorned and removes trailing dead space", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const audio = sliceBetween(page, "function MentionLiveAudio", "const MENTION_SAID_TICK_MS");

  assert.doesNotMatch(audio, /Timer\.svg|Stopwatch/);
  assert.match(audio, /className="detailLiveStatus"><i aria-hidden="true" \/>Live<\/span>/);
  assert.doesNotMatch(audio, />Live transcript<\/span>/, "the audio panel status should not repeat the transcript context");
  assert.match(audio, /className="mentionLiveAudio__elapsed" aria-label=\{`Call running for \$\{elapsed\}`\}>\{elapsed\}<\/span>/);
  assert.match(css, /\.mentionLiveAudio__toggle \{[^}]*margin-left: auto;/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.mentionLiveAudio \{[\s\S]*?display: grid;[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto auto;[\s\S]*?"waveform waveform waveform";/);
  assert.match(css, /\.mentionLiveAudio__toggle \{ grid-area: toggle; margin-left: 0; \}/);
  assert.match(css, /\.mentionWaveform \{ grid-area: waveform; width: 100%; \}/);
});

test("Phase 5 uses documented earnings Mention cards beside the chart and places overflow below winners", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const allMarkets = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");

  for (const state of ["none", "one", "overflow"]) assert.match(page, new RegExp(`id: "${state}"`));
  assert.doesNotMatch(page, /id: "two"/);
  assert.match(allMarkets, /DETAIL_MARKETS\.filter\(\(market\) => market\.category === "Mention" && marketAvailable\(market, demoPhase\)\)/);
  assert.doesNotMatch(allMarkets, /MIXED_MARKETS\.filter\(\(market\) => market\.category === "Mention"\)/);
  assert.match(allMarkets, /const railMentionMarkets = availableMentionMarkets\.slice\(0, 2\);/);
  assert.match(allMarkets, /const overflowMentionMarkets = availableMentionMarkets\.slice\(2\);/);
  assert.match(allMarkets, /railMentionMarkets\.map\(\(market\) => <MentionMarketCard/);
  assert.match(allMarkets, /overflowMentionMarkets\.map\(\(market\) => <MentionMarketCard/);
  assert.match(allMarkets, /breadthHero--withMentions/);
  assert.match(allMarkets, /breadthHero--cryptoOnly/);
  assert.match(allMarkets, /<h2 id="more-mentions-title">More mention markets<\/h2>/);
  assert.doesNotMatch(allMarkets, />More Mention markets</);
  assert.match(allMarkets, /Predict what companies will say on upcoming earnings calls\./);
  assert.doesNotMatch(allMarkets, /continue below the featured chart/);
  const recentWinnersIndex = allMarkets.indexOf("<RecentSportsWins");
  const moreMentionsIndex = allMarkets.indexOf('id="more-mentions-title"');
  assert.ok(recentWinnersIndex >= 0 && moreMentionsIndex > recentWinnersIndex, "Recent winners should render before the overflow Mention market section");
  assert.match(controls, /demo-phase-five-mentions/);
  assert.match(css, /\.breadthHero--cryptoOnly \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.liveMentionRail--two \{ grid-template-rows: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(css, /\.liveMentionRail--two \.mentionCollectionCard \{ min-height: 0; height: 100%; \}/);
});

test("the expanded Markets header separates its subcategories from primary destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const desktopNav = sliceBetween(page, '<nav className="desktopNav"', "</nav>");

  assert.match(page, /const showNavMarketSections =[^;]*activePage === "Markets"[^;]*;/);
  assert.match(desktopNav, /className=\{showNavMarketSections \? "navSubLinks" : "navSubLinks navSubLinks--closed"\}/);
  assert.match(css, /\.navSubLinks::after \{[\s\S]{0,180}width: 1px;[\s\S]{0,180}height: 24px;[\s\S]{0,180}background: var\(--divider\);[\s\S]{0,40}\}/);
  assert.match(css, /\.navSubLinks--closed \{[^}]*max-width: 0;[^}]*opacity: 0;/, "the separator must collapse with the Markets subnavigation");
});

test("portfolio visitor profiles and Phase 9 share the same follow control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  const phaseNine = sliceBetween(page, ": phase === 9 ? <>", ": phase === 11 ? <>");
  const profileBar = sliceBetween(page, "function PortfolioProfileFollowBar", "const REACTION_EMOJI");

  assert.match(appShell, /<PortfolioProfileFollowBar\b/);
  assert.match(phaseNine, /<PhasePortfolioFollowSpecimen\b/);
  assert.doesNotMatch(phaseNine, /<RecentWinners\b|<PhaseRecentWinnersSpecimen\b/, "The Social component page must not recreate the Recent winners section");
  assert.match(profileBar, /<FollowButton\b/);
  assert.match(phaseNine, /Portfolio profile follow control/);
});

test("Community components use shared cards and expose disclosure, copied, reaction, and empty states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const feed = sliceBetween(page, "function TailFadeFeed", "function SettingsProfileCard");
  const card = sliceBetween(page, "function CommunityPickCard", "function TailFadeFeed");
  const followButton = sliceBetween(page, "function FollowButton", "function PortfolioProfileFollowBar");
  const specimens = sliceBetween(page, "function PhaseCommunityPickCardSpecimen", "function PhasePortfolioFollowSpecimen");
  const phaseNine = sliceBetween(page, ": phase === 9 ? <>", ": phase === 11 ? <>");

  assert.match(feed, /<CommunityPickCard\b/);
  assert.match(feed, /<CommunityFeedEmpty\b/);
  assert.match(feed, /const entries = FOLLOW_FEED;/, "Community picks should remain visible whether or not their authors are followed");
  assert.doesNotMatch(feed, /FOLLOW_FEED\.filter\(\(entry\) => following\.includes\(entry\.handle\)\)/);
  assert.match(feed, /following=\{following\.includes\(entry\.handle\)\} onToggleFollow=\{onToggleFollow\}/);
  assert.match(feed, /Live entries from across the community/);
  assert.doesNotMatch(feed, /people you follow/);
  assert.equal((card.match(/<FollowButton\b/g) ?? []).length, 1, "Community cards should reuse one shared follow control");
  assert.match(card, /<FollowButton handle=\{entry\.handle\} following=\{following\} onToggle=\{onToggleFollow\} size="sm" \/>/);
  assert.doesNotMatch(card, /className=[^\n]*followButton/, "Community cards must not hand-roll a parallel follow control");
  assert.match(followButton, /aria-pressed=\{following\}/);
  assert.match(followButton, /event\.stopPropagation\(\); onToggle\(handle\);/);
  assert.match(css, /\.feedCard__headActions \{[^}]*display: flex;[^}]*align-items: center;[^}]*gap: 8px;/);
  assert.match(css, /\.feedCard__headActions \.sharePageMenu \{ margin-left: 0; \}/);
  assert.match(css, /@media \(max-width: 520px\) \{[\s\S]{0,240}\.feedCard__head \{[^}]*flex-wrap: wrap;[^}]*\}[\s\S]{0,160}\.feedCard__headActions \{[^}]*width: 100%;[^}]*justify-content: flex-end;/);
  assert.match(css, /@media \(max-width: 720px\) \{ \.tailFadeList \{ grid-template-columns: minmax\(0, 1fr\); \} \}/);
  assert.match(card, /<Reactions\b/);
  assert.match(card, /<SharePageMenu\b/);
  for (const state of ["collapsed", "expanded", "copied", "no-reactions"]) {
    assert.match(specimens, new RegExp(`"${state}"`), `Community cards must expose ${state}`);
  }
  assert.match(specimens, /const \[following, setFollowing\] = useState\(false\);/);
  assert.match(specimens, /<CommunityPickCard[^>]*following=\{following\}[^>]*onToggleFollow=\{\(\) => setFollowing/);
  assert.match(phaseNine, /<PhaseCommunityEmptySpecimen\b/);
  assert.doesNotMatch(phaseNine, /<PhaseCommunityPicksSpecimen\b|<TailFadeFeed\b/, "The component page must not recreate the full feed");
});

test("phase 1 exposes Featured contest card variants through one shared specimen", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseOne = sliceBetween(page, "const content = phase === 1 ? <>", ": phase === 2 ? <>");
  const variants = sliceBetween(page, "const FEATURED_CONTEST_COMPONENT_VARIANTS", "function PhaseFeaturedContestCardSpecimen");

  assert.match(phaseOne, /<PhaseFeaturedContestCardSpecimen\b/);
  for (const variant of ["core-roster", "core-survivor", "crypto-prediction", "crypto-outcast", "culture-tweet", "culture-mentions"]) assert.match(variants, new RegExp(`card: "${variant}"`));
});

test("sports specimens reuse the in-context component renderers and expose lifecycle states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");

  for (const sharedRenderer of ["SportsHeroBlockSpecimen", "SportsCompactMatchupSpecimen", "HomeComboCard", "SportsScoreboardSpecimen", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsSlipVariantsSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(sportsInventory, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must be rendered by the sports component pages`);
  }
  assert.match(sportsInventory, /<SportsSlipVariantsSpecimen game=\{specimenGame\}/);
  assert.match(sportsInventory, /<SportsSlipWarningsSpecimen/);
  assert.doesNotMatch(sportsInventory, /phaseMatchupCard|phaseComboCard|phaseScoreboard|phaseGameMatrix|phasePropRow|phaseLineupCard/, "Sports specimens must not use parallel mock renderers");

  for (const sharedRenderer of ["HomeMatchupCard", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsScoreboardSpecimen", "SportsSlipSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(leagueDeltas, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must render the NHL and NBA difference`);
  }
  assert.match(leagueDeltas, /<SportsSlipSpecimen game=\{specimenGame\} providerStates/);
  assert.match(leagueDeltas, /NHL-compatible picks/);
  assert.match(leagueDeltas, /NBA-compatible picks/);
  assert.match(leagueDeltas, /Portfolio lifecycle outcomes/);
  assert.match(leagueDeltas, /Different from NFL:/);
  assert.match(specimen, /differences from NFL/);
  assert.doesNotMatch(leagueDeltas, /HomeComboCard|SportsProbabilityChart/, "Unchanged NFL discovery components must not be repeated on NHL or NBA pages");

  const scoreboard = sliceBetween(page, "function SportsScoreboardSpecimen", "function SportsGameCardSpecimen");
  assert.match(page, /type SportsDemoGameState =/);
  for (const state of ["nhl-power-play", "nhl-penalties", "nhl-empty-net", "nhl-intermission", "nhl-playoff-overtime", "nhl-shootout", "nhl-final-so", "nba-low-shot-clock", "nba-bonus-both", "nba-end-quarter", "nba-halftime", "nba-double-overtime", "nba-final-2ot"]) {
    assert.match(page, new RegExp(`\\| "${state}"`), `League-aware scoreboard state ${state} must be typed`);
  }
  assert.match(page, /const sportsDemoStatesForLeague = \(league: LeagueId\) => league === "NHL" \? NHL_DEMO_GAME_STATES : league === "NBA" \? NBA_DEMO_GAME_STATES : SPORTS_DEMO_GAME_STATES;/);
  assert.match(scoreboard, /sportsDemoStatesForLeague\(game\.league\)\.map/);
  assert.match(scoreboard, /<SportsScoreboard game=\{game\} gameState=\{gameState\}/);
  assert.match(scoreboard, /!sportsStateHidesProbability\(gameState\) && <SportsProbabilityChart/);
  assert.match(scoreboard, /useState<"expanded" \| "collapsed">\("expanded"\)/);
  assert.match(scoreboard, /phaseScoreboardSpecimen--\$\{presentation\}/);

  const entry = sliceBetween(page, "function SportsEntryStateSpecimen", "function PhaseReferralSpecimen");
  assert.match(entry, /\["live", "won", "lost", "void", "partial"\]/);
  assert.match(entry, /<SportsEntriesPanel/);
  assert.doesNotMatch(entry, /<SportsLiveEntry|<SportsSettledEntry/, "The specimen must use the same entries panel as the event rail");

  const gameCard = sliceBetween(page, "function SportsGameCardSpecimen", "function SportsPropSpecimen");
  const prop = sliceBetween(page, "function SportsPropSpecimen", "function SportsLineupsSpecimen");
  const lineups = sliceBetween(page, "function SportsLineupsSpecimen", "function SportsSlipSpecimen");
  for (const state of ["default", "selected", "suspended"]) {
    assert.match(gameCard, new RegExp(`"${state}"`), `Game markets must expose ${state}`);
    assert.match(prop, new RegExp(`"${state}"`), `Player props must expose ${state}`);
  }
  assert.match(lineups, /Projected/);
  assert.match(lineups, /Confirmed/);

  const slip = sliceBetween(page, "function SportsSlipSpecimen", "function SportsEntryStateSpecimen");
  const slipStates = sliceBetween(page, "const SLIP_SPECIMEN_STATES", "type DemoPhase");
  for (const state of ["empty", "normal", "logged-out", "zero-stake", "cannot-combine", "price-unavailable", "price-changed", "suspended", "repricing", "success"]) {
    assert.match(slipStates, new RegExp(`"${state}"`), `Slip component page must expose ${state}`);
  }
  assert.match(slip, /submitted=\{specimenState === "success"\}/);
  assert.match(slip, /authState=\{specimenState === "logged-out" \? "logged-out" : "logged-in"\}/);
  assert.match(slip, /setStake\(next === "zero-stake" \? 0 : 10\)/);
});

test("Phase 4 portfolio documentation covers market entries, not contests", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolioStates = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");
  const phaseFour = sliceBetween(page, "const nflComponents =", "const leagueName =");

  assert.doesNotMatch(portfolioStates, /key: "contest"/);
  assert.doesNotMatch(phaseFour, /scheduled roster contests|multi-entry contests/);
});

test("delayed and rescheduled sports events preserve their pregame context and probability history", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const probabilityRule = sliceBetween(page, "const sportsStateHidesProbability", "const sportsStatePreservesPregameContext");
  const chart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "type EventChatMessage");

  assert.doesNotMatch(probabilityRule, /delayed|rescheduled/, "schedule interruptions must not discard the existing pregame probability history");
  assert.match(page, /const sportsStatePreservesPregameContext = \(state: SportsDemoGameState\) => state === "pregame" \|\| state === "delayed" \|\| state === "rescheduled";/);
  assert.match(scoreboard, /const showsPregameContext = sportsStatePreservesPregameContext\(gameState\);/);
  assert.match(scoreboard, /\{showsPregameContext && <em>\{game\.home\.record\}<\/em>\}/);
  assert.match(scoreboard, /\{showsPregameContext && <em>\{game\.away\.record\}<\/em>\}/);
  assert.match(scoreboard, /\{showsPregameContext && <small>\{game\.league === "NHL" \? "Expected goalies • TBD" : <CoverageMeta coverage=\{game\.coverage\} \/>\}<\/small>\}/);
  assert.match(scoreboard, /\{showsPregameContext && <MatchupFormStats game=\{game\} variant="detail" \/>\}/);
  assert.match(chart, /const isPregameTimeline = sportsStateUsesPregameProbabilityTimeline\(gameState\);/);
  assert.match(chart, /const dateLabel = isPregameTimeline/);
  assert.match(detail, /const hideProbability = sportsStateHidesProbability\(gameState\);/);
  assert.match(detail, /\{!hideProbability && <SportsProbabilityChart game=\{game\} gameState=\{gameState\}/);
});

test("postponed sports events retain a paused pregame probability history", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const probabilityRule = sliceBetween(page, "const sportsStateHidesProbability", "const sportsStatePreservesPregameContext");
  const chart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "type EventChatMessage");

  assert.doesNotMatch(probabilityRule, /postponed/, "postponement must not discard the existing probability history");
  assert.match(page, /const sportsStateUsesPregameProbabilityTimeline = \(state: SportsDemoGameState\) => sportsStatePreservesPregameContext\(state\) \|\| state === "postponed";/);
  assert.match(chart, /const isPregameTimeline = sportsStateUsesPregameProbabilityTimeline\(gameState\);/);
  assert.match(chart, /const pulseEndpoints = gameState === "pregame" \|\| sportsStateHasRunningClock\(gameState\);/);
  assert.match(detail, /\{gameState === "pregame" && <div className="matchupWinnerPair"/);
  assert.equal((detail.match(/\{gameState === "pregame" && <div className="eventSection" data-section="markets">/g) ?? []).length, 3, "postponed charts must not reopen market selection surfaces");
});

test("suspended scoreboards show period and clock once with a clear score lane", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const presentation = sliceBetween(page, "function sportsScoreboardPresentation", "function finalGameState");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");

  assert.match(presentation, /gameState === "suspended"[^\n]*status: "Game suspended", period: live\.period, context: `\$\{live\.clock\} · Existing entries remain active`/);
  assert.match(scoreboard, /\{\(isSettlementPending \|\| isStatCorrection \|\| isForfeit\) && <small className="scoreboardCenter__eventMessage">\{activeDetail\}<\/small>\}/);
  assert.doesNotMatch(scoreboard, /\{\(isSuspended \|\| isSettlementPending \|\| isStatCorrection\) && <small/);
  assert.match(css, /@media \(min-width: 901px\) \{[\s\S]{0,300}\.matchupScoreboard--suspended \{ grid-template-columns: minmax\(0, 1fr\) 280px minmax\(0, 1fr\); \}/);
});

test("NFL exceptional event states carry from scoreboard controls into Portfolio", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");
  const presentation = sliceBetween(page, "function sportsScoreboardPresentation", "function finalGameState");
  const portfolioStates = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");

  for (const [id, label] of [["delayed", "Delayed"], ["suspended", "Suspended"], ["rescheduled", "Rescheduled"], ["settlement-pending", "Settlement pending"], ["stat-correction", "Stat correction"], ["no-contest", "No contest"], ["forfeit", "Forfeit"], ["postponed", "Postponed"], ["canceled", "Canceled"]]) {
    assert.match(page, new RegExp(`\\{ id: "${id}", label: "${label}" \\}`));
  }
  assert.match(page, /New date to be announced/);
  assert.match(page, /New start time pending/);
  assert.match(presentation, /Game suspended/);
  assert.match(presentation, /Settlement pending/);
  assert.match(presentation, /Official stats corrected/);
  assert.match(page, /No contest/);
  assert.match(presentation, /gameState === "forfeit"[^\n]*status: "Final", context: "Forfeit"/);
  assert.doesNotMatch(presentation, /status: "Final • Forfeit"/);
  assert.match(scoreboard, /isForfeit \? "Forfeit" : ""/);
  assert.match(scoreboard, /<strong>\{presentation\.status\}<\/strong>[\s\S]*?\{presentation\.context && <span[^>]*>\{presentation\.context\}<\/span>\}/);
  assert.match(page, /Affected entries will be refunded/);
  assert.match(css, /@media \(min-width: 901px\)[\s\S]*?\.matchupScoreboard--canceled \.scoreboardCenter__eventMessage,[\s\S]*?\.matchupScoreboard--no-contest \.scoreboardCenter__eventMessage \{ max-width: none; white-space: nowrap; \}/);
  assert.doesNotMatch(scoreboard, /isUnavailable\s*&&\s*<SportsProbabilityChart/);
  assert.match(portfolioStates, /key: "phi-ml-postponed", label: "Postponed"/);
  assert.match(portfolioStates, /key: "phi-ml-canceled", label: "Canceled • refunded"/);
  for (const key of ["phi-ml-delayed", "phi-ml-suspended", "phi-ml-rescheduled", "phi-ml-settlement-pending", "phi-stat-correction", "phi-ml-no-contest", "phi-ml-forfeit"]) {
    assert.match(portfolioStates, new RegExp(`key: "${key}"`));
    assert.match(portfolio, new RegExp(`data-panel="${key}"`));
    assert.match(portfolio, new RegExp(`'${key}':\\{`));
  }
  assert.match(portfolio, /data-panel="phi-ml-postponed"[\s\S]*?SF @ PHI • Postponed/);
  assert.match(portfolio, /data-panel="phi-ml-canceled"[\s\S]*?Canceled • Refunded/);
  assert.match(portfolio, /'phi-ml-postponed':\{[\s\S]*?\['Date TBD','Status'\]/);
  assert.match(portfolio, /'phi-ml-canceled':\{[\s\S]*?\['\$25','Returned'\]/);
  assert.match(portfolio, /The game was canceled, so the pick was voided and your \$25 was returned\./);
  assert.match(portfolio, /This demo uses the carry-over policy/);
  assert.match(portfolio, /remains Active until the official result is confirmed/);
  assert.match(portfolio, /recalculated from Won to Lost/);
  assert.match(portfolio, /Forfeit settlement follows explicit market rules/);
});

test("mobile portfolio cards preserve one-row Mention and sports-combo chips", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const mobile = sliceBetween(portfolio, "@media (max-width:768px)", "/* contest rows:");

  assert.match(mobile, /\.fcard \.fleg,\.fcard \.optrow\{order:3;width:100%\}/);
  assert.doesNotMatch(mobile, /\.fcard \.optrow\{display:none\}/);
  assert.match(portfolio, /embeddedPortfolioParams\.get\('viewport'\)==='mobile'/);
  assert.doesNotMatch(portfolio, /html\.mobile-preview \.fcard \.optrow\{display:none\}/);
  assert.match(portfolio, /const maxRows=1/);
  assert.match(portfolio, /document\.fonts\.ready\.then\(collapseChips\)/);
  assert.match(portfolio, /window\.addEventListener\('load',collapseChips\)/);
  assert.match(page, /mobile \|\| new URLSearchParams\(window\.location\.search\)\.get\("viewport"\) === "mobile"/);
  assert.match(page, /isMobileReview \? `&viewport=mobile&sheetMax=\$\{sheetMax\}` : ""/);
});

test("mobile settled market cards keep the payout in their metric row", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const mobile = sliceBetween(portfolio, "/* resolved rows: same fixed rails; dots meter spans two */", "/* sheet view carries Details");

  assert.match(mobile, /\.rmetrics \.metric\.left\{flex:0 1 auto\}/);
  assert.match(mobile, /\.rmetrics \.metric\.left:has\(\.fdots\)\{flex:1 1 auto\}/);
});

test("mobile resolved cards distribute their metrics across the full row", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const mobile = sliceBetween(portfolio, "/* resolved rows: same fixed rails; dots meter spans two */", "/* sheet view carries Details");

  // Content-width cells spread edge to edge rather than equal rails, so the
  // label reads from the left, any middle cell centres, and the figure that
  // matters lands on the card's right edge.
  assert.match(mobile, /\.rmetrics\{width:100%;display:flex;justify-content:space-between/);
  assert.match(mobile, /\.rmetrics \.metric:not\(:first-child\):not\(:last-child\)\{align-items:center;text-align:center\}/);
  assert.match(mobile, /\.rmetrics \.metric:last-child\{align-items:flex-end;text-align:right\}/);
});

test("mobile portfolio-panel specimens show non-interactive navigation", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /previewNavigationDisabled = document\.documentElement\.classList\.contains\('specimen-panel'\) && document\.documentElement\.classList\.contains\('mobile-preview'\)/);
  assert.match(portfolio, /navigationDisabled = previewNavigationDisabled \? ' disabled aria-disabled="true"' : ''/);
  assert.match(portfolio, /\.pv-x:disabled\{opacity:\.22;cursor:default\}/);
});

test("mobile portfolio-panel specimens preserve bottom-sheet anatomy", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /html\.mobile-preview\.specimen-panel \.panel\{position:relative;inset:auto;width:100%;max-width:none;/);
  assert.match(portfolio, /html\.mobile-preview\.specimen-panel \.panel::before\{content:'';position:absolute;/);
  assert.match(portfolio, /html\.mobile-preview\.specimen-panel \.pv\{padding:32px 20px 24px\}/);
});

test("mobile portfolio sheets omit neighbouring-entry arrows", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /html\.mobile-preview \.pv-arrows,\s*html\.mobile-preview \.pv-x\{display:none\}/);
  assert.match(portfolio, /@media \(max-width:600px\)\{[\s\S]*?\.pv-arrows\{display:none\}/);
});

test("mobile portfolio sheets do not repeat the scheduled start as a metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const mobileSheet = document\.documentElement\.classList\.contains\('mobile-preview'\) \|\| window\.matchMedia\('\(max-width:600px\)'\)\.matches;/);
  assert.match(portfolio, /!\(mobileSheet && m\[1\]==='Starts'\)/);
});

test("three-column portfolio metric rows centre their middle value", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.pv-metrics \.metric:nth-child\(2\):nth-last-child\(2\)\{align-items:center;text-align:center\}/);
});

test("portfolio sheets omit the metric divider when no detail follows", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const hasDetailBelowMetrics = Boolean\(chart \|\| etabs \|\| rows \|\| linescore \|\| fill\);/);
  assert.match(portfolio, /const detailDivider = hasDetailBelowMetrics \? `<div class="pv-divider\$\{t\.linescore&&!chart&&!etabs\?' pv-divider--linescore':''\}"><\/div>` : '';/);
  assert.match(portfolio, /\$\{detailDivider\}\n    \$\{chart\}/);
});

test("live spread legs show no premature result or progress rail", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const hasProgress=Boolean\(r\.progress && r\.progress\.type!=='spread'\);/);
  assert.match(portfolio, /label:'KC Chiefs −3\.5', progress:\{type:'spread'/);
  assert.doesNotMatch(portfolio, /Chiefs by 3/);
});

test("lost sports combos show multiple misses with the dedicated outcome icons", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const hitIcon = await readFile(new URL("../public/portfolio/assets/figma/hit.svg", import.meta.url), "utf8");
  const missIcon = await readFile(new URL("../public/portfolio/assets/figma/miss.svg", import.meta.url), "utf8");

  assert.match(portfolio, /const hitOutcomeIcon='<img class="pl-outcome-icon" src="assets\/figma\/hit\.svg" alt="Hit">';/);
  assert.match(portfolio, /const missOutcomeIcon='<img class="pl-outcome-icon" src="assets\/figma\/miss\.svg" alt="Miss">';/);
  assert.match(portfolio, /metrics:\[\['1 \/ 3','Picks'\]/);
  assert.match(portfolio, /\{state:'miss', label:'Over 44\.5 game total', result:'41 points'\}/);
  assert.match(portfolio, /\{state:'miss', label:'CeeDee Lamb anytime TD', result:'No touchdown'\}/);
  assert.match(hitIcon, /viewBox="0 0 36 36"/);
  assert.match(missIcon, /viewBox="0 0 36 36"/);
});

test("portfolio box scores sit above the scrollable pick list", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\$\{etabs\}\n    \$\{linescore\}\n    <div class="pv-scroll">/);
  assert.match(portfolio, /<div class="pv-list[^`]+>\$\{rows\}<\/div>\$\{fill\}<\/div>/);
});

test("single moneyline portfolio panels name only the opponent beneath the pick", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const phiMoneyline = sliceBetween(portfolio, "'phi-ml-pre':", "'phi-atd-pre':");

  assert.match(phiMoneyline, /brand:pteam\(\['SF','PHI'\],'nfl','PHI Eagles to win','vs SF'\)/);
  assert.doesNotMatch(phiMoneyline, /SF @ PHI • Starts 3:25pm/);
});

test("sports portfolio timing uses the time without a redundant Starts prefix", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const sportsTiming = sliceBetween(portfolio, "'sf-total-under':", "'nvidia-ai-mention-single':");

  assert.match(sportsTiming, /'SF @ PHI • 3:25pm'/);
  assert.match(sportsTiming, /'BOS @ OKC • 7:30pm'/);
  assert.doesNotMatch(sportsTiming, /Starts \d/);
});

test("sport-specific market copy stays inside the correct league taxonomy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const games = sliceBetween(page, "const GAMES: Game[]", "type AvailabilityStatus");
  const aggregateDefinitions = sliceBetween(page, "const AGGREGATE_SEARCH_DEFINITIONS", "function aggregateSearchPredictionsFor");
  const metricParser = sliceBetween(page, "function playerMetric", "function onePropPerPlayer");
  const history = sliceBetween(page, "function playerLastFive", "function MatchupFormStats");
  const liveProgress = sliceBetween(page, "function liveSelectionProgress", "function SportsLiveEntry");
  const selectionLines = games.split("\n").filter((line) => line.includes("s(") && /"(NFL|NBA|NHL)"/.test(line));
  const nfl = selectionLines.filter((line) => line.includes('"NFL"'));
  const nba = selectionLines.filter((line) => line.includes('"NBA"'));
  const nhl = selectionLines.filter((line) => line.includes('"NHL"'));

  assert.match(games, /"cmc-td"[^\n]+"Anytime touchdown"[^\n]+"Christian McCaffrey anytime touchdown"/);
  assert.doesNotMatch(nfl.join("\n"), /Anytime goal|Puck line| anytime goal| saves| shots/);
  assert.doesNotMatch(nba.join("\n"), /touchdown|passing yards|rushing yards|receiving yards|receptions|Puck line|Anytime goal| saves/i);
  assert.doesNotMatch(nhl.join("\n"), /touchdown|passing yards|rushing yards|receiving yards|receptions|rebounds|made threes|triple-double/i);
  assert.match(aggregateDefinitions, /id: "anytime-touchdown"[^\n]+metric: "Anytime touchdown"/);
  assert.match(aggregateDefinitions, /id: "anytime-goal"[^\n]+metric: "Anytime goal"/);
  assert.match(metricParser, /\/ anytime touchdown\$\/i, "Anytime touchdown"/);
  assert.match(metricParser, /\/ anytime goal\$\/i, "Anytime goal"/);
  assert.doesNotMatch(metricParser, /\/ to score\$\/i/);
  assert.match(history, /selection\.league === "NFL"[\s\S]+Sep 6[\s\S]+selection\.league === "NBA"[\s\S]+Apr 22[\s\S]+Mar 28/);
  assert.match(liveProgress, /selection\.league === "NHL" \? "goals" : "points"/);
});

test("Portfolio positions unlock in the phase that introduces their market", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const expectedGates = new Map([
    ["nba-total-single", 10],
    ["nhl-spread-single", 8],
    ["nvidia-ai-mention-single", 11],
    ["ai-launch-no-single", 11],
    ["ulta", 3],
    ["ulta-won", 3],
    ["sgp-bos-okc-won", 10],
  ]);

  for (const [panel, phase] of expectedGates) {
    assert.match(portfolio, new RegExp(`data-panel="${panel}"[^>]*data-min-phase="${phase}"`), `${panel} must unlock in Phase ${phase}`);
  }

  assert.match(portfolio, /data-panel="ulta"[^>]*data-min-phase="3"[^>]*>[\s\S]{0,800}What will Ulta say during their next earnings call\?/, "The Ulta multi-term earnings position must unlock with earnings markets");
});

test("every phase component specimen stays on the shared production renderers", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");
  assert.match(specimen, /const actualCard =/);
  assert.match(sportsInventory, /<SportsSlipVariantsSpecimen\b/);
  assert.match(sportsInventory, /<SportsEntryStateSpecimen\b/);
  assert.match(leagueDeltas, /<SportsSlipSpecimen\b/);
  assert.match(leagueDeltas, /<SportsEntryStateSpecimen\b/);
  assert.doesNotMatch(specimen, /phaseSharedParts|sharedSubcomponentsFor|PhaseSharedSubcomponents/);
});

test("the handoff index maps every phase card to its renderer and data source", async () => {
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");
  const readme = await readFile(new URL("../docs/handoff/README.md", import.meta.url), "utf8");

  assert.match(index, /Components-tab card \| Specimen wrapper \| Product renderer\(s\) \| Fixture\/data source \| States exposed in the card \| Fidelity/);
  for (const phase of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]) {
    assert.match(index, new RegExp(`\\| [^|\\n]*\\b${phase}\\b[^|\\n]*\\|`), `The component index must cover Phase ${phase}`);
  }
  for (const symbol of ["PhaseSettingsProfileSpecimen", "SportsSlipSpecimen", "SportsEntryStateSpecimen", "teamSearchResultForGame", "PlayerNoUpcomingMatchup"]) {
    assert.match(index, new RegExp(`\\b${symbol}\\b`), `The component index must point engineers to ${symbol}`);
  }
  assert.match(index, /Phase…Specimen.*prototype-only controls/);
  assert.match(readme, /\[Component specimen index\]\(\.\/component-index\.md\)/);
});

test("Search foundation separates the global search input states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseTwelve = sliceBetween(page, ": phase === 12 ? <>", ": phase === 13 ? <>");
  const fieldSpecimen = sliceBetween(page, "function PhaseSearchFieldSpecimen", "function PhasePlayerIdentitySpecimen");

  for (const state of ["default", "focused", "typeahead", "query"]) {
    assert.match(phaseTwelve, new RegExp(`<PhaseSearchFieldSpecimen state="${state}"`), `Search components must expose the ${state} input state`);
  }
  for (const mode of ["league", "contest", "market", "highlighted"]) {
    assert.match(phaseTwelve, new RegExp(`<PhaseSearchRowsSpecimen mode="${mode}"`), `Search components must expose the ${mode} result`);
  }
  assert.match(fieldSpecimen, /typeaheadSuffix=/);
  assert.match(fieldSpecimen, /typeaheadLabel=/);
  assert.match(fieldSpecimen, /inputRef=\{inputRef\}/);
  assert.match(fieldSpecimen, /inputRef\.current\?\.focus\(\)/);
});

test("Advanced search specimens cover player availability, scheduling, grouping, and empty states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const player = sliceBetween(page, "function PhasePlayerIdentitySpecimen", "function PhaseAggregateSearchHeaderSpecimen");
  const aggregate = sliceBetween(page, "function PhaseAggregateSearchHeaderSpecimen", "function PhaseTeamSearchSpecimen");
  const team = sliceBetween(page, "function PhaseTeamSearchSpecimen", "function PhasePickBackUpContestSpecimen");
  const playerView = sliceBetween(page, "function PlayerSearchView", "function AggregateMarketSearchView");
  const aggregateView = sliceBetween(page, "function AggregateMarketSearchView", "function SlipToast");
  const sharedAdvanced = sliceBetween(page, "function playerSearchData", "function PlayerSearchView");
  const phaseThirteen = sliceBetween(page, ": phase === 13 ? <>", ": phase === 15 ? <>");

  for (const state of ["available", "questionable", "out", "next-matchup", "no-matchup", "selected", "not-open"]) {
    assert.match(player, new RegExp(`"${state}"`), `Player search must expose ${state}`);
  }
  assert.match(player, /Christian McCaffrey/);
  assert.match(player, /Matt Milano/);
  assert.match(player, /Isiah Pacheco/);
  assert.match(playerView, /games = GAMES/);
  for (const component of ["PlayerSearchIdentityHeader", "SearchMatchupHeader", "PlayerPropsPanel"]) {
    assert.match(playerView, new RegExp(`<${component}\\b`), `PlayerSearchView must assemble ${component}`);
    assert.match(phaseThirteen, new RegExp(`<Phase${component.replace("Search", "").replace("Header", "").replace("Panel", "")}Specimen\\b|<PhasePlayer`), `Phase 13 must catalogue the player molecules`);
  }
  for (const component of ["PlayerSearchIdentityHeader", "SearchMatchupHeader", "PlayerPropsPanel", "AggregateSearchHeader", "AggregateSearchGameGroup", "AggregateSearchEmpty"]) {
    assert.match(sharedAdvanced, new RegExp(`function ${component}\\b`), `Advanced search must define shared ${component}`);
  }

  for (const state of ["winner", "player-prop", "empty", "selected"]) {
    assert.match(aggregate, new RegExp(`"${state}"`), `Aggregated search must expose ${state}`);
  }
  assert.match(aggregateView, /<AggregateSearchEmpty\b/);
  assert.match(aggregateView, /<AggregateSearchGameGroup\b/);
  assert.match(aggregateView, /groups\.reduce/);
  assert.doesNotMatch(phaseThirteen, /<PlayerSearchView\b|<AggregateMarketSearchView\b/, "Phase 13 must catalogue molecules rather than recreate destination pages");
  assert.match(team, /"next-matchup"/);
  assert.match(team, /"recommended-alternative"/);
  assert.match(team, /teamSearchResultForGame\(/, "The team specimen must use the product search-result fixture factory");
  assert.match(page, /matchedTeamGames\.map\(\(game\) => teamSearchResultForGame\(game, "scheduled"/, "Product team search must use the same fixture factory");
  assert.match(page, /alternateGame \? \[teamSearchResultForGame\(alternateGame, "recommended"\)\]/, "Product recovery search must use the same fixture factory");
  assert.match(playerView, /<PlayerNoUpcomingMatchup\b/, "The product player view must use the shared no-matchup renderer");
  assert.match(player, /<PlayerNoUpcomingMatchup\b/, "The Phase 13 specimen must use the shared no-matchup renderer");
  assert.doesNotMatch(player, /<section className="playerSearchEmpty"><strong>No upcoming matchup listed/, "The specimen must not hand-roll the no-matchup state");
});

test("Pick Back Up components are granular shared cards with lifecycle variants", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const section = sliceBetween(page, "function PickBackUpSection", "type ContestLobbyState");
  const phaseFifteen = sliceBetween(page, ": phase === 15 ? <>", ": null;");
  const specimens = sliceBetween(page, "function PhasePickBackUpContestSpecimen", "type WinnerCategoryReview");

  for (const component of ["PickBackUpContestCard", "PickBackUpPositionCard", "PickBackUpSportsCard"]) {
    assert.match(section, new RegExp(`<${component}\\b`), `The in-context section must assemble ${component}`);
    assert.match(specimens, new RegExp(`<${component}\\b`), `Phase 15 must render ${component} directly`);
  }
  assert.match(specimens, /<PickBackUpLoggedOutCard\b/, "Phase 15 must render an explicit signed-out recovery card");
  assert.match(phaseFifteen, /<PhasePickBackUpLoggedOutSpecimen\b/, "Phase 15 must catalogue the signed-out recovery state independently");
  assert.doesNotMatch(phaseFifteen, /<PhasePickBackUpSpecimen\b|<PickBackUpSection\b/, "Phase 15 must not recreate the full personalized section");
  for (const state of ["live", "settled", "closed", "won", "lost"]) {
    assert.match(specimens, new RegExp(`"${state}"`), `Phase 15 must expose ${state}`);
  }
});

test("tab and segmented-control families share the motion contract", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const cryptoTabs = await readFile(new URL("../app/crypto/full/components/TabBar.module.css", import.meta.url), "utf8");
  const cryptoSegments = await readFile(new URL("../app/crypto/full/components/SegmentedControl.module.css", import.meta.url), "utf8");

  for (const selector of [".viewTab", ".leagueTab", ".cryptoAssetTab", ".rulesTab", ".phaseComponentTabs button", ".phaseStateTabs button", ".contestStateTab"]) {
    const start = styles.indexOf(`${selector} {`);
    assert.notEqual(start, -1, `${selector} must exist`);
    assert.match(styles.slice(start, start + 900), /transition:[\s\S]{0,500}var\(--motion-tab\)/, `${selector} must use the tab motion token`);
  }

  assert.match(styles, /@keyframes tabPanelIn/);
  assert.match(page, /contestDirectory__rows tabPanelMotion/);
  assert.match(page, /rulesContent tabPanelMotion/);
  assert.match(page, /gameList tabPanelMotion/);
  assert.match(page, /phaseComponentPanel/);
  assert.match(cryptoTabs, /slider[\s\S]*transition: transform/);
  assert.match(cryptoSegments, /slider[\s\S]*transition: transform[\s\S]*width/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration: \.01ms !important/);
});

test("account panel waits for its dismissal animation before unmounting", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(page, /const \[accountClosing, setAccountClosing\] = useState\(false\)/);
  assert.match(page, /closing=\{accountClosing\}/);
  assert.match(page, /onAnimationEnd=\{\(event\) => \{/);
  assert.match(page, /if \(closing && event\.currentTarget === event\.target\) onDismissed\(\)/);
  assert.match(styles, /\.accountScrim--closing \{ animation-name: accountScrimOut; \}/);
  assert.match(styles, /@keyframes accountPanelOut/);
  assert.match(styles, /@keyframes accountSheetOut/);
  assert.match(styles, /\.accountPanel--closing \{ animation-name: accountSheetOut; \}/);
});

test("BTC prediction demo retains its shared range control", async () => {
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(styles, /\.phaseDailiesCard input\[type="range"\] \{[^}]*width: 100%;[^}]*accent-color:/s);
});

test("live progress markers do not replay from the rail origin when a leg settles", async () => {
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  // A full rail pins its marker to the finish without replaying an entry
  // animation, whether it got there by hitting the line or by going past it.
  assert.match(styles, /\.legProgress--hit \.legProgress__marker,\n\.legProgress--complete \.legProgress__marker \{ left: auto; right: 0; transform: none; animation: none; \}/);
  assert.match(page, /const complete = percent >= 100;/);
  assert.match(page, /\$\{complete \? " legProgress--complete" : ""\}/);
  assert.doesNotMatch(styles, /@keyframes legProgressMarkerHit/);
});

test("event-page live entry legs update slowly and on independent cadences", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const simulation = sliceBetween(page, "const LEG_STEPS", "function LiveLegProgressRail");
  const entries = sliceBetween(page, "function SportsEntryLeg", "function SportsEntriesPanel");

  assert.match(simulation, /const LIVE_LEG_BASE_INTERVAL_MS = 8000;/);
  assert.match(simulation, /const LIVE_LEG_INITIAL_DELAY_MS = 5200;/);
  assert.match(simulation, /const LIVE_LEG_STAGGER_STEP_MS = 500;/);
  assert.match(simulation, /\) % 11;/);
  assert.match(simulation, /liveLegCadenceOffset\(simulationKey\)/);
  assert.match(simulation, /window\.setTimeout\(\(\) => \{[\s\S]*?advance\(\);[\s\S]*?window\.setInterval\(advance, LIVE_LEG_BASE_INTERVAL_MS \+ cadenceOffset\)/);
  assert.match(simulation, /LIVE_LEG_INITIAL_DELAY_MS \+ cadenceOffset/);
  assert.match(entries, /simulationId=\{`\$\{entry\.id\}:\$\{selection\.id\}:\$\{index\}`\}/);
});

test("live portfolio simulations use a calm, staggered update cadence", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const LIVE_RAIL_BASE_INTERVAL_MS=8000;/);
  assert.match(portfolio, /const LIVE_RAIL_STAGGER_INTERVAL_MS=1400;/);
  assert.match(portfolio, /setInterval\(advance, LIVE_RAIL_BASE_INTERVAL_MS\+index\*LIVE_RAIL_STAGGER_INTERVAL_MS\)/);
  assert.match(portfolio, /const LIVE_RESOLUTION_TICK_MS=4000;/);
  assert.match(portfolio, /setInterval\(tickResolve,LIVE_RESOLUTION_TICK_MS\)/);
});

test("portfolio profile identity opens Settings in both embedded and standalone views", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(portfolio, /<button class="profile profile-settings-link" type="button" onclick="openSettingsPage\(\)" aria-label="Open settings">/);
  assert.match(portfolio, /function openSettingsPage\(\)\{[\s\S]*?type:'portfolio-open-settings'[\s\S]*?window\.location\.assign\('\/\?phase=7'\)/);
  assert.match(page, /data\?\.type === "portfolio-open-settings"[\s\S]*?setActivePage\("Settings"\)/);
});

test("Settings displays the linked profile photo without an unsupported edit action", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceBetween(page, "function SettingsProfileCard", "function SettingsConnectedAccountRow");

  assert.match(card, /<div className="settingsAvatar" aria-hidden="true">/);
  assert.doesNotMatch(card, /Change profile picture|settingsAvatar__edit/);
  assert.doesNotMatch(styles, /settingsAvatar__edit|\.settingsAvatar:hover/);
});

test("portfolio box-score labels and values use the readable 14px size", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pv-linescore\{width:100%;margin:14px 0 2px;border-collapse:collapse;font:400 14px\/20px Inter;/);
  assert.match(portfolio, /\.pv-linescore td\{min-width:22px;padding-left:10px;color:var\(--text-secondary\);font-size:14px;line-height:20px\}/);
});

test("portfolio box scores sit close to their preceding metric divider", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pv-divider\.pv-divider--linescore\{margin-bottom:6px\}/);
  assert.match(portfolio, /\.pv-divider--linescore \+ \.pv-linescore\{margin-top:6px\}/);
  assert.match(portfolio, /pv-divider\$\{t\.linescore&&!chart&&!etabs\?' pv-divider--linescore':''\}/);
});

test("voided portfolio legs wrap their full pick label instead of truncating it", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pm-row\.is-void \.pm-label\{white-space:normal;overflow:visible;text-overflow:clip\}/);
  assert.match(portfolio, /\$\{r\.state==='void'\?' is-void':''\}/);
  assert.match(portfolio, /label:'De\\u2019Von Achane rushing yds', result:'Inactive \\u2022 pick voided'/);
});

test("single game-total panels place the selected outcome ahead of the linescore", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const leadOutcome = t\.linescore && listRows\.length===1 && listRows\[0\]\?\.progress/);
  assert.match(portfolio, /const scrollRows = leadOutcome \? \[\] : listRows;/);
  assert.match(portfolio, /\$\{copy\}\$\{ctatop\}\$\{metrics\}\$\{lead\}\n    \$\{detailDivider\}/);
  assert.match(portfolio, /\.pv-lead-outcome\{flex:none;margin:14px 0 2px\}/);
});

test("single game-total entries put the live outcome directly below the market title", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(card, /const priorityProgress = !isCombo && single\?\.group === "total"/);
  assert.match(card, /entryCard--priorityProgress/);
  assert.match(styles, /\.entryCard--priorityProgress \.entryCard__head \{ position: relative; min-height: 20px; \}/);
  assert.match(styles, /\.entryCard--priorityProgress \.entryCard__stats \{ position: absolute; top: 0; right: 0; \}/);
});

test("X contest cards share the canonical badge asset", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const featuredCards = sliceBetween(page, "function ContestFeaturedCards", "function ContestDirectoryRow");

  assert.match(featuredCards, /Who will tweet the most\?[\s\S]*?\/assets\/contests\/badge-x\.png|\/assets\/contests\/badge-x\.png[\s\S]*?Who will tweet the most\?/);
  assert.doesNotMatch(featuredCards, /\/assets\/home\/contest-badge-tweet\.png/);
});

test("featured combo buttons expose their selected slip state", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceBetween(page, "function HomeComboCard", "function SlipCountTicker");

  assert.match(card, /const isSelected = legs\.length > 0 && legs\.every/);
  assert.match(card, /aria-pressed=\{isSelected\}/);
  assert.match(card, /homeParlayCard__add--selected/);
  assert.match(card, /<img src="\/assets\/icons\/Plus\.svg"/);
  assert.doesNotMatch(card, /isSelected \? <LibraryIcon name="Check"/);
  assert.match(styles, /\.homeParlayCard__add--selected \{ border: 2px solid var\(--color-text-primary\); background: var\(--color-text-inverse\); color: var\(--color-text-primary\); \}/);
  assert.match(styles, /\.homeParlayCard__add:active \{ transform: scale\(\.94\); \}/);
  // The add button no longer fires a ring burst; only the press scale remains.
  assert.doesNotMatch(card, /homeParlayCard__addPulse/);
  assert.doesNotMatch(styles, /home-combo-add-pulse/);
});

test("the featured matchup rail starts with the featured combo event", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const hero = sliceBetween(page, "function SportsHeroBlock", "function PropSpotlightCard");

  assert.match(hero, /const featuredGames = featuredPrebuilt/);
  assert.match(hero, /game\.id === featuredPrebuilt\.gameId/);
  assert.match(hero, /featuredGames\.slice\(0, 3\)/);
  assert.doesNotMatch(hero, /games\.slice\(0, 3\)/);
});

test("mobile prop category chips use the shared 14px type scale", async () => {
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const mobilePass = sliceBetween(styles, "/* Mobile pass. Each of these overrides", "@media (max-width: 520px)");

  assert.match(mobilePass, /\.propCategoryTab \{ font-size: var\(--type-desktop-default-sm-font-size\); \}/);
  assert.doesNotMatch(mobilePass, /\.allPropsFilters \.propCategoryTab \{[^}]*font-size: 12px;/);
});

test("universal scenario documentation leads with demos and keeps each coverage matrix last", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const contracts = [
    {
      name: "My entries",
      functionName: "SharedEntriesScenarioDocumentation",
      sections: [
        ["entries-scenarios", "01"],
        ["entries-vocabulary", "02"],
        ["entries-behavior", "03"],
        ["entries-coverage", "04"],
      ],
    },
    {
      name: "Slip",
      functionName: "SharedSlipScenarioDocumentation",
      sections: [
        ["slip-scenarios", "01"],
        ["slip-composition", "02"],
        ["slip-recovery", "03"],
        ["slip-eligibility", "04"],
        ["slip-funding", "05"],
        ["slip-accessibility", "06"],
        ["slip-messaging", "07"],
        ["slip-coverage", "08"],
      ],
    },
    {
      name: "Portfolio",
      functionName: "SharedPortfolioScenarioDocumentation",
      sections: [
        ["portfolio-scenarios", "01"],
        ["portfolio-behavior", "02"],
        ["portfolio-coverage", "03"],
      ],
    },
  ];

  for (const contract of contracts) {
    const documentation = sliceTopLevelFunction(page, contract.functionName);
    const nav = documentation.match(/<nav className="slipScenarioNav"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
    const navTargets = [...nav.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
    const numberedSections = [...documentation.matchAll(/<section className="slipScenarioSection" id="([^"]+)"><div className="slipScenarioSection__head"><span>(\d{2})<\/span>/g)]
      .map((match) => [match[1], match[2]]);
    const expectedSections = contract.sections;
    const coverageId = expectedSections.at(-1)[0];
    const coverageStart = documentation.indexOf(`<section className="slipScenarioSection" id="${coverageId}">`);
    const footerStart = documentation.indexOf('<footer className="slipScenarioFooter">');

    assert.deepEqual(navTargets, expectedSections.map(([id]) => id), `${contract.name} navigation must follow the visible section order`);
    assert.deepEqual(numberedSections, expectedSections, `${contract.name} sections must keep their visible 01.. numbering in DOM order`);
    assert.ok(coverageStart >= 0, `${contract.name} must render its coverage matrix`);
    assert.ok(footerStart > coverageStart, `${contract.name} coverage matrix must precede its footer`);
    assert.match(documentation.slice(coverageStart, footerStart), /<\/section>\s*$/, `${contract.name} coverage matrix must be immediately before the footer`);
  }
});

test("phase 0 exposes one canonical slip-scenario review section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedSlipScenarioDocumentation");

  assert.match(page, /type DemoSection = "components" \| "context" \| "slips" \| "portfolio" \| "entries";/);
  assert.match(page, /requestedSection === "slips"/);
  assert.match(page, /requestedSection === "slips" && phase === 0/);
  assert.match(page, /b • Slip scenarios/);
  assert.match(page, /function SharedSlipScenarioDocumentation/);
  assert.match(documentation, /useSpecimenUrlState\("slipDomain", SLIP_DOMAIN_OPTIONS\)/);
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Slip scenario domains"[^>]*options=\{SLIP_DOMAIN_OPTIONS\}[^>]*tabIdPrefix="slip-domain"[^>]*panelId="slip-scenarios-panel"/);
  assert.match(documentation, /SLIP_DOMAIN_OPTIONS\.map\(\(item\) => <div className="scenarioDomainContent"[^>]*hidden=\{domain\.key !== item\.key\}/);
  assert.match(documentation, /item\.key === "sports" \? <SportsSlipVariantsSpecimen game=\{game\} \/> : item\.key === "mentions" \? <MentionsSlipScenarioSpecimen \/> : <CryptoSlipScenarioSpecimen \/>/);
  assert.match(documentation, /id="slip-scenarios-panel"[^>]*role="tabpanel"[^>]*aria-labelledby=\{`slip-domain-tab-\$\{domain\.key\}`\}/);
  assert.doesNotMatch(documentation, /id="(?:sports-slips|mentions-slips|crypto-slips)"/);
  assert.match(page, /<SportsSlipWarningsSpecimen \/>/);
  assert.match(page, /<CrossVerticalSlipSpecimen \/>/);
  assert.match(page, /<SlipRecoverySpecimen \/>/);
  assert.match(page, /<SlipEligibilitySpecimen \/>/);
  assert.match(page, /<SlipAccessibilityMatrix \/>/);
});

test("phase 0 exposes one canonical portfolio-scenario review section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const pair = sliceBetween(page, "function PortfolioAuditPair", "type PortfolioDomainKey");
  const catalogue = sliceBetween(page, "type PortfolioAuditOption", "type PortfolioCoverageKey");

  assert.match(page, /requestedSection === "portfolio" && phase === 0/);
  assert.match(page, /c • Portfolio scenarios/);
  assert.match(page, /function SharedPortfolioScenarioDocumentation/);
  assert.match(documentation, /useSpecimenUrlState\("portfolioDomain", PORTFOLIO_DOMAIN_OPTIONS\)/);
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Portfolio scenario domains"[^>]*options=\{PORTFOLIO_DOMAIN_OPTIONS\}[^>]*tabIdPrefix="portfolio-domain"[^>]*panelId="portfolio-scenarios-panel"/);
  assert.match(documentation, /const activeDomain = \{[\s\S]*sports:[\s\S]*mentions:[\s\S]*crypto:[\s\S]*culture:[\s\S]*contests:[\s\S]*\}\[domain\.key\]/);
  assert.match(documentation, /<PortfolioAuditSelect label=\{activeDomain\.label\} options=\{activeDomain\.options\} value=\{activeDomain\.value\} onChange=\{activeDomain\.onChange\} \/>/);
  assert.match(documentation, /<PortfolioAuditPair option=\{activeDomain\.value\}/);
  assert.match(documentation, /id="portfolio-scenarios-panel"[^>]*role="tabpanel"[^>]*aria-labelledby=\{`portfolio-domain-tab-\$\{domain\.key\}`\}/);
  assert.doesNotMatch(documentation, /id="portfolio-(?:sports|mentions|crypto|culture|contests)"/);
  assert.match(pair, /<PortfolioSpecimenFrame specimen=\{option\.specimen\}/);
  assert.match(pair, /<PortfolioSpecimenFrame specimen=\{`panel:\$\{option\.specimen\}`\}/);
  assert.doesNotMatch(pair, /culture|auditKind|PortfolioCultureAuditSpecimen|PortfolioLifecycleAuditSpecimen|portfolioLifecycleAudit/i);
  assert.doesNotMatch(catalogue, /auditKind|lifecycle\?: "active" \| "won"/);
  assert.doesNotMatch(page, /PortfolioCultureAuditSpecimen|PortfolioLifecycleAuditSpecimen|portfolioLifecycleAudit/);
  assert.doesNotMatch(css, /\.portfolioLifecycleAudit/);
  assert.match(page, /const PORTFOLIO_AUDIT_CULTURE/);
  assert.match(page, /key: "culture-scheduled", specimen: "culture-scheduled"/);
  assert.match(page, /key: "culture-resolved", specimen: "culture-won"/);
  assert.match(page, /portfolioCrypto/);
  assert.match(page, /portfolioCulture/);
});

test("every Portfolio coverage row maps to its matching scenario demo", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const matrix = sliceBetween(page, "const PORTFOLIO_SCENARIO_AUDIT", "function PortfolioAuditSelect");

  for (const [key, domain, parameter, fallback] of [
    ["sports-single", "sports", "portfolioSports", "nfl-single-pregame"],
    ["sports-operations", "sports", "portfolioSports", "nfl-delayed"],
    ["sports-combo", "sports", "portfolioSports", "nfl-combo-pregame"],
    ["mentions", "mentions", "portfolioMentions", "mentions-scheduled"],
    ["crypto", "crypto", "portfolioCrypto", "crypto-btc-live"],
    ["culture", "culture", "portfolioCulture", "culture-scheduled"],
    ["contest", "contests", "portfolioContests", "contest-scheduled-one"],
  ]) {
    assert.match(matrix, new RegExp(`key: "${key}"[^\\n]+domain: "${domain}"[^\\n]+param: "${parameter}"[^\\n]+fallback: "${fallback}"`));
  }
});

test("Portfolio matrix rows are keyboard-accessible navigators", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const table = sliceBetween(documentation, "<tbody>{PORTFOLIO_SCENARIO_AUDIT.map", "</tbody>");

  assert.match(table, /<tr[^>]*onClick=\{\(\) => openPortfolioCoverageScenario\(row\)\}/);
  assert.match(table, /<th scope="row"><button type="button"[^>]*aria-label=\{`Open \$\{row\.family\} Portfolio scenarios`\}/);
  assert.match(table, /aria-pressed=\{active\}/);
  assert.doesNotMatch(table, /role="button"/, "use the native button rather than emulating one on the row");
  assert.doesNotMatch(table, /<tr[^>]*tabIndex=/, "the row must not compete with its native keyboard control");
});

test("Portfolio coverage navigation updates URL state, scrolls, and focuses the destination control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const handler = sliceBetween(documentation, "const openPortfolioCoverageScenario", "return <main");

  for (const setter of ["setSports", "setMentions", "setCrypto", "setCulture", "setContests", "setDomain"]) {
    assert.match(handler, new RegExp(`\\b${setter}\\b`));
  }
  assert.match(documentation, /portfolioSportsCoverageKey\(sports\.key\)/);
  assert.match(handler, /item\.key === row\.fallback/);
  assert.match(handler, /searchParams\.set\("portfolioDomain", row\.domain\)/);
  assert.match(handler, /searchParams\.set\(row\.param, nextScenario\.key\)/);
  assert.match(handler, /url\.hash = "portfolio-scenarios"/);
  assert.match(handler, /window\.history\.replaceState\(\{\}, "", url\.toString\(\)\)/);
  assert.match(handler, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)/);
  assert.match(handler, /scrollIntoView\(\{ behavior: [^}]+\? "auto" : "smooth", block: "start" \}\)/);
  assert.match(handler, /document\.getElementById\(`portfolio-domain-tab-\$\{row\.domain\}`\)\?\.focus\(\{ preventScroll: true \}\)/);
  assert.doesNotMatch(documentation, /slipAuditSummary--five/);
});

test("the portfolio audit covers every applicable lifecycle and responsive detail surface", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const audit = sliceBetween(page, "const PORTFOLIO_AUDIT_SPORTS", "function SharedPortfolioScenarioDocumentation");

  for (const scenario of [
    "NFL single · Pregame",
    "NFL single · Live",
    "NFL single · Won",
    "NFL single · Lost",
    "NFL single · Push",
    "NFL single · Void",
    "NFL · Delayed",
    "NFL · Game suspended",
    "NFL · Rescheduled",
    "NFL · Postponed",
    "NFL · Final, settlement pending",
    "NFL · Stat corrected",
    "NFL · No contest",
    "NFL · Forfeit",
    "NFL · Canceled",
    "NBA single · Total",
    "NHL single · Puck line",
    "NFL combo · Pregame · 4 picks",
    "NFL combo · Live · 2 picks",
    "NFL combo · Live · 9 picks",
    "NFL combo · Final, settlement pending",
    "NFL combo · Won",
    "NFL combo · Lost",
    "NFL combo · One pick pushed",
    "NFL combo · One pick voided",
    "NFL combo · Stat corrected",
    "NFL combo · Fully voided",
    "Mentions · Scheduled",
    "Mentions · Live",
    "Mentions · Closed, settlement pending",
    "Mentions · Resolved · Won",
    "Mentions · Resolved · Lost",
    "Mentions · Invalidated · Refunded",
    "Crypto · BTC entry · Live",
    "Crypto · BTC entry · Settling",
    "Crypto · BTC entry · Won",
    "Crypto · BTC entry · Lost",
    "Crypto · Multi entry · Live",
    "Crypto · Multi entry · Settling",
    "Crypto · Multi entry · Won",
    "Crypto · Multi entry · Lost",
    "Contest · Scheduled · 1 entry",
    "Contest · Scheduled · Multiple entries",
    "Contest · Live · 1 entry",
    "Contest · Live · Multiple entries",
    "Contest · Final, results pending",
    "Contest · Resolved · Won · 1 entry",
    "Contest · Resolved · Out of the money · Multiple entries",
    "Contest · Resolved · Out of the money",
    "Contest · Canceled · Refunded",
    "Culture · Scheduled",
    "Culture · Live",
    "Culture · Closed, settlement pending",
    "Culture · Resolved · Won",
    "Culture · Resolved · Lost",
    "Culture · Invalidated · Refunded",
  ]) assert.match(audit, new RegExp(`label: "${scenario.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}"`));

  for (const [key, specimen] of [
    ["nfl-combo-pregame", "sgp-phi-sf-pre"],
    ["nfl-combo-settlement", "sgp-phi-sf-settlement-pending"],
    ["nfl-combo-push", "sgp-buf-kc-push-recalc"],
    ["nfl-combo-correction", "sgp-phi-sf-correction"],
    ["mentions-resolved-lost", "ulta-lost"],
    ["mentions-refunded", "ulta-refunded"],
    ["contest-settlement", "roster-nba-settlement-pending"],
    ["contest-resolved-out-of-money", "contest"],
    ["contest-refunded", "roster-nfl-refunded"],
    ["culture-scheduled", "culture-scheduled"],
    ["culture-live", "culture-live"],
    ["culture-closed", "culture-closed"],
    ["culture-resolved", "culture-won"],
    ["culture-resolved-lost", "culture-lost"],
    ["culture-refunded", "culture-refunded"],
  ]) assert.match(audit, new RegExp(`key: "${key}", specimen: "${specimen}"`));

  const crypto = sliceBetween(audit, "const PORTFOLIO_AUDIT_CRYPTO", "const PORTFOLIO_AUDIT_CULTURE");
  for (const [key, specimen] of [
    ["crypto-btc-live", "btc"],
    ["crypto-btc-settling", "btc-settling"],
    ["crypto-btc-won", "won"],
    ["crypto-btc-lost", "lost"],
    ["crypto-multi-live", "multi-parlay"],
    ["crypto-multi-settling", "multi-parlay-settling"],
    ["crypto-multi-won", "multi-parlay-won"],
    ["crypto-multi-lost", "multi-parlay-lost"],
  ]) assert.match(crypto, new RegExp(`key: "${key}", specimen: "${specimen}"`));
  assert.doesNotMatch(crypto, /auditKind|crypto-(?:btc|multi)-(?:scheduled|push|void)/);

  assert.match(audit, /Desktop sidepanel/);
  assert.match(audit, /Mobile bottom sheet/);
  assert.match(audit, /Entry summary/);
  assert.match(audit, /Full entry details/);
  assert.match(audit, /one Portfolio object/);
});

test("the Portfolio lifecycle matrix names non-applicable states instead of inventing demos", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const matrix = sliceBetween(page, "const PORTFOLIO_LIFECYCLE_MATRIX", "const PORTFOLIO_SPORTS_OPERATION_KEYS");
  const visibleCoverage = sliceBetween(page, "const PORTFOLIO_SCENARIO_AUDIT", "const PORTFOLIO_LIFECYCLE_MATRIX");
  const domainOptions = sliceBetween(page, "const PORTFOLIO_DOMAIN_OPTIONS", "function SharedPortfolioScenarioDocumentation");
  const mentions = sliceBetween(page, "const PORTFOLIO_AUDIT_MENTIONS", "const PORTFOLIO_AUDIT_CONTESTS");
  const crypto = sliceBetween(page, "const PORTFOLIO_AUDIT_CRYPTO", "const PORTFOLIO_AUDIT_CULTURE");
  const culture = sliceBetween(page, "const PORTFOLIO_AUDIT_CULTURE", "type PortfolioCoverageKey");
  const contests = sliceBetween(page, "const PORTFOLIO_AUDIT_CONTESTS", "const PORTFOLIO_AUDIT_CRYPTO");

  assert.match(matrix, /family: "Mentions"[^\n]+exceptions: "Invalidated\/refunded · Push N\/A"/);
  assert.match(matrix, /family: "Crypto · BTC"[^\n]+pre: "N\/A · entry begins in play"[^\n]+pending: "Settling"[^\n]+exceptions: "Push\/Void N\/A"/);
  assert.match(matrix, /family: "Crypto · Multi"[^\n]+pre: "N\/A · entry begins in play"[^\n]+pending: "Settling"[^\n]+exceptions: "Push\/Void N\/A"/);
  assert.match(matrix, /family: "Culture"[^\n]+exceptions: "Invalidated\/refunded · Push N\/A"/);
  assert.match(matrix, /family: "Contest"[^\n]+settled: "Won · Out of the money"[^\n]+exceptions: "Canceled\/refunded · Push\/Void N\/A"/);
  assert.match(visibleCoverage, /family: "Mentions"[^\n]+Push is not applicable/);
  assert.match(visibleCoverage, /family: "Crypto"[^\n]+pre, push, and void are N\/A/);
  assert.match(visibleCoverage, /family: "Culture"[^\n]+Push is N\/A/);
  assert.match(visibleCoverage, /family: "Contest"[^\n]+Push and Void are not placement outcomes/);
  assert.match(domainOptions, /key: "crypto"[^\n]+Entry-level Scheduled, Push, and Void are explicitly N\/A/);

  assert.doesNotMatch(mentions, /key: "mentions-[^"]*push/);
  assert.doesNotMatch(crypto, /key: "crypto-(?:btc|multi)-(?:scheduled|pregame|push|void)"/);
  assert.doesNotMatch(culture, /key: "culture-push"/);
  assert.doesNotMatch(contests, /key: "contest-(?:push|void)"/);

  for (const key of [
    "crypto-btc-scheduled",
    "crypto-btc-pregame",
    "crypto-btc-push",
    "crypto-btc-void",
    "crypto-multi-scheduled",
    "crypto-multi-pregame",
    "crypto-multi-push",
    "crypto-multi-void",
    "culture-push",
    "contest-push",
    "contest-void",
    "mentions-push",
  ]) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.doesNotMatch(portfolio, new RegExp(`data-(?:panel|specimen)="${escaped}"`), `${key} must not have a fabricated Portfolio card`);
    assert.doesNotMatch(portfolio, new RegExp(`(?:'${escaped}'|${escaped}):\\{`), `${key} must not have a fabricated Portfolio detail template`);
  }
});

test("every Portfolio audit option uses a real source card and matching detail template", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const families = [
    ["Sports", "const PORTFOLIO_AUDIT_SPORTS", "const PORTFOLIO_AUDIT_MENTIONS", 27],
    ["Mentions", "const PORTFOLIO_AUDIT_MENTIONS", "const PORTFOLIO_AUDIT_CONTESTS", 6],
    ["Contests", "const PORTFOLIO_AUDIT_CONTESTS", "const PORTFOLIO_AUDIT_CRYPTO", 9],
    ["Crypto", "const PORTFOLIO_AUDIT_CRYPTO", "const PORTFOLIO_AUDIT_CULTURE", 8],
    ["Culture", "const PORTFOLIO_AUDIT_CULTURE", "type PortfolioCoverageKey", 6],
  ];
  const options = [];

  for (const [family, start, end, expectedCount] of families) {
    const source = sliceBetween(page, start, end);
    const extracted = [...source.matchAll(/\{\s*key:\s*"([^"]+)"\s*,\s*specimen:\s*"([^"]+)"/g)]
      .map(([, key, specimen]) => ({ key, specimen }));
    assert.equal((source.match(/\bkey:/g) ?? []).length, expectedCount, `${family} must declare exactly ${expectedCount} scenario keys`);
    assert.equal((source.match(/\bspecimen:/g) ?? []).length, expectedCount, `${family} must declare exactly ${expectedCount} specimen mappings`);
    assert.equal(extracted.length, expectedCount, `${family} option extraction must cover every declared key/specimen pair`);
    options.push(...extracted);
  }

  assert.equal(options.length, 56, "the complete lifecycle catalogue must contain all 56 applicable scenarios");
  for (const { key, specimen } of options) {
    const card = portfolioCardSource(portfolio, specimen);
    portfolioTemplateSource(portfolio, specimen);
    const escaped = specimen.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(
      portfolio,
      new RegExp(`data-(?:panel|specimen)="${escaped}"`),
      `${key} must resolve to a source Portfolio card`,
    );
    const opensMatchingTemplate = new RegExp(`openPanel\\((?:'|")${escaped}(?:'|")\\)`).test(card);
    const opensOwnDataPanel = /openPanel\(this\.closest\((?:'|")\.card(?:'|")\)\.dataset\.panel\)/.test(card);
    assert.ok(opensMatchingTemplate || opensOwnDataPanel, `${key} card Details must open its matching ${specimen} template`);
  }
});

test("portfolio fixtures include live and settlement-pending mentions details", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const scheduledCard = sliceBetween(portfolio, 'data-panel="ulta"', "<!-- Documentation-only earnings lifecycle fixtures");
  const liveCard = sliceBetween(portfolio, 'data-panel="ulta-live"', '<div class="card fcard" data-cat="market" data-priority="4" data-panel="ulta-closed"');
  const closedCard = sliceBetween(portfolio, 'data-panel="ulta-closed"', "<!-- NBA Daily Mention Contest");
  const livePanel = sliceBetween(portfolio, "'ulta-live':{", "'ulta-closed':{");

  assert.match(portfolio, /html:not\(\.specimen\) \.card\[data-doc-only\]/);
  assert.match(portfolio, /data-panel="ulta-live"[^>]*data-doc-only/);
  assert.match(portfolio, /data-panel="ulta-closed"[^>]*data-doc-only/);
  assert.match(portfolio, /'ulta-live':\{ kind:'active'/);
  assert.match(portfolio, /'ulta-closed':\{ kind:'active'/);
  assert.match(portfolio, /Closed • settlement pending/);
  assert.match(portfolio, /transcript is certified/);
  assert.match(scheduledCard, />8 mentions</);
  assert.equal((scheduledCard.match(/class="optchip"/g) ?? []).length, 8);
  assert.equal((liveCard.match(/class="optchip"/g) ?? []).length, 8);
  assert.equal((closedCard.match(/class="optchip"/g) ?? []).length, 8);
  assert.equal((liveCard.match(/optchip__hit/g) ?? []).length, 4);
  assert.doesNotMatch(livePanel, /state:'live'/, "ungraded Mention rows use a static pending marker, not a live spinner");
});

test("Mentions terminal fixtures distinguish factual loss from evidence invalidation", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const lostCard = portfolioCardSource(portfolio, "ulta-lost");
  const lostPanel = portfolioTemplateSource(portfolio, "ulta-lost");
  const refundedCard = portfolioCardSource(portfolio, "ulta-refunded");
  const refundedPanel = portfolioTemplateSource(portfolio, "ulta-refunded");

  assert.match(lostCard, /data-doc-only/);
  assert.match(lostCard, /Lost/);
  assert.doesNotMatch(lostCard, /Refund|Returned/);
  assert.match(lostPanel, /kind:'resolved'/);
  assert.match(lostPanel, /state:'miss'/);
  assert.match(lostPanel, /result:'Mentioned'|result:'Not mentioned'/);
  assert.doesNotMatch(lostPanel, /result:'Said'|result:'Not said'/);

  assert.match(refundedCard, /data-doc-only/);
  assert.match(refundedCard, /Invalidated|Refunded/);
  assert.match(refundedCard, /Returned/);
  assert.doesNotMatch(refundedCard, />Lost<|>Won</);
  assert.match(refundedPanel, /kind:'resolved'/);
  assert.match(refundedPanel, /state:'void'/);
  assert.match(refundedPanel, /official evidence|certif/i);
  assert.match(refundedPanel, /Returned/);
  assert.doesNotMatch(refundedPanel, /result:'Not mentioned'/, "missing official evidence must void predictions, not grade them No");
});

test("sports combo cards retain chips and short live fixtures retain a live pick", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const liveCombo = sliceBetween(portfolio, 'data-panel="sgp-kc-buf"', "<!-- Sports game winner");
  const resize = sliceBetween(portfolio, "function applyComboSize(n)", "const _qaComboSize");

  assert.match(liveCombo, /<div class="optrow">[\s\S]*?class="optchip"/);
  assert.match(liveCombo, /optchip__hit/);
  assert.match(resize, /livePlayerProp=full\.rows\.find\(r=>r\.state==='live'/);
  assert.match(resize, /initialRows\.slice\(0,-1\)\.concat\(livePlayerProp\)/);
  assert.match(resize, /chips\.innerHTML=rows\.map\(r=>`<span class="optchip">/);
  assert.match(resize, /collapseChips\(\)/);
});

test("sports combo lifecycle fixtures preserve pending, push-reprice, and correction semantics", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const pregameCard = portfolioCardSource(portfolio, "sgp-phi-sf-pre");
  const pregamePanel = portfolioTemplateSource(portfolio, "sgp-phi-sf-pre");
  const pendingCard = portfolioCardSource(portfolio, "sgp-phi-sf-settlement-pending");
  const pendingPanel = portfolioTemplateSource(portfolio, "sgp-phi-sf-settlement-pending");
  const pushCard = portfolioCardSource(portfolio, "sgp-buf-kc-push-recalc");
  const pushPanel = portfolioTemplateSource(portfolio, "sgp-buf-kc-push-recalc");
  const correctionCard = portfolioCardSource(portfolio, "sgp-phi-sf-correction");
  const correctionPanel = portfolioTemplateSource(portfolio, "sgp-phi-sf-correction");
  const voidRepriceCard = portfolioCardSource(portfolio, "sgp-recalc");
  const voidRepricePanel = portfolioTemplateSource(portfolio, "sgp-recalc");
  const fullVoidCard = portfolioCardSource(portfolio, "sgp-kelce-void");
  const fullVoidPanel = portfolioTemplateSource(portfolio, "sgp-kelce-void");
  const plState = sliceBetween(portfolio, "const plState=", "const plDir=");

  assert.equal((pregameCard.match(/class="optchip"/g) ?? []).length, 4);
  assert.equal((pregamePanel.match(/state:'pending'/g) ?? []).length, 4);
  assert.doesNotMatch(pregameCard + pregamePanel, /livedot|state:'live'/);

  assert.match(pendingCard, /data-doc-only/);
  assert.match(pendingCard, /Final[^<]*Settlement pending/);
  assert.match(pendingCard, />Active</);
  assert.equal((pendingCard.match(/class="optchip"/g) ?? []).length, 4);
  assert.doesNotMatch(pendingCard, /livedot|>Live<|In play|>Won<|>Returned</);
  assert.match(pendingPanel, /kind:'active'/);
  assert.match(pendingPanel, /Settlement pending/);
  assert.match(pendingPanel, /remains Active|remain Active/i);
  assert.equal((pendingPanel.match(/state:'pending'/g) ?? []).length, 4);
  assert.doesNotMatch(pendingPanel, /state:'(?:done|miss|live)'/);

  assert.match(pushCard, /data-doc-only/);
  assert.match(pushCard, /1 pick pushed[^<]*Recalculated/);
  assert.match(pushCard, />2 \/ 2</);
  assert.match(pushCard, /3\.1x/);
  assert.match(pushCard, />\$10</);
  assert.match(pushCard, />\$31</);
  assert.doesNotMatch(pushCard, /class="tag push"/, "a winning repriced combo must not be labelled as an overall Push");
  assert.match(pushPanel, /state:'push'/);
  assert.match(pushPanel, /6\.8x[^']*3\.1x|6\.8x[\s\S]*3\.1x/);
  assert.match(pushPanel, /pushed[^']*removed|removed[^']*pushed/i);
  assert.match(plState, /st==='push'/);
  assert.match(portfolio, /\.pl-state\.void\s*,\s*\.pl-state\.push|\.pl-state\.void,\.pl-state\.push/);
  assert.match(portfolio, /SETTLED_LAST[^\n]+push:2/);

  assert.match(correctionCard, /data-doc-only/);
  assert.match(correctionCard, /Stat corrected[^<]*Recalculated/);
  assert.match(correctionCard, />3 \/ 4</);
  assert.match(correctionCard, />12\.6x</);
  assert.match(correctionCard, />\$10</);
  assert.match(correctionPanel, /kind:'resolved'/);
  assert.match(correctionPanel, /state:'miss'[^\n]+224 official yards/);
  assert.match(correctionPanel, /225[^']*224/);
  assert.match(correctionPanel, /Won to Lost/);

  assert.match(voidRepriceCard, />2 \/ 2</);
  assert.match(voidRepriceCard, />3\.1x</);
  assert.match(voidRepriceCard, />\$10</);
  assert.match(voidRepriceCard, />\$31</);
  assert.match(voidRepriceCard, />Won</);
  assert.match(voidRepricePanel, /state:'void'/);
  assert.match(voidRepricePanel, /\['2 \/ 2','Picks'\]/);
  assert.match(voidRepricePanel, /\['3\.1x','Multiplier'\]/);
  assert.match(voidRepricePanel, /\['\$10','Amount'\]/);
  assert.match(voidRepricePanel, /\['\$31','Won'/);

  assert.equal((fullVoidPanel.match(/state:'void'/g) ?? []).length, 2);
  assert.match(fullVoidCard, />\$25</);
  assert.match(fullVoidCard, />Returned</);
  assert.doesNotMatch(fullVoidCard, />Won</);
  assert.match(fullVoidPanel, /\['\$25','Amount'\]/);
  assert.match(fullVoidPanel, /\['\$25','Returned'\]/);
  assert.match(fullVoidPanel, /nothing left to price/i);
  assert.doesNotMatch(fullVoidPanel, /\['\$[^']+','Won'/);
});

test("Crypto Portfolio documentation uses source cards, sparklines, and live or settled graphs", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const crypto = sliceBetween(page, "const PORTFOLIO_AUDIT_CRYPTO", "const PORTFOLIO_AUDIT_CULTURE");

  assert.doesNotMatch(crypto, /auditKind/);
  assert.match(page, /<PortfolioSpecimenFrame specimen=\{option\.specimen\}/);
  assert.match(portfolio, /data-specimen="btc"/);
  assert.match(portfolio, /data-specimen="won"/);
  assert.match(portfolio, /data-specimen="lost"/);
  assert.match(portfolio, /data-specimen="btc-settling"|data-panel="btc-settling"/);
  assert.match(portfolio, /data-panel="multi-parlay"/);
  assert.match(portfolio, /data-panel="multi-parlay-settling"/);
  assert.match(portfolio, /data-panel="multi-parlay-won"/);
  assert.match(portfolio, /data-panel="multi-parlay-lost"/);
  assert.match(portfolio, /'multi-parlay':\{[\s\S]*?chart:\{ multi:true \}/);
  assert.match(portfolio, /'multi-parlay-settling':\{[\s\S]*?chart:\{ multi:true, settled:true \}/);
  assert.match(portfolio, /'multi-parlay-won':\{[\s\S]*?chart:\{ multi:true, settled:true \}/);
  assert.match(portfolio, /'multi-parlay-lost':\{[\s\S]*?chart:\{ multi:true, settled:true \}/);
  assert.match(portfolio, /class="pl-live-spark"/);
  assert.match(portfolio, /const sparkUp='<svg class="pl-spark"/);
  assert.match(portfolio, /<svg class="pv-chart-svg multi\$\{t\.chart\.settled\?' settled':''\}" viewBox="0 0 434 210" preserveAspectRatio="xMidYMid meet"/);
  for (const color of ["#FFAC00", "#00C5FF", "#C248FF"]) assert.match(portfolio, new RegExp(color));
});

test("Crypto settling freezes completed market evidence without grading the entry early", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const btcCard = portfolioCardSource(portfolio, "btc-settling");
  const btcPanel = portfolioTemplateSource(portfolio, "btc-settling");
  const multiCard = portfolioCardSource(portfolio, "multi-parlay-settling");
  const multiPanel = portfolioTemplateSource(portfolio, "multi-parlay-settling");
  const multiLostCard = portfolioCardSource(portfolio, "multi-parlay-lost");
  const multiLost = portfolioTemplateSource(portfolio, "multi-parlay-lost");

  assert.match(btcCard, /data-doc-only/);
  assert.match(multiCard, /data-doc-only/);
  assert.match(multiLostCard, /data-doc-only/);
  for (const source of [btcCard, btcPanel, multiCard, multiPanel]) {
    assert.match(source, /Settling|verification pending|verification/i);
    assert.doesNotMatch(source, /livedot|state:'live'|js-cd|>Won<|>Lost<|>Returned</);
  }
  assert.match(btcPanel, /kind:'active'/);
  assert.match(btcPanel, /state:'done'/);
  assert.match(btcPanel, /state:'settling'/);
  assert.match(btcPanel, /final closing price|closing price|verification/i);
  assert.match(multiPanel, /kind:'active'/);
  assert.match(multiPanel, /chart:\{ multi:true, settled:true \}/);
  assert.match(multiPanel, /state:'done'/);
  assert.match(multiPanel, /state:'settling'/);
  assert.match(portfolio, /st==='settling'\?`<span class="pl-state settling" aria-label="Settling">/);
  assert.match(portfolio, /\.pl-state\.settling\{[^}]*border:2px solid/);
  assert.match(multiLost, /kind:'resolved'/);
  assert.match(multiLostCard, /Lost/);
  assert.match(multiLost, /Lost/);
  assert.match(multiLost, /chart:\{ multi:true, settled:true \}/);
  assert.match(multiLost, /state:'miss'|wrong:/);
  assert.doesNotMatch(multiLost, /\['\$[^']+','Won'/);
  assert.doesNotMatch(multiLostCard + multiLost, /Returned/);
});

test("Culture lifecycle options are source-backed and never inherit earnings-call copy", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const keys = ["culture-scheduled", "culture-live", "culture-closed", "culture-won", "culture-lost", "culture-refunded"];
  const fixtures = keys.map((key) => ({
    key,
    card: portfolioCardSource(portfolio, key),
    panel: portfolioTemplateSource(portfolio, key),
  }));
  const byKey = Object.fromEntries(fixtures.map((fixture) => [fixture.key, fixture]));
  const allCultureSource = fixtures.map(({ card, panel }) => card + panel).join("\n");

  for (const { key, card } of fixtures) assert.match(card, /data-doc-only/, `${key} must not be injected into the ordinary Portfolio feed`);
  assert.match(byKey["culture-scheduled"].panel, /kind:'active'[\s\S]*state:'pending'/);
  assert.match(byKey["culture-live"].panel, /kind:'active'/);
  assert.match(byKey["culture-closed"].panel, /kind:'active'/);
  assert.match(byKey["culture-closed"].panel, /Closed[^']*settlement pending|settlement pending/i);
  assert.doesNotMatch(byKey["culture-closed"].panel, /state:'live'/);
  assert.match(byKey["culture-won"].panel, /kind:'resolved'/);
  assert.match(byKey["culture-won"].panel, /Won/);
  assert.match(byKey["culture-lost"].panel, /kind:'resolved'[\s\S]*state:'miss'/);
  assert.match(byKey["culture-refunded"].panel, /kind:'resolved'[\s\S]*state:'void'/);
  assert.match(byKey["culture-refunded"].panel, /Returned/);
  assert.doesNotMatch(byKey["culture-refunded"].panel, /result:'Not mentioned'/);
  assert.doesNotMatch(allCultureSource, /earnings|earnings-call|transcript|call ended/i);
});

test("Contest lifecycle separates provisional results, placement loss, and cancellation refund", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const pendingCard = portfolioCardSource(portfolio, "roster-nba-settlement-pending");
  const pendingPanel = portfolioTemplateSource(portfolio, "roster-nba-settlement-pending");
  const wonPanel = portfolioTemplateSource(portfolio, "roster-nba-res-1");
  const multiOutCard = portfolioCardSource(portfolio, "roster-nba-res-2");
  const multiOutPanel = portfolioTemplateSource(portfolio, "roster-nba-res-2");
  const outPanel = portfolioTemplateSource(portfolio, "contest");
  const refundedCard = portfolioCardSource(portfolio, "roster-nfl-refunded");
  const refundedPanel = portfolioTemplateSource(portfolio, "roster-nfl-refunded");

  assert.match(pendingCard, /data-doc-only/);
  assert.match(pendingCard, /Final[^<]*results pending|Results pending/i);
  assert.doesNotMatch(pendingCard, /livedot|>Live<|>Won<|<span class="mk">Prize<\/span><span class="mv">\$/);
  assert.match(pendingPanel, /kind:'active'/);
  assert.match(pendingPanel, /results pending|certif|provisional/i);
  assert.match(pendingPanel, /state:'settling'/);
  assert.doesNotMatch(pendingPanel, /state:'live'/);
  assert.doesNotMatch(pendingPanel, /\['\$[^']+','Won'/);

  assert.match(wonPanel, /kind:'resolved'[\s\S]*Won/);
  assert.match(multiOutCard, /Out of the money/);
  assert.match(multiOutPanel, /kind:'resolved'[\s\S]*entryTabs:/);
  assert.match(multiOutPanel, /Out of the money/);
  assert.doesNotMatch(multiOutPanel, /\['\$[^']+','Won'/);
  assert.doesNotMatch(multiOutCard + multiOutPanel, /Returned|Prize/);
  assert.match(outPanel, /kind:'resolved'[\s\S]*Out of the money/);
  assert.doesNotMatch(outPanel, /\['\$[^']+','Won'/);

  assert.match(refundedCard, /data-doc-only/);
  assert.match(refundedCard, /Canceled[^<]*Refunded|Refunded/i);
  assert.match(refundedCard, /Returned/);
  assert.doesNotMatch(refundedCard, /Score|Position|>Lost<|>Won</);
  assert.match(refundedPanel, /kind:'resolved'/);
  assert.match(refundedPanel, /Canceled|Refunded/);
  assert.match(refundedPanel, /Returned/);
  assert.doesNotMatch(refundedPanel, /Score|Position|state:'miss'/);
});

test("resolved Mentions portfolio results use factual Mentioned vocabulary", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(page, /Detail shows Mentioned \/ Not mentioned/);
  assert.match(page, /Results are Mentioned \/ Not mentioned by phrase/);
  assert.match(portfolio, /result:'Mentioned'/);
  assert.match(portfolio, /result:'Not mentioned'/);
  assert.doesNotMatch(page, /Said \/ Not said/);
  assert.doesNotMatch(portfolio, /result:'Said'/);
  assert.doesNotMatch(portfolio, /result:'Not said'/);
  assert.doesNotMatch(page, /Placed before the call/);
});

test("portfolio fixtures include an ordinary settled sports single loss", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /data-panel="ravens-winner-lost"[^>]*data-doc-only/);
  assert.match(portfolio, /'ravens-winner-lost':\{ kind:'resolved'/);
  assert.match(portfolio, /BAL Ravens to win','Lost'/);
});

test("the portfolio handoff documents the desktop and mobile behavior contract", async () => {
  const handoff = await readFile(new URL("../docs/handoff/portfolio-scenarios.md", import.meta.url), "utf8");
  const sportsCombo = sliceBetween(handoff, "### Sports combo entries", "### Earnings-call Mentions entries");

  assert.match(handoff, /## Sports single entries/);
  assert.match(handoff, /## Sports combo entries/);
  assert.match(handoff, /## Earnings-call Mentions entries/);
  assert.match(handoff, /## Crypto entries/);
  assert.match(handoff, /## Culture entries/);
  assert.match(handoff, /## Contest entries/);
  assert.match(handoff, /## Desktop behavior/);
  assert.match(handoff, /## Mobile behavior/);
  assert.match(handoff, /pregame[\s\S]*settlement pending[\s\S]*(?:push|pushed)[\s\S]*stat correct/i);
  assert.match(handoff, /Mentions[\s\S]*won[\s\S]*lost[\s\S]*invalidated[\s\S]*refund/i);
  assert.match(handoff, /Crypto[\s\S]*settling[\s\S]*Multi[\s\S]*lost/i);
  assert.match(handoff, /Culture[\s\S]*Scheduled[\s\S]*Closed[\s\S]*Won[\s\S]*Lost[\s\S]*refund/i);
  assert.match(handoff, /Contest[\s\S]*results pending[\s\S]*out of the money[\s\S]*cancel[^\n]*refund/i);
  assert.match(sportsCombo, /delayed[^\n]*suspended[^\n]*rescheduled[^\n]*postponed[^\n]*final-awaiting-settlement[^\n]*picks pending[^\n]*combo Active/i);
  assert.match(sportsCombo, /canceled[^\n]*no-contest[^\n]*void[^\n]*affected picks/i);
  assert.match(sportsCombo, /remaining valid picks[^\n]*(?:reprice|recalculated)|reprice[^\n]*remaining valid picks/i);
  assert.match(sportsCombo, /no valid picks[^\n]*refund|refund[^\n]*no valid picks/i);
  assert.match(sportsCombo, /forfeit[^\n]*market[^\n]*(?:rule|settlement)/i);
});

test("the shared slip audit covers composition, recovery, submission, and responsive behavior", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const audit = sliceBetween(page, "const SLIP_SCENARIO_AUDIT", "function SharedSlipScenarioDocumentation");
  const reviewPage = sliceBetween(page, "function SharedSlipScenarioDocumentation", "// See TradeTicket above");

  assert.doesNotMatch(reviewPage, /slipAuditSummary/);
  assert.match(page, /function SlipScenarioExamples/);
  assert.match(page, /function SlipScenarioDomainExample/);
  assert.match(page, /row\[domain\] !== "N\/A"/);
  assert.match(reviewPage, /aria-expanded=\{expanded\}/);
  assert.match(reviewPage, /<SlipScenarioExamples row=\{row\} game=\{game\}/);
  assert.match(page, /SportsSlipVariantsSpecimen game=\{game\}[^>]*focused/);
  assert.match(page, /MentionsSlipScenarioSpecimen initialState=\{config\.state\}[^>]*focused/);
  assert.match(page, /CryptoSlipScenarioSpecimen initialState=\{config\.state\}[^>]*focused/);

  for (const scenario of [
    "Empty",
    "One pick",
    "Multiple picks",
    "All available selected",
    "Grouped selections",
    "Cross-group combo",
    "Mutually exclusive picks",
    "Partial timed-window combo",
    "Maximum composition",
    "Logged out",
    "No funds",
    "No stake",
    "Minimum wager",
    "Payout exceeds maximum",
    "No bonus credits",
    "Bonus credits available",
    "Bonus credits off",
    "Credit-funded entry",
    "Credits + cash",
    "Credit pick minimum",
    "Credits expiring",
    "Cash-funded entry",
    "Price changed",
    "Repricing",
    "No quote",
    "Price unavailable",
    "Market unavailable",
    "Submitting",
    "Submitted",
    "Awaiting settlement",
    "Early combo loss",
    "Remove a pick",
    "Desktop embedded / floating",
    "Mobile collapsed / expanded",
    "Mixed vertical attempt",
    "Session expired",
    "Insufficient balance",
    "Location / identity restriction",
    "Responsible-play limit",
    "Stale / disconnected data",
    "Reconnecting",
    "Submission result unknown",
  ]) assert.match(audit, new RegExp(`scenario: "${scenario.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
});

test("the master slip surface documents crypto timed-window composition and settlement", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const crypto = sliceBetween(page, "const CRYPTO_SLIP_WINDOWS", "const SLIP_SCENARIO_AUDIT");

  assert.match(crypto, /BTC/);
  assert.match(crypto, /ETH/);
  assert.match(crypto, /SOL/);
  assert.match(crypto, /Choose 1 asset or all 3/);
  assert.match(crypto, /Settling latest window/);
  assert.match(crypto, /Entry lost/);
  assert.match(crypto, /Mobile launcher \+ bottom sheet/);
});

test("the master slip handoff covers sports, Mentions, and crypto", async () => {
  const handoff = await readFile(new URL("../docs/handoff/slip-scenarios.md", import.meta.url), "utf8");

  assert.match(handoff, /## Sports rules/);
  assert.match(handoff, /## Mentions rules/);
  assert.match(handoff, /## Crypto rules/);
  assert.match(handoff, /## Cross-vertical composition policy/);
  assert.match(handoff, /## Recovery and submission certainty/);
  assert.match(handoff, /## Eligibility and account restrictions/);
  assert.match(handoff, /partial two-of-three windows are invalid/);
  assert.match(handoff, /up to three timed windows/);
  assert.match(handoff, /mobile bottom sheet/);
  assert.match(handoff, /short settling state/);
  assert.match(handoff, /idempotency/i);
  assert.match(handoff, /reduced[- ]motion/i);
  assert.match(handoff, /focus/i);
});

test("sports slip documentation includes a valid one-pick state", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /SLIP_ONE_PICK_OPTION = \{ key: "1", label: "1" \}/);
  assert.match(page, /SLIP_PICK_COUNT_OPTIONS = \[SLIP_EMPTY_PICK_OPTION, SLIP_ONE_PICK_OPTION, \.\.\.COMBO_SIZE_OPTIONS\]/);
  assert.match(page, /specimenState === "cannot-combine" && next >= 2/);
});

test("mentions use operational availability language instead of sports suspension language", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /const isMentionMarket = market\.category === "Mention"/);
  assert.match(page, /isMentionMarket \? "Temporarily unavailable" : "Market suspended"/);
  assert.match(page, /This phrase cannot be submitted right now\. Try again shortly\./);
  assert.match(page, /\{ id: "suspended", label: "Temporarily unavailable" \}/);
});

test("mobile slip scenarios are demonstrated as a launcher and bottom sheet", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const mentions = sliceBetween(page, "function MentionsSlipScenarioSpecimen", "const SLIP_SCENARIO_AUDIT");

  assert.match(mentions, /mobileSlipBar/);
  assert.match(mentions, /const renderMobileLauncher/);
  assert.match(mentions, /phaseMentionSlipSpecimen__sheet mobileSheet/);
  assert.match(mentions, /scenarioState === "submitting"/);
  assert.match(styles, /\.slipScenarioMobileStage/);
  assert.match(styles, /\.slipScenarioMobileStage \.mobileSlipBar \{[\s\S]*?display: grid;/);
  assert.match(styles, /\.slipScenarioMobileStage \.mobileSlipCount/);
  assert.match(styles, /\.slipScenarioMobileStage \.phaseMentionSlipSpecimen__sheet/);
});

test("Mentions expose repricing in both expanded and collapsed slip states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const ticket = sliceBetween(page, "function MarketSlip", "function propCategoryFor");
  const mentions = sliceBetween(page, "const MENTION_SLIP_SCENARIO_STATES", "type PortfolioAuditOption");

  assert.match(page, /type TradeTicketState = [^;]*"repricing"/);
  assert.match(ticket, /const isRepricing = authState === "logged-in" && state === "repricing"/);
  assert.match(ticket, /isRepricing \? "Checking price…"/);
  assert.match(mentions, /\{ id: "repricing", label: "Repricing" \}/);
  assert.match(mentions, /scenarioState === "repricing"[\s\S]*?Checking price/);
  assert.match(page, /if \(scenario === "Repricing"\) return \{ state: "repricing", count: 2 \}/);
});

test("the master slip matrix wraps at the 768px review viewport", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const responsiveMatrix = sliceBetween(css, "/* At the 768px documentation viewport", "@media (max-width: 600px)");

  assert.match(css, /\.slipScenarioPage \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(css, /\.slipScenarioSection \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(responsiveMatrix, /@media \(min-width: 601px\) and \(max-width: 900px\)/);
  assert.match(responsiveMatrix, /\.slipScenarioTableWrap \{[\s\S]*?width: 100%;[\s\S]*?min-width: 0;[\s\S]*?overflow-x: clip;/);
  assert.match(responsiveMatrix, /\.slipScenarioTable \{[\s\S]*?min-width: 0;[\s\S]*?table-layout: fixed;/);
  assert.match(responsiveMatrix, /overflow-wrap: anywhere/);
});

test("Phase 0 exposes My entries scenarios as a shareable foundation section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const location = sliceBetween(page, "function readComponentReviewLocation", "function componentReviewUrl");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");

  assert.match(page, /type DemoSection\s*=\s*[^;]*"entries"/);
  assert.match(location, /requestedSection === "entries" && phase === 0/);
  assert.match(location, /\? "entries"/);
  assert.match(controls, /section === "entries"/);
  assert.match(controls, /onSection\("entries"\)/);
  assert.match(controls, />d • My entries scenarios<\/button>/);
  assert.match(page, /demoSection === "entries"[\s\S]{0,300}<SharedEntriesScenarioDocumentation/);
});

test("My entries documentation renders the shipping entry components in desktop and mobile presentations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const cryptoEntries = await readFile(new URL("../app/crypto/full/components/EntriesList.jsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const pair = sliceTopLevelFunction(page, "EntriesScenarioPair");
  const sports = sliceTopLevelFunction(page, "SportsEntriesScenarioSpecimen");
  const mentions = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  const crypto = sliceTopLevelFunction(page, "CryptoEntriesScenarioSpecimen");

  assert.match(page, /import CryptoEntriesList from "\.\/crypto\/full\/components\/EntriesList\.jsx"/);
  assert.match(documentation, /<SportsEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<MentionsEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<CryptoEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<EntriesScenarioPair\b/);
  assert.match(sports, /<SportsEntriesPanel\b/);
  assert.match(mentions, /<MentionEntriesPanel\b/);
  assert.match(crypto, /<CryptoEntriesList\b/);
  assert.match(cryptoEntries, /import LiveEntryCard from "\.\/LiveEntryCard\.jsx"/);
  assert.match(cryptoEntries, /<LiveEntryCard\b/);

  assert.match(pair, /Desktop event rail/i);
  assert.match(pair, /Mobile My entries tab/i);
  assert.match(documentation, /entriesViewport/);
  assert.match(documentation, /both/);
  assert.match(documentation, /desktop/);
  assert.match(documentation, /mobile/);
  assert.match(crypto, /bare=\{true\}|\bbare\b/, "the mobile crypto specimen must use EntriesList's bare tab presentation");
});

test("My entries controls cover every requested sports, crypto, and Mention market shape", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const counts = sliceBetween(page, "const ENTRIES_COUNT_OPTIONS", "const ENTRIES_SPORTS_TYPES");

  for (const queryParameter of [
    "entriesDomain",
    "entriesSportsType", "entriesSportsState", "entriesSportsCount",
    "entriesMentionsType", "entriesMentionsState", "entriesMentionsCount",
    "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount",
  ]) assert.match(documentation, new RegExp(`"${queryParameter}"`));

  for (const key of ["moneyline", "spread", "total-over", "total-under", "game-prop", "player-prop", "combo"]) {
    assert.match(page, new RegExp(`["']${key}["']`), `missing Sports entries market key: ${key}`);
  }

  for (const label of ["Moneyline", "Winner", "Spread", "Puck line", "Game total", "Game prop", "Player prop", "Combo"]) {
    assert.match(page, new RegExp(label, "i"), `missing Sports entries market shape: ${label}`);
  }

  for (const key of ["single-single", "single-multiple", "multi-single", "multi-multiple"]) {
    assert.match(page, new RegExp(`["']${key}["']`), `missing Crypto entries composition key: ${key}`);
  }
  assert.match(documentation, /cryptoType\.key\.endsWith\("-multiple"\)/);
  assert.match(documentation, /item\.key !== "early-loss"/);
  assert.match(documentation, /shownCryptoState/);

  for (const pattern of [
    /Single asset[^\n]{0,80}(?:single|1) window/i,
    /Single asset[^\n]{0,80}multiple windows/i,
    /(?:All 3|All three|Three assets?|BTC \+ ETH \+ SOL)[^\n]{0,80}(?:single|1) window/i,
    /(?:All 3|All three|Three assets?|BTC \+ ETH \+ SOL)[^\n]{0,80}multiple windows/i,
  ]) assert.match(page, pattern);

  for (const key of ["single-yes", "single-no", "combo"]) {
    assert.match(page, new RegExp(`["']${key}["']`), `missing Mentions entries market key: ${key}`);
  }

  for (const pattern of [/Single[^\n]{0,40}Yes/i, /Single[^\n]{0,40}No/i, /Multi-term combo/i]) {
    assert.match(page, pattern);
  }

  assert.match(counts, /key: "single", label: "1 entry"/);
  assert.match(counts, /key: "multiple", label: "Multiple entries"/);
});

test("My entries documentation explains won and lost entries through pick-level results", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");

  assert.match(documentation, /label="Entry and pick result"/i);
  assert.match(documentation, /label="Call and entry result"/i);
  assert.match(documentation, /label="Entry and direction result"/i);
  for (const result of ["In play", "Pending", "Settling", "Won", "Lost", "Voided", "Recalculated"]) {
    assert.match(page, new RegExp(result, "i"), `missing entry result: ${result}`);
  }

  for (const result of ["Hit", "Miss", "Void", "Correct", "Wrong", "Upcoming", "Mentioned", "Not mentioned", "Under review"]) {
    assert.match(page, new RegExp(result, "i"), `missing pick result: ${result}`);
  }

  for (const [scenario, pattern] of [
    ["all picks hit", /all (?:picks )?hit/i],
    ["mixed hit/miss", /(?:mixed[\s\S]{0,60}hit[\s\S]{0,60}miss|miss[\s\S]{0,80}(?:remaining|other)[\s\S]{0,40}hit)/i],
    ["early loss", /(?:early loss|miss[\s\S]{0,120}(?:pending|unresolved)|wrong leg[\s\S]{0,120}(?:upcoming|live|settling|unresolved))/i],
    ["one pick voided", /(?:one|1) pick voided/i],
    ["fully voided", /(?:fully voided|full void)/i],
    ["unresolved picks", /(?:unresolved picks|every pick unresolved|picks?[^.\n]{0,80}(?:remain|remains) unresolved|picks in play)/i],
  ]) assert.match(page, pattern, `missing combo result scenario: ${scenario}`);

  assert.match(documentation, /(?:Pick result|Leg result)/i);
  assert.match(documentation, /(?:Entry result|Overall result)/i);
});

test("My entries scenario fixtures are deterministic and preserve one-versus-many entry review", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const counts = sliceBetween(page, "const ENTRIES_COUNT_OPTIONS", "const ENTRIES_SPORTS_TYPES");

  for (const name of ["SportsEntriesScenarioSpecimen", "MentionsEntriesScenarioSpecimen", "CryptoEntriesScenarioSpecimen"]) {
    const specimen = sliceTopLevelFunction(page, name);
    assert.doesNotMatch(specimen, /Math\.random|Date\.now|new Date\(/, `${name} must use stable review fixtures`);
    assert.match(specimen, /count/);
  }

  assert.match(documentation, /entriesSportsCount/);
  assert.match(documentation, /entriesMentionsCount/);
  assert.match(documentation, /entriesCryptoCount/);
  assert.match(counts, /key: "single", label: "1 entry"/);
  assert.match(counts, /key: "multiple", label: "Multiple entries"/);
});

test("shared scenario domain tabs own one accessible roving-focus pattern", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const tabs = sliceTopLevelFunction(page, "ScenarioDomainTabs");

  assert.match(tabs, /role="tablist"[^>]*aria-label=\{ariaLabel\}/);
  assert.match(tabs, /options\.map\(\(item, index\) => <button/);
  assert.match(tabs, /id=\{tabIdFor\(item\)\}/);
  assert.match(tabs, /role="tab"/);
  assert.match(tabs, /aria-selected=\{value\.key === item\.key\}/);
  assert.match(tabs, /aria-controls=\{panelIdFor\(item\)\}/);
  assert.match(tabs, /tabIndex=\{value\.key === item\.key \? 0 : -1\}/);
  assert.match(tabs, /onClick=\{\(\) => onChange\(item\)\}/);
  assert.match(tabs, /onKeyDown=\{\(event\) => onKeyDown\(event, index\)\}/);
  for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
    assert.match(tabs, new RegExp(`[\"]${key}[\"]`), `domain tabs must handle ${key}`);
  }
  assert.match(tabs, /event\.preventDefault\(\)/);
  assert.match(tabs, /onChange\(next\)/);
  assert.match(tabs, /nextTab\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(tabs, /tablist\.scrollLeft/, "overflowing domain tabs should reveal focus without scrolling the document");
  assert.doesNotMatch(tabs, /scrollIntoView\(/, "ordinary tab changes must not move document scroll");
});

test("My entries configures the shared tabs as one URL-backed tabpanel", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const domains = sliceBetween(page, "const ENTRIES_DOMAIN_OPTIONS", "const ENTRIES_VIEWPORT_OPTIONS");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");

  for (const [key, label] of [["sports", "Sports"], ["mentions", "Mentions"], ["crypto", "Crypto"]]) {
    assert.match(domains, new RegExp(`key: "${key}", label: "${label}"`));
  }
  assert.match(documentation, /useSpecimenUrlState\("entriesDomain", ENTRIES_DOMAIN_OPTIONS\)/);
  assert.equal([...documentation.matchAll(/ariaLabel="Entry scenario domains"/g)].length, 1, "the consolidated scenario selector needs one labelled shared tablist");
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Entry scenario domains"[^>]*options=\{ENTRIES_DOMAIN_OPTIONS\}[^>]*value=\{domain\}[^>]*onChange=\{setDomain\}[^>]*tabIdPrefix="entries-domain"[^>]*panelId="entries-scenarios-panel"/);
  assert.equal([...documentation.matchAll(/role="tabpanel"/g)].length, 1, "only the selected domain panel should be mounted");
  const panelTag = documentation.match(/<[^>]+id="entries-scenarios-panel"[^>]*>/)?.[0] ?? "";
  assert.match(panelTag, /role="tabpanel"/);
  assert.match(panelTag, /aria-labelledby=\{`entries-domain-tab-\$\{domain\.key\}`\}/);

  assert.match(documentation, /domain\.key === "sports"[\s\S]{0,1200}ENTRIES_SPORTS_TYPES[\s\S]{0,1200}<SportsEntriesScenarioSpecimen/);
  assert.match(documentation, /domain\.key === "mentions"[\s\S]{0,1200}ENTRIES_MENTIONS_TYPES[\s\S]{0,1200}<MentionsEntriesScenarioSpecimen/);
  assert.match(documentation, /ENTRIES_CRYPTO_TYPES[\s\S]{0,1200}<CryptoEntriesScenarioSpecimen/);
  assert.doesNotMatch(documentation, /id="entries-(?:sports|mentions|crypto)"/, "domain tabs replace the three former scenario sections");
  assert.equal([...documentation.matchAll(/scrollIntoView\(/g)].length, 1, "only coverage-row navigation may scroll; ordinary shared-tab changes must not");
});

test("My entries domain tabs use roving focus and the standard keyboard pattern", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "ScenarioDomainTabs");
  const domainTabs = documentation;

  assert.match(domainTabs, /onKeyDown=\{\(event\) => \w+\(event, index\)\}/);
  for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
    assert.match(documentation, new RegExp(`["]${key}["]`), `domain tabs must handle ${key}`);
  }
  assert.match(documentation, /event\.preventDefault\(\)/);
  assert.match(documentation, /onChange\(next\)/);
  assert.match(documentation, /nextTab\?\.focus\(\{ preventScroll: true \}\)/);
  assert.equal([...documentation.matchAll(/scrollIntoView\(/g)].length, 0, "ordinary shared-tab changes must not scroll the document");
});

test("every My entries coverage row maps to one distinct scenario control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const matrix = sliceBetween(page, "const ENTRIES_COVERAGE_MATRIX", "function EntriesScenarioSelect");
  const rows = [...matrix.matchAll(/\{([^{}\n]+)\}/g)].map((match) => Object.fromEntries(
    [...match[1].matchAll(/(domain|domainKey|market|type|target):\s*"([^"]+)"/g)].map((field) => [field[1], field[2]]),
  ));

  assert.deepEqual(rows.map(({ domain, domainKey, type, target }) => [domain, domainKey, type, target]), [
    ["Sports", "sports", "moneyline", "entries-scenarios"],
    ["Sports", "sports", "spread", "entries-scenarios"],
    ["Sports", "sports", "total-over", "entries-scenarios"],
    ["Sports", "sports", "total-under", "entries-scenarios"],
    ["Sports", "sports", "game-prop", "entries-scenarios"],
    ["Sports", "sports", "player-prop", "entries-scenarios"],
    ["Sports", "sports", "combo", "entries-scenarios"],
    ["Mentions", "mentions", "single-yes", "entries-scenarios"],
    ["Mentions", "mentions", "single-no", "entries-scenarios"],
    ["Mentions", "mentions", "combo", "entries-scenarios"],
    ["Crypto", "crypto", "single-single", "entries-scenarios"],
    ["Crypto", "crypto", "single-multiple", "entries-scenarios"],
    ["Crypto", "crypto", "multi-single", "entries-scenarios"],
    ["Crypto", "crypto", "multi-multiple", "entries-scenarios"],
  ]);
  assert.equal(new Set(rows.map(({ domain, type }) => `${domain}:${type}`)).size, 14, "coverage rows must not collapse distinct scenario controls");

  const marketFor = (domain, type) => rows.find((row) => row.domain === domain && row.type === type)?.market ?? "";
  assert.match(marketFor("Sports", "total-over"), /Over/i);
  assert.match(marketFor("Sports", "total-under"), /Under/i);
  assert.match(marketFor("Mentions", "single-yes"), /Yes/i);
  assert.match(marketFor("Mentions", "single-no"), /No/i);
  assert.match(marketFor("Crypto", "single-single"), /(?:1|single) window/i);
  assert.match(marketFor("Crypto", "single-multiple"), /(?:multiple|many) windows/i);
  assert.match(marketFor("Crypto", "multi-single"), /(?:1|single) window/i);
  assert.match(marketFor("Crypto", "multi-multiple"), /(?:multiple|many) windows/i);
});

test("My entries matrix rows are keyboard-accessible navigators", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const table = sliceBetween(documentation, "<tbody>{ENTRIES_COVERAGE_MATRIX.map", "</tbody>");

  assert.match(table, /<tr[^>]*onClick=\{\(\) => openEntriesCoverageScenario\(row\)\}/);
  assert.match(table, /<th scope="row"><button type="button"[^>]*>[\s\S]{0,160}\{row\.market\}/);
  assert.doesNotMatch(table, /role="button"/, "use the native button for keyboard semantics rather than emulating one on the row");
  assert.doesNotMatch(table, /<tr[^>]*tabIndex=/, "the row must not become a competing keyboard stop beside its native button");
});

test("My entries coverage navigation updates controls, URL state, hash, scroll, and focus", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const handler = sliceBetween(documentation, "const openEntriesCoverageScenario", "return <main");

  for (const setter of ["setDomain", "setSportsType", "setSportsCount", "setSportsState", "setMentionsType", "setMentionsCount", "setCryptoType", "setCryptoCount", "setCryptoState"]) {
    assert.match(handler, new RegExp(`\\b${setter}\\b`), `${setter} must be updated by matrix navigation`);
  }
  for (const parameter of ["entriesDomain", "entriesSportsType", "entriesSportsState", "entriesSportsCount", "entriesMentionsType", "entriesMentionsCount", "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount"]) {
    assert.match(handler, new RegExp(`"${parameter}"`), `${parameter} must be preserved in the navigated URL`);
  }
  assert.match(handler, /row\.domainKey/);
  assert.match(handler, /ENTRIES_DOMAIN_OPTIONS\.find\(\(item\) => item\.key === row\.domainKey\)/);
  assert.match(handler, /setDomain\([^)]*\)/);
  assert.match(handler, /searchParams\.set\("entriesDomain", row\.domainKey\)/);
  assert.match(handler, /searchParams\.set\([^,]+,\s*row\.type\)/);
  for (const [count, setter, parameter] of [
    ["sportsCount", "setSportsCount", "entriesSportsCount"],
    ["mentionsCount", "setMentionsCount", "entriesMentionsCount"],
    ["cryptoCount", "setCryptoCount", "entriesCryptoCount"],
  ]) {
    assert.match(handler, new RegExp(`if \\(${count}\\.key === "none"\\) ${setter}\\(singleCount\\)`));
    assert.match(handler, new RegExp(`if \\(${count}\\.key === "none"\\) url\\.searchParams\\.set\\("${parameter}", "single"\\)`));
    assert.equal([...handler.matchAll(new RegExp(`\\b${setter}\\b`, "g"))].length, 1, `${setter} must leave existing single/multiple state untouched`);
    assert.equal([...handler.matchAll(new RegExp(`"${parameter}"`, "g"))].length, 1, `${parameter} must remain untouched when count is already single/multiple`);
  }
  assert.match(handler, /row\.type !== "combo" && sportsState\.key === "partial"[\s\S]{0,160}setSportsState\([\s\S]{0,160}item\.key === "void"/);
  assert.match(handler, /row\.type !== "combo" && sportsState\.key === "partial"[\s\S]{0,160}searchParams\.set\("entriesSportsState", "void"\)/);
  assert.match(handler, /!row\.type\.endsWith\("-multiple"\) && cryptoState\.key === "early-loss"[\s\S]{0,160}setCryptoState\([\s\S]{0,160}item\.key === "lost"/);
  assert.match(handler, /!row\.type\.endsWith\("-multiple"\) && cryptoState\.key === "early-loss"[\s\S]{0,160}searchParams\.set\("entriesCryptoState", "lost"\)/);
  assert.match(handler, /url\.hash\s*=\s*row\.target/);
  assert.match(handler, /window\.history\.replaceState\([\s\S]{0,100}url(?:\.toString\(\))?\)/);
  assert.match(handler, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)/);
  assert.match(handler, /scrollIntoView\(\{[^}]*behavior:[^}]*\?\s*"auto"\s*:\s*"smooth"/);
  assert.match(handler, /document\.getElementById\(`entries-domain-tab-\$\{row\.domainKey\}`\)\?\.focus\(\{\s*preventScroll:\s*true\s*\}\)/);
});
