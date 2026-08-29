import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const portfolioRegistryModule = (async () => {
  const source = await readFile(new URL("../app/portfolio/registry.ts", import.meta.url), "utf8");
  const javascript = stripTypeScriptTypes(source, { mode: "transform" });
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`);
})();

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

test("demo phase catalog preserves the canonical cumulative order", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const catalog = sliceBetween(page, "const DEMO_PHASES", "function readComponentReviewLocation");
  const phases = [...catalog.matchAll(/\{ id: (\d+), name: "([^"]+)"/g)]
    .map(([, id, name]) => [Number(id), name]);
  assert.deepEqual(phases, [
    [0, "Universal foundations"],
    [1, "Contest lobby UI refresh (denser UI)"],
    [2, "Referral invite count sidepanel card"],
    [3, "Earnings mentions"],
    [4, "Novel and culture markets"],
    [5, "Home Lobby"],
    [6, "NFL market launch • Sep 9"],
    [7, "Market lobby + Recent winners section"],
    [8, "Settings UI refresh (Can pick up whenever)"],
    [9, "Transaction history"],
    [10, "Completed contest nudge"],
    [11, "Home: Your Updates"],
    [12, "Following profiles and community picks (social)"],
    [13, "Culture and mentions activity feed"],
    [14, "Market context"],
    [15, "Search foundation"],
    [16, "Trending markets"],
    [17, "Your updates • Fast follow"],
    [18, "NHL market launch • Sep 29"],
    [19, "NBA market launch • Oct 20 projected"],
    [20, "Advanced search"],
    [21, "Popular players"],
    [22, "Final"],
  ]);

  const phaseRows = [...catalog.matchAll(/\{ id: (\d+), name: "[^"]+", summary: "[^"]+", status: "(Complete|Ready for review|Ready for handoff|Under QA Review|WIP)", lastUpdated: "(\d{4}-\d{2}-\d{2})" \}/g)]
    .map(([, id, status, lastUpdated]) => [Number(id), status, lastUpdated]);
  assert.equal(phaseRows.length, 23);
  assert.deepEqual(
    phaseRows
      .map(([id, status]) => [id, status])
      .filter(([id]) => id <= 22),
    [
      [0, "WIP"],
      [1, "Complete"],
      [2, "Complete"],
      [3, "Complete"],
      [4, "Complete"],
      [5, "Complete"],
      [6, "Ready for handoff"],
      [7, "Ready for handoff"],
      [8, "Complete"],
      [9, "Under QA Review"],
      [10, "Ready for handoff"],
      [11, "Ready for handoff"],
      [12, "Ready for handoff"],
      [13, "Ready for handoff"],
      [14, "Ready for handoff"],
      [15, "WIP"],
      [16, "WIP"],
      [17, "WIP"],
      [18, "WIP"],
      [19, "WIP"],
      [20, "WIP"],
      [21, "WIP"],
      [22, "WIP"],
    ],
  );
  assert.match(catalog, /\{ id: 0, name: "Universal foundations"[\s\S]*?status: "WIP", lastUpdated: "2026-08-28" \}/);
  assert.match(catalog, /\{ id: 6, name: "NFL market launch • Sep 9"[\s\S]*?status: "Ready for handoff", lastUpdated: "2026-08-28" \}/);
  assert.match(catalog, /\{ id: 10, name: "Completed contest nudge"[\s\S]*?status: "Ready for handoff", lastUpdated: "2026-08-26" \}/);
  assert.match(catalog, /\{ id: 13, name: "Culture and mentions activity feed"[\s\S]*?status: "Ready for handoff", lastUpdated: "2026-08-29" \}/);
  assert.match(page, /\{item\.id\} • \{item\.name\} — \{item\.status\} · Updated \{formatPhaseUpdateDate\(item\.lastUpdated\)\}/);
  assert.match(page, /Last updated \{formatPhaseUpdateDate\(currentPhase\.lastUpdated, true\)\}/);
  assert.match(page, /currentPhase\.status\.toLowerCase\(\)\.replaceAll\(" ", "-"\)/);
  assert.match(page, /sportsDemoControls__phaseStatus--\$\{currentPhaseStatusClass\}/);
  assert.match(css, /\.sportsDemoControls__phaseStatus--ready-for-handoff \{ color: var\(--color-text-primary\); \}/);
});

test("Mention fixtures use phrase outcomes and exclude count-threshold markets", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseSlipSpecimen", "function PhaseSearchRowsSpecimen");

  assert.match(specimen, /id === "earnings-datadog-terms"/);
  assert.match(specimen, /contract\.id === "ddog-bits"/);
  assert.doesNotMatch(specimen, /earnings-conoco-buyback/);
  assert.doesNotMatch(page, /mention-fed-inflation|fed-inflation-10|\d+ or more (?:times|mentions)/);
  assert.match(page, /id: "cop-buyback", label: "Buyback"/);
  assert.match(page, /id: "ph-tariff", label: "Tariff"/);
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

test("global slip pick counts use the restrained Steradian label style", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.slip__head h2 \{ font-family: var\(--font-brand\); font-size: 16px; line-height: 20px; font-weight: 500; \}/);
  assert.doesNotMatch(css, /\.tradeTicket header h2 \{/);
});

test("component catalogue routes suppress the unrelated global slip chrome", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /\{!isComponentCatalogView && slip\.length > 0 && !sportsDetailGame && \([\s\S]{0,300}<SportsDesktopSlipPresentation/);
  assert.match(page, /\{!isComponentCatalogView && slip\.length > 0 && !\(sportsDetailGame[\s\S]{0,300}<SportsMobileSlipLauncher/);
  assert.match(page, /\{!isComponentCatalogView && \([\s\S]{0,200}<SportsMobileSlipSheet open=\{mobileSlipOpen\}/);
});

test("desktop slips hug short content without losing long-combo limits", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const marketSlip = sliceBetween(page, "function MarketSlip", "function propCategoryFor");

  assert.match(css, /\.slip \{[^}]*min-height: 0;[^}]*max-height: min\(746px, calc\(100vh - 128px\)\);/);
  assert.match(css, /\.slipLegs \{[^}]*max-height: 458px;[^}]*overflow-y: auto;/);
  assert.doesNotMatch(css, /\.tradeTicket \{[^}]*min-height: 500px;/);
  assert.match(marketSlip, /<header className="slip__head"><h2>\{legs\.length\} \{legs\.length === 1 \? "pick" : "picks"\}<\/h2>/, "the shared slip should expose its live zero, singular, or plural pick count");
  assert.doesNotMatch(marketSlip, /desktopPickCountRedundant|slip__head--single-market/, "single-outcome desktop slips must not hide the one-pick count");
  assert.doesNotMatch(css, /\.tradeTicket \.slip__head--single-market/, "the singular pick count should remain visible at every viewport");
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
  assert.match(mentionSelector, /const result = mentionClosedPhraseResult\(market, contract\)/);
  assert.match(mentionSelector, /const pending = result === "Under review"/);
  assert.match(mentionSelector, /pending \? <MentionReviewExplanation market=\{market\} contract=\{contract\} \/> : <span className="mentionResolution"/);
  const reviewExplanation = sliceBetween(page, "function MentionReviewExplanation", "function MarketContractRow");
  assert.match(reviewExplanation, /role="tooltip">Still being verified against the official call record\.<\/span>/, "desktop hover and focus must explain the review gate");
  assert.match(reviewExplanation, /className="sheetLayer mentionReviewLayer"/);
  assert.match(reviewExplanation, /role="dialog" aria-modal="true" aria-labelledby=\{sheetTitleId\} tabIndex=\{-1\} onKeyDown=\{sheet\.onKeyDown\}/, "mobile must use the shared focus-managed modal sheet");
  assert.match(reviewExplanation, /className="mobileSheetClose" aria-label="Close review explanation"/);
  assert.match(reviewExplanation, /<MobileSheetHandle onDismiss=\{\(\) => setSheetOpen\(false\)\} \/>/);
  assert.match(reviewExplanation, /official call recording and approved written record/);
  assert.doesNotMatch(mentionSelector, /Reviewing results/);
  assert.doesNotMatch(page, /Reviewing results/, "the obsolete review-state label must not return anywhere in the shipping page");
  assert.match(mentionSelector, /market\.category === "Mention" && lifecycle === "resolved"/);
  assert.match(mentionSelector, /const factualResult = mentionSettledSide\(contract\) === "yes" \? "Mentioned" : "Not mentioned"/);
  assert.match(mentionSelector, /className="mentionResolution"/);
  assert.match(mentionSelector, /aria-label=\{`\$\{contract\.label\}: \$\{factualResult\}`\}/);
  assert.doesNotMatch(mentionSelector, /"Won"|"Lost"/, "resolved Mention market rows must use factual phrase results, not entry settlement language");
  assert.match(mentionSelector, /<OutcomeSelectorButton className="contractAction" label="Yes"/);
  assert.match(mentionSelector, /<OutcomeSelectorButton className="contractAction" label="No"/);
  assert.match(mentionSelector, /const isScheduledMention = market\.category === "Mention" && lifecycle === "scheduled"/);
  assert.match(mentionSelector, /isScheduledMention \? " contractRow--mentionScheduled" : ""/);
  assert.match(css, /\.outcomeSelector--selected \{ background: var\(--color-text-primary\); \}/);
  assert.match(css, /\.mentionResolution--pending \{ color: var\(--color-warning-content\); \}/);
  assert.match(css, /\.mentionReviewControl:hover \.mentionReviewTooltip,[\s\S]*?\.mentionReviewControl:focus-within \.mentionReviewTooltip \{ opacity: 1;/);
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.mentionReviewTooltip \{ display: none; \}/);
  assert.match(css, /\.contractRow\.contractRow--mentionScheduled,\s*\.contractRow\.contractRow--cultureOpen \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) 152px;[\s\S]*?\}/);
  assert.match(css, /:is\(\.contractRow--mentionScheduled, \.contractRow--cultureOpen\) \.contractChance \{ display: none; \}/);
  assert.match(css, /:is\(\.contractRow--mentionScheduled, \.contractRow--cultureOpen\) \.contractActions \{[\s\S]*?width: 152px;[\s\S]*?grid-column: 2;[\s\S]*?grid-row: 1;[\s\S]*?\}/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.contractRow--cultureOpen \.contractCopy strong \{\s*font-size: 14px;\s*line-height: 20px;/, "open Culture questions should use the compact 14px mobile size");
  assert.match(css, /\.contractCopy strong \{[^}]*font-size: var\(--type-desktop-default-md-font-size\);/, "desktop contract questions should retain the shared 16px token");
  assert.match(css, /\.propMilestoneButton,\s*\.contractAction \{ height: 44px; min-height: 44px;/);
});

test("Culture collection cards reuse the shared outcome selector without nested controls", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceBetween(page, "function CollectionMarketCard", "function MarketCollectionLobby");
  const lobby = sliceBetween(page, "function MarketCollectionLobby", "function buildOddsHistory");
  const specimen = sliceBetween(page, "function PhaseMarketCardSpecimen", "function PhaseMarketHeaderSpecimen");

  assert.match(card, /<article className=\{market\.closes \? "collectionCard" : "collectionCard collectionCard--undated"\}>/);
  assert.match(card, /<button type="button" className="collectionCard__open"/);
  assert.doesNotMatch(card, /<button className="collectionCard"|collectionContractPreview/);
  assert.match(card, /role="group" aria-label=\{`\$\{market\.title\} outcomes`\}/);
  assert.match(card, /<OutcomeSelectorButton className="collectionContractAction" label="Yes"/);
  assert.match(card, /<OutcomeSelectorButton className="collectionContractAction" label="No"/);
  assert.match(card, /className="collectionContractAction" label=\{contract\.label\}[\s\S]*?onSelect=\{\(\) => onPick\(contract\.id, "yes"\)\}/);
  assert.match(card, /selected=\{isSelected\(/);
  assert.match(card, /<span className="collectionCard__overflow">\+\{overflowCount\} more<\/span>/);
  assert.doesNotMatch(card, /<button[^>]*className="collectionCard__(?:more|overflow)"/, "the Culture overflow count should be supporting text, not a separate control");
  assert.match(page, /const CULTURE_SINGLE_COLUMN_LABEL_THRESHOLD = 28;/);
  assert.match(page, /const CULTURE_LONG_LABEL_PREVIEW_LIMIT = 2;/);
  assert.match(page, /const SEARCH_FOUNDATION_PHASE = 15;/);
  assert.match(card, /longLabelCandidates\.some\(\(contract\) => contract\.label\.trim\(\)\.length > CULTURE_SINGLE_COLUMN_LABEL_THRESHOLD\)/);
  assert.match(card, /const previewLimit = hasLongPreviewLabel \? CULTURE_LONG_LABEL_PREVIEW_LIMIT : CULTURE_DEFAULT_PREVIEW_LIMIT;/);
  assert.match(card, /market\.contracts\.length === 1 \? " collectionContractActions--binary" : ` collectionContractActions--multi\$\{hasLongPreviewLabel \? " collectionContractActions--longLabels" : ""\}`/);
  assert.match(card, /\{showTopic && <span className="marketTopicTag">/, "Culture topic chips should be optional in contexts where the category is already clear");
  assert.match(lobby, /<CollectionMarketCard[\s\S]*?onPick=\{\(contractId, side\) => onOpenMarket\(market\.id, \{ contractId, side \}\)\}/);
  assert.match(lobby, /<CollectionMarketCard[^>]*showTopic=\{demoPhase >= SEARCH_FOUNDATION_PHASE && !isSingleMarket\}/, "Culture category chips should remain hidden until Search and stay absent in a one-card lobby");
  assert.match(page, /<MarketCollectionLobby section="more"[\s\S]{0,320}demoPhase=\{demoPhase\}/, "The shipping Culture lobby should receive the cumulative phase gate");
  assert.match(card, /showTopic = false/, "Culture cards should fail closed when a caller does not provide the Search-phase topic gate");
  assert.match(lobby, /className=\{`collectionGrid\$\{isSingleMarket \? " collectionGrid--single collectionGrid--oneMarket" : markets\.length === 2 \? " collectionGrid--twoCards" : ""\}\$\{isMentions \? "" : " collectionGrid--culture"\}`\}/);
  assert.match(css, /\.collectionGrid--single \{\s*grid-template-columns: minmax\(0, 1fr\);\s*\}/);
  assert.match(css, /\.collectionCard__copy > span \{ margin-top: 8px;/, "Culture card titles and subtitles should use the compact 8px gap");
  assert.match(css, /\.collectionCard__head \{ display: flex; align-items: flex-start;/, "Culture topic chips should align to the top edge of the market identity");
  assert.match(specimen, /nextTradeSelections\(current, \{ marketId: market\.id, contractId, side \}\)/);
  assert.match(specimen, /<CollectionMarketCard market=\{market\} selections=\{selections\}/);
  assert.match(specimen, /function PhaseCultureLongLabelRuleSpecimen\(\)/);
  assert.match(specimen, /DETAIL_MARKETS\.find\(\(item\) => item\.id === "more-moderna-events"\)/);
  assert.match(page, /id: "more-moderna-events",[\s\S]*?title: "What Moderna-related events will occur by end of week\?"/);
  assert.match(page, /id: "moderna-trump-post", label: "Will Donald Trump post on Truth Social or X about Moderna’s individualized neoantigen therapy Phase 3 clinical trial results\?"/);
  assert.match(page, /id: "moderna-rfk-post", label: "Will Robert F\. Kennedy Jr\. post on X about Moderna’s individualized neoantigen therapy Phase 3 clinical trial results\?"/);
  assert.match(page, /id: "moderna-stock-friday", label: "Will Moderna’s stock price finish higher on Friday, August 21, than its previous market close\?"/);
  assert.match(page, /id: "moderna-trump-post"[\s\S]*?chartLabel: "Trump posts"/);
  assert.match(page, /id: "moderna-rfk-post"[\s\S]*?chartLabel: "RFK Jr\. posts"/);
  assert.match(page, /id: "moderna-stock-friday"[\s\S]*?chartLabel: "Stock closes higher"/);
  assert.match(page, /id: "moderna-evening-news"[\s\S]*?chartLabel: "Evening news lead"/);
  assert.match(page, /id: "moderna-more-data"[\s\S]*?chartLabel: "More trial data"/);
  assert.match(page, /id: "moderna-evening-news"[\s\S]*?id: "moderna-more-data"/, "the long-string market should exercise five independently resolving outcomes");
  assert.match(specimen, /<strong>Long-string market<\/strong><span>Over 28 characters: one full-width selector per row, maximum two shown\. Spaces and punctuation count\.<\/span>/);
  assert.match(css, /\.collectionContractAction \{[\s\S]*?height: 44px;[\s\S]*?min-height: 44px;[\s\S]*?flex-direction: row;[\s\S]*?border-radius: var\(--radius-pill\);/);
  assert.match(css, /\.collectionContractActions--multi \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);[^}]*pointer-events: none;/);
  assert.match(css, /\.collectionContractActions--multi\.collectionContractActions--longLabels \{ grid-template-columns: minmax\(0, 1fr\); \}/, "long Culture labels should move the card's selectors onto one full-width rail");
  assert.match(css, /@media \(min-width: 601px\) \{[\s\S]*?\.collectionGrid--culture:not\(\.collectionGrid--oneMarket\) \.collectionContractActions--binary \{ margin-top: auto; \}/, "binary Culture selectors should align with the final row of a multi-outcome card beside them");
  assert.match(css, /\.collectionContractActions--multi \.collectionContractAction \{ pointer-events: auto; \}/, "outcome shortcuts must stay interactive while overflow text falls through to the card-open target");
  assert.match(css, /\.collectionCard__overflow \{[^}]*min-height: 44px;[^}]*color: var\(--color-text-tertiary\);/);
  assert.doesNotMatch(css, /\.collectionCard__overflow \{[^}]*background:/, "the overflow count should not render a pill surface");
  assert.match(css, /@media \(min-width: 601px\) \{[\s\S]*?\.collectionGrid--culture \.collectionCard--undated \.collectionCard__copy \{ padding-bottom: 24px; \}/);
  assert.match(css, /\.outcomeSelector > span:not\(\.srOnly\) \{[^}]*color: var\(--color-text-primary\);[^}]*font-weight: 600;/);
  assert.match(css, /\.outcomeSelector > strong \{[^}]*color: var\(--color-text-secondary\);[^}]*font-weight: 400;/);
  assert.match(css, /\.collectionContractAction > span:not\(\.srOnly\) \{[^}]*font-size: 14px;[^}]*line-height: 20px;/, "Culture card outcome labels should use the compact 14px size");
  assert.doesNotMatch(css, /\.collectionContractAction > span:not\(\.srOnly\) \{[^}]*(?:color|font-weight):/);
  assert.doesNotMatch(css, /\.collectionContractAction > strong \{[^}]*(?:color|font-size|font-weight):/);
  assert.match(css, /\.collectionCard__open::after \{ content: ""; position: absolute; inset: 0;/);
  assert.match(css, /\.phaseActualComponent--market-card > \.collectionCard \{ width: 100%; height: 100%; \}/);
  assert.match(css, /\.phaseActualComponent--market-card-long-label \{ max-width: 640px; display: flex; flex-direction: column; gap: 12px; \}/);
  assert.match(css, /\.collectionGrid--culture \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s*\}/);
  assert.match(css, /\.collectionGrid--culture\.collectionGrid--single \{\s*grid-template-columns: minmax\(0, 1fr\);\s*\}/, "a single Culture card must override the ordinary two-column Culture grid");
  assert.match(css, /\.collectionGrid--oneMarket \.collectionCard \{\s*min-height: 0;\s*height: auto;/);
  assert.match(css, /\.collectionGrid--oneMarket \.collectionCard__head \.detailIdentity \{[\s\S]{0,100}width: 72px;[\s\S]{0,100}height: 72px;/);
  assert.match(css, /\.collectionGrid--oneMarket \.collectionCard__copy > strong \{\s*font-size: 20px;\s*line-height: 26px;/);
  assert.match(css, /\.collectionCard \{[\s\S]{0,120}min-height: 272px;/);
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]{0,260}\.collectionGrid \.mentionCollectionCard,[\s\S]{0,100}\.collectionGrid \.collectionCard \{\s*min-height: 0;\s*height: auto;/, "one-column mobile Mention and Culture cards should hug their content");
  assert.doesNotMatch(css, /@media \(max-width: 520px\) \{\s*\.collectionCard \{ min-height: 290px; \}/, "the old phone-only card height floor must not return");
  assert.match(css, /\.phaseActualComponent--market-card-more \{ min-height: 272px; \}/);
});

test("topic chip icons share the same neutral color treatment", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const topicIcon = sliceBetween(page, "function TopicIcon", "function LibraryIcon");

  assert.match(topicIcon, /normalizedTopic\.includes\("weather"\)[\s\S]*?return maskedIcon\("\/assets\/icons\/CloudSun\.svg"\)/, "Weather should inherit the topic chip's neutral text color like Film and Technology");
  assert.match(topicIcon, /normalizedTopic\.includes\("health"\) \|\| normalizedTopic\.includes\("science"\)[\s\S]*?return maskedIcon\("\/assets\/icons\/Atom\.svg"\)/, "Health and science should use the semantic Atom icon from the Figma library");
  assert.doesNotMatch(topicIcon, /normalizedTopic\.includes\("health"\)[\s\S]{0,180}longshot-icon-Star/, "Known health and science topics must not fall through to the generic Star");
  assert.doesNotMatch(topicIcon, /normalizedTopic\.includes\("weather"\)[\s\S]{0,180}<img className="topicIcon"/, "Weather must not retain the SVG's hard-coded fill");
  assert.match(css, /\.topicIcon--mask \{[\s\S]*?background: currentColor;/);
});

test("single generic outcome sections omit redundant helper copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");

  assert.doesNotMatch(detail, /Choose Yes or No\./);
  assert.match(detail, /market\.id === "more-awards-winners"[\s\S]*?\? "Select Yes or No for any film\. You can make multiple picks\."/);
  assert.match(detail, /outcomeHelper && <p>\{outcomeHelper\}<\/p>/);
});

test("culture event pages provide decision-useful header context", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detailMarkets = sliceBetween(page, "const DETAIL_MARKETS", "const FEATURED_TECH_MARKET_IDS");
  const market = sliceBetween(detailMarkets, 'id: "more-bieber-baby"', 'id: "more-ai-model-release"');

  assert.match(market, /Justin and Hailey are expecting a baby later this summer\./);
  assert.doesNotMatch(market, /description: "This market follows/);
  assert.doesNotMatch(market, /description: "[^"]*representative/);
  assert.doesNotMatch(market, /description: "[^"]*remains open through year-end/);
  assert.match(market, /pregnancy announcements and unverified reports do not/);
});

test("undated Culture discovery cards add context without inventing a deadline", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const mixedMarkets = sliceBetween(page, "const MIXED_MARKETS", "const DETAIL_MARKETS");
  const mixedCard = sliceBetween(page, "function MixedMarketCard", "function AllMarketsLobby");
  const featuredCard = sliceBetween(page, "function FeaturedMarketCard", "function FeaturedMarketRail");

  assert.match(mixedMarkets, /id: "more-bieber-baby"[^\n]+context: "He’s expecting a baby later this summer"/);
  assert.match(mixedCard, /market\.context && <small>\{market\.context\}<\/small>/);
  assert.match(featuredCard, /market\.closes \?[^\n]+: market\.description/);
});

test("timed topic cards lead with their resolution date", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const mixedMarkets = sliceBetween(page, "const MIXED_MARKETS", "const DETAIL_MARKETS");
  assert.match(mixedMarkets, /id: "crypto-btc-targets"[^\n]+meta: "Resolves Jun 30 • 11:59pm CT"/);
  assert.doesNotMatch(mixedMarkets, /id: "crypto-btc-targets"[^\n]+meta: "Five price targets"/);
});

test("culture markets may omit unknowable event dates without leaving empty timing UI", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const detailType = sliceBetween(page, "type DetailMarket", "type TradeSelection");
  const detailMarkets = sliceBetween(page, "const DETAIL_MARKETS", "const FEATURED_TECH_MARKET_IDS");
  const bieber = sliceBetween(detailMarkets, 'id: "more-bieber-baby"', 'id: "more-ai-model-release"');
  const collectionCard = sliceBetween(page, "function CollectionMarketCard", "function MarketCollectionLobby");
  const header = sliceBetween(page, "function MarketDetailHeader", "const WAVEFORM_BAR_DURATIONS");
  const related = sliceBetween(page, "function RelatedMarketRow", "/* A market is available");
  const chat = sliceBetween(page, "function marketChatMessagesFor", "const EVENT_CHAT_EMOJI");
  const activeCard = sliceBetween(portfolio, 'data-panel="culture-bieber-active"', 'data-panel="culture-awards-active"');
  const activePanel = sliceBetween(portfolio, "'culture-bieber-active':", "'culture-awards-active':");

  assert.match(detailType, /closes\?: string/);
  assert.doesNotMatch(bieber, /\bcloses:/);
  assert.match(bieber, /resolvedDate: "Dec 14, 2026"/);
  assert.doesNotMatch(bieber, /Dec 31|11:59/i);
  assert.match(collectionCard, /market\.closes && <small className="collectionCard__date">\{market\.closes\}<\/small>/);
  assert.match(header, /const metadata = market\.category === "Mention" \? mentionMetadata : marketMetadata/);
  assert.match(header, /metadata && <p className="detailDeadline">\{metadata\}<\/p>/);
  assert.match(related, /market\.closes && <small>\{market\.closes\}<\/small>/);
  assert.match(chat, /market\.closes \? `Still open through \$\{market\.closes\}\.` : "No exact event date is known yet\./);
  assert.match(activeCard, /<div class="fs">No fixed settlement date<\/div>/);
  assert.doesNotMatch(activeCard, /class="fs">Culture •/);
  assert.match(activePanel, /'Will Justin Bieber’s next child be a boy\?',\s*'No fixed settlement date'/);
  assert.doesNotMatch(activeCard, /Dec 31|11:59|Scheduled|Resolves/);
  assert.doesNotMatch(activePanel, /Dec 31|11:59|Scheduled|Resolves/);
});

test("closed Mention portfolio cards do not repeat pending settlement as a metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const closedCard = sliceBetween(portfolio, 'data-panel="ulta-closed"', 'data-panel="ulta-won"');
  const parameterizedClosed = sliceBetween(portfolio, "}else if(key==='ulta-closed'){", "}else if(key==='ulta-won'){");

  assert.match(closedCard, /May 30 • Settlement pending/);
  assert.doesNotMatch(closedCard, /Closed • Settlement pending/);
  assert.match(closedCard, /<span class="mk">Picks<\/span>/);
  assert.match(closedCard, /<span class="mk">Multiplier<\/span>/);
  assert.match(closedCard, /<span class="mk">Amount<\/span>/);
  assert.doesNotMatch(closedCard, /<span class="mk">Settlement<\/span>/);
  assert.match(closedCard, /<div class="optrow">[\s\S]*AI[\s\S]*Space NK[\s\S]*Rare Beauty[\s\S]*Target/);
  assert.match(parameterizedClosed, /cardMetrics=\[metrics\[0\],metrics\[1\],metrics\[2\]\]/);
  assert.doesNotMatch(parameterizedClosed, /cardMetrics=\[[^\]]*metrics\[3\]/);
  assert.match(portfolio, /portfolioWriteCardChips\(card,rows,target\.kind!==\'resolved\'\)[\s\S]{0,100}chipRow\.hidden=count===1/, "pending Mention chip visibility must remain composition-aware while resolved summaries stay compact");
});

test("Search indexes binary and multi-outcome Culture markets and routes them through the detail registry", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detailMarkets = sliceBetween(page, "const DETAIL_MARKETS", "const FEATURED_TECH_MARKET_IDS");
  const candidates = sliceBetween(page, "function buildSearchCandidates", "const SEARCH_ENTITY_CANDIDATES");
  const chooser = sliceBetween(page, "const chooseSearchResult", "const openAggregateSearch");
  const phaseFifteen = sliceBetween(page, ": phase === 15 ? <>", ": phase === 20 ? <>");

  assert.match(detailMarkets, /id: "more-bieber-baby"/);
  assert.match(detailMarkets, /id: "more-awards-winners"/);
  const awards = sliceBetween(detailMarkets, 'id: "more-awards-winners"', 'id: "more-city-record"');
  assert.match(awards, /resolvedDate: "Mar 8, 2026"/);
  assert.match(awards, /lifecycle: "resolved"/);
  assert.match(candidates, /for \(const market of DETAIL_MARKETS\)/, "Every binary and multi-outcome detail market must flow through the same adapter");
  assert.match(candidates, /id: `search-market-\$\{market\.id\}`/);
  assert.match(candidates, /category: searchCategoryForMarket\(market\)/);
  assert.match(candidates, /destination: \{ type: "detail-market", marketId: market\.id \}/);
  assert.match(chooser, /destination\.type === "detail-market"/);
  assert.match(chooser, /openDetailMarket\(destination\.marketId\)/);
  assert.match(phaseFifteen, /<PhaseSearchCoverageSpecimen phase=\{15\}/, "The generated Phase 15 audit must account for both Culture market shapes");
});

test("Culture submissions persist as More entries with generic official-result semantics", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const entryType = sliceBetween(page, "type MarketEntry", "/** Seeded entries");
  const submit = sliceBetween(page, "const submitTradeTicket", "useEffect(() => {");
  const detailState = sliceBetween(page, "const detailMarket = DETAIL_MARKETS", "const tradeMultiplier");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const genericCard = sliceBetween(page, "function MarketEntryCard", "function MentionEventRail");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const entryHandler = sliceBetween(page, "const selectCultureEntryDemoState", "const removeTradeSelection");

  assert.match(page, /type CultureDemoEntryState = "none" \| "placed";/);
  assert.match(page, /useState<CultureDemoEntryState>\("none"\)/);
  assert.match(entryType, /category: "Mention" \| "More"/);
  assert.match(page, /function demoCultureEntries\(market: DetailMarket, state: CultureDemoEntryState\): MarketEntry\[\][\s\S]{0,420}category: "More"[\s\S]{0,180}side: "yes"/);
  assert.match(submit, /detailMarket\.category === "Mention" \|\| detailMarket\.category === "More"/);
  assert.match(submit, /category: detailMarket\.category/);
  assert.match(submit, /setMarketEntries\(\(entries\) => \[\.\.\.entries, submittedMarketEntry\]\)/);
  assert.match(submit, /submittedMarketEntry\.category === "More"\) setCultureEntryDemoState\("placed"\)/, "a real Culture submission should activate its entry rail state");
  assert.match(detailState, /marketEntries\.filter\(\(entry\) => entry\.marketId === detailMarket\.id && entry\.category === detailMarket\.category\)/);
  assert.match(detailState, /displayedDetailMarket\?\.category === "More" && cultureEntryDemoState === "placed"[\s\S]{0,180}submittedMarketEntries\.length > 0 \? submittedMarketEntries : demoCultureEntries/, "real Culture entries should win over the seeded review fixture");
  assert.match(entryHandler, /state === "none" && detailMarket\?\.category === "More"[\s\S]{0,180}setMarketEntries/, "No entry must clear a previously submitted Culture fixture");
  assert.match(controls, /phase >= 4 && authState === "logged-in" && showMoreMarketState[\s\S]{0,220}\["none", "placed"\] as CultureDemoEntryState\[\]/, "Culture detail controls should expose No entry and Placed states");
  assert.match(detail, /const showMarketActivity = market\.category !== "Mention" && visibleEntries\.length > 0/);
  assert.match(detail, /isResolvedMarket[\s\S]*?<MarketEventRail market=\{market\} entries=\{visibleEntries\}/);
  assert.match(detail, /<MarketSlip[\s\S]*?visibleEntries\.length > 0 && \(isScheduledMention \? <MentionEntriesPanel[\s\S]*?: <MarketEntriesPanel market=\{market\} entries=\{visibleEntries\}/);
  assert.match(genericCard, /marketSettledSide\(contract\)/);
  assert.match(genericCard, /const status = voided \? "Voided" : partialVoid \? "Won" : resolved \? won \? "Won" : "Lost" : null/);
  assert.match(genericCard, /voided \? "entryCard__pill entryCard__pill--void" : won \|\| partialVoid \? "entryCard__pill entryCard__pill--win" : "entryCard__pill"/);
  assert.doesNotMatch(genericCard, /"Active"/, "an open sidepanel entry should not repeat its state in an Active chip");
  assert.match(genericCard, /"Resolved Yes" : "Resolved No" : "Open"/);
  assert.doesNotMatch(genericCard, /mentionSettledSide|Mentioned|Not mentioned|transcript|phrase/i);
});

test("Recent winners includes a phase-gated Culture result", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixtures = sliceBetween(page, "const RECENT_WINNERS", "const WINNER_CARD_VISIBLE_PICKS");
  const home = sliceBetween(page, "function HomeOverview", "function AssetChip");

  assert.match(fixtures, /marketId: "more-bieber-baby"[^\n]+result: "Yes • Next child is a boy"[^\n]+picks: \["Yes • Next child is a boy"\]/);
  assert.match(fixtures, /when: "Aug 13, 2026"[^\n]+marketId: "more-bieber-baby"/);
  assert.doesNotMatch(fixtures, /when: "(?:Dec 14, 2026|Mar 8, 2027)"/);
  assert.match(home, /demoPhase >= 7 && <RecentSportsWins/);
  assert.match(home, /includeContestWinners/);
});

test("Recent winners share precise currency, factual dates, and display-name identity", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const formatter = sliceBetween(page, "const formatWinnerCurrency", "const RECENT_WINNERS");
  const phaseFixtures = sliceBetween(page, "const PHASE_CULTURE_COMBO_WINNER", "function phaseWinnerForReview");
  const winnerCards = sliceBetween(page, "function SportsWinnerCard", "function WinnerSettledMarketPickRow");
  const winnerModal = sliceBetween(page, "function WinnerEntryModal", "function RecentSportsWins");

  assert.match(formatter, /minimumFractionDigits: Number\.isInteger\(value\) \? 0 : 2/);
  assert.match(formatter, /maximumFractionDigits: 2/);
  assert.match(winnerCards, /formatWinnerCurrency\(winner\.stake\)/);
  assert.match(winnerCards, /formatWinnerCurrency\(winner\.payout\)/);
  assert.match(winnerModal, /formatWinnerCurrency\(winner\.payout\)/);
  assert.doesNotMatch(winnerCards, /\$\{winner\.(?:stake|payout)\}/);
  assert.doesNotMatch(phaseFixtures, /when: "Mar 8, 2027"/);
  assert.match(page, /\{ name: "Pho Guy", handle: "pho_guy"/);
});

test("Recent sports combo winners expose the picks that produced the win", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixtures = sliceBetween(page, "const RECENT_WINNERS", "const WINNER_CARD_VISIBLE_PICKS");
  const labels = sliceBetween(page, "function winnerPickLabels", "function WinnerCryptoChips");
  const sportsRenderer = sliceBetween(page, "function SportsWinnerCard", "function WinnerEntryModal");

  assert.match(fixtures, /gameId: "den-mil", result: "2 pick combo", selectionIds: \["giannis-30", "jokic-10ast"\]/);
  assert.match(labels, /winner\.selectionIds \?\? \[\]/);
  assert.match(labels, /\.map\(\(id\) => BY_ID\.get\(id\)\)/);
  assert.match(labels, /\.map\(parlayLegCopy\)/);
  assert.match(sportsRenderer, /picks=\{winnerPickLabels\(winner\)\}/);
});

test("non-Mention event pages keep market-specific chat beside the slip", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const messages = sliceBetween(page, "function marketChatMessagesFor", "const EVENT_CHAT_EMOJI");

  assert.match(detail, /const showMarketChat = market\.category !== "Mention"/);
  assert.match(detail, /detailTradeRail--market-chat/);
  assert.match(detail, /<MarketSlip[\s\S]*?visibleEntries\.length > 0 && \(isScheduledMention \? <MentionEntriesPanel[\s\S]*?: <MarketEntriesPanel/);
  assert.match(detail, /aria-label=\{showEntryActivity \? "Entries and chat" : isResolvedMarket \|\| showMentionActivity \? "Chat" : showMarketChat \? "Slip and chat" : "Slip"\}/);
  assert.match(detail, /<EventChat[\s\S]*?seedMessages=\{marketChatMessagesFor\(market\)\}/);
  assert.match(messages, /lead\.chance/);
  assert.match(messages, /market\.context/);
  assert.match(messages, /market\.resolutionSource/);
  assert.match(messages, /market\.closes/);
  assert.match(css, /\.detailTradeRail \{[^}]*display: flex;[^}]*flex-direction: column;[^}]*gap: 24px;[^}]*\}/);
  assert.match(css, /\.detailTradeRail \{[^}]*max-height: calc\(100dvh - var\(--nav-height\) - 48px\);[^}]*overflow-y: auto;[^}]*scrollbar-width: thin;[^}]*\}/, "a tall sticky desktop rail must scroll within the visible viewport");
  assert.match(css, /\.detailTradeRail > \* \{ flex: none; \}/, "rail panels must keep their natural height so slip and chat content cannot collide");
  assert.match(css, /\.detailTradeRail \{ max-height: none; display: none; overflow: visible; \}/, "mobile must keep the rail out of the nested desktop scroll treatment");
  assert.match(css, /\.detailTradeRail--market-chat \{ gap: 24px; \}/);
  assert.match(css, /\.detailTradeRail--market-chat > \.tradeTicket \{ display: none; \}/);
});

test("desktop event chat keeps its composer visible below a scrolling feed", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");

  assert.match(css, /\.eventChat__panel \{[\s\S]*?height: var\(--sports-support-panel-height, 380px\);[\s\S]*?display: flex;[\s\S]*?flex-direction: column;/, "every desktop chat panel needs a finite height for its feed to scroll");
  assert.match(css, /\.eventChat__feed \{[^}]*flex: 1;[^}]*overflow-y: auto;/, "messages should scroll independently of the composer");
  assert.match(css, /\.eventChat__composerWrap \{ position: sticky; bottom: 0; z-index: 2; flex: none; background: var\(--color-surface-base\); \}/, "the composer should stay pinned to the panel bottom");
  assert.match(requirements, /On desktop, the composer stays pinned to the bottom of its finite chat panel while the feed scrolls independently/);
});

test("event chat uses the universal Phase 0 composer for signed-in and signed-out states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const cryptoComposerCss = await readFile(new URL("../app/crypto/full/components/ChatPanel.module.css", import.meta.url), "utf8");
  const sendIcon = await readFile(new URL("../public/assets/icons/longshot-icon-PaperPlaneRightFill.svg", import.meta.url), "utf8");
  const composer = sliceBetween(page, "function ChatComposer", "function EventChat");
  const chat = sliceBetween(page, "function EventChat({", "type LiveLegProgress");
  const phaseZero = sliceBetween(page, "function DemoPhaseSpecimen", "function PhaseOverlayFoundation");
  const toastFoundation = sliceBetween(page, "function PhaseToastFoundation", "function LobbyIntro");

  assert.match(chat, /<ChatComposer[\s\S]*?onSend=\{send\}/, "event chat should delegate its complete composer to the shared renderer");
  assert.doesNotMatch(chat, /eventChat__composerWrap/, "event chat must not retain a local composer fork");
  assert.match(composer, /if \(isLoggedOut\)[\s\S]*?eventChat__composer eventChat__composer--loggedOut/);
  assert.match(composer, /aria-label="Log in to say something"/);
  assert.match(composer, /<LibraryIcon name="LockSimple" \/><span>Log in to say something<\/span>/);
  assert.match(composer, /eventChat__tools eventChat__tools--loggedOut[\s\S]*?name="Gif"[\s\S]*?name="Smiley"[\s\S]*?name="PaperPlaneRightFill"/);
  assert.match(composer, /eventChat__composer--loggedOut" onClick=\{onAuth\}/, "the restricted composer should open authentication");
  assert.match(composer, /placeholder="Say something…"/, "the logged-in composer should retain the universal placeholder");
  assert.match(composer, /className="eventChat__send"[\s\S]*?name="PaperPlaneRightFill"/, "the enabled send action should use the filled glyph");
  assert.doesNotMatch(composer, /name="PaperPlaneRight"/, "the universal composer must not regress to the outline send glyph");
  assert.match(phaseZero, /id="foundation-chat-composer-title">Chat composer<[\s\S]*?<PhaseChatComposerSpecimen \/>/, "Phase 0 must own the composer catalogue entry");
  assert.match(css, /\.eventChat__composer--loggedOut \{[\s\S]*?width: calc\(100% - 28px\);[\s\S]*?padding: 0 3px 0 18px;/, "the logged-out composer should share the signed-in shell padding");
  assert.match(css, /\.eventChat__loginPrompt \.libraryIcon \{ width: 16px; height: 16px; \}/);
  assert.match(css, /\.eventChat__tools--loggedOut \{ color: var\(--color-icon-secondary\); \}/, "logged-out accessory icons should use the same neutral color as signed-in tools");
  assert.match(css, /\.eventChat__tools \{[^}]*gap: 8px;/, "GIF and emoji controls should use the balanced 8px relationship");
  assert.match(css, /\.eventChat__tools > button \{ width: 32px; height: 32px;/, "signed-in GIF and emoji controls should share 32px targets");
  assert.match(css, /\.eventChat__tools > button \.libraryIcon \{ width: 18px; height: 18px; \}/, "the smiley mark should use the refined optical size");
  assert.match(css, /\.eventChat__tools > button:first-child \.libraryIcon \{ width: 26px; height: 26px; \}/, "the padded canonical GIF asset should use the slot that renders an approximately 22×13px wordmark");
  assert.match(css, /\.eventChat__tools--loggedOut > span \{ width: 32px; height: 32px;/, "signed-out orientation tools should retain the same 32px geometry");
  assert.match(css, /\.eventChat__tools--loggedOut > span \.libraryIcon \{ width: 18px; height: 18px; \}/, "the signed-out smiley should retain the signed-in optical size");
  assert.match(css, /\.eventChat__tools--loggedOut > span:first-child \.libraryIcon \{ width: 26px; height: 26px; \}/, "the signed-out GIF wordmark should retain the signed-in optical size");
  assert.match(css, /:is\(\.matchupDetail, \.genericMarketDetail\) \.eventChat__composerWrap \{[\s\S]*?padding: 0 16px max\(4px, calc\(env\(safe-area-inset-bottom\) - 12px\)\);/, "every mobile market composer should retain the universal 16px edge gutter");
  assert.match(css, /\.eventChat__tools--loggedOut > \.eventChat__send \{ width: 36px; height: 36px;[^}]*color: var\(--color-action-disabled-content\); \}/);
  assert.match(css, /\.eventChat__tools > \.eventChat__send \{[^}]*border: 0;[^}]*background: var\(--color-action-primary-bg\);[^}]*box-shadow: none;/, "the send disc should be a solid primary action without an outline or shadow");
  assert.match(cryptoComposerCss, /\.composerActions \{[^}]*gap: 8px;/, "Crypto should use the same accessory relationship");
  assert.match(cryptoComposerCss, /\.composerIcon \{[\s\S]*?width: 32px;[\s\S]*?height: 32px;/, "Crypto should retain the shared accessory target size");
  assert.match(cryptoComposerCss, /\.composerIcon img \{\s*width: 18px;\s*height: 18px;/, "Crypto should use the shared smiley size");
  assert.match(cryptoComposerCss, /\.composerIcon:first-child img \{\s*width: 22px;\s*height: 13px;/, "Crypto's unpadded GIF source should render at the shared visible wordmark size");
  assert.match(page, /className="appendixChat__accessories">\s*<LibraryIcon name="Gif" \/>\s*<LibraryIcon name="Smiley" \/>/, "the appendix specimen should use canonical library assets rather than a text GIF surrogate");
  assert.match(css, /\.appendixChat__accessories \{[^}]*gap: var\(--space-8\);/);
  assert.match(css, /\.appendixChat__accessories > \.libraryIcon \{ width: 18px; height: 18px; \}/);
  assert.match(css, /\.appendixChat__accessories > \.libraryIcon:first-child \{ width: 26px; height: 26px; \}/);
  assert.match(sendIcon, /viewBox="0 0 24\.994 27\.9944"/, "the composer should use the exact filled PaperPlaneRight export from Icon Library node 1:541");
  assert.match(sendIcon, /M24\.994 13\.9807C24\.9949 14\.337/, "the composer send glyph must not regress to the older triangular silhouette");
});

test("desktop event breadcrumbs keep the shared 24px content gap", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const sharedComponents = await readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8");

  assert.match(css, /\.matchupBreadcrumb \{[^}]*margin: 0 0 20px;/, "responsive event pages should retain their existing compact gap");
  assert.match(css, /@media \(min-width: 901px\) \{\s*\.matchupBreadcrumb \{ margin-bottom: 24px; \}\s*\}/, "every shared desktop event breadcrumb should use 24px below it");
  assert.match(sharedComponents, /Desktop detail breadcrumbs use 24px below the breadcrumb before event content/);
});

test("generic market detail uses a page-level h1 and aligns its supporting copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const sharedComponents = await readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8");
  const header = sliceBetween(page, "function MarketDetailHeader", "const WAVEFORM_BAR_DURATIONS");
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");
  const specimen = sliceBetween(page, "function PhaseMarketHeaderSpecimen", "function PhaseMentionLiveAudioSpecimen");

  assert.match(header, /headingLevel = "h2"/, "the reusable header should default to section rank when embedded");
  assert.match(header, /const Heading = headingLevel/);
  assert.match(header, /<div className="detailHeader__copy"><Heading>\{market\.title\}<\/Heading>/);
  assert.match(detail, /<MarketDetailHeader market=\{market\} demoPhase=\{demoPhase\} headingLevel="h1" \/>/, "the actual detail page should promote its market question to the page h1");
  assert.match(page, /!detailMarket && !playerSearchTarget && !activeAggregateSearch && <h1 className="srOnly">/, "the lobby h1 must leave the accessibility tree while a market detail owns the page heading");
  assert.match(specimen, /<MarketDetailHeader market=\{market\} demoPhase=\{SECTION_LAUNCH_PHASE\[section\]\} \/>/, "the component catalogue should retain the embedded h2 default");
  assert.match(css, /\.detailHeader__copy \{ min-width: 0; flex: 1 1 auto; \}/);
  assert.match(css, /\.detailHeader__copy > p \{ width: 100%;/);
  assert.doesNotMatch(css, /\.detailHeader(?:__copy)? p \{[^}]*max-width:/, "supporting copy must not keep an independent narrower width cap");
  assert.match(sharedComponents, /market question as their single page-level `h1`/);
  assert.match(sharedComponents, /supporting description occupies the complete title-copy column/);
});

test("Phase 4 Novel and Culture markets expose a complete resolved event state", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const rows = sliceBetween(page, "function MarketContractRow", "function MarketInfoPanel");
  const header = sliceBetween(page, "function MarketDetailHeader", "const WAVEFORM_BAR_DURATIONS");
  const lifecycleHandler = sliceBetween(page, "const selectMoreDemoMarketState", "const removeTradeSelection");
  const reviewReset = sliceBetween(page, "const clearMoreMarketReviewState", "const openDetailMarket");
  const marketNavigation = sliceBetween(page, "const openDetailMarket", "const openSportsDetail");

  assert.match(page, /useState<MoreDemoMarketState>\(\(\) => \{[\s\S]*?get\("marketState"\)[\s\S]*?state === "live" \|\| state === "resolved" \|\| state === "resolved-multi"/);
  assert.match(page, /detailMarket\?\.category === "More" && demoPhase >= 4[\s\S]*?lifecycle: moreLifecycle/);
  assert.match(controls, /phase >= 4 && showMoreMarketState/);
  assert.match(controls, /state === "scheduled" \? "Open" : state === "live" \? "Live" : state === "resolved" \? "Resolved" : "Multi-question resolved"/);
  assert.match(header, /const showMarketLifecycleTag = market\.category !== "Mention" && lifecycle !== "scheduled" && !isResolvedMarket/);
  assert.doesNotMatch(header, /lifecycle === "scheduled" \? "Open"/, "the default Open state should not be repeated as a header tag");
  assert.match(lifecycleHandler, /if \(state === "scheduled"\) return/);
  assert.match(lifecycleHandler, /url\.searchParams\.set\("marketState", state\)/);
  assert.match(lifecycleHandler, /clearTradeTicket\(\)/);
  assert.match(lifecycleHandler, /setMobileTradeOpen\(false\)/);
  assert.match(reviewReset, /setMoreDemoMarketState\("scheduled"\)/);
  assert.match(reviewReset, /url\.searchParams\.delete\("marketState"\)/);
  assert.match(marketNavigation, /if \(market\.category === "More"\) \{[\s\S]*?clearMoreMarketReviewState\(\)/, "Culture lobby cards must not inherit a resolved review query");
  assert.match(page, /onBack=\{\(\) => \{ if \(displayedDetailMarket\.category === "More"\) clearMoreMarketReviewState\(\)/, "returning to Culture inventory must clear resolved review state");
  assert.match(header, /Resolved •/);
  assert.match(header, /!isCompletedMention && !isResolvedMarket/);
  assert.match(detail, /const showMarketChart = \(!isResolvedMarket \|\| isCultureMarket\)/, "resolved Culture should retain the probability chart shown on sports results");
  assert.match(detail, /const pulseChartEndpoints = market\.lifecycle !== "resolved";/, "the settled chart endpoint should remain static");
  assert.match(detail, /isCultureMarket && isResolvedMarket\s*\? null/, "resolved Culture should omit the redundant result subtitle");
  assert.match(detail, /isCultureMarket && isResolvedMarket \? "Final result"/, "resolved Culture should use one concise final-result heading");
  assert.match(detail, /className=\{isCultureMarket && isResolvedMarket \? "contractSection contractSection--resolvedCulture" : "contractSection"\}/, "resolved Culture should expose a mobile-only heading suppression hook");
  assert.match(detail, /aria-label=\{isCultureMarket && isResolvedMarket \? "Final result" : undefined\}/, "the resolved result region should retain its accessible name when the visible mobile heading is hidden");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.genericMarketDetail \.marketEventSection\[data-section="markets"\] \.contractSection > \.marketListHead \{[\s\S]{0,260}clip: rect\(0, 0, 0, 0\);/, "generic market tabs should visually omit their redundant heading/helper block only in the mobile event flow");
  assert.match(detail, /isResolvedMarket[\s\S]*?"Result"/);
  assert.match(detail, /isResolvedMarket[\s\S]*?<EventChat/);
  assert.match(rows, /market\.category !== "Mention" && lifecycle === "resolved"/);
  assert.match(rows, /"Resolved Yes" : "Resolved No"/);
  assert.match(page, /displayedMarketAcceptsTrades/);
  assert.match(requirements, /open event does not carry a redundant lifecycle chip/i);
});

test("Phase 13 exposes Culture and Mention lifecycle by entry-presence matrix", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const detailState = sliceBetween(page, "const detailMarket = DETAIL_MARKETS", "const tradeMultiplier");
  const contract = await readFile(new URL("../docs/handoff/phase-13-activity-contract.md", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(page, /type MoreDemoMarketState = "scheduled" \| "live" \| "resolved" \| "resolved-multi"/);
  assert.match(detailState, /moreDemoMarketState === "scheduled" \? "scheduled" : moreDemoMarketState === "live" \? "live" : "resolved"/);
  assert.match(detailState, /detailMarket\?\.category === "Mention" && demoPhase >= 3/);
  assert.match(page, /get\("cultureEntry"\) === "placed" \? "placed" : "none"/, "the routed Culture entry-present audit scenario must initialize the shipping review state");
  assert.match(page, /get\("callState"\)[\s\S]{0,160}state === "live"/, "the routed Mention lifecycle audit scenario must initialize the shipping review state");
  assert.match(page, /get\("mentionEntry"\)[\s\S]{0,180}state === "none" \|\| state === "placed" \|\| state === "multiple"/, "the routed Mention lifecycle audit scenario must state its entry fixture explicitly");
  assert.match(page, /reviewParams\?\.has\("callState"\) \? "Mention" : "More"/, "the Mention lifecycle audit route must open a Mention market rather than the default Culture market");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 900px\)[\s\S]{0,900}\.genericMarketDetail > \.marketEventSection--mobile\[data-section="entries"\] \{ display: contents; \}/, "tablet layouts must retain My entries after the desktop rail collapses");
  assert.match(controls, /phase === 3 \|\| phase === 13[\s\S]*?\["scheduled", "live", "resolved"\]/, "Phase 13 Mention controls should expose Open, Live, and Resolved");
  assert.match(controls, /phase === 13 \? \["scheduled", "live", "resolved"\][\s\S]*?as MoreDemoMarketState\[\]/, "Phase 13 Culture controls should expose Open, Live, and Resolved");
  assert.match(controls, /mentionCallState === "resolved" \? "Settled entry" : "Active entry"/);
  assert.match(controls, /moreMarketState === "resolved" \|\| moreMarketState === "resolved-multi" \? "Settled entry" : "Active entry"/);
  assert.match(contract, /Aug 26 lifecycle and entry matrix/);
  assert.match(contract, /Culture \| No entry · Active entry \| No entry · Active entry \| No entry · Settled entry/);
  assert.match(contract, /Mentions \| No entry · Active entry \| No entry · Active entry \| No entry · Settled entry/);
});

test("mobile Mentions and Culture tabs do not repeat their section header block", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");

  assert.match(detail, /label: market\.lifecycle === "closed" \|\| market\.lifecycle === "resolved" \? "Results" : isMentionMarket \? "Mentions" : isCultureMarket \? "Picks"/);
  assert.match(detail, /<div className="marketEventSection" data-section="markets">[\s\S]*?<div className="marketListHead">/);
  assert.match(css, /\.genericMarketDetail \.marketEventSection\[data-section="markets"\] \.contractSection > \.marketListHead \{[\s\S]{0,260}position: absolute;[\s\S]{0,260}width: 1px;/);
  assert.doesNotMatch(css, /\.genericMarketDetail \.marketEventSection\[data-section="markets"\][^{]*\.marketListHead \{[^}]*display: none;/, "the heading should remain available as the section's accessible description");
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
  assert.match(detail, /showMentionActivity\s*\?[\s\S]{0,220}<MentionEventRail/);
  assert.match(requirements, /The actionable slip is Scheduled-only/);
});

test("logged-out event side panels omit private entries", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");
  const mentionRail = sliceTopLevelFunction(page, "MentionEventRail");
  const marketRail = sliceTopLevelFunction(page, "MarketEventRail");

  assert.match(detail, /const visibleEntries = authState === "logged-out" \? \[\] : entries;/);
  assert.match(detail, /visibleEntries\.length > 0 && \(isScheduledMention \? <MentionEntriesPanel/);
  assert.match(detail, /aria-label=\{showEntryActivity \? "Entries and chat" : isResolvedMarket \|\| showMentionActivity \? "Chat"/);
  assert.match(mentionRail, /authState === "logged-in" && entries\.length > 0 && <MentionEntriesPanel/);
  assert.match(marketRail, /authState === "logged-in" && entries\.length > 0 && <MarketEntriesPanel/);
});

test("scheduled Mention event pages keep call-specific chat in the shared rail after private entries", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const messages = sliceBetween(page, "function mentionChatMessagesFor", "function EventChat");

  assert.match(detail, /const isMentionMarket = market\.category === "Mention"/);
  assert.match(detail, /const isScheduledMention = isMentionMarket/);
  assert.doesNotMatch(detail, /mentionEventChatPre/, "Scheduled Mention must not fork Activity and Chat into the main column");
  assert.match(detail, /<MarketSlip[\s\S]{0,900}visibleEntries\.length > 0 && \(isScheduledMention \? <MentionEntriesPanel[\s\S]{0,500}isScheduledMention && \(showPredictionActivity[\s\S]{0,220}<MarketSocialPanel/, "the desktop rail must order Slip, My entries, then the shared social panel");
  assert.match(detail, /idSuffix="scheduled-rail"/);
  assert.match(messages, /market\.lifecycle === "scheduled" \|\| market\.lifecycle === undefined/);
  assert.match(messages, /Building my picks before the call starts\./);
  assert.doesNotMatch(css, /\.mentionEventChatPre/);
  assert.match(requirements, /Culture and every Mention lifecycle use the same sticky support-rail placement/);
});

test("Culture and Mention resolution rules use one simple borderless surface accordion per market", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const panel = sliceTopLevelFunction(page, "MarketInfoPanel");
  const accordion = sliceTopLevelFunction(page, "MarketResolutionAccordion");
  const cssBlock = (selector) => {
    const match = css.match(new RegExp(`(?:^|\\n)${selector} \\{([^}]*)\\}`));
    assert.ok(match, `Missing CSS block: ${selector}`);
    return match[1];
  };
  const visibleStroke = /\bborder(?:-(?:top|right|bottom|left))?\s*:\s*(?!0\b|none\b)/;

  assert.doesNotMatch(page, /Each question resolves independently from its named public account, official market record, network broadcast, or company publication\./, "the removed Culture event-level policy must not remain in the rendered source");
  assert.doesNotMatch(page, /The resolution source below certifies the event; each market accordion identifies its own qualifying evidence and cutoff\./, "the removed Culture helper policy must not remain in the rendered source");
  assert.match(panel, /showsPerMarketRules \? <div className="marketResolutionAccordions">\{market\.contracts\.map\(\(contract\) => <MarketResolutionAccordion key=\{contract\.id\} market=\{market\} contract=\{contract\} \/>\)\}<\/div> : <>\s*<h2 id=\{titleId\}>How this event resolves<\/h2>/, "Culture and Mention must skip the event intro and render exactly one shared accordion for every contract");
  assert.doesNotMatch(panel, />Market rules<\/h3>|text-transform:\s*uppercase/i, "per-market rules need no visible all-caps group heading");
  assert.match(accordion, /<UniversalAccordion[\s\S]*?id=\{`contract-rules-\$\{market\.id\}-\$\{contract\.id\}`\}[\s\S]*?label=\{contract\.label\}[\s\S]*?surface="contained"[\s\S]*?className="marketResolutionAccordion"/);
  assert.match(accordion, /summaryLabel=\{`Rules for \$\{contract\.label\}`\}/, "the visual clamp must not replace the full market name exposed to assistive technology");
  assert.match(accordion, /resolution\.source === "Longshot"[\s\S]*?className="resolutionSource__logo"[\s\S]*?role="img" aria-label="Longshot"/, "Longshot qualifying sources must use the approved logo instead of a text wordmark");
  assert.match(panel, /\{!showsPerMarketRules && resolutionSource\}/, "Culture and Mention must omit the redundant bottom Resolution source row while other market families retain it");
  assert.match(panel, /showsPerMarketRules \? " rulesSection--marketAccordions" : ""/, "per-market rules need an explicit wrapper-free mobile styling hook");

  const groupStyles = cssBlock("\\.marketResolutionAccordions");
  const marketStyles = cssBlock("\\.marketResolutionAccordion");
  const marketSummaryStyles = cssBlock("\\.marketResolutionAccordion > summary");
  const marketSummaryLabelStyles = cssBlock("\\.marketResolutionAccordion > summary > span");
  const containedStyles = cssBlock("\\.universalAccordion--contained");
  const qualifyingSourceStyles = cssBlock("\\.marketResolutionAccordion__source");
  const qualifyingLogoStyles = cssBlock("\\.marketResolutionAccordion__source \\.resolutionSource__logo");
  const marketBodyStyles = cssBlock("\\.marketResolutionAccordion > \\.universalAccordion__reveal \\.universalAccordion__body");
  const resolutionSourceStyles = cssBlock("\\.resolutionSource");
  assert.match(groupStyles, /display:\s*grid;/);
  assert.match(groupStyles, /gap:\s*(?!0(?:px|rem)?\b)[^;]+;/, "surface accordions need visible space between them");
  assert.doesNotMatch(groupStyles, visibleStroke, "the accordion group must not draw a perimeter stroke");
  assert.match(marketStyles, /background:\s*var\(--color-surface-raised\);/, "each market accordion must use the darker raised surface");
  assert.doesNotMatch(marketStyles, /background:\s*var\(--color-surface-subtle\);/);
  assert.doesNotMatch(marketStyles, visibleStroke, "individual market accordions must not draw strokes");
  assert.match(marketSummaryStyles, /font-weight:\s*400;/, "market questions must use regular weight");
  assert.match(marketSummaryLabelStyles, /display:\s*-webkit-box;/, "the visible market name needs a multiline clamp container");
  assert.match(marketSummaryLabelStyles, /overflow:\s*hidden;/);
  assert.match(marketSummaryLabelStyles, /-webkit-box-orient:\s*vertical;/);
  assert.match(marketSummaryLabelStyles, /-webkit-line-clamp:\s*2;/, "long market names must clamp after two visible lines");
  assert.match(marketSummaryLabelStyles, /text-overflow:\s*ellipsis;/);
  assert.doesNotMatch(cssBlock("\\.universalAccordion > summary > span"), /line-clamp|text-overflow:\s*ellipsis/, "the two-line clamp must stay scoped to market-rule accordions");
  assert.match(containedStyles, /border:\s*0;/, "contained accordions must explicitly suppress the shared hairline");
  assert.match(containedStyles, /background:\s*var\(--color-surface-raised\);/);
  assert.doesNotMatch(containedStyles, /background:\s*var\(--color-surface-subtle\);/);
  assert.doesNotMatch(qualifyingSourceStyles, visibleStroke, "Qualifying source must not use a divider");
  assert.doesNotMatch(qualifyingSourceStyles, /\b(?:padding|background|border-radius)\s*:/, "Qualifying source must stay flat within the accordion surface instead of becoming an inset card");
  assert.match(marketBodyStyles, /max-width:\s*none;/, "expanded market rules must use the full accordion width so source attribution does not float mid-card");
  assert.match(qualifyingLogoStyles, /width:\s*74px;/, "the in-accordion Longshot mark must use the compact approved width");
  assert.match(qualifyingLogoStyles, /height:\s*20px;/);
  assert.match(qualifyingLogoStyles, /margin-left:\s*auto;/, "the Longshot mark must pin to the source row's right edge");
  assert.match(qualifyingLogoStyles, /flex:\s*none;/);
  assert.doesNotMatch(resolutionSourceStyles, visibleStroke, "the shared source row retained by other market families must not use a divider");

  assert.match(css, /\.marketSocialPanel \.rulesSection--embedded \{[^}]*height:\s*100%;[^}]*overflow-y:\s*auto;/, "desktop and tablet keep long rule lists inside the fixed social panel");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 900px\) \{[\s\S]*?\.marketSocialPlacement--desktop \{ display: block; \}[\s\S]*?\.marketInfoPlacement--mobile \{ display: none; \}/, "tablet must keep the internally scrolling desktop panel");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.marketInfoPlacement--mobile \{ display: contents; \}/, "compact layouts must expose the standalone Info content");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.genericMarketDetail\[data-event-section="info"\] \.marketEventSection\[data-section="info"\][\s\S]*?display:\s*flex;[\s\S]*?flex-direction:\s*column;/, "phone Info rules must remain in natural document flow");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.marketInfoPlacement--mobile \.rulesSection--marketAccordions \{[^}]*overflow:\s*visible;[^}]*border-radius:\s*0;[^}]*background:\s*transparent;/, "phone per-market rules must not add a second container inside Info");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.marketInfoPlacement--mobile \.rulesSection--marketAccordions \.rulesContent--marketAccordions \{ padding:\s*0; \}/, "phone accordion cards must align directly to the Info tab content grid");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.marketResolutionAccordion__source \{[^}]*align-items:\s*center;[^}]*flex-direction:\s*row;[^}]*gap:\s*12px;/, "phone qualifying sources must keep the compact logo right-aligned on one row");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.marketResolutionAccordion__source \.resolutionSource__logo \{[^}]*width:\s*60px;[^}]*height:\s*16px;/, "phone qualifying-source logos must use the reduced 60×16 size");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.marketResolutionAccordion > summary \{[^}]*font-size:\s*12px;[^}]*line-height:\s*16px;/, "phone market-rule summaries must use the requested compact 12px / 16px type");
  assert.doesNotMatch(css, /(?:^|\n)\.rulesSection\s*\{[^}]*overflow-y:\s*auto;/, "internal scrolling must remain scoped to the embedded desktop/tablet panel");
});

test("Phase 13 combines public prediction activity and Chat in an Activity-first tab panel", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(page, /Handoff readiness \+ latest updates/);
  assert.match(page, /Latest · Aug 27 · Releases 267–270/);
  assert.match(page, /Phase 13 responsive handoff updates/);
  assert.match(page, /Required review widths/);
  assert.match(css, /\.phase13ReleaseLog__grid \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");
  const activity = sliceTopLevelFunction(page, "MarketPredictionActivity");
  const activityTicker = sliceTopLevelFunction(page, "ActivityQuestionTicker");
  const socialPanel = sliceTopLevelFunction(page, "MarketSocialPanel");
  const eventChat = sliceTopLevelFunction(page, "EventChat");
  const eventChatFeed = sliceBetween(page, "function EventChat({", "function liveSelectionProgress");
  const cultureMessages = sliceBetween(page, "function marketChatMessagesFor", "const EVENT_CHAT_EMOJI");
  const unifiedTabs = sliceTopLevelFunction(page, "UnifiedTabs");
  const phaseThirteen = sliceBetween(page, ": phase === 13 ? <>", ": phase === 4 ? <>");

  assert.match(detail, /const showPredictionActivity = demoPhase >= 13 && \(isMentionMarket \|\| isCultureMarket\)/);
  assert.match(detail, /hasPredictionActivity && <div className="marketEventSection marketEventSection--mobile" data-section="activity"><MarketPredictionActivity/, "mobile Activity must be a peer market-level section");
  assert.match(detail, /data-section="chat"><EventChat/, "mobile Chat must render directly without a nested social tablist");
  assert.doesNotMatch(detail, /idSuffix="mobile"/, "mobile must not render the nested Activity and Chat panel");
  assert.match(detail, /<div className="marketSocialPlacement marketSocialPlacement--desktop">[\s\S]{0,220}<MarketSocialPanel market=\{market\}/, "desktop and tablet Culture must use the shared main-column panel");
  assert.match(socialPanel, /useState<MarketSocialTab>\(\(\) => hasActivity \? "activity" : "chat"\)/, "Activity must be the default tab only when public activity exists");
  assert.match(socialPanel, /<UnifiedTabs items=\{socialTabs\} activeKey=\{activeTab\} onChange=\{setActiveTab\} ariaLabel="Market details"/, "Activity, Chat, and Resolution rules must use the shared tablist");
  assert.match(socialPanel, /key: "activity" as const, label: "Activity"[\s\S]*key: "chat", label: "Chat"[\s\S]*key: "rules", label: "Resolution rules"/);
  assert.match(socialPanel, /role="tabpanel"[\s\S]*?hidden=\{activeTab !== "activity"\}[\s\S]*?activeTab === "activity"[\s\S]*?<MarketPredictionActivity market=\{market\} hideHeading onOpenProfile=\{onOpenProfile\} reviewState=\{activityReviewState\} \/>/);
  assert.match(socialPanel, /role="tabpanel"[\s\S]*?hidden=\{activeTab !== "chat"\}[\s\S]*?activeTab === "chat"[\s\S]*?<EventChat[\s\S]*?hideHeading/);
  assert.match(unifiedTabs, /\["ArrowLeft", "ArrowRight", "Home", "End"\]/, "the shared tabs must support keyboard navigation");
  assert.match(unifiedTabs, /className=\{activeKey === item\.key \? "unifiedTab unifiedTab--active" : "unifiedTab"\}/);
  assert.match(unifiedTabs, /className="unifiedTabs__indicator" aria-hidden="true"/);
  assert.match(unifiedTabs, /"--unified-tab-index": activeIndex/);
  assert.match(page, /picks: Array<\{ contractIndex: number; side: TradeSide \}>/);
  assert.match(activity, /made a \{item\.selections\.length\}-pick \{formatMultiplier\(multiplier\)\} entry/);
  assert.match(activity, /item\.selections\.map\(\(\{ contract, side \}\) => <div className="marketPredictionActivityRow__selection"/);
  assert.match(activity, /<ActivityQuestionTicker label=\{contract\.label\} tickerId=\{`\$\{item\.id\}:\$\{contract\.id\}`\} onReadingChange=\{setTickerReading\} \/>/, "activity selection copy must use the measured one-line ticker and report its reading state");
  assert.match(activity, /aria-label=\{isCombo \? `\$\{item\.selections\.length\} picks` : "1 pick"\}/);
  assert.match(activity, /\{!isResolved && <time>\{formatActivityAge\(item\.ageSeconds\)\}<\/time>\}/);
  assert.match(activity, /<a className="marketPredictionActivityRow__identity" href=\{publicPortfolioHref\(person\.handle\)\} aria-label=\{`View \$\{person\.name\}'s portfolio`\}/, "activity identities must expose a real Portfolio destination");
  assert.match(activity, /event\.preventDefault\(\); onOpenProfile\(person\)/, "the live app must preserve in-app Portfolio navigation");
  assert.match(activity, /role="feed" aria-label=\{isResolved \? "Winning public entries" : "Latest public predictions"\}/);
  assert.match(activity, /window\.setInterval\(\(\) => \{/);
  assert.match(activity, /if \(isResolved \|\| feedUpdatesPaused\) return;/, "incoming entries must pause while an overflowing ticker is being read");
  assert.match(activity, /\[market, isResolved, feedUpdatesPaused\]/, "leaving the ticker must restart a full update interval");
  assert.match(activityTicker, /onPointerEnter=\{\(\) => \{ pointerInsideRef\.current = true; syncReading\(measure\(\)\); \}\}/, "pointer hover must pause only after measured overflow");
  assert.match(activityTicker, /onPointerLeave=\{\(\) => \{ pointerInsideRef\.current = false; syncReading\(\); \}\}/);
  assert.match(activityTicker, /onFocus=\{\(\) => \{ focusInsideRef\.current = true; syncReading\(measure\(\)\); \}\}/, "keyboard focus must receive the same reading-stability behavior");
  assert.match(activityTicker, /onBlur=\{\(\) => \{ focusInsideRef\.current = false; syncReading\(\); \}\}/);
  assert.match(activity, /setItems\(\(current\) => \[next, \.\.\.current\.map/, "the prototype must prepend incoming public entries");
  assert.match(activity, /isCombo \? "marketPredictionActivityRow--combo" : "marketPredictionActivityRow--single"/, "activity rows must distinguish single and combo alignment");
  assert.match(activity, /\}, 12000\)/);
  assert.match(activity, /list\.scrollTop \+= list\.scrollHeight - previousHeight/, "incoming rows must preserve the reader's position away from the top");
  assert.match(activity, /role="status" aria-live="polite"/);
  assert.doesNotMatch(activity, /\.slice\(0,\s*3\)/, "three visible rows must not become a feed cap");
  assert.match(phaseThirteen, /Culture \+ Mention prediction activity · Updated Aug 29/);
  assert.match(phaseThirteen, /<Phase13MarketActivitySpecimen reviewState=/);
  assert.doesNotMatch(phaseThirteen, /PhaseMarketPredictionActivitySpecimen category=/, "Culture and Mention must share one switchable component card");
  assert.match(page, /aria-label="Activity market specimen"/);
  assert.match(page, />Culture<\/button>/);
  assert.match(page, />Mention<\/button>/);
  assert.match(css, /\.phaseActualComponent--market-activity \{ width: min\(100%, 848px\); \}/, "desktop Activity and Resolution rules specimens must use the in-context main-column measure instead of the 360px trade-rail width");
  assert.match(css, /\.marketPredictionActivityRow__header \{[^}]*grid-template-columns: minmax\(0, 1fr\) auto;/);
  assert.match(css, /\.marketPredictionActivityRow__identity \{[^}]*min-height: 44px;[^}]*grid-template-columns: 32px minmax\(0, 1fr\);/, "activity identity links must preserve the row layout and a touch-safe target");
  assert.match(css, /\.marketPredictionActivityRow--single \.marketPredictionActivityRow__header,[\s\S]*?\.marketPredictionActivityRow--single \.marketPredictionActivityRow__identity \{ align-items: center; \}/, "single-pick activity identity content must be vertically centered");
  assert.match(css, /\.marketPredictionActivityRow__identity \{[^}]*align-items: start;/, "combo activity identity keeps the default top alignment");
  assert.match(css, /\.marketPredictionActivityRow__identity p strong \{[^}]*display: block;/, "activity display names must occupy their own line above the action summary");
  assert.match(css, /\.marketPredictionActivityRow__identity:hover p strong,[\s\S]*?\.marketPredictionActivityRow__identity:focus-visible p strong \{ color: var\(--color-text-secondary\);/, "Activity profile links must follow the Phase 0 neutral identity hover and focus contract");
  assert.doesNotMatch(css, /\.marketPredictionActivityRow__identity:hover p strong \{[^}]*color: var\(--color-text-accent\)/, "Activity profile hover must not use the positive accent color");
  assert.match(css, /\.marketPredictionActivityRow__selections \{[^}]*display: flex;/);
  assert.match(css, /\.marketPredictionActivityRow__question \{[^}]*overflow: hidden;[^}]*white-space: nowrap;/, "activity questions must remain on one line");
  assert.match(css, /\.marketPredictionActivityRow__question--overflowing \{[^}]*mask-image: linear-gradient\(90deg, #000 0, #000 calc\(100% - 28px\), transparent 100%\)/, "overflowing activity questions must show a persistent trailing feather");
  assert.match(css, /\.marketPredictionActivityRow__selection:hover \.marketPredictionActivityRow__question--overflowing \.marketPredictionActivityRow__questionTicker/, "hovering the complete selection row must start an overflowing question ticker");
  assert.match(css, /@keyframes marketPredictionQuestionTicker[\s\S]*?var\(--activity-question-ticker-distance\)/, "overflowing activity questions must travel their measured distance");
  assert.match(css, /@keyframes marketPredictionQuestionTicker\s*\{\s*0%,\s*3%/, "activity question tickers must use only the approved 3% starting hold");
  assert.match(css, /\.marketPredictionActivityRow__question--overflowing \{[^}]*cursor: default;/, "passive Activity tickers must not imply horizontal dragging or resizing");
  assert.match(css, /\.eventChatPosition--overflowing \{ cursor: default; \}/, "passive Chat position tickers must use the same normal cursor");
  assert.match(eventChat, /onPointerEnter=\{\(\) => \{ setPointerInside\(true\); measureTicker\(\); \}\}/, "position ticker motion must arm on pointer hover without a click");
  assert.match(eventChat, /onPointerLeave=\{\(\) => setPointerInside\(false\)\}/);
  assert.match(eventChat, /onFocus=\{\(\) => \{ setHasFocus\(true\); measureTicker\(\); \}\}/, "position ticker motion must also support keyboard focus");
  assert.match(css, /\.eventChatPosition--overflowing \.eventChatPosition__viewport \{[^}]*mask-image: linear-gradient\(90deg, #000 0, #000 calc\(100% - 18px\), transparent 100%\)/, "overflowing position chips must advertise hidden copy with a trailing feather");
  assert.match(css, /\.eventChatPosition--tickerActive \.eventChatPosition__ticker \{[^}]*animation: eventChatPositionTicker/, "hover or focus state must trigger the position ticker directly");
  assert.match(css, /@keyframes eventChatPositionTicker\s*\{\s*0%\s*\{/, "comment chips must begin moving immediately with no percentage-based start hold");
  assert.doesNotMatch(css, /@keyframes eventChatPositionTicker\s*\{\s*0%\s*,/, "comment chips must not reintroduce a start hold");
  assert.match(eventChat, /distance \/ \(24 \* \.88\)/, "ticker duration must preserve 24px-per-second travel across the full 0%-to-88% movement window");
  assert.match(page, /Combo position[\s\S]*?additionalPicks: 2/, "the component specimen must show an explicit combo chip");
  assert.match(page, /Measured overflow · hover or focus/, "the component specimen must name its measured-overflow interaction fixture");
  assert.doesNotMatch(css, /(?:marketPredictionActivityRow__question--overflowing|eventChatPosition--overflowing) \{[^}]*cursor: ew-resize;/);
  assert.match(css, /\.marketPredictionActivityRow__selection \{[^}]*display: flex;[^}]*align-items: center;/, "activity side chips and selection labels must share one vertical center");
  assert.doesNotMatch(css, /\.marketPredictionActivityRow__selections \{[^}]*padding-left:/, "selection rows must use the full activity-card width");
  assert.match(css, /\.marketPredictionActivityRow--entering \{[^}]*animation: marketPredictionActivityRowIn/);
  assert.match(css, /@keyframes marketPredictionActivityRowIn[\s\S]*?translateY\(-10px\)[\s\S]*?translateY\(0\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.marketPredictionActivityRow--entering \{ animation: none; \}/, "incoming activity motion must respect reduced-motion preferences");
  assert.match(css, /\.marketPredictionActivity__list \{[^}]*max-height: min\(420px, 55vh\);[^}]*overflow-y: auto;[^}]*overflow-anchor: none;/, "activity history must scroll inside the fixed panel with one controlled anchor strategy");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.genericMarketDetail\[data-event-section="activity"\] \.marketPredictionActivity \{[\s\S]*?border-radius: 0;[\s\S]*?background: transparent;[\s\S]*?\.genericMarketDetail\[data-event-section="activity"\] \.marketPredictionActivity__list \{[\s\S]*?max-height: none;[\s\S]*?overflow: visible;/, "mobile In context Activity must flatten into its market-level tab instead of rendering an inset scrolling card");
  assert.match(css, /\.unifiedTabs \{[^}]*width: 100%;[^}]*display: flex;/);
  assert.match(css, /\.unifiedTab \{[^}]*min-width: 0;[^}]*flex: 1 1 0;/);
  assert.match(css, /--tab-label-font-size: 14px;[\s\S]*?--tab-label-line-height: 20px;[\s\S]*?--tab-section-mobile-height: 44px;/, "shared underline tabs must keep compact labels inside a touch-safe target");
  assert.match(page, /type EventChatPosition = \{ side: TradeSide; label: string; additionalPicks\?: number \}/);
  assert.match(cultureMessages, /position: marketChatPositionForHandle\(market, "fourthandlong", 0, "yes"\)/, "Culture chat should demonstrate authored market positions");
  assert.match(cultureMessages, /position: marketChatPositionForHandle\(market, "bobcombos", 1, "no"\)/, "Culture chat should support both Yes and No positions");
  assert.match(page, /placedEntry\?\.selections\.length/, "chat combo counts must come from the user's placed entry");
  assert.match(eventChat, /eventChatPosition__additional[\s\S]*?\+\{position\.additionalPicks\}/, "combo position chips must show the additional-pick count");
  assert.match(eventChatFeed, /<p className="eventChatRow__head">[\s\S]*?<strong>\{person\.handle\}<\/strong>[\s\S]*?\{message\.position && <EventChatPositionChip position=\{message\.position\} \/>\}[\s\S]*?<time>\{message\.when\}<\/time>/, "wide Chat positions must remain inline between identity and timestamp");
  assert.match(css, /\.eventChatRow__head \.eventChatPosition \{ max-width: min\(360px, 45%\); \}/, "desktop and tablet Chat positions must keep a compact resting width without displacing identity or time");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.eventChatRow__head \{ flex-wrap: wrap; overflow: visible; \}[\s\S]*?\.eventChatRow__head \.eventChatPosition \{ max-width: 100%; order: 3;/, "phone Chat positions must wrap beneath identity");
  assert.match(css, /\.eventChatPosition__viewport \{ color: inherit; \}[\s\S]*?\.eventChatPosition__additional \{[^}]*color: inherit;/, "the statement and combo count must inherit the Yes or No direction token");
  assert.match(eventChat, /className=\{`eventChatPosition eventChatPosition--\$\{position\.side\}\$\{ticker\.overflow \? " eventChatPosition--overflowing" : ""\}\$\{tickerActive \? " eventChatPosition--tickerActive" : ""\}`\}/);
  assert.match(eventChat, /aria-label=\{`\$\{sideLabel\} position on \$\{position\.label\}/, "truncated position chips must retain the full accessible contract label");
  assert.match(css, /\.eventChatPosition \{[^}]*max-width: min\(220px, 60%\);[^}]*overflow: hidden;[\s\S]*?\.eventChatPosition__viewport \{[^}]*overflow: hidden;[^}]*white-space: nowrap;/, "position chips must constrain long statements inside their measured ticker viewport");
  assert.match(css, /\.marketSocialPlacement--desktop > \.marketSocialPanel \{[^}]*width: 100%;[^}]*height: 440px;[^}]*display: flex;/, "the desktop main-column social panel must keep its fixed height");
  assert.match(css, /\.marketSocialPlacement--desktop > \.marketSocialPanel > \.unifiedTabs \{ flex: none; \}/);
  assert.match(css, /\.marketSocialPlacement--desktop > \.marketSocialPanel > \.marketSocialPanel__body \{[^}]*min-height: 0;[^}]*flex: 1 1 auto;[^}]*display: grid;/);
  assert.match(css, /\.marketSocialPanel \.rulesSection--embedded \{[^}]*height: 100%;/, "the embedded rules section must fill the active desktop or tablet tab body");
  assert.match(css, /\.marketSocialPanel \.rulesSection--embedded \.rulesContent \{[^}]*min-height: 100%;[^}]*display: flex;[^}]*flex-direction: column;/, "embedded rules must form a full-height column");
  assert.match(css, /\.marketSocialPanel \.rulesSection--embedded \.resolutionSource \{ margin-top: auto; \}/, "the embedded resolution source must anchor the tab bottom without changing standalone mobile Info flow");
  assert.match(css, /@media \(min-width: 901px\) and \(max-width: 1099px\) \{[\s\S]*?\.contractRow\.contractRow--cultureOpen \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto;[\s\S]*?\.contractRow--cultureOpen \.contractActions \{ grid-column: 1 \/ -1; \}/, "compact desktop Culture outcomes must stack the selector pair beneath the question before the retained slip rail crushes the copy");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 900px\) \{[\s\S]*?\.marketSocialPlacement--desktop \.eventChat__feed \{ padding: 16px 18px; \}[\s\S]*?\.marketSocialPlacement--desktop \.eventChat__composer \{ margin-inline: 14px; \}[\s\S]*?\.marketSocialPlacement--desktop \.eventChat__composer--loggedOut \{ width: calc\(100% - 28px\); \}/, "tablet Culture and Mention Chat must retain panel-local feed and composer insets after the phone flattening pass");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.genericMarketDetail \.detailHeader \{ flex-direction: column; gap: 14px; \}/, "compact Culture and Mention headers must stack the identity image above the complete question block");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 900px\) \{[\s\S]*?\.marketSocialPlacement--desktop \{ display: block; \}[\s\S]*?\.marketSocialPlacement--desktop > \.marketSocialPanel \{ height: 520px; \}/, "tablet must retain the complete shared panel at the 768px review width");
  assert.doesNotMatch(css, /marketSocialTabIn|marketSocialPanel__transition/, "Activity and Chat content must not slide or fade during tab changes");
  assert.match(css, /\.unifiedTabs__indicator \{[^}]*transform: translateX\(calc\(var\(--unified-tab-index\) \* 100%\)\);[^}]*transition: transform var\(--motion-tab\)/, "only the shared tab underline should slide between selections");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.unifiedTabs__indicator \{ transition: none; \}/, "tab underline motion must respect reduced-motion preferences");
  assert.match(css, /\.marketSocialPlacement--desktop \.eventChat,[\s\S]*?\.marketSocialPlacement--desktop \.eventChat__panel \{ min-height: 0; height: 100%; \}/, "the chat panel must constrain its message feed above the composer");
  assert.doesNotMatch(css, /\.marketSocialPanel__tabs\s*\{|\.rulesTab(?:--|\s*\{)|\.eventSectionTab(?:--|__|\s*\{)/, "market tabs must not retain separate visual implementations");
});

test("resolved market activity becomes a winner feed", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const activity = sliceTopLevelFunction(page, "MarketPredictionActivity");
  const visibleActivity = sliceTopLevelFunction(page, "visibleMarketPredictionActivityFor");
  const socialPanel = sliceTopLevelFunction(page, "MarketSocialPanel");
  assert.match(page, /function marketPredictionWon\(item: MarketPredictionActivityItem\)/);
  assert.match(activity, /const isResolved = market\.lifecycle === "resolved"/);
  assert.match(visibleActivity, /market\.lifecycle === "resolved" \? activity\.filter\(marketPredictionWon\) : activity/);
  assert.match(activity, /if \(isResolved \|\| feedUpdatesPaused\) return;/);
  assert.match(activity, /won <span className="marketPredictionActivityRow__won">\{formatWinnerCurrency\(payout\)\}<\/span>/);
  assert.match(socialPanel, /key: "activity" as const, label: "Activity"/);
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
  assert.match(header, /!isCompletedMention && !isResolvedMarket && <p>\{market\.description\}<\/p>/);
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
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 12 ? <>");

  assert.match(panel, /const showMarketContext = market\.category !== "Mention"/);
  assert.match(panel, /showMarketContext && <UnifiedTabs/);
  assert.match(phaseThree, /actualCard\("Rules panel"/);
  assert.doesNotMatch(phaseThree, /Rules and context panel/);
  assert.match(requirements, /does not include a Market context tab or context section/);
  assert.match(index, /\| 3 \| Rules panel \|/);
});

test("Phase 14 renders balanced market context as Longshot-styled X cards", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(page, /Synthetic component-review content|Component-review fixture only/, "component fixtures must use customer-facing market copy");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const renderer = sliceBetween(page, "const DIRECT_X_POST_URL", "function RelatedMarketRow");
  const phaseFourteen = sliceBetween(page, ': phase === 14 ? <>', ': phase === 16 ? <>');

  assert.doesNotMatch(renderer, /marketContextTweet__stance/);
  assert.match(renderer, /View on X/);
  assert.match(renderer, /outcomeIds/);
  assert.match(renderer, /take\.media\.type === "image"/);
  assert.match(renderer, /<video controls playsInline preload="metadata" poster=\{take\.media\.src\}/);
  assert.match(renderer, /<track kind="captions"/);
  assert.match(renderer, /cannot play inline video without captions/);
  assert.match(renderer, /marketContextTweet__videoPreview/);
  assert.match(renderer, /Open \$\{take\.author\}'s video on X/);
  assert.match(renderer, /visibleTakes\.length === 1/);
  assert.match(renderer, /Current evidence/);
  assert.match(renderer, /Selected public commentary; not comprehensive/);
  assert.match(renderer, /Loading reviewed public commentary/);
  assert.match(renderer, /DIRECT_X_POST_URL\.test\(take\.sourceUrl\)/);
  assert.match(renderer, /duplicates another source post/);
  assert.match(renderer, /source URL does not match/);
  assert.match(renderer, /has an invalid review date/);
  assert.match(renderer, /must map to at least one market outcome/);
  assert.match(renderer, /references unknown outcome/);
  assert.match(renderer, /has more than two publishable context takes/);
  assert.match(renderer, /contextFallbackReason/);
  assert.match(renderer, /sourceStatus !== "unavailable"/);
  assert.match(renderer, /market\.contextLeadStance === "no"/);
  assert.match(renderer, /function MarketResolutionContext/);
  assert.doesNotMatch(renderer, /fixture/);
  assert.match(renderer, />What happened</);
  assert.doesNotMatch(renderer, />Before resolution /);
  assert.match(renderer, /Official resolution evidence/);
  assert.match(renderer, /resolution evidence cannot be reviewed before publication/);
  assert.match(renderer, /Resolution evidence from \$\{take\.author\} on X/);
  assert.match(renderer, /resolution evidence duplicates a pre-resolution source post/);
  assert.match(renderer, /resolution evidence requires an explicit settled side/);
  assert.match(renderer, /resolution evidence contradicts the settled side/);
  assert.match(renderer, /resolution evidence duplicates another evidence post/);
  assert.match(renderer, /settled outcome \$\{contract\.id\} is missing resolution evidence/);
  assert.match(renderer, /function marketResolutionEvidencePosts/);
  assert.doesNotMatch(renderer, /result: marketSettledSide\(contract\)/);
  assert.doesNotMatch(renderer, /twitter-tweet|platform\.twitter\.com|<iframe/);
  assert.match(page, /body: "Anthropic confirms existence of Claude Mythos model, exceeding even the abilities of its Claude Opus model, currently considered the leading frontier model on many benchmarks\."/);
  assert.match(page, /body: "so no more model releases for the public, u gotta be a spook to get this, got it"/);
  assert.match(page, /avatar: "\/assets\/avatars\/x-adam-stirling\.jpg"/);
  assert.match(page, /avatar: "\/assets\/avatars\/x-martin-shkreli\.jpg"/);
  assert.match(page, /title: "Did Anthropic launch Claude Sonnet 5 before July 2026\?"/);
  assert.match(page, /This market resolves Yes if Anthropic or Claude officially announces Claude Sonnet 5/);
  assert.match(page, /Each question resolves independently using official first-party updates from Anthropic or Claude/);
  assert.match(page, /Claude Fable 5 resolves Yes only if Anthropic confirms access has been restored in every supported region/);
  const resolvedFixtureSource = sliceBetween(page, "const RESOLVED_AI_MODEL_CONTEXT_MARKET", "const OX_ALPHA_CONTEXT_MARKET");
  assert.doesNotMatch(resolvedFixtureSource, /Component-review fixture only/);
  assert.match(page, /resolvedDate: "Jun 30, 2026"/);
  assert.match(page, /body: "Introducing Claude Sonnet 5, our most agentic Sonnet yet\./);
  assert.match(page, /sourceUrl: "https:\/\/x\.com\/claudeai\/status\/2072017450611142835"/);
  assert.match(page, /avatar: "\/assets\/avatars\/x-anthropic\.jpg"/);
  assert.match(page, /settledSide: "yes"/);
  assert.match(page, /DETAIL_MARKETS\.find\(\(market\) => market\.id === "more-ai-model-release"\)\?\.contextTakes[\s\S]*?outcomeIds: \["binary-media-launch"\]/);
  assert.match(page, /2039cc549c023bc855671308211d20d3382828a9-2880x1620\.jpg/);
  assert.match(page, /state === "resolved" \|\| state === "resolved-multi"/);
  assert.match(page, /url\.searchParams\.set\("marketState", state\)/);
  assert.match(page, /moreDemoMarketState === "resolved-multi" \? RESOLVED_MULTI_QUESTION_CONTEXT_MARKET : RESOLVED_AI_MODEL_CONTEXT_MARKET/);
  assert.match(page, /title: "Which Anthropic events happened before July 2026\?"/);
  assert.match(page, /label: "Anthropic launches Claude Sonnet 5"[\s\S]*?settledSide: "yes"/);
  assert.match(page, /label: "Anthropic restores Claude Fable 5 globally"[\s\S]*?settledSide: "no"/);
  assert.match(page, /sourceUrl: "https:\/\/x\.com\/AnthropicAI\/status\/2072106151890809341"/);
  assert.match(page, /<MarketContextTakes market=\{market\}/);
  assert.match(phaseFourteen, /Binary market context/);
  assert.match(phaseFourteen, /Multi-outcome market context/);
  assert.match(phaseFourteen, /One-source fallback/);
  assert.match(phaseFourteen, /Resolved market context/);
  assert.match(phaseFourteen, /Multi-question resolved context/);
  assert.match(phaseFourteen, /PhaseMarketContextSpecimen variant="resolved"/);
  assert.match(phaseFourteen, /PhaseMarketContextSpecimen variant="resolved-multi"/);
  assert.match(phaseFourteen, /PhaseMarketContextSpecimen variant="multi"/);
  assert.match(page, /PHASE_14_CONTEXT_REVIEW_STATES/);
  for (const state of ["open-text", "open-media", "one-source", "zero-source", "loading", "source-media-failure", "long-missing-avatar", "resolved-single", "resolved-multi", "signed-out", "reduced-motion"]) {
    assert.match(page, new RegExp(`"${state}"`));
  }
  assert.match(css, /\.marketContextGrid \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.marketContextGrid \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.marketContextTake \{[^}]*display: flex;[^}]*flex-direction: column;/);
  assert.match(css, /\.marketContextTweet \{[^}]*min-height: 0;[^}]*flex: 1 1 auto;[^}]*border: 0;/);
  assert.doesNotMatch(css, /\.marketContextTake__stance/);
  assert.doesNotMatch(renderer, /marketContextResolution/, "What happened must not repeat the final-result summary");
  assert.doesNotMatch(css, /\.marketContextResolution/, "the retired duplicate result surface must not remain styled");
  assert.doesNotMatch(css, /\.marketContextEvidence \.marketContextTweet \{[^}]*background:/, "resolution evidence must use the standard market-context surface");
  assert.match(css, /\.marketContextEvidence--list \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.marketContextEvidence--list \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.doesNotMatch(renderer, /marketContextHistory|publishableHistory/, "resolved markets must not retain pre-resolution opinion history");
  assert.doesNotMatch(css, /\.marketContextHistory/, "retired resolved-history styling must not remain in the bundle");
  assert.doesNotMatch(css, /\.marketContextTweet \{[^}]*min-height: 100%/);
  assert.match(css, /\.marketContextTweet__media \{[^}]*aspect-ratio: 16 \/ 9;/);
  assert.match(css, /\.marketContextTweet__play/);
  assert.match(css, /\.marketContextTweet > a \{[^}]*text-decoration: none;/, "Market context source links must not use browser-default solid underlines");
  assert.match(css, /\.marketContextTweet > a:focus-visible/);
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
  assert.match(browser, /componentLabel\.includes\("live and settled entry"\)/);
  assert.match(browser, /componentLabel === "nfl portfolio cards"/);
  assert.match(browser, /componentLabel === "nfl portfolio sidepanel"/);

  // Every control reaches the frame through the URL, so each must re-key it.
  assert.match(browser, /portfolioCardReview\.key\}-\$\{portfolioPanelReview\.key\}/);
});

test("sports entry review offers Partial only for combos", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const browser = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");

  assert.match(browser, /entryShapeReview\.key !== "combo"[\s\S]{0,180}filter\(\(state\) => state\.key !== "partial"\)/);
  assert.match(browser, /entryShapeReview\.key !== "combo" && phaseThreeReviewState === "partial"[\s\S]{0,80}\? "void"/);
  assert.match(browser, /phaseThreeStateOptionsForReview\.map/);
  assert.match(browser, /item\.key !== "combo" && phaseThreeStateForReview === "partial"[\s\S]{0,100}setPhaseThreeReviewState\("void"\)/);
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
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const hook = sliceBetween(page, "const BOTTOM_SHEET_FOCUSABLE", "// Two-step mobile removal for slip legs");

  assert.match(hook, /function SportsMobileSlipSheet[\s\S]+useBottomSheetFocus\(open, onDismiss/);
  assert.match(page, /<SportsMobileSlipSheet open=\{mobileSlipOpen\} onDismiss=\{\(\) => setMobileSlipOpen\(false\)\} descriptionId="sports-slip-dialog-description">/);
  assert.match(page, /const marketSlipSheet = useBottomSheetFocus\(mobileTradeOpen/);
  assert.match(page, /ref=\{marketSlipSheet\.ref\}[^>]*role="dialog"[^>]*onKeyDown=\{marketSlipSheet\.onKeyDown\}/);
  assert.doesNotMatch(page, /className="mobileSheetClose" aria-label="Close slip"/, "shipping mobile slips must use the shared grab handle, scrim, and Escape dismissal without a top-right X");
  assert.doesNotMatch(css, /\.mobileSheet \.slip__head \{ padding-right: 34px; \}/, "mobile slip headers must not reserve space for a removed close icon");
  assert.match(css, /\.mobileTradeSheet \.tradeTicket \{[^}]*min-height: 0;[^}]*max-height: calc\(92dvh - 12px\);/s, "short mobile market slips must hug their contents while long slips remain viewport-capped");
  assert.doesNotMatch(css, /\.mobileTradeSheet \.tradeTicket \{[^}]*min-height: min\(620px/s, "mobile market slips must not inherit a tall one-pick floor");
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
  assert.match(specimen, /<SportsMobileSlipSheet open[\s\S]{0,300}contained>/);
  assert.match(specimen, /<SportsMobileSlipLauncher[\s\S]{0,300}contained \/>/);
  assert.doesNotMatch(specimen, /lockPageScroll=\{false\}/, "review surfaces must exercise the shipping page-scroll lock when the sheet opens");
  assert.match(page, /phaseComponentMobileComparison/);
  assert.match(page, /\(\["collapsed", "expanded"\] as const\)\.map/);
  assert.match(page, /url\.searchParams\.set\("slipPresentation", slipPresentation\)/);
  assert.match(specimen, /requestedPresentation === "expanded" \? true : requestedPresentation === "collapsed" \? false/);
  assert.match(page, /mobilePreview=\{reviewViewport === "mobile"\}/);
  assert.match(page, /reviewPicks=\{isFramedComponentReview\(reviewViewport\) \? slipPicksReview\.key : undefined\}/);
  assert.match(css, /\.mobileSlipBar--contained \{[^}]*position: relative;[^}]*display: grid;/s, "the shipping launcher owner must expose its contained review presentation");
  assert.match(css, /\.sheetLayer\.sheetLayer--contained \{[^}]*position: relative;[^}]*min-height: 560px;[^}]*display: block;/s, "the shipping sheet owner must expose a visible contained stage");
  assert.match(css, /\.mobileSheet\.mobileSheet--contained \{[^}]*max-height: 100%;[^}]*animation: none;/s, "the contained sheet must remain inside its bounded stage");
  assert.match(css, /\.appShell:not\(\.appShell--componentReviewEmbed\):has\([^}]+\) \.mobileSlipBar \{ display: none; \}/s, "product section gating must not hide the real launcher inside a component-review embed");
  assert.doesNotMatch(css, /\.appShell--componentReviewEmbed \.phaseSlipVariants--mobileReview \.mobileSlipBar/, "documentation CSS must not recreate mobile launcher anatomy");
  assert.doesNotMatch(css, /\.appShell--componentReviewEmbed \.phaseSlipVariants--mobileReview \.sheetHandle/, "documentation CSS must not recreate mobile sheet chrome");
  assert.match(css, /\.phaseComponentMobileComparison \{[^}]*grid-template-columns: repeat\(2, 390px\)/s, "mobile slip review should preserve collapsed and expanded phone specimens side by side");
  assert.match(css, /\.phaseSpecimen--componentReviewEmbed \.phaseSlipComparison > \.slipScenarioControlGroup,[^}]*display: none;/s, "review controls should remain outside both phone specimens");
});

test("component review supports desktop, intermediate responsive, and phone viewports", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const viewport = await readFile(new URL("../app/review-viewport.ts", import.meta.url), "utf8");

  assert.match(page, />Responsive • 768px<\/button>/);
  assert.match(page, /phaseComponentMobileFrame--responsive/);
  assert.match(css, /\.phaseComponentMobileFrame--responsive \{ width: min\(100%, 768px\); height: 900px; \}/);
  assert.match(css, /\.appShell--componentCatalog \.page \{ padding-top: 0; \}/);
  assert.match(css, /\.appShell--componentCatalog \.phaseSpecimen \{ margin-top: 20px; \}/);
  assert.match(viewport, /value === "mobile" \|\| value === "responsive"/);
  assert.match(viewport, /return viewport !== "desktop"/);
  assert.match(page, /window\.dispatchEvent\(new Event\("specimenurlchange"\)\)/, "desktop card controls must synchronize URL-backed responsive controls");
  assert.match(page, /window\.addEventListener\("specimenurlchange", syncFromHistory\)/);
  assert.match(page, /window\.removeEventListener\("specimenurlchange", syncFromHistory\)/);
});

test("a collapsed mobile slip reflects price lifecycle changes", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  const launcher = sliceBetween(page, "function SportsMobileSlipLauncher", "type SportsMobileSlipSheetProps");
  assert.match(launcher, /demoState === "price-changed" \? " mobileSlipBar--priceChanged"/);
  assert.match(specimen, /demoState=\{demoState\}/);
  assert.match(specimen, /baseMultiplier \* 0\.94/);
  assert.match(page, /function mobileSlipPayoutCopy\(stake: number, multiplier: number\)/);
  assert.match(page, /const payout = \(stake \* multiplier\)\.toFixed\(2\)\.replace\(\/\\\.00\$\/, ""\);/);
  assert.match(page, /return `\$\$\{stake\} pays ~\$\$\{payout\}`/);
  assert.match(page, /setSlip\(selectionsForPrebuilt\(featuredPrebuiltForLeague\("NFL"\)\)\);\s*setStake\(5\);/);
  assert.doesNotMatch(page, /setSlip\(selectionsForPrebuilt\(featuredPrebuiltForLeague\("NFL"\)\)\);\s*setStake\(0\);/);
  assert.match(page, /Price changed\. Open the slip to accept the updated price\./);
  assert.match(css, /\.mobileSlipBar--priceChanged \{ animation: mobileSlipPriceChanged 720ms/);
  assert.match(css, /@keyframes mobileSlipPriceChanged/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.mobileSlipBar--priceChanged/);
  assert.match(launcher, /demoState === "repricing" \? " mobileSlipBar--repricing"/);
  assert.match(page, /Checking the updated combo price\./);
  assert.match(css, /\.mobileSlipRepricing i \{[^}]*?animation: slipSpin/);
});

test("mobile submitting slips remain expanded", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function SportsEntryStateSpecimen");

  assert.match(specimen, /const mobileSheetExpanded = mobileExpanded \|\| specimenState === "submitting";/);
  assert.match(specimen, /\{mobileSheetExpanded \? \(/);
  assert.match(specimen, /<SportsMobileSlipSheet open/);
  assert.match(specimen, /forceSubmitting=\{specimenState === "submitting"\}/);
});

test("submitted slip check stays circular in height-constrained panels", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.slipSuccess__check \{[\s\S]*?width: 64px;[\s\S]*?height: 64px;[\s\S]*?flex: 0 0 64px;[\s\S]*?aspect-ratio: 1;/);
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

  const launcher = sliceBetween(page, "function SportsMobileSlipLauncher", "type SportsMobileSlipSheetProps");
  assert.match(launcher, /<SlipCountTicker count=\{pickCount\}/);
  assert.match(launcher, /aria-label=\{`Open slip, \$\{pickCount\}/);
  assert.match(launcher, /pickCount === 1 \? "Pick" : "Picks"/);
  assert.match(page, /<SportsMobileSlipLauncher[\s\S]{0,400}pickCount=\{slipPickCount\}/);
  assert.match(page, /<strong>\{detailTradeLegs\.length === 1 \? "Pick" : "Picks"\}<\/strong>/);
  assert.doesNotMatch(page, /formatMultiplier\(displayedSlipMultiplier, 1\)\} combo/);
  assert.match(page, /count > 0[\s\S]*?\{ id: 0, from: 0, to: count, direction: "up" \}/);
  assert.match(page, /useLayoutEffect\(\(\) => \{[\s\S]*?const previous = previousCount\.current;/);
  assert.match(page, /setTransition\(\{ id: transitionId\.current, from: previous, to: count, direction: count > previous \? "up" : "down" \}\)/);
  assert.match(page, /setTransition\(\(current\) => current\?\.id === activeId \? null : current\)/);
  assert.match(page, /setSlip\(\(items\) => nextSportsSelection\(items, selection\)\)/, "batched Community-card legs should build on the latest queued slip");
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
  assert.match(specimen, /<SportsMobileSlipLauncher pickCount=\{shownSelections\.length\}/);
  const launcher = sliceBetween(page, "function SportsMobileSlipLauncher", "type SportsMobileSlipSheetProps");
  assert.match(launcher, /pickCount \? \(pickCount === 1 \? "Pick" : "Picks"\) : "No picks"/);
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
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam--away \.scoreboardTeam__name \{ left: 60px; \}/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTeam--home \.scoreboardTeam__name \{ right: 60px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam__copy \{ display: contents; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam__name \{ top: 7px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam--away \.scoreboardTeam__name \{ left: 38px; \}/);
  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--live \.scoreboardTeam--home \.scoreboardTeam__name \{ right: 38px; \}/);
});

test("collapsed live scoreboard reserves separate lanes for team marks and scores", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /data-hero-stuck="true"\] \.matchupScoreboard--active \{\s*grid-template-columns: 52px auto minmax\(0, 1fr\) auto 52px;/);
});

test("all mobile entry tabs omit the redundant My entries heading", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const crypto = await readFile(new URL("../app/crypto/full/App.jsx", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function SportsEntryStateSpecimen", "function PortfolioSpecimenFrame");

  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.sportsLiveEntryMobile \.entriesPanel__head,\s*\.marketEventSection--mobile \.entriesPanel__head \{ display: none; \}/);
  assert.match(css, /\.entriesScenarioSurface--mobile > \.entriesPanel \.entriesPanel__head \{ display: none; \}/);
  assert.doesNotMatch(css, /@media \(max-width: 720px\)[\s\S]*?\n\s{2}\.entriesPanel__head \{ display: none; \}/, "the mobile rule must stay scoped to tab content");
  assert.match(crypto, /mobileTab === "entries"[\s\S]{0,600}<EntriesList[\s\S]{0,600}\bbare\b/);
  assert.doesNotMatch(crypto, /mobileTab === "entries"[\s\S]{0,600}<EntriesList[\s\S]{0,300}title="My entries"/);
  assert.match(specimen, /mobilePreview = false/);
  assert.match(specimen, /showHeading=\{!mobilePreview\}/);
  assert.match(page, /<SportsEntryStateSpecimen[^>]+mobilePreview=\{reviewViewport === "mobile"\}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entriesPanel \{ padding: 0; gap: 0; border-radius: 0; background: transparent; \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entriesPanel__list \{[\s\S]*?gap: 12px;[\s\S]*?mask-image: none;[\s\S]*?\}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard \{ padding: 20px; border-radius: var\(--radius-24\); background: var\(--color-surface-base\); \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard \+ \.entryCard \{ margin-top: 0; padding-top: 20px; border-top: 0; \}/);
});

test("mobile entry headers vertically center a short market label beside the stats stack", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.entriesScenarioSurface--mobile > \.entriesPanel \.entryCard__ident \{ align-self: center; gap: 8px; \}/);
  assert.match(css, /\.entriesScenarioSurface--mobile > \.entriesPanel \.entryCard__copy \{ align-self: center; \}/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.entryCard__head \{ align-items: flex-start; \}[\s\S]*?\.entryCard__ident,\s*\.entryCard__head > \.entryCard__copy \{ align-self: center; \}/);
});

test("sports slips show the full player name for a single anytime-touchdown choice", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const compactDetail = sliceBetween(page, "function slipLegDetail", "function TeamChip");
  const slip = sliceBetween(page, "function Slip(", "const SLIP_SUBMIT_MS");

  assert.match(compactDetail, /nameParts\[0\]\.charAt\(0\)\.toUpperCase\(\)/);
  assert.match(compactDetail, /nameParts\.at\(-1\)/);
  assert.match(compactDetail, /const singleAnytimeTouchdown = isSingleAnytimeTouchdownSelection\(selection\)/);
  assert.match(compactDetail, /if \(singleAnytimeTouchdown\) return metric\.player;/, "a single-choice touchdown should use the full player name when the shared row has room");
  assert.match(compactDetail, /replace\(\/anytime touchdown\$\/i, "anytime TD"\)/, "multi-choice touchdown thresholds must retain their compact market context");
  assert.match(slip, /<small>\{slipLegDetail\(selection\)\}<\/small>/);
  assert.match(page, /A single-choice touchdown pick prints Anytime touchdown once as the primary selection and uses the player's full name beneath it whenever it fits/, "the visible Phase 6 slip note must document the full-name rule");
});

test("live mobile timeout bars align to the team-mark width", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.scoreboardTeam \{ --scoreboard-chip-size: 52px;/);
  assert.match(css, /\.matchupScoreboard--live \.scoreboardTimeouts \{ width: var\(--scoreboard-chip-size\); justify-content: space-between; \}/);
  assert.match(css, /\.matchupScoreboard--nfl\.matchupScoreboard--live \.scoreboardTeam \{ gap: 6px; \}/);
  assert.match(css, /\.matchupScoreboard--nfl\.matchupScoreboard--live \.scoreboardTeam__situation \{\s*margin-top: 0;\s*line-height: 3px;/);
});

test("NBA reuses the NFL timeout-notch treatment instead of numeric timeout copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const situation = sliceBetween(page, "function ScoreboardTeamSituation", "function LiveClock");
  assert.match(situation, /<TimeoutIndicator timeouts=\{timeouts\} maximum=\{4\} \/>/);
  assert.doesNotMatch(situation, /\{timeouts\} TO/);
});

test("NBA hides a zero foul count and pluralizes positive foul counts", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const situation = sliceBetween(page, "function ScoreboardTeamSituation", "function LiveClock");
  assert.match(situation, /fouls > 0 && <span className="scoreboardTeam__expandedMeta">/);
  assert.match(situation, /fouls === 1 \? "foul" : "fouls"/);
});

test("NBA quarter-end scoreboards do not repeat a Quarter break sublabel", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixtureResolver = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const nbaStates = sliceBetween(fixtureResolver, 'if (game.league === "NBA")', "const state = stateMap[gameState]");
  assert.doesNotMatch(nbaStates, /period: "Quarter break"/);
});

test("mobile overlay reviews stage sheets by default", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const statsSpecimen = sliceBetween(page, "function SportsMatchupStatsSpecimen", "function SportsCompactMatchupSpecimen");
  const browser = sliceBetween(page, "function PhaseComponentSpecimen", "function SportsWinnerCard");

  assert.match(statsSpecimen, /useState<"closed" \| "open">\("open"\)/);
  assert.match(browser, /4: \[\{ key: "open", label: "Open" \}, \{ key: "closed", label: "Closed" \}\]/);
  assert.match(browser, /const isBottomSheetReview = componentLabel === "matchup stats overlay" \|\| isSlipReview \|\| \(componentLabel === "winner detail modal" && reviewViewport === "mobile"\);/);
  assert.match(browser, /reviewViewport === "responsive" \? " phaseComponentMobileFrame--responsive"/);
  assert.match(browser, /isBottomSheetReview \? " phaseComponentMobileFrame--bottomSheet"/);
  assert.match(css, /\.phaseComponentMobileFrame--bottomSheet \{ height: 520px; \}/);
  assert.match(browser, /const isContentHeightReview = phase === 7 && componentLabel === "section preview"/);
  assert.match(browser, /const componentFrameHeightFloor = 844/);
  assert.match(browser, /Math\.max\(documentElement\.scrollHeight, body\?\.scrollHeight \?\? 0, componentFrameHeightFloor\)/);
  assert.match(browser, /isContentHeightReview \? " phaseComponentMobileFrame--content"/);
  assert.match(browser, /onLoad=\{syncComponentFrameHeight\}/);
  assert.match(css, /\.phaseComponentMobileFrame--content \{ overflow: visible; transition: height 180ms ease; \}/);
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

  assert.match(sportsChart, /const scenario = sportsScenarioFor\(game, gameState\);/);
  assert.match(sportsChart, /const pulseEndpoints = gameState === "pregame" \|\| scenario\.presentation\.running;/);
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

test("single- and multi-series odds charts share the sports reveal animation", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const oddsChart = sliceBetween(page, "function OddsLineChart", "function MultiOddsLineChart");
  const multiChart = sliceBetween(page, "function MultiOddsLineChart", "function MentionLiveAudio");

  for (const chart of [oddsChart, multiChart]) {
    assert.match(chart, /const introDoneRef = useRef\(false\)/);
    assert.match(chart, /const draw = \(progress = 1, time = 0\)/);
    assert.match(chart, /const revealX = padding \+ width \* progress/);
    assert.match(chart, /context\.rect\(0, 0, revealX \+ 4, bounds\.height\)[\s\S]*?context\.clip\(\)/);
    assert.match(chart, /const endAlpha = hoverIndex === null \? Math\.max\(0, Math\.min\(1, \(progress - 0\.82\) \/ 0\.18\)\) : 0/);
    assert.match(chart, /const duration = 700/);
    assert.match(chart, /const eased = 1 - Math\.pow\(1 - t, 3\)/);
    assert.match(chart, /prefersReducedMotion \|\| !pulseEndpoints[\s\S]*?draw\(1\)/, "reduced-motion and resolved charts must render the final static frame");
    assert.match(chart, /draw\(1, lastFrame === -Infinity \? 0 : lastFrame\)/, "resize redraws must preserve the fully revealed state");
  }
});

test("the desktop multi-outcome chart uses a compact trailing inset", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.oddsLineChart--multi \{ min-height: 0; padding-bottom: 12px; \}/);
});

test("non-Mention single-series charts reuse the compact earnings-call treatment", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const chart = sliceBetween(page, "function OddsLineChart", "function MultiOddsLineChart");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");

  assert.match(detail, /<OddsLineChart[\s\S]*?compact=\{market\.category !== "Mention"\}/);
  assert.match(chart, /compact = false/);
  assert.match(chart, /oddsLineChart oddsLineChart--compact/);
  assert.match(chart, /const domainMin[\s\S]*?const domainMax[\s\S]*?const valueToY/);
  assert.match(chart, /if \(!compact\)[\s\S]*?\[25, 50, 75\]/, "compact charts must omit the full-range grid");
  assert.match(chart, /\{!compact && <div className="oddsChartScale">/, "compact charts should omit the redundant always-visible time scale");
  assert.match(chart, /--odds-line-color/);
  assert.match(css, /\.oddsLineChart--compact \{[\s\S]*?--odds-line-color: #56b4e9;[\s\S]*?min-height: 0;[\s\S]*?padding-bottom: 12px;/);
  assert.match(css, /\.oddsLineChart--compact \.oddsPlot \{ height: clamp\(140px, 14vw, 180px\); margin-top: 16px; padding-left: 0; \}/);
  assert.match(css, /\.oddsLineChart--compact \.oddsChartHeader > span:first-child::before/);
  assert.doesNotMatch(css, /\.oddsLineChart--compact \.oddsChartScale/, "hidden compact scales should not reserve vertical space");
});

test("single-series odds charts expose the shared pointer, touch, and keyboard inspection state", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const chart = sliceBetween(page, "function OddsLineChart", "function MultiOddsLineChart");

  assert.match(chart, /const \[hoverIndex, setHoverIndex\] = useState<number \| null>\(null\)/);
  assert.match(chart, /if \(hoverIndex !== null\)[\s\S]*?const hoverX[\s\S]*?context\.lineTo\(hoverX, padding \+ height\)/, "hover must draw a vertical inspection guide");
  assert.match(chart, /const dateLabel = daysAgo === 0 \? "TODAY" : `\$\{daysAgo\} DAYS AGO`/);
  assert.match(chart, /const valueLabel = `\$\{label\} \$\{history\[pointIndex\]\.toFixed\(1\)\}%`/);
  assert.match(chart, /context\.arc\(hoverX, hoverY, 4\.5,[\s\S]*?context\.fillText\(valueLabel, valueX, valueY \+ 4\)/);
  assert.match(chart, /\}, \[history, chance, label, hoverIndex, pulseEndpoints, compact\]\);/);
  assert.match(chart, /className="oddsCanvas oddsCanvas--interactive"[\s\S]*?tabIndex=\{0\}/);
  for (const handler of ["onPointerMove", "onPointerDown", "onPointerLeave", "onFocus", "onBlur", "onKeyDown"]) {
    assert.match(chart, new RegExp(`${handler}=`), `single-series chart is missing ${handler}`);
  }
  for (const key of ["ArrowLeft", "ArrowRight"]) assert.match(chart, new RegExp(`"${key}"`));
  assert.equal((chart.match(/bounds\.width - 8 - RING_MAX_RADIUS/g) ?? []).length, 2, "pointer and touch hit testing must use the plotted line width");
  assert.match(chart, /aria-live="polite">\{hoverAnnouncement\}/);
  assert.match(css, /\.oddsCanvas--interactive:focus-visible \{[^}]*outline: 2px solid var\(--color-border-focus\);/);
  assert.match(requirements, /Sports, single-series, and multi-series probability charts share one entrance and inspection treatment/);
});

test("live Mention probability sparklines use a contained desktop column and advance with their percentage", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const sparkline = sliceBetween(page, "function MentionTermSparkline", "function MarketContractRow");
  const rows = sliceBetween(page, "function MarketContractRow", "function MarketInfoPanel");
  assert.match(css, /\.contractRow--mentionLive \{[^}]*grid-template-columns: minmax\(0, 1fr\) 160px 64px;/);
  assert.match(css, /\.contractRow--mentionLive\.contractRow--said \{ grid-template-columns: minmax\(0, 1fr\) auto; \}/);
  assert.match(css, /\.mentionTermSparkline \{ width: 160px; max-width: 100%;/);
  assert.match(sparkline, /useState\(160\)/, "the initial SVG width should match the rendered sparkline and avoid a wide first frame");
  assert.match(page, /const MENTION_PROBABILITY_TICK_MS = 60_000;/);
  assert.match(page, /window\.setInterval\(\(\) => setTick\(\(current\) => current \+ 1\), MENTION_PROBABILITY_TICK_MS\)/);
  assert.match(rows, /buildMentionLiveProbabilityHistory\(market\.id, contract, liveProbabilityTick\)/, "the row must derive one live history for both signals");
  assert.match(rows, /\{!said && <MentionTermSparkline history=\{liveProbabilityHistory\} delayMs=\{rowIndex \* 70\} \/>\}/, "a confirmed Mention must remove its probability sparkline");
  assert.match(rows, /\{!said && <strong className="contractChance contractChance--ticker" key=\{`live-\$\{liveChance\}`\}>\{liveChance\}%<\/strong>\}/, "the displayed unresolved probability must use the sparkline's latest point");
  assert.doesNotMatch(rows, /said \? 100/, "a confirmed Mention must remove its redundant 100% probability");
  assert.match(rows, /<span className="contractCopy contractCopy--mentionLive"><strong>\{contract\.label\}<\/strong><\/span>\s*\{said && <span className=\{`mentionSaidChip\$\{justMentioned \? " mentionSaidChip--new" : ""\}`\}>Mentioned<\/span>\}/, "the confirmed result chip must be a trailing grid item rather than inline with the term");
  assert.match(css, /\.mentionSaidChip \{[^}]*justify-self: end;[^}]*background: var\(--color-surface-strong\);[^}]*color: var\(--color-text-primary\);/, "settled live Mentioned chips should use the neutral gray treatment");
  assert.match(page, /newlyMentionedTermId: order\[count - 1\] \?\? null/, "the live update must identify only the term that just landed");
  assert.match(page, /const MENTION_SAID_HIGHLIGHT_MS = 720;/);
  assert.match(page, /window\.setTimeout\([\s\S]*?newlyMentionedTermId: null[\s\S]*?MENTION_SAID_HIGHLIGHT_MS\)/, "the update marker should clear as soon as the chip has settled");
  assert.match(page, /justMentioned=\{newlyMentionedTermId === contract\.id\}/, "only the newly confirmed row should receive the update treatment");
  assert.match(page, /className="srOnly" role="status" aria-live="polite">\{newlyMentionedTermId \? `\$\{market\.contracts\.find\(\(contract\) => contract\.id === newlyMentionedTermId\)\?\.label \?\? "Term"\} mentioned` : ""\}<\/span>/, "new live confirmations should be announced without replaying initial facts");
  assert.match(css, /\.mentionSaidChip--new \{ animation: mention-confirmed-in 720ms var\(--ease-standard\); \}/);
  assert.match(css, /@keyframes mention-confirmed-in \{[\s\S]*?background: var\(--color-text-primary\); color: var\(--color-text-inverse\);[\s\S]*?background: var\(--color-surface-strong\); color: var\(--color-text-primary\);[\s\S]*?\}/, "the update should finish on the neutral gray chip styling");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.mentionSaidChip--new \{ animation: none; \}\s*\}/);
  assert.match(css, /\.contractRow\.contractRow--mentionLive\.contractRow--said \{ grid-template-columns: minmax\(0, 1fr\) auto; \}/);
  assert.doesNotMatch(sparkline, /said|\[\.\.\.base, 100, 100\]/, "the sparkline should describe only unresolved probability history");
  assert.doesNotMatch(css, /\.mentionTermSparkline \{ width: 100%;/);
});

test("live Mention results move confirmed terms to the top without disturbing either group's source order", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MarketEventRail");
  assert.match(detail, /const displayedContracts = useMemo\(\(\) => market\.contracts\s*\.map\(\(contract, sourceIndex\) => \(\{ contract, sourceIndex \}\)\)\s*\.sort\(\(a, b\) => isLiveMention\s*\? Number\(saidTerms\.has\(b\.contract\.id\)\) - Number\(saidTerms\.has\(a\.contract\.id\)\) \|\| a\.sourceIndex - b\.sourceIndex\s*: a\.sourceIndex - b\.sourceIndex\)/);
  assert.match(detail, /displayedContracts\.map\(\(\{ contract, sourceIndex \}\) => <MarketContractRow[\s\S]*?rowIndex=\{sourceIndex\}/, "sparkline staggering should remain tied to source order after a confirmed row moves");
});

test("desktop demo controls widen without allowing control rows to escape", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.sportsDemoControls \{[^}]*width: 640px;[^}]*max-width: calc\(100vw - 32px\);/);
  assert.match(css, /\.sportsDemoControls__body \{ min-width: 0;/);
  assert.match(css, /\.sportsDemoControls__row > div \{ width: 100%; min-width: 0;[^}]*flex-wrap: wrap;/);
});

test("documentation dropdown carets keep a comfortable right inset", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const rule = sliceBetween(css, "/* Documentation selects use one inset caret", ".walletFundingSpecimen__controls label > small");

  assert.match(rule, /\.portfolioAuditSelect select,[\s\S]*\.entriesScenarioControl select,[\s\S]*\.walletFundingSpecimen__controls select/);
  assert.match(rule, /appearance: none/);
  assert.match(rule, /padding-right: 48px/);
  assert.match(rule, /background-position: right 20px center/);
  assert.match(rule, /longshot-icon-CaretDown\.svg/);
});

test("server-renders the Longshot prototype", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Markets • Longshot<\/title>/i);
  assert.match(html, /appShell appShell--routeResolving/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /<script id="_R_">import\("\/assets\/index-/);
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
  assert.match(css, /@property --perfect-slate-rail-angle \{[\s\S]*?syntax: "<angle>";[\s\S]*?initial-value: 0deg;/, "The featured Perfect Slate rail should register an animatable angle");
  assert.match(css, /@keyframes _perfect-slate-rail-spin \{[\s\S]*?--perfect-slate-rail-angle: 360deg;/, "The Perfect Slate rail should complete one rotation");
  assert.match(css, /\.homeContestCard__chips > \.homeContestCard__bonus::before \{[\s\S]*?padding: 1px;[\s\S]*?conic-gradient\([\s\S]*?rgb\(122, 232, 0\)[\s\S]*?animation: _perfect-slate-rail-spin 4\.8s linear infinite;/, "The featured Perfect Slate chip should carry the production-matched 1px spinning rail");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.homeContestCard__chips > \.homeContestCard__bonus::before \{[\s\S]*?animation: none;[\s\S]*?--perfect-slate-rail-angle: 0deg;/, "Reduced motion should retain a static Perfect Slate rail without spinning");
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
  const searchCandidates = sliceBetween(page, "function buildSearchCandidates", "const SEARCH_ENTITY_CANDIDATES");
  const searchIcon = sliceBetween(page, "function searchResultIcon", "const searchLifecycleLabel");

  assert.match(searchCandidates, /for \(const contest of CONTEST_LOBBY_ITEMS\)/);
  assert.match(searchCandidates, /id: `search-contest-\$\{contest\.id\}`/);
  assert.match(searchCandidates, /icon: contest\.kind === "Roster" \? "\/assets\/icons\/Basketball\.svg" : contest\.badge/, "Basketball roster search results should use the legible basketball glyph while other contests keep their canonical artwork");
  assert.match(searchCandidates, /: `Open Contest • \$\{contest\.subtitle\}`/, "Open contest metadata should pair lifecycle and result type without an internal bullet");
  assert.match(searchCandidates, /\? `Contest • Live • \$\{contest\.subtitle\}`/, "Live contest metadata should identify the result type in its subheader");
  assert.doesNotMatch(searchCandidates, /`\$\{contest\.kind\} • Open/, "Roster must not be repeated beneath Basketball Daily Roster");
  assert.match(page, /Contest result \$\{result\.id\} is missing its canonical badge asset/, "Unknown contests must fail loudly instead of receiving a fabricated glyph");
  assert.match(searchIcon, /if \(result\.icon\) return result\.icon;/, "Canonical registry artwork must win before heuristic icons");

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

  for (const phase of [1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 20, 21, 22]) {
    assert.match(specimen, new RegExp(`phase === ${phase} \\?`), `Phase ${phase} must own an explicit component branch`);
  }
  assert.match(specimen, /phase === 6 \? nflComponents/);
  assert.match(specimen, /\[18, 19\]\.includes\(phase\) \? leagueDeltaComponents/, "NHL and NBA must use a delta-only component contract");

  const phaseThree = sliceBetween(specimen, ": phase === 3 ? <>", ": phase === 12 ? <>");
  const phaseEight = sliceBetween(specimen, ": phase === 8 ? <>", ": phase === 9 ? <>");
  const phaseNine = sliceBetween(specimen, ": phase === 9 ? <>", ": phase === 3 ? <>");
  const phaseTwelve = sliceBetween(specimen, ": phase === 12 ? <>", ": phase === 13 ? <>");
  const phaseTwentyOne = sliceBetween(specimen, ": phase === 21 ? <>", ": phase === 17 ? <>");
  const phaseSeventeen = sliceBetween(specimen, ": phase === 17 ? <>", ": phase === 22 ? <>");
  const phaseTwentyTwo = sliceBetween(specimen, ": phase === 22 ? <>", ": null;");
  for (const renderer of ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMentionLiveAudioSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseSlipSpecimen", "EarningsPortfolioCardsSpecimen", "EarningsPortfolioDetailSpecimen"]) {
    assert.match(phaseThree, new RegExp(`<${renderer}\\b`), `Phase 3 must render ${renderer}`);
  }
  for (const renderer of ["PhaseSettingsProfileSpecimen", "PhaseSettingsNotificationSpecimen", "PhaseSettingsAccountFieldSpecimen"]) {
    assert.match(phaseEight, new RegExp(`<${renderer}\\b`), `Phase 8 must render ${renderer}`);
  }
  for (const renderer of ["SportsPopularPlayersSpecimen", "SportsHotStreaksSpecimen"]) {
    assert.match(phaseTwentyOne, new RegExp(`<${renderer}\\b`), `Phase 21 must render ${renderer}`);
  }
  for (const renderer of [
    "PhaseYourUpdatesActionSpecimen",
    "PhaseYourUpdatesLiveDeltaSpecimen",
    "PhaseYourUpdatesBoundarySpecimen",
    "PhaseYourUpdatesMultiEntrySpecimen",
    "PhaseYourUpdatesResultSpecimen",
    "PhaseYourUpdatesAchievementSpecimen",
    "PhaseYourUpdatesContractSpecimen",
    "PhaseYourUpdatesScenarioMatrixSpecimen",
    "PhaseYourUpdatesLoggedOutSpecimen",
    "PhaseYourUpdatesEmptySpecimen",
  ]) {
    assert.match(phaseSeventeen, new RegExp(`<${renderer}\\b`), `Phase 17 must render ${renderer}`);
  }
  for (const renderer of ["PhaseTrendingMarketsSpecimen", "PhaseTrendingSearchSpecimen"]) {
    const phaseSixteen = sliceBetween(specimen, ": phase === 16 ? <>", ": phase === 15 ? <>");
    assert.match(phaseSixteen, new RegExp(`<${renderer}\\b`), `Phase 16 must render ${renderer}`);
  }
  for (const renderer of ["PhaseTransactionTypeFiltersSpecimen", "PhaseTransactionRowsSpecimen", "PhaseTransactionDateGroupSpecimen", "PhaseTransactionDetailSpecimen", "PhaseTransactionStateSpecimen"]) {
    assert.match(phaseNine, new RegExp(`<${renderer}\\b`), `Phase 9 must render the granular ${renderer} documentation`);
  }
  assert.match(phaseNine, /actualCard\("Ledger row", <PhaseTransactionRowsSpecimen category=\{transactionRowReview\.key\}/, "Ledger row variants must share one top-level documentation tab");
  assert.doesNotMatch(phaseNine, /Ledger row •/, "Ledger row subtypes must not remain separate top-level documentation tabs");
  assert.match(page, /aria-label="Ledger row type"/, "The shared Ledger row tab must expose a subtype filter group");
  const transactionRowOptions = sliceBetween(page, "const TRANSACTION_ROW_REVIEW_OPTIONS", "function PhaseTransactionRowsSpecimen");
  for (const label of ["Transfers", "Credits", "Markets", "Contests"]) {
    assert.match(transactionRowOptions, new RegExp(`label: "${label}"`), `The shared Ledger row tab must expose the ${label} subtype`);
  }
  assert.match(phaseNine, /actualCard\("Transaction details", <PhaseTransactionDetailSpecimen transactionId=\{transactionDetailReview\.id\}/, "Transaction details must use the selected review variant");
  assert.match(page, /aria-label="Transaction detail type"/, "Transaction details must expose a variant filter group");
  const transactionDetailOptions = sliceBetween(page, "const TRANSACTION_DETAIL_REVIEW_OPTIONS", "function PhaseTransactionRowsSpecimen");
  for (const label of ["Deposit", "Withdrawal", "Failed deposit", "Credits added", "Credits expired", "Market entry", "Market winnings", "Contest entry", "Contest winnings"]) {
    assert.match(transactionDetailOptions, new RegExp(`label: "${label}"`), `Transaction details must expose the ${label} variant`);
  }
  assert.doesNotMatch(phaseNine, /<TransactionHistoryPage\b/, "Phase 9 Components must reserve the assembled page for In context");
  assert.match(phaseTwentyTwo, /<PhaseReleaseReadinessSpecimen\b/, "Phase 22 must render the cumulative release-readiness audit");

  const legacyReplicaClasses = [
    "phaseStreakPreview", "phaseContestPreview", "phaseInviteRow", "phaseWinnerCard",
    "phaseProfileRow", "phaseCommunityStack", "phaseSearchRow", "phaseActivity",
    "phaseSettings", "phaseCollectionCard", "phaseMarketDetail",
  ];
  for (const className of legacyReplicaClasses) {
    assert.doesNotMatch(specimen, new RegExp(className), `Component pages must not retain the parallel .${className} renderer`);
  }

  for (const pageAssembler of ["ContestsLobby", "SportsLeaguePreview", "HomeFeaturedContests", "HomeFeaturedMarkets", "HomeCryptoMarkets", "HomeLeaderboard", "SettingsPage", "MarketCollectionLobby"]) {
    assert.doesNotMatch(specimen, new RegExp(`<${pageAssembler}\\b`), `Component tabs must not render the assembled ${pageAssembler} surface`);
  }
});

test("shared ownership prevents the Phase 2 and Home matchup regressions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const accountPanel = sliceBetween(page, "function AccountPanel", "function HomeOverview");
  const referralSpecimen = sliceBetween(page, "function PhaseReferralSpecimen", "function PhaseContestDirectoryRowSpecimen");
  assert.match(accountPanel, /<AccountReferralRow inviteCount=\{inviteCount\}/);
  assert.match(referralSpecimen, /<AccountReferralRow inviteCount=\{inviteCount\}/);

  const homeOverview = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const allMarketsLobby = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const leaguePreview = sliceBetween(page, "function SportsLeaguePreview", "function MixedMarketCard");
  assert.match(homeOverview, /<SportsLeaguePreview\b/);
  assert.doesNotMatch(homeOverview, /<article className="homeMatchupCard"/, "Home must not maintain a second matchup-card implementation");
  assert.match(leaguePreview, /<CompactMatchupCard\b/, "Home must assemble the canonical compact matchup renderer used by the NFL component specimen");
  assert.doesNotMatch(page, /function HomeMatchupCard\b/, "Home must not retain a parallel matchup-card renderer");
  assert.match(homeOverview, /<RecentSportsWins[\s\S]{0,180}mixedCategories/, "Home must show a cross-category Recent winners row");
  assert.match(homeOverview, /<RecentSportsWins[\s\S]{0,220}includeContestWinners/, "Home must include contest winners in Recent winners");
  assert.doesNotMatch(page, /function RecentWinners\(/, "Later cumulative phases must not replace the canonical Recent Winners renderer with a social-card fork");
  assert.match(allMarketsLobby, /<RecentSportsWins[\s\S]{0,180}mixedCategories/, "All Markets must show a cross-category Recent winners row");
  assert.doesNotMatch(allMarketsLobby, /includeContestWinners/, "The Markets lobby must retain its market-only Recent winners mix");

  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  assert.match(appShell, /<GlobalSearchField\b/);
  assert.match(appShell, /<GlobalSearchEmptyState\b/);
  assert.doesNotMatch(appShell, /<div className="globalSearchField"/, "The app shell must not maintain a second search-field implementation");

  const phaseSeven = sliceBetween(page, ": phase === 7 ? <>", ": phase === 5 ? <>");
  const recentSportsWins = sliceBetween(page, "function RecentSportsWins", "function PlayerHotStreaks");
  const recentWinnersFeedContent = sliceBetween(page, "function RecentWinnersFeedContent", "function RecentSportsWins");
  const winnerSpecimens = sliceBetween(page, "type WinnerCategoryReview", "function flattenPhaseComponentNodes");
  const winnerCryptoChips = sliceBetween(page, "function WinnerCryptoChips", "type FeedEntry");
  const winnerCard = sliceBetween(page, "function SportsWinnerCard", "function WinnerEntryModal");
  const componentBrowser = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  assert.match(phaseSeven, /<PhaseWinnerCardSpecimen family=\{winnerCardFamilyReview\.key\} variant=\{winnerEntryTypeReview\.key\} category=\{winnerCategoryReview\.key\}/);
  assert.match(phaseSeven, /actualCard\("Section preview", <PhaseRecentWinnersSectionSpecimen/);
  assert.match(phaseSeven, /actualCard\("Winner detail modal", <PhaseWinnerModalSpecimen[^>]+category=\{winnerCategoryReview\.key\} cryptoAsset=\{winnerCryptoAssetReview\.key\} cultureFormat=\{winnerCultureFormatReview\.key\}/);
  assert.doesNotMatch(phaseSeven, /<PhaseWinnerModalSpecimen[^>]+variant=/, "Winner detail review must not expose an unsupported single-entry modal");
  assert.doesNotMatch(phaseSeven, /Mentions winner card|Crypto winner card/, "Market categories must be subfilters, not top-level component tabs");
  assert.match(page, /const WINNER_CRYPTO_WINDOWS: Record<string, CryptoWinnerWindow\[]>/, "Winner fixtures must preserve the source timed-window anatomy without a fragile runtime data-module import");
  assert.match(winnerSpecimens, /result: "BTC price up"/);
  assert.match(winnerSpecimens, /const WINNER_CRYPTO_WINDOWS: Record<string, CryptoWinnerWindow\[]>/, "Winner review fixtures must not depend on runtime interop with the Crypto activity module");
  assert.match(page, /PEOPLE\.get\(new URLSearchParams\(window\.location\.search\)\.get\("profile"\) \?\? ""\)/, "The URL-backed public profile route must read the people registry with its Map API");
  assert.match(winnerSpecimens, /result: "3-window crypto combo"/);
  assert.match(winnerSpecimens, /result: "3-window BTC combo"/, "Winner documentation must include a multi-leg, single-asset Crypto combo");
  assert.match(page, /result: "9 pick combo"/);
  assert.doesNotMatch(page, /9-pick same-game combo/);
  assert.match(winnerSpecimens, /cryptoActivityWindows\("a2"\)/);
  assert.match(winnerSpecimens, /cryptoActivityWindows\("a3"\)/);
  assert.doesNotMatch(winnerSpecimens, /Bitcoin above|crypto-btc-targets/, "Crypto winner fixtures must not be translated into price-target markets");
  assert.match(winnerSpecimens, /category === "mentions"/);
  assert.match(winnerSpecimens, /\{ key: "culture", label: "Culture" \}/);
  assert.match(winnerSpecimens, /<SportsWinnerCard\b/, "Every documented market category must use the shared winner card");
  assert.match(winnerSpecimens, /function PhaseWinnerModalSpecimen[\s\S]*?<WinnerEntryModal\b/, "Components must document the shipping winner detail modal");
  assert.match(winnerSpecimens, /category === "culture"[\s\S]*?cultureFormat === "multi-selection" \? "combo" : "single"[\s\S]*?cultureFormat/, "Winner detail documentation must switch between binary and multi-selection Culture fixtures");
  assert.match(page, /winnerCategoryReview\.key === "culture"[\s\S]*?componentLabel === "winner detail modal"[\s\S]*?WINNER_CULTURE_FORMAT_OPTIONS/, "Winner detail documentation must expose its Culture market-shape control");
  assert.match(page, /function winnerMarketContext[\s\S]*?market\?\.category === "More"[\s\S]*?market\.title/, "Culture winners must identify the market question instead of the generic category");
  assert.match(winnerCard, /winnerMarketContext\(winner, game, market\)/, "Winner cards must use the shared descriptive market context");
  assert.match(winnerCard, /winnerTopicArtwork\(winner, market\)/, "Winner cards must retain their source topic artwork while sports uses the shared matchup visual");
  assert.match(page, /function publicPortfolioHref\(handle: string\)[\s\S]*?params\.set\("page", "portfolio"\)[\s\S]*?params\.set\("profile", handle\)/, "Winner identities must have a URL-backed public Portfolio destination");
  assert.match(winnerCard, /<a className="winnerCard__who" href=\{publicPortfolioHref\(person\.handle\)\} target="_top"/, "Winner avatar, name, and date must form one accessible public-Portfolio link, including inside framed reviews");
  assert.match(winnerCard, /event\.stopPropagation\(\); if \(onOpenProfile\) \{ event\.preventDefault\(\); onOpenProfile\(person\); \}/, "Opening a winner profile must not also open the winner detail modal");
  assert.doesNotMatch(winnerCard, /role=\{onOpen \? "button"/, "The card container must not become a button around the public-Portfolio link");
  assert.match(winnerCard, /className="winnerCard__openSurface" aria-label=\{`Open \$\{winner\.result\}`\}/, "Market cards must expose a separate semantic detail action instead of nesting the profile link inside role=button");
  assert.match(css, /\.winnerCard__who \{[^}]*text-decoration: none;/, "Winner profile links must use the prototype identity treatment instead of browser-default underlines");
  assert.match(css, /\.winnerCard__who:focus-visible \{[^}]*outline: 2px solid/, "Removing link underlines must retain a visible keyboard focus treatment");
  assert.match(winnerCard, /winnerCard__topicImage[^>]*><img src=\{artwork\}/);
  assert.match(winnerCard, /<WinnerCryptoChips\b/, "Crypto winner cards must use the compact winner-chip treatment");
  assert.doesNotMatch(winnerCard, /@\{person\.handle\}/, "Winner cards must not repeat the handle beneath the display name");
  assert.doesNotMatch(winnerCard, /<CryptoWindowSummary\b/, "Crypto winner cards must not nest the full trade-window panel");
  assert.match(winnerCryptoChips, /<WinnerPickChips\b/, "Crypto details must reuse the shared Sports and Mentions chip renderer");
  assert.match(winnerCryptoChips, /asset\.toUpperCase\(\)[\s\S]*?direction === "up"[\s\S]*?window\.label/, "Crypto chips must retain the asset, direction, and time window");
  assert.match(componentBrowser, /useSpecimenUrlState\("winnerCategory", WINNER_CATEGORY_OPTIONS\)/);
  assert.match(componentBrowser, /useSpecimenUrlState\("winnerEntryType", WINNER_ENTRY_TYPE_OPTIONS\)/);
  assert.match(componentBrowser, /aria-label="Winner market type"/);
  assert.match(componentBrowser, /aria-label="Winner entry type"/);
  assert.match(componentBrowser, /WINNER_CATEGORY_OPTIONS\.map/);
  assert.match(componentBrowser, /WINNER_ENTRY_TYPE_OPTIONS\.map/);
  assert.match(componentBrowser, /onClick=\{\(\) => setWinnerEntryTypeReview\(item\)\}/, "Single and Combo controls must update the shared winner-card specimen");
  assert.match(winnerSpecimens, /function PhaseWinnerModalSpecimen[\s\S]*?category === "crypto"[\s\S]*?cryptoAsset === "multi" \|\| cryptoAsset === "btc-combo" \? "combo" : "single"[\s\S]*?phaseWinnerForReview\(category, "combo"\)/, "Winner detail review must add true single-asset Crypto fixtures and a multi-leg BTC combo while retaining combo fixtures for other categories");
  assert.match(componentBrowser, /\["winner card", "combo winner card", "single winner card", "winner detail modal"\]\.includes\(componentLabel\)/);
  assert.match(componentBrowser, /componentLabel === "winner card"[\s\S]*?aria-label="Winner entry type"/, "The detail modal must hide the generic Single and Combo control; Crypto uses its explicit asset-shape control");
  assert.match(componentBrowser, /winnerCategoryReview\.key === "crypto"[\s\S]*?componentLabel === "winner detail modal"[\s\S]*?aria-label="Winner crypto asset"/, "Crypto winner-detail documentation must expose URL-backed single-asset and multi-asset examples");
  assert.match(winnerSpecimens, /\{ key: "btc-combo", label: "BTC combo" \}/, "Crypto winner-detail documentation must expose a dedicated multi-leg single-asset example");
  assert.doesNotMatch(phaseSeven, /<RecentSportsWins\b/, "Phase 7 components must show card variants, not the assembled carousel");
  assert.match(recentSportsWins, /<RecentWinnersFeedContent\b/, "The in-context section must assemble the shared winner feed");
  assert.match(recentWinnersFeedContent, /<SportsWinnerCard\b/, "The shared winner feed must assemble the canonical winner card");
  assert.match(recentSportsWins, /<WinnerEntryModal\b/, "Recent-winner cards must keep their full-entry modal");
  assert.match(recentSportsWins, /const visibleLimit = 3/, "Every customer-facing Recent winners section must cap the row at three cards");
  assert.match(recentSportsWins, /\.slice\(0, visibleLimit\)/, "The shared customer renderer must enforce the three-card cap");
  assert.match(recentSportsWins, /onViewLeaderboard: \(\) => void/, "The shared customer renderer must require a real Leaderboard destination");
  assert.match(recentSportsWins, /get\("recentWinnersState"\)/, "Home and Markets must expose URL-reviewable loading, empty, and error states on the real section");
  assert.match(recentSportsWins, /requested === "loading" \|\| requested === "empty" \|\| requested === "error"/, "Only supported Recent Winners feed states may enter the shipping section");
  assert.match(recentSportsWins, /feedState === "empty"[\s\S]*?return null/, "The real customer surface must remove the complete section in its empty state");
  assert.match(recentSportsWins, /actionLabel="View leaderboard" onAction=\{onViewLeaderboard\}/, "The Recent winners header must invoke its Leaderboard destination");
  assert.doesNotMatch(recentSportsWins, /actionLabel="View leaderboard" onAction=\{\(\) => \{\}\}/, "The customer-facing Leaderboard action must never be inert");
  assert.doesNotMatch(recentSportsWins, /winnersGrid--four/, "Four-category coverage belongs in the Phase 7 catalogue, not the customer-facing row");
  assert.doesNotMatch(css, /\.recentWins__head/, "the retired Recent Winners header shell must not retain a CSS fork");
  assert.match(css, /\.winnerCardSkeleton \{[^}]*overflow: hidden;[^}]*border-radius: var\(--radius-16\);/, "Recent Winners loading cards must match the rounded production card shape");
  assert.match(recentSportsWins, /onOpen=\{setOpenWinner\}/, "The customer section must pass its modal opener into the shared feed");
  assert.match(recentWinnersFeedContent, /onOpen=\{onOpen \? \(\) => onOpen\(winner\) : undefined\}/, "Every market winner card should open the settled-entry detail modal");
  assert.doesNotMatch(page, /function winnerHasHiddenPicks/, "Winner-card interactivity must not depend on invisible overflow data");
  assert.match(winnerSpecimens, /<SectionHeader title="Recent winners" actionLabel="View leaderboard"/, "The state catalogue must reuse the shipping section header instead of a static facsimile");
  const winnerStateCatalogue = sliceBetween(page, "function PhaseRecentWinnersStateCatalogue", "function PhaseWinnerModalSpecimen");
  assert.match(winnerStateCatalogue, /label: "Loaded · 3 cards", state: "loaded" as const, winners/, "Recent Winners documentation should only represent a complete loaded three-card feed");
  assert.doesNotMatch(winnerStateCatalogue, /Loaded · [12] cards|winners\.slice\(0, [12]\)/, "Recent Winners documentation must not invent one- or two-card loaded states");
  assert.match(winnerStateCatalogue, /label: "Loading", state: "loading" as const, winners: \[\]/, "Recent Winners documentation should retain its loading treatment");
  assert.doesNotMatch(winnerStateCatalogue, /Empty · section removed|Error · retry|No section rendered|recentWinnersEmptyContract/, "Recent Winners documentation must not showcase empty or retry states");
  assert.match(css, /\.phaseWinnerStates__grid \{[^}]*grid-template-columns: minmax\(0, 1fr\)/, "State specimens must retain enough width to demonstrate the production three-card grid");
  assert.match(css, /@media \(max-width: 1000px\) \{\s*\.winnersGrid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/, "The required 768px viewport must use a two-column Recent Winners grid");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.winnersGrid \{[^}]*grid-auto-flow: column;[^}]*overflow-x: auto;/, "Mobile Recent Winners must use the reviewed snap-scrolling card rail");
  assert.match(recentSportsWins, /const mixedCategoryWinners = \[sportsWinners\[0\], mentionWinner, PHASE_CRYPTO_COMBO_WINNER, cultureWinner\]/, "The mixed in-context row must prioritize the Crypto combo while retaining later Culture coverage");
  assert.match(recentSportsWins, /const homeWinners = \[sportsWinners\[0\], contestWinners\[0\], PHASE_CRYPTO_COMBO_WINNER, mentionWinner, cultureWinner\]/, "Home must visibly prioritize Sports, Contest, and Crypto combo winners");
  assert.match(recentWinnersFeedContent, /winner\.kind === "contest"[\s\S]*?<ContestWinnerCard/, "The shared winner feed must render contest winners through their canonical card");
  assert.match(page, /function ContestWinnerCard[\s\S]*?contestWinnerBadge\(winner\)[\s\S]*?winnerCard__contestBadge/, "Contest winner cards must retain the canonical contest badge");
  for (const contestType of ["Roster", "Survivor", "Classic lineup", "Tweet count", "Crypto Daily"]) {
    assert.match(page, new RegExp(`contestType: "${contestType}"`), `${contestType} winners must have a supported fixture`);
  }
  assert.match(page, /survivorFormat: "nba", survivorExitDay: 6/);
  assert.match(page, /function survivorWinnerSummary[\s\S]*?Eliminated Day \$\{winner\.survivorExitDay\} · Outlasted the field[\s\S]*?Survived all 7 days/);
  assert.match(page, /winner\.contestType === "Survivor" && <small>\{survivorWinnerSummary\(winner\)\}<\/small>/);
  assert.doesNotMatch(winnerSpecimens, /contestType: "Outcast"/, "Outcast must remain excluded from Recent Winners review");
  assert.match(recentSportsWins, /\.slice\(0, visibleLimit\)/, "Every Recent winners section must cap the visible row at three cards");
  assert.doesNotMatch(recentSportsWins, /fallbackWinners/, "League-scoped winner rows must not backfill from unlaunched leagues");
  for (const gameIds of [
    ["kc-buf", "dal-den", "sf-phi"],
    ["okc-bos", "lal-nyk", "den-mil"],
    ["nyr-tor", "edm-col", "vgk-dal"],
  ]) {
    for (const gameId of gameIds) assert.match(page, new RegExp(`gameId: "${gameId}"`), `${gameId} must have a Recent winners fixture`);
  }
  assert.match(recentSportsWins, /const leagues = new Set\(games\.map\(\(game\) => game\.league\)\)/, "Scoped rows must stay filled with winners from the same launched league");
  const winnerModal = sliceBetween(page, "function WinnerEntryModal", "function RecentSportsWins");
  assert.match(winnerModal, /winnerMarketContext\(winner, game, market\)/, "Winner details must retain the descriptive market context");
  assert.doesNotMatch(winnerModal, /<p>Recent winner<\/p>/, "The modal must not repeat an all-caps Recent winner eyebrow");
  assert.match(winnerModal, /winner\.cryptoWindows[\s\S]*?Object\.entries\(window\.picks\)/, "Crypto winner modals must enumerate their timed-window picks");
  assert.match(winnerModal, /isMultiAssetCrypto[\s\S]*?cryptoWindows\.map\(\(window\) => <WinnerCryptoWindowResultRow/, "Multi-asset Crypto details must render one grouped row per time window");
  const cryptoWindowRow = sliceBetween(page, "function WinnerCryptoWindowResultRow", "function WinnerEntryModal");
  assert.match(cryptoWindowRow, /window\.label/);
  assert.match(cryptoWindowRow, /Object\.entries\(window\.picks\)/);
  assert.match(cryptoWindowRow, /asset\.toUpperCase\(\)/);
  assert.match(cryptoWindowRow, /formatCryptoChange\(window\.changePct\[asset as CryptoAssetId\]!\)/, "Multi-asset Crypto result chips must state each asset's signed settled percentage move");
  assert.doesNotMatch(cryptoWindowRow, />Won</, "Multi-asset Crypto rows must not repeat the entry-level winning state in a dedicated result column");
  assert.match(css, /\.winnerEntryModal__cryptoWindow \{[^}]*grid-template-columns: minmax\(0, 1fr\) auto;/, "Multi-asset Crypto windows must give the chip column all remaining desktop width");
  assert.match(css, /\.winnerEntryModal__cryptoWindowLabel \{ grid-column: 2; justify-self: end;/, "Desktop Crypto window timestamps must align to the right of their selection chips");
  assert.match(css, /@media \(max-width: 520px\) \{[\s\S]*?\.winnerEntryModal__cryptoWindowLabel \{ grid-column: 1; justify-self: start; \}/, "Mobile Crypto windows must retain the time-first stacked anatomy");
  assert.match(page, /CRYPTO_SETTLED_ARTWORK\[cryptoMark\]/, "Crypto result rows must resolve asset-specific artwork");
  assert.match(page, /selectionArtwork \? " winnerEntryModal__marketPick--poster"/, "Culture poster rows must opt into the larger thumbnail column");
  assert.match(css, /\.winnerEntryModal__marketMark--poster,[\s\S]*?\.winnerEntryModal__marketMark--cryptoArtwork \{ width: 36px; height: 36px; \}/, "Culture and Crypto winner thumbnails must share the larger 36px artwork treatment");
  assert.match(page, /cryptoArtwork \? " winnerEntryModal__marketPick--cryptoArtwork"/, "Crypto winner rows must opt into the larger thumbnail column");
  assert.match(page, /hasCultureArtwork = market\?\.category === "More" && Boolean\(market\.image\)/, "Binary Culture winners must opt into the same larger artwork treatment as multi-selection Culture winners");
  assert.match(css, /\.winnerEntryModal__marketPick--cultureArtwork \.detailIdentity \{ width: 36px; height: 36px; \}/, "Binary Culture winner thumbnails must match the 36px multi-selection artwork size");
  for (const asset of ["bitcoin", "ethereum", "solana"]) assert.match(page, new RegExp(`/assets/markets/crypto-price-${asset}\\.png`));
  assert.match(winnerModal, /<h2 id="winner-entry-title">Winning entry<\/h2>/, "Winner details must use one concise, domain-neutral sheet title");
  assert.doesNotMatch(winnerModal, /<h2 id="winner-entry-title">\{winner\.result\}<\/h2>/, "Winner details must not repeat the card result as the sheet title");
  assert.match(winnerModal, /cryptoPicks\.length === 0 && <div className="winnerEntryModal__context"><strong>\{context\}<\/strong><span>Result<\/span><\/div>/, "Winner modals must keep the event context and result heading together for non-Crypto entries only");
  assert.match(winnerModal, /cryptoPicks\.length === 0/, "Crypto winner sheets must omit the redundant Crypto price section header");
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal__context span \{ display: none; \}[\s\S]*?\.winnerEntryModal__settledPicks \.sportsSettledPick__result \{ grid-column: 3; grid-row: 1; align-self: center; justify-self: end; white-space: nowrap; \}/, "Mobile winner rows must keep settled results in a compact right-aligned third column");
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal__settledPicks \.sportsLivePick \{ grid-template-columns: 28px minmax\(0, 1fr\) auto; align-items: start; column-gap: 10px; padding: 12px 0; \}[\s\S]*?\.winnerEntryModal__settledPicks \.sportsLivePick > span:nth-child\(2\) \{ gap: 4px; \}/, "Mobile winner rows must keep selection copy readable beside a compact result column");
  assert.match(css, /\.winnerEntryModal__context \{ margin-top: 16px; padding-top: 20px;/, "Desktop winner details must use the tighter 16px summary-to-market gap");
  assert.match(css, /\.winnerEntryModal__context strong \{ font-weight: 500; \}/, "Winner market questions must use the lighter medium-weight hierarchy");
  assert.match(css, /\.winnerEntryModal__summary strong \{ font-family: var\(--font-brand\); font-size: 20px; font-weight: 500; line-height: 24px; \}/, "Winner summary values must use the slightly larger Steradian treatment");
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal__context \{ margin-top: 16px; padding-top: 12px; \}/, "Mobile winner details must retain their compact summary-to-market transition");
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal__summary \{ grid-template-columns: max-content max-content; column-gap: 56px; \}/, "Mobile winner summaries must group Multiplier and Payout as content-width columns with a deliberate compact gap");
  assert.match(css, /\.winnerEntryModal__settledPicks \.sportsLivePick > span:nth-child\(2\) strong \{ overflow: visible; text-overflow: clip; white-space: normal; \}/, "Mobile winner labels must wrap rather than truncate beside settled results");
  assert.match(winnerModal, /winnerEntryModal__summary[\s\S]*?<strong>\{formatMultiplier\(multiplier, 1\)\}<\/strong><small>Multiplier<\/small>[\s\S]*?<strong>\{formatWinnerCurrency\(winner\.payout\)\}<\/strong><small>Payout<\/small>/, "Winner summary metrics must lead with each value and place its label below");
  assert.match(winnerModal, /winnerEntryModal__stickyHeader[\s\S]*?winnerEntryModal__head[\s\S]*?winnerEntryModal__summary/, "Winner detail title and summary must share one sticky header");
  assert.match(css, /\.winnerEntryModal--marketDetail \.winnerEntryModal__stickyHeader \{ position: sticky; top: calc\(-1 \* var\(--space-24\)\); z-index: 2;/, "Winner detail headers must remain pinned while the result rows scroll");
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal--marketDetail \.winnerEntryModal__stickyHeader \{ top: -24px; margin: -24px -20px 0; padding: 24px 20px 0; \}/, "Mobile winner sheets must pin the handle and summary without restoring the title or X");
  assert.match(winnerModal, /document\.body\.style\.overflow = "hidden"[\s\S]*dialogRef\.current\?\.focus\(\{ preventScroll: true \}\)[\s\S]*event\.key !== "Tab"[\s\S]*getClientRects\(\)\.length > 0[\s\S]*previouslyFocused\?\.focus\(\{ preventScroll: true \}\)/, "Winner details must lock background scroll, exclude hidden controls from the focus loop, contain focus, and restore it to the opening card");
  assert.match(winnerModal, /ref=\{dialogRef\} tabIndex=\{-1\}/, "The winner dialog must provide a programmatic initial-focus target");
  assert.doesNotMatch(winnerModal, /winnerEntryModal__person/, "Winner modals must not repeat the winner profile shown on the card");
  assert.doesNotMatch(winnerModal, /winnerEntryModal__payout/, "The modal must not bury a duplicate payout block below the picks");
  assert.match(winnerModal, /winner\.selectionIds[\s\S]*?<SportsSettledPickRow/, "Sports winner modals must reuse the settled My Entries leg treatment");
  assert.match(winnerModal, /<WinnerSettledMarketPickRow[^>]+market=\{market\}/, "Non-Sports winner modals must use the current in-context settled-row treatment");
  const settledMarketPickRow = sliceBetween(page, "function WinnerSettledMarketPickRow", "function WinnerCryptoWindowResultRow");
  assert.match(settledMarketPickRow, /crypto && cryptoChange !== undefined[\s\S]*?formatCryptoChange\(cryptoChange\)/, "Single-asset Crypto Result columns must replace generic Won with the signed settled percentage move");
  assert.match(settledMarketPickRow, /market\?\.category === "Mention"[\s\S]*?"Not mentioned"[\s\S]*?"Mentioned"/, "Mention winner modal rows must report the factual Mentioned or Not mentioned result instead of generic Won");
  assert.match(page, /const FILM_POSTER_ARTWORK[\s\S]*?"North Star": "\/assets\/markets\/film-poster-north-star\.jpg"[\s\S]*?Afterlight: "\/assets\/markets\/film-poster-afterlight\.jpg"[\s\S]*?"Second City": "\/assets\/markets\/film-poster-second-city\.jpg"/, "Culture award winners must map each documented film to its own placeholder poster");
  assert.match(settledMarketPickRow, /market\?\.id === "more-awards-winners" \? FILM_POSTER_ARTWORK\[detail\][\s\S]*?src=\{selectionArtwork\}/, "Award winner modal rows must render selection-specific poster thumbnails instead of repeating the broad topic image");
  assert.doesNotMatch(winnerModal, /winnerEntryModal__picks/, "Documented winner modals must not retain the retired numbered-list treatment");
  assert.match(winnerModal, /<SportsSettledPickRow[^>]*showResultIcon=\{false\}/, "Recent winner results must not repeat success checkmarks on every leg");
  assert.match(winnerModal, /cryptoPicks\.length === 0 && <div className="winnerEntryModal__context"><strong>\{context\}<\/strong><span>Result<\/span><\/div>/, "Non-Crypto recent-winner modals must align the market context and result label on one header row");
  assert.doesNotMatch(winnerModal, /<span>Picks<\/span>/, "Recent-winner modals must not add a redundant Picks label");
  assert.doesNotMatch(winnerModal, /<span>Your picks<\/span>/, "Recent-winner modals must not present another customer's selections as the viewer's picks");
  assert.match(page, /selectionIds: \["kc-ml", "kc-over", "mahomes-275"[\s\S]*?"cook-65rush"\]/, "The nine-pick winner must retain the source selection for every leg");
  const settledPickRow = sliceBetween(page, "function SportsSettledPickRow", "function SportsSettledEntry");
  assert.match(settledPickRow, /selection\.detail/, "Detailed winner legs must show the market");
  assert.match(settledPickRow, /selection\.label/, "Detailed winner legs must show the selection");
  assert.match(settledPickRow, /settledPickValue/, "Detailed winner legs must show the result");
  assert.match(settledPickRow, /selection\.group === "spread" \? selection\.label : selection\.detail[\s\S]*selection\.group === "spread" \? selection\.detail : selection\.label/, "Spread result rows must lead with the selected team and line, then label the market as Spread");
  assert.match(settledPickRow, /stackResult[\s\S]*resultCopy\.match\(\/\^\(\\d\+/, "Recent Winners must split numeric sports results into value and unit for the desktop result column");
  assert.match(page, /showResultIcon=\{false\} stackResult/, "The Recent Winners modal must opt into the desktop numeric-result treatment");
  assert.match(css, /\.winnerEntryModal__settledPicks \.sportsSettledPick__result--stacked \{[^}]*flex-direction: column;[^}]*align-items: flex-end;/, "Stacked sports results must remain right-aligned in the Result column");
  assert.match(page, /"kc-ml": "Chiefs won 27–24"/, "Settled moneyline results must use the same short team name as the selection column");
  assert.doesNotMatch(page, /"kc-ml": "Kansas City won/, "Recent Winners must not switch from Chiefs to the city name in the result column");
  assert.match(page, /"kc-spread": "Covered spread · 27–24"/, "Settled spread results must retain the final score alongside the coverage result");
  assert.match(page, /"mahomes-275": "286 passing yds"[\s\S]*"allen-50rush": "61 rushing yds"[\s\S]*"shakir-50rec": "72 receiving yds"/, "Recent Winners must use compact yds labels for settled yardage results");
});

test("the Phase 0 universal section header keeps actions on the right at every viewport", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const foundation = sliceBetween(page, "function PhaseLobbyHeaderFoundation", "function PhaseTabFoundation");
  assert.match(page, /function SectionHeader\(/);
  assert.match(foundation, /<SectionHeader title="Recent winners" actionLabel="View leaderboard"/);
  assert.match(foundation, /<SectionHeader title="Recent winners" actionLabel="View all"/);
  assert.match(page, /<SectionHeader title="Featured topics"[^>]*actionLabel="More Culture"/);
  assert.match(page, /<SectionHeader title="Recent winners" headingId="recent-wins-title"/);
  assert.match(page, /<SectionHeader[\s\S]*?title="Community picks"[\s\S]*?trailing=/);
  assert.match(page, /<SectionHeader title="Trending markets" headingId=/);
  assert.doesNotMatch(page, /<SectionHeader title="Trending markets" description=/, "Trending markets needs no explanatory subheader");
  assert.match(page, /<SectionHeader title="Popular players" description=/);
  assert.match(page, /<SectionHeader title="On a hot streak" description=/);
  assert.doesNotMatch(page, /className="recentWins__head/, "customer sections must not fork the Phase 0 header renderer");
  assert.match(css, /\.sectionHeader \{[^}]*display: flex;[^}]*align-items: center;[^}]*justify-content: space-between;/, "title copy and destination action must be vertically centered in the shared row");
  assert.match(css, /\.sectionHeader__action \{[^}]*flex: none;[^}]*white-space: nowrap;/);
  assert.doesNotMatch(css, /\.sectionHeader__action \{[^}]*align-self: flex-end;/, "the action must not override the row's centered alignment");
  assert.doesNotMatch(css, /@media \(max-width: 720px\)[\s\S]*?\.sectionHeader \{[^}]*display: block;/);
  assert.doesNotMatch(css, /\.marketListHead \{ display: block; \}/, "legacy market headers must not stack their More action on mobile");
});

test("desktop top-nav wordmark uses the reviewed optical alignment", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.brandLogo \{[^}]*transform: translateY\(1px\);/);
  assert.match(css, /\.mobileBrandLogo \{[^}]*transform: translateY\(1px\);/);
});

test("mobile header keeps the wordmark close to the aligned menu control", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(css, /\.menuButton \{ margin-left: -10px; margin-right: 10px; \}[\s\S]*?\.mobileBrandLogo \{ transform: translate\(-4px, 1px\); \}/, "The logo should sit four pixels nearer to the mobile menu without moving the menu glyph off the page edge");
  assert.match(page, /<div className="mobileWalletAccount">[\s\S]*?<span className="mobileWalletAccount__balance" aria-label="Wallet balance">\$0\.00<\/span>[\s\S]*?<button className="avatar"/, "signed-in mobile navigation must group the wallet balance beside the avatar");
  assert.match(css, /\.mobileWalletAccount__balance \{[^}]*display: none;[^}]*font-variant-numeric: tabular-nums;/, "the wallet balance must remain hidden in the desktop action group");
  assert.match(css, /@media \(max-width: 1099px\) \{[\s\S]*?\.mobileWalletAccount \{ gap: var\(--space-12\); \}[\s\S]*?\.mobileWalletAccount__balance \{ display: inline; \}/, "the mobile wallet balance must appear next to the avatar with compact spacing");
});

test("Hot streak cards put the L5 chart in the upper-right identity row", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const streaks = sliceTopLevelFunction(page, "PlayerHotStreaks");
  const home = sliceTopLevelFunction(page, "HomeOverview");
  assert.match(streaks, /<p className="hotStreakCard__summary">\{hits\} of 5 cleared<\/p>/);
  assert.match(streaks, /<MarketButton\b/);
  assert.match(streaks, /<div className="hotStreakCard__head">[\s\S]*?<PlayerLastFive selection=\{selection\} \/>/, "The L5 trigger should sit alongside the player identity");
  assert.doesNotMatch(streaks, /L5 cleared|hotStreakCard__streak|Averaging/);
  assert.doesNotMatch(css, /\.hotStreakCard__streak|\.hotStreakCard__stat/);
  assert.match(css, /\.hotStreakCard__head > \.playerLastFive \{[^}]*margin-left: auto;/, "The L5 chart should align to the upper-right corner");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.hotStreaksRail \{[\s\S]*?grid-auto-columns: min\(82vw, 340px\);[\s\S]*?scroll-padding-inline: 16px;/, "The mobile hot-streak carousel should expose every card with a trailing content gutter");
  assert.match(home, /const launchedSportsGames = GAMES\.filter\(\(game\) => game\.league === "NFL" \|\| \(game\.league === "NHL" && demoPhase >= 18\) \|\| \(game\.league === "NBA" && demoPhase >= 19\)\);/, "Home must pass every launched league into the player rails");
  assert.match(streaks, /representedLeagues = new Set<LeagueId>\(\)/, "Hot streaks should reserve visibility for every launched league with a qualifying player");
  assert.match(css, /\.hotStreakCard__summary \{[^}]*color: var\(--color-text-secondary\);[^}]*font-size: var\(--type-desktop-default-sm-font-size\);[^}]*line-height: 20px;/);
});

test("Popular player cards defer social-proof counts while retaining the upper-right avatar signal", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const popularPlayers = sliceTopLevelFunction(page, "PopularPlayers");
  assert.match(popularPlayers, /<span className="popularPlayerCard__proof communityProof__avatars" aria-label="Community picks">/, "Popular player cards should keep social proof qualitative until counts are credible");
  assert.doesNotMatch(popularPlayers, /formatSocialCount\(backers\)|picked`/, "Popular player cards must not imply unsupported lobby pick volumes");
  assert.match(popularPlayers, /<div className="popularPlayerCard__head">[\s\S]*?popularPlayerCard__proof/, "Avatar proof should live in the card identity row");
  assert.match(css, /\.popularPlayerCard__head \{[^}]*align-items: flex-start;[^}]*justify-content: space-between;/, "Avatar proof should sit in the upper-right corner");
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]*?\.popularPlayersGrid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 12px; \}/, "Popular players should remain a two-column grid on phone");
});

test("Phase 0 owns the universal modal and bottom-sheet overlay contracts", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const cryptoDropdown = await readFile(new URL("../app/crypto/full/components/Dropdown.jsx", import.meta.url), "utf8");
  const cryptoDropdownCss = await readFile(new URL("../app/crypto/full/components/Dropdown.module.css", import.meta.url), "utf8");
  const handoff = await readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8");
  const scope = await readFile(new URL("../docs/handoff/scope-and-sequencing.md", import.meta.url), "utf8");
  const foundation = sliceBetween(page, "function PhaseOverlayFoundation", "function LobbyIntro");
  assert.match(page, /<PhaseOverlayFoundation \/>/, "the Phase 0 foundation inventory must render the shared overlay family");
  assert.match(foundation, /Universal modal[\s\S]*?role="dialog" aria-modal="true"/, "the modal specimen must use the shipping dialog semantics");
  assert.match(foundation, /className="mobileSheet phaseOverlayFoundation__sheet"[\s\S]*?Universal bottom sheet/, "the mobile specimen must use the shared bottom-sheet shell");
  assert.match(foundation, /<MobileSheetHandle onDismiss=/, "the bottom sheet must use the universal grab handle");
  assert.match(foundation, /className="dialogActions"><button type="button" className="primaryButton"/, "the modal action must use the shared desktop dialog-button geometry");
  assert.match(foundation, /phaseOverlayFoundation__choices" role="radiogroup"[\s\S]*?role="radio" aria-checked=\{sheetChoice === choice\}[\s\S]*?LibraryIcon name="Check"/, "Phase 0 must visibly document the universal single-choice sheet row");
  assert.doesNotMatch(foundation, /phaseSystemButton phaseSystemButton--primary[\s\S]*?>Done</, "overlay actions must not reuse the incomplete Phase 0 state-only swatch class");
  const universalButtonStyles = css.match(/\.primaryButton, \.secondaryButton \{[^}]+\}/)?.[0] ?? "";
  assert.match(universalButtonStyles, /font-family: var\(--font-ui\)/);
  assert.match(universalButtonStyles, /font-size: 14px/);
  assert.match(universalButtonStyles, /line-height: 20px/, "universal button labels must not inherit oversized modal typography");
  const sheetStyles = css.match(/\.phaseOverlayFoundation__sheet \{[^}]+\}/)?.[0] ?? "";
  assert.match(sheetStyles, /position: absolute/);
  assert.match(sheetStyles, /inset: auto 0 0/, "the catalogue specimen must stage the bottom sheet at the viewport bottom even when reviewed from desktop");
  assert.match(css, /\.phaseOverlayFoundation__sheet > \.sheetHandle::after/, "the staged sheet must preserve the universal visible grab handle outside the mobile media query");
  const sheet = sliceBetween(foundation, "{sheetOpen &&", "</section>\n      </div>}");
  assert.doesNotMatch(sheet, /LibraryIcon name="X"/, "bottom sheets must not add a redundant close X");
  assert.match(handoff, /## Universal overlays[\s\S]*?### Modal[\s\S]*?### Bottom sheet/);
  assert.match(handoff, /focus enters and remains contained[\s\S]*?focus returns to the launcher/);
  assert.match(handoff, /chooses exactly one value[\s\S]*?56px row[\s\S]*?Icon Library `Check` at 20px[\s\S]*?role="radiogroup"[\s\S]*?aria-checked/, "The universal bottom-sheet documentation must define selection geometry, iconography, and semantics");
  assert.match(scope, /Own modal and bottom-sheet shells as universal Phase 0 overlay components/);
  assert.match(portfolio, /sp-menu js-range-menu" role="radiogroup" aria-label="Performance range"[\s\S]*?class="on" role="radio" aria-checked="true"[\s\S]*?sp-menu-check[\s\S]*?longshot-icon-Check\.svg/, "Portfolio range sheets must use the shared trailing Check selection row");
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.sp-menu button\{min-height:56px;[\s\S]*?\.sp-menu button\.on \.sp-menu-check\{display:block\}/, "Portfolio choice sheets must use the universal mobile row height and selected-check treatment");
  assert.match(cryptoDropdown, /sheetTitle && <p[\s\S]*?role="option"[\s\S]*?aria-selected=\{selected\}[\s\S]*?selected && <IconAsset name="Check" size=\{20\}/, "Crypto asset and timeframe sheets must share the titled selected-check pattern");
  assert.doesNotMatch(cryptoDropdown, /sheetPlain/, "Mobile Crypto choice sheets must not retain a no-check exception");
  assert.match(cryptoDropdownCss, /\.sheetItem \{[\s\S]*?min-height: 56px;/, "Crypto choice rows must share the universal 56px mobile geometry");
});

test("mobile customer pages keep one universal 32px content-to-footer gap", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.page,[\s\S]*?\.homePage,[\s\S]*?\.contestsPage,[\s\S]*?\.lobbyPage \{[^}]*padding-bottom: var\(--space-32\);/, "all standard mobile page shells must end 32px before the footer");
  const finalMobilePass = css.slice(css.lastIndexOf("@media (max-width: 900px)"));
  assert.doesNotMatch(finalMobilePass, /(?:\.page|\.homePage|\.contestsPage|\.lobbyPage)[^{]*\{[^}]*padding-bottom:\s*(?:24px|120px)/, "later mobile overrides must not restore route-specific footer gaps");
});

test("winner modal close icon has no circular fill", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const headStyles = sliceBetween(css, ".winnerEntryModal__head {", ".winnerEntryModal__head h2");
  const closeStyles = sliceBetween(css, ".winnerEntryModal__close {", ".winnerEntryModal__close .libraryIcon");
  assert.match(headStyles, /align-items: center/);
  assert.match(closeStyles, /background: transparent/);
  assert.match(closeStyles, /width: 44px/);
  assert.match(closeStyles, /height: 44px/);
  assert.match(closeStyles, /place-items: center end/, "The visible X must align with the modal's right-hand result column without shrinking its touch target");
  assert.doesNotMatch(closeStyles, /border-radius/);
});

test("winner details use the shared bottom-sheet presentation on mobile", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(page, /className="winnerEntryModal winnerEntryModal--marketDetail"/);
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.winnerEntryModal--marketDetail,[\s\S]*?bottom: 0;[\s\S]*?width: 100%;[\s\S]*?border-radius: var\(--radius-24\) var\(--radius-24\) 0 0;[\s\S]*?animation: sheetIn/);
  assert.match(page, /className="winnerEntryModal winnerEntryModal--marketDetail"[\s\S]*?<MobileSheetHandle onDismiss=\{onClose\}/, "The mobile winner sheet must use the shared interactive drag handle");
  assert.match(css, /\.winnerEntryModal--marketDetail \.winnerEntryModal__head \{ display: none; \}/, "The mobile bottom sheet must omit the redundant visible title and X while retaining its labelled dialog semantics");
  assert.match(css, /\.winnerEntryModal__settledPicks \.sportsLivePick \{ grid-template-columns: 28px minmax\(0, 1fr\) auto; align-items: start; column-gap: 10px; padding: 12px 0; \}[\s\S]*?\.winnerEntryModal__settledPicks \.sportsSettledPick__result \{ grid-column: 3; grid-row: 1; align-self: center; justify-self: end; white-space: nowrap; \}[\s\S]*?\.winnerEntryModal__settledPicks \.sportsSettledPick__result--stacked \{ display: inline-flex; flex-direction: row;/, "Mobile winner rows must keep the factual result on one right-aligned line while desktop retains its stacked numeric treatment");
  assert.match(css, /\.winnerEntryModal__settledPicks \.sportsLivePick > \.slipGameMark \{ margin-top: 4px; \}/, "Mobile team marks must align with the visible top of the selection text");
  assert.match(css, /\.winnerEntryModal__settledPicks \.winnerEntryModal__marketPick \{ grid-template-columns: 28px minmax\(0, 1fr\) auto; align-items: center; \}[\s\S]*?\.winnerEntryModal__marketPick \.sportsSettledPick__result \{ grid-column: 3; grid-row: 1; justify-self: end; white-space: nowrap; \}/, "Culture, Mention, and single-asset Crypto results must stay in the right column on mobile alongside compact Sports results");
  assert.match(page, /const isMention = market\?\.category === "Mention"[\s\S]*?\{isMention\s*\? null\s*: selectionArtwork/, "Mention winner rows must not repeat the company identity already established by the market heading");
  assert.match(css, /\.winnerEntryModal__marketPick--mention \{ grid-template-columns: minmax\(0, 1fr\) auto; \}/, "Mention winner rows must reclaim the logo column while retaining a right-aligned factual result");
});

test("winner card context titles use Steradian", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const contextTitleStyles = sliceBetween(css, ".winnerCard__what strong {", ".winnerCard__what small");
  assert.match(contextTitleStyles, /font-family: var\(--font-brand\)/);
});

test("Recent Winners chips retain the compact 12px label style", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const chips = css.match(/\.winnerCard__picks em \{[^}]+\}/)?.[0] ?? "";
  assert.match(chips, /font-size: 12px/);
  assert.match(chips, /line-height: 16px/);
  assert.doesNotMatch(chips, /--type-desktop-default-sm-font-size/, "winner chips must not inherit the rejected 14px trial");
});

test("Recent Winners market titles have balanced vertical breathing room", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const market = css.match(/^\.winnerCard__what--market \{[^}]+\}/m)?.[0] ?? "";
  const topic = css.match(/^\.winnerCard__topicRow \{[^}]+\}/m)?.[0] ?? "";
  assert.match(market, /gap: 12px/);
  assert.match(topic, /gap: 12px/);
});

test("mobile matchup, winner, and Community cards keep compact horizontal structure", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.compactMatchupHeader__h2h \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto minmax\(0, 1fr\);/, "The shared matchup header must retain its compact horizontal team/time/team anatomy");
  assert.match(css, /\.winnerCard__what \{[^}]*width: 100%;[^}]*flex-direction: column;[^}]*\}\s*\.winnerCard__picks \{[^}]*width: 100%;/s, "Winner context and picks must each own the full mobile card width");
  assert.match(css, /@media \(max-width: 520px\) \{[\s\S]{0,240}\.feedCard__head \{[^}]*flex-wrap: nowrap;/, "Community identity and actions must stay in one compact header row");
});

test("shared slips give non-sports picks explicit outcome copy without an empty team column", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const slip = sliceBetween(page, "function Slip({", "function StreaksIcon");
  const copy = sliceBetween(page, "function slipLegTitle", "function TeamChip");

  assert.match(copy, /selection\.feed\?\.domain === "culture"[\s\S]*?selection\.feed\.context \?\? selection\.detail/);
  assert.match(copy, /selection\.feed\?\.domain === "mention"[\s\S]*?`“\$\{selection\.detail\}” \$\{result\}`/);
  assert.match(copy, /selection\.feed\?\.domain === "crypto"[\s\S]*?return selection\.detail/);
  assert.match(slip, /slipLeg\$\{selection\.feed \? " slipLeg--market" : ""\}/);
  assert.match(slip, /!selection\.feed && \(selection\.team \?/);
  assert.match(css, /\.slipLeg--market \{ grid-template-columns: minmax\(0, 1fr\) auto 20px; \}/);
  assert.match(css, /@media \(max-width: 720px\) and \(pointer: coarse\)[\s\S]*?\.slipLeg--market \{ grid-template-columns: minmax\(0, 1fr\) auto; \}/);
  assert.match(css, /\.slipLeg--conflict > button,[\s\S]*?\.slipLeg--suspended > button \{ right: 8px; \}/, "Ringed rows keep the visible remove affordance clear of the warning edge");
});

test("winner modal summary sits flush without a filled inset container", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const summaryStyles = sliceBetween(css, ".winnerEntryModal__summary {", ".winnerEntryModal__summary > span");
  assert.doesNotMatch(summaryStyles, /background:/);
  assert.doesNotMatch(summaryStyles, /padding:/);
  assert.doesNotMatch(summaryStyles, /border-radius:/);
});

test("winner modal event context has no hairline", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const contextStyles = sliceBetween(css, ".winnerEntryModal__context {", ".winnerEntryModal__context span");
  assert.doesNotMatch(contextStyles, /border-/);
});

test("winner modal game marks match the team bubble footprint", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.winnerEntryModal__settledPicks \.slipGameMark \{ width: 28px; height: 28px; \}/);
  assert.match(css, /\.winnerEntryModal__settledPicks \.slipGameMark \.libraryIcon \{ width: 16px; height: 16px; \}/);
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

test("portfolio follow documentation renders the shipping Portfolio composition in context", async () => {
  const [page, css, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const specimen = sliceBetween(page, "function PhasePortfolioFollowSpecimen", "function PhaseSocialConnectionsSpecimen");
  assert.match(specimen, /className="portfolioViewer phasePortfolioFollowContext"/);
  assert.match(specimen, /<PortfolioProfileFollowBar[\s\S]*?<iframe className="portfolioFrame portfolioFrame--withBar"/, "The profile bar must be reviewed above the shipping Portfolio document rather than as an isolated fragment");
  assert.match(specimen, /embed&socialHeader=1&externalSummary=1&phase=10/, "The in-context document must use the same external social-header and performance-summary contract as product");
  assert.match(page, /PORTFOLIO_DEMO_STATE_OPTIONS[\s\S]*?Empty Active[\s\S]*?Empty Resolved[\s\S]*?Empty Record/);
  assert.match(specimen, /portfolioState=\$\{portfolioState\}/);
  assert.match(specimen, /performanceEmpty=\{portfolioState === "empty-resolved" \|\| portfolioState === "empty-record"\}/, "No-history documentation states should empty the performance rail");
  assert.match(page, /performanceEmpty=\{portfolioDemoState === "empty-resolved" \|\| portfolioDemoState === "empty-record"\}/, "No-history product states should empty the performance rail");
  assert.match(page, /portfolioViewer__summary portfolioViewer__summary--empty[\s\S]*?clock-counter-clockwise\.svg[\s\S]*?No performance history yet\./, "The no-history rail should pair the canonical History icon with its neutral empty-state copy");
  assert.match(portfolio, /data-portfolio-state="empty-active"[\s\S]*?#screen-active>.portfolio-empty/);
  assert.match(portfolio, /No active entries\.<span class="portfolio-empty__self-copy"> Pick a market or enter a contest to get started\.<\/span>/);
  assert.match(portfolio, /class="portfolio-empty__actions portfolio-empty__self-action"[\s\S]*?portfolio-view-markets[\s\S]*?>View markets<[\s\S]*?portfolio-view-contests[\s\S]*?>View contests</, "Your own empty Active Portfolio should offer Markets before Contests");
  assert.match(page, /data\?\.type === "portfolio-view-markets"[\s\S]*?setPortfolioProfile\(undefined\)[\s\S]*?setActivePage\("Markets"\)/, "The Markets empty-state action should open the Markets lobby as the signed-in user");
  assert.match(portfolio, /if\(embeddedPortfolioParams\.has\('profile'\)\)document\.documentElement\.classList\.add\('portfolio-public-profile'\)/, "Public Portfolio embeds should expose visitor-specific empty-state styling");
  assert.match(portfolio, /html\.portfolio-public-profile \.portfolio-empty__self-copy,[\s\S]*?html\.portfolio-public-profile \.portfolio-empty__self-action\{display:none\}/, "Someone else's empty Portfolio should omit owner recovery copy and CTA");
  assert.match(portfolio, /\.portfolio-empty\{[^}]*background:transparent;/, "Portfolio empty states should sit directly on the page canvas without a filled card surface");
  assert.match(portfolio, /\.portfolio-empty__actions\{[^}]*display:flex;[^}]*gap:12px;[^}]*margin-top:28px/);
  assert.match(portfolio, /document\.getElementById\('catbar'\)\?\.classList\.toggle\('catbar--empty',!\[\.\.\.scr\.querySelectorAll\(':scope > \.card'\)\]\.some\(catCountable\)\)/, "The category filter should disappear when the selected Portfolio tab has no entries");
  assert.match(portfolio, /\.catbar\.catbar--empty\{display:none\}/);
  assert.match(portfolio, /No resolved entries yet\. Finished entries will appear here\./);
  assert.match(portfolio, /portfolioContentState==='empty-record'/);
  assert.match(css, /\.phaseActualComponent--portfolio-follow \.phasePortfolioFollowContext \{ height: 720px; min-height: 0; \}/);
  assert.match(css, /\.portfolioViewer__summary--empty \{[^}]*min-height: 220px;[^}]*align-items: center;[^}]*justify-content: center;/);
  assert.doesNotMatch(css, /\.phaseActualComponent--portfolio-follow \.portfolioViewer__summary \{[\s\S]*?position: static;/, "Documentation must not override the shipping summary placement");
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

  for (const phase of [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]) {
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
  assert.match(analytics, /update_action_completed/);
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

test("Recent-winners component tabs isolate the winner molecules introduced in that phase", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const preview = sliceBetween(page, "function SportsLeaguePreview", "function MixedMarketCard");
  const phaseSeven = sliceBetween(page, ": phase === 7 ? <>", ": phase === 5 ? <>");

  assert.match(preview, /featuredPrebuilt === undefined \? PREBUILTS\[league\]\?\.\[0\] : featuredPrebuilt/);
  assert.match(preview, /homeSportsGrid--no-parlay/);
  assert.match(preview, /homeSportsGrid--single-matchup/);
  assert.match(preview, /homeMatchupRail--single/);
  assert.doesNotMatch(phaseSeven, /<PhaseHomeMatchupSpecimen\b/, "Phase 7 must reuse Phase 6 matchup discovery in context instead of re-cataloging it");
  assert.match(phaseSeven, /<PhaseWinnerCardSpecimen\b/);
  assert.doesNotMatch(phaseSeven, /<SportsLeaguePreview\b/, "Components must not recreate the assembled league section");
});

test("Home component tabs isolate the shared feature molecules", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseFive = sliceBetween(page, ": phase === 5 ? <>", ": phase === 8 ? <>");

  for (const renderer of ["PhaseContestFeaturedSpecimen", "HomeDepositOffer", "HomeReferralBanner", "PhaseHomeLeaderboardSpecimen"]) assert.match(phaseFive, new RegExp(`<${renderer}\\b`));
  assert.doesNotMatch(phaseFive, /<PhaseHomeMatchupSpecimen\b/, "Phase 5 Home documentation must not leak the Phase 6 NFL module");
  assert.doesNotMatch(phaseFive, /<HomeOverview\b/, "The component page must not show the assembled Home page");
});

test("Home leaderboard preserves both contest conditions in one responsive tabbed module", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const leaderboardModule = sliceBetween(page, "function HomeLeaderboardModule", "function HomeLeaderboard(");

  assert.match(page, /HOME_LEADERBOARD_CONDITIONS/);
  assert.match(leaderboardModule, /role="tablist"/);
  assert.match(leaderboardModule, /Highest weekly PnL/);
  assert.match(leaderboardModule, /Highest weekly combo/);
  assert.match(leaderboardModule, /dataset\.columns/);
  assert.match(leaderboardModule, /dataset\.rows/);
});

test("Settings components are catalogued individually and assembled by the page", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const settingsPage = sliceBetween(page, "function SettingsPage", "// Account side panel");
  const phaseEight = sliceBetween(page, ": phase === 8 ? <>", ": phase === 3 ? <>");
  const sharedSettingsComponents = ["SettingsProfileCard", "SettingsNotificationRow", "SettingsAnonymousModeRow", "SettingsAccountField"];

  for (const component of sharedSettingsComponents) {
    assert.match(settingsPage, new RegExp(`<${component}\\b`), `SettingsPage must assemble ${component}`);
  }
  assert.doesNotMatch(phaseEight, /<SettingsPage\b/, "The Settings component page must not recreate the full destination");
  for (const label of ["Profile editor · Updated Aug 26", "Notification preference row", "Read-only account field", "Copyable account field · Updated Aug 26"]) {
    assert.match(phaseEight, new RegExp(label));
  }
  assert.doesNotMatch(phaseEight, /actualCard\("X connection states/, "X states must not be fragmented into a separate component tab");
  assert.match(phaseEight, /Profile editor · Updated Aug 26[\s\S]*?date: "Aug 26"[\s\S]*?Consolidated profile, inline handle editing, and X connection states into one section/);
  assert.match(phaseEight, /Copyable account field · Updated Aug 26[\s\S]*?date: "Aug 26"[\s\S]*?Replaced persistent copied feedback with the shared check-icon state/);
  assert.match(page, /update && <aside className="phaseComponentUpdateNote" aria-label=\{`\$\{update\.date\} component update`\}/, "dated component changes must render as an in-section change log");
  assert.match(css, /\.phaseComponentUpdateNote \{[^}]*margin-bottom: 20px;[^}]*background: var\(--color-surface-subtle\);/);

  const profileSpecimen = sliceBetween(page, "function PhaseSettingsProfileSpecimen", "function PhaseSettingsProfileContract");
  for (const state of ["default", "edited", "invalid", "saved"]) assert.match(profileSpecimen, new RegExp(`"${state}"`));
  assert.match(profileSpecimen, /aria-label="X connection state"/);
  for (const label of ["Disconnected X", "Connecting X", "Connected X"]) assert.match(profileSpecimen, new RegExp(label));
  assert.match(profileSpecimen, /"disconnected" \| "connecting" \| "connected"/);
  assert.match(profileSpecimen, /linkedXHandle=\{xState === "connected" \? "gambloor" : undefined\}/);
  assert.match(profileSpecimen, /<SettingsProfileCard[\s\S]*?\{xState !== "connected" && <div className="phaseSettingsConnectionRow"><SettingsConnectedAccountRow/, "every X state must retain the full profile panel and add the pre-link row only when needed");
  assert.match(profileSpecimen, /busy=\{xState === "connecting"\}/);
  assert.match(profileSpecimen, /aria-label="Handle editing state"/);
  assert.match(profileSpecimen, /"rest" \| "invalid" \| "valid"/);
  assert.match(profileSpecimen, /initialHandleDraft=\{handleState === "invalid" \? "ab" : handleState === "valid" \? "gambloor_picks" : undefined\}/);
  const profileContract = sliceBetween(page, "function PhaseSettingsProfileContract", "function PhaseSettingsXConnectionContract");
  assert.match(profileContract, /Updated · Aug 26/);
  assert.match(profileContract, /Enter a display name\./);
  assert.match(profileContract, /aria-invalid/);
  assert.match(profileContract, /Display-name editing, inline handle editing, and X connection are independent state axes/);
  assert.match(profileContract, /Handle · Rest/);
  assert.match(profileContract, /Handle · Invalid/);
  assert.match(profileContract, /Handle · Valid/);
  assert.match(profileContract, /Prohibited:<\/strong> a separate Change your handle dialog/);
  assert.match(profileContract, /briefly shows a Changes saved toast/);
  assert.match(profileContract, /auto-dismisses after 2\.6 seconds/);
  const connectionContract = sliceBetween(page, "function PhaseSettingsXConnectionContract", "const NOTIFICATION_STATE_TAB_LABELS");
  assert.match(connectionContract, /Updated · Aug 26/);
  for (const heading of ["Disconnected X", "Connecting X", "Connected X", "Anatomy", "Behavior", "Accessibility", "Prohibited:"]) assert.match(connectionContract, new RegExp(heading));
  assert.match(connectionContract, /Separate the two surfaces by 16px/);
  assert.match(connectionContract, /Remove the separate linked-account row and static @handle text/);
  assert.match(connectionContract, /do not expose unlink here/);
  assert.match(connectionContract, /reuses Portfolio’s dimensions, 12px radius, and 28px X asset/);
  assert.match(connectionContract, /On Settings only, use the lighter neutral surface token/);
  assert.match(connectionContract, /does not alter Portfolio’s transparent X action/);
  assert.match(css, /\.phaseSettingsConnectionRow \{ margin-top: 16px; \}/, "the documented profile and pre-link surfaces need the same 16px section gap as Settings");
  assert.match(phaseEight, /<PhaseSettingsProfileSpecimen \/>[\s\S]*?<PhaseSettingsProfileContract \/>[\s\S]*?<PhaseSettingsXConnectionContract \/>/, "profile and X documentation must remain consolidated in section 01");
  assert.doesNotMatch(page, /function PhaseSettingsConnectedAccountSpecimen/);
  assert.doesNotMatch(page, /function SettingsHandleDialog|function PhaseSettingsHandleDialogSpecimen/);
});

test("Settings explains an invalid display name", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const profileCard = sliceBetween(page, "function SettingsProfileCard", "function SettingsConnectedAccountRow");
  assert.match(profileCard, /const displayNameInvalid = !displayName\.trim\(\);/);
  assert.match(profileCard, /aria-invalid=\{displayNameInvalid\}/);
  assert.match(profileCard, /aria-describedby=\{displayNameInvalid \? "settings-display-name-error" : undefined\}/);
  assert.match(profileCard, /id="settings-display-name-error" role="alert">Enter a display name\.<\/small>/);
  assert.match(css, /\.settingsField > input\[aria-invalid="true"\] \{[^}]*var\(--color-error-content\)/);
  assert.match(css, /\.settingsFieldError \{[^}]*color: var\(--color-error-content\)/);
});

test("Settings uses transient feedback toasts for saves and copied addresses", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const toast = sliceBetween(page, "function FeedbackToast", "function SettingsProfileCard");
  const profileCard = sliceBetween(page, "function SettingsProfileCard", "function SettingsConnectedAccountRow");
  const accountField = sliceBetween(page, "function SettingsAccountField", "function SettingsPage");
  assert.match(toast, /duration = 2600/);
  assert.match(toast, /window\.setTimeout\(\(\) => \{ setVisible\(false\); onDoneRef\.current\?\.\(\); \}, duration\)/);
  assert.match(toast, /role="status" aria-live="polite" aria-atomic="true">\{message\}/);
  assert.match(profileCard, /\{saved && <FeedbackToast message="Changes saved" \/>\}/);
  assert.match(accountField, /\{copied && <FeedbackToast message="Wallet address copied" \/>\}/);
  assert.doesNotMatch(profileCard, /settingsStatus|\{saved \? "Changes saved"/);
  assert.match(css, /\.feedbackToast \{[^}]*padding: 8px 16px;[^}]*position: fixed;[^}]*bottom: max\(36px, env\(safe-area-inset-bottom\)\);[^}]*border-radius: var\(--radius-pill\);/);
});

test("Phase 0 owns the Aug 26 universal toast contract", async () => {
  const [page, css, index, handoff] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8"),
  ]);
  const foundation = sliceBetween(page, "function PhaseToastFoundation", "function LobbyIntro");
  const toast = sliceBetween(page, "function FeedbackToast", "function SettingsProfileCard");
  assert.match(page, /\["Toasts", "#foundation-toasts"\]/);
  assert.match(page, /<PhaseToastFoundation \/>/);
  assert.match(foundation, /in-app share and share-image prototypes on Aug 26/);
  assert.match(foundation, /Fixed · centered · 36px from bottom/);
  assert.match(foundation, /200ms entrance/);
  assert.match(foundation, /2\.6 seconds/);
  assert.match(foundation, /Starting another toast replaces the current message[\s\S]*?never stack multiple toasts/);
  assert.match(foundation, /Image copied\. Paste it into your post/);
  assert.match(toast, /duration = 2600/);
  assert.match(toast, /aria-live="polite" aria-atomic="true"/);
  assert.match(css, /\.feedbackToast \{[^}]*max-width: calc\(100vw - 32px\);[^}]*padding: 8px 16px;[^}]*font-size: 14px;[^}]*font-weight: 500;[^}]*line-height: 20px;[^}]*animation: feedbackToastIn 200ms/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.feedbackToast \{ animation: none; \}/);
  assert.match(index, /\| 0 \| Toasts · New Aug 26 \| `PhaseToastFoundation` \| `FeedbackToast`/);
  assert.match(handoff, /## Universal toasts · New Aug 26[\s\S]*?A new toast replaces the visible message and restarts the dwell timer/);
});

test("Settings moves the linked X state beside the avatar", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const settingsPage = sliceBetween(page, "function SettingsPage", "// Account side panel");
  const profileSection = sliceBetween(settingsPage, 'aria-labelledby="settings-profile-title"', 'aria-labelledby="settings-notifications-title"');
  const accountSection = sliceBetween(settingsPage, 'aria-labelledby="settings-account-details-title"', "</section>\n\n    </div>");

  assert.match(profileSection, /<SettingsProfileCard[^>]*linkedXHandle=\{xAccount\?\.handle\}[\s\S]*?<SettingsConnectedAccountRow\b/, "the profile card must receive linked-X identity while the row remains available for disconnected users");
  assert.doesNotMatch(accountSection, /<SettingsConnectedAccountRow\b/, "Account details should only contain account readouts");
  const profileCard = sliceBetween(page, "function SettingsProfileCard", "function SettingsConnectedAccountRow");
  const connectedRow = sliceBetween(page, "function SettingsConnectedAccountRow", "// Push permission is one-way");
  assert.match(profileCard, /className="settingsProfileIdentity"[\s\S]*?className="settingsAvatar"[\s\S]*?className="settingsLinkedXButton"[\s\S]*?aria-label=\{`Open @\$\{linkedXHandle\.replace[\s\S]*?<SettingsXMark \/>/, "linked X must use the shared unframed X mark inside an accessible target beside the avatar");
  assert.match(connectedRow, /if \(connected\) return null;/, "the connected state must remove the separate account row");
  assert.doesNotMatch(connectedRow, /Linked X account|settingsStaticText/, "the connected state must not retain static linked-account text");
  assert.match(css, /\.settingsLinkedXButton \{[^}]*width: 44px;[^}]*height: 44px;[^}]*background: transparent;/, "the Settings linked-X action must retain a 44px accessible target");
  assert.match(css, /\.settingsLinkedXButton::before \{[^}]*inset: 4px;[^}]*border-radius: var\(--radius-8\);[^}]*background: var\(--color-surface-subtle\);/, "the visible Settings X surface must be 36px inside the larger hit target");
  assert.match(css, /\.settingsLinkedXButton:hover::before, \.settingsLinkedXButton:focus-visible::before \{ background: var\(--color-surface-inset\); \}/);
  assert.match(css, /\.settingsLinkedXButton svg \{[^}]*width: 18px;[^}]*height: 18px;[^}]*opacity: \.72;/, "the linked-X mark must remain compact without nesting the framed Portfolio asset inside the button surface");
});

test("Mention and culture phases catalogue molecules instead of recreating destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 12 ? <>");
  const phaseFour = sliceBetween(page, ": phase === 4 ? <>", ": phase === 11 ? <>");
  const collection = sliceBetween(page, "function MarketCollectionLobby", "function buildOddsHistory");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEntriesPanel");

  for (const branch of [phaseThree, phaseFour]) {
    assert.doesNotMatch(branch, /<MarketCollectionLobby\b|<GenericMarketDetail\b/, "Component phases must not render full market destinations");
    for (const component of branch === phaseThree ? ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseSlipSpecimen"] : ["PhaseMarketCardSpecimen"]) {
      assert.match(branch, new RegExp(`<${component}\\b`));
    }
  }
  assert.match(collection, /<MentionMarketCard\b/);
  assert.match(collection, /<CollectionMarketCard\b/);
  assert.match(collection, /isSingleMarket \? " collectionGrid--single collectionGrid--oneMarket"/, "single-card Mention and Culture lobbies must expand across the full collection width");
  assert.match(css, /\.collectionGrid--single \{[^}]*grid-template-columns: minmax\(0, 1fr\);/, "single-card lobbies must use the full collection width");
  assert.match(css, /\.collectionGrid--oneMarket \.mentionCollectionCard,[\s\S]*?\.collectionGrid--oneMarket \.collectionCard \{[^}]*min-height: 0;[^}]*height: auto;/, "single-market cards must hug their content");
  assert.match(css, /\.collectionGrid--oneMarket \.mentionCollectionCard__options,[\s\S]*?\.collectionGrid--oneMarket \.collectionContractActions \{ margin-top: 12px; \}/, "single-market Mentions and Culture cards must keep a compact outcome handoff");
  assert.match(css, /\.collectionGrid--oneMarket \.mentionCollectionCard__top \.detailIdentity,[\s\S]*?\.collectionGrid--oneMarket \.collectionCard__head \.detailIdentity \{[^}]*width: 72px;[^}]*height: 72px;/, "single-market cards must enlarge the event identity on wider viewports");
  assert.match(css, /\.collectionGrid--oneMarket \.mentionCollectionCard__copy > strong,[\s\S]*?\.collectionGrid--oneMarket \.collectionCard__copy > strong \{[^}]*font-size: 20px;/, "single-market cards must enlarge the event heading on wider viewports");
  assert.match(collection, /markets\.length === 2 \? " collectionGrid--twoCards"/, "two-card lobbies must expand across the full collection width");
  assert.match(css, /\.collectionGrid--twoCards \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/, "two-card lobbies must use two equal full-width columns");
  assert.match(css, /@media \(min-width: 601px\) and \(max-width: 900px\) \{\s*\.collectionGrid:not\(\.collectionGrid--single\)/, "tablet layout must preserve a single card's full-width span");
  for (const component of ["MarketDetailHeader", "MarketContractRow", "MarketInfoPanel", "RelatedMarketRow"]) {
    assert.match(detail, new RegExp(`<${component}\\b`), `GenericMarketDetail must assemble ${component}`);
  }
  assert.match(phaseThree, /Single-market Earnings lobby card[\s\S]*?<PhaseMarketCardSpecimen section="mentions" variant="multi" singleMarket/);
  assert.match(phaseFour, /Single-market Culture lobby card[\s\S]*?<PhaseMarketCardSpecimen section="more" variant="single" singleMarket/);

  const marketLifecycleSets = sliceBetween(page, "const MARKET_HEADER_LIFECYCLES", "function phaseMarketFor");
  const headerSpecimen = sliceBetween(page, "function PhaseMarketHeaderSpecimen", "function PhaseMarketChartSpecimen");
  const outcomeSpecimen = sliceBetween(page, "function PhaseMarketContractRowSpecimen", "function PhaseMarketInfoSpecimen");
  const ticketSpecimen = sliceBetween(page, "function PhaseSlipSpecimen", "function PhaseSearchRowsSpecimen");
  assert.match(headerSpecimen, /MARKET_HEADER_LIFECYCLES\[section\]\.map/, "Market headers must use their category-specific lifecycle set");
  assert.match(outcomeSpecimen, /MARKET_OUTCOME_LIFECYCLES\[section\]\.map/, "Market outcomes must use their category-specific lifecycle set");
  assert.match(marketLifecycleSets, /mentions: \["scheduled", "live", "resolved"\]/, "the earnings header should expose the three distinct visual moments only");
  assert.match(marketLifecycleSets, /const MARKET_HEADER_LIFECYCLE_LABELS:[\s\S]*?scheduled: "Pre-call"[\s\S]*?live: "Live"[\s\S]*?resolved: "Post-call"/, "the header's visual lifecycle labels should be explicit");
  assert.match(marketLifecycleSets, /const MARKET_OUTCOME_LIFECYCLES:[\s\S]*?mentions: \["scheduled", "live", "closed", "resolved"\]/, "the outcome row must retain the complete product lifecycle");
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

/* The component index drifted for two days without anything noticing: it listed
   the documented card count against the code and named three specimen symbols
   that do not exist. This asserts the doc against the source it documents. */
test("the component index and built specimen lists stay reconciled across every phase", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");

  /* Two shapes in the source: the sports phase writes its cards out longhand
     with a <strong> title, the others go through the actualCard() helper. */
  const cardTitles = (source) =>
    [...source.replace(/<p className="phaseComponentUpdate">[\s\S]*?<\/p>/g, "").matchAll(/<strong>([^<]+)<\/strong>|actualCard\("([^"]+)"/g)]
      .map((match) => (match[1] ?? match[2]).replaceAll("&amp;", "&"));

  const codeCards = {
    0: ["Foundations inventory", "Universal section header", "Tabs", "Overlays", "Toasts · New Aug 26", "Chat composer · Updated Aug 27"],
    1: cardTitles(sliceBetween(page, "phase === 1 ? <>", "</>")),
    2: cardTitles(sliceBetween(page, "phase === 2 ? <>", "</>")),
    3: cardTitles(sliceBetween(page, ": phase === 3 ? <>", ": phase === 12 ? <>")),
    4: cardTitles(sliceBetween(page, ": phase === 4 ? <>", ": phase === 11 ? <>")),
    5: cardTitles(sliceBetween(page, ": phase === 5 ? <>", ": phase === 8 ? <>")),
    6: cardTitles(sliceBetween(page, "const nflComponents", "const leagueDeltaComponents")),
    7: [...cardTitles(sliceBetween(page, ": phase === 7 ? <>", ": phase === 5 ? <>")), "Analytics & metrics"],
    8: cardTitles(sliceBetween(page, ": phase === 8 ? <>", ": phase === 9 ? <>")),
    9: cardTitles(sliceBetween(page, ": phase === 9 ? <>", ": phase === 10 ? <>")),
    11: cardTitles(sliceBetween(page, ": phase === 11 ? <>", ": phase === 14 ? <>")),
    12: cardTitles(sliceBetween(page, ": phase === 12 ? <>", ": phase === 13 ? <>")),
    13: [...cardTitles(sliceBetween(page, ": phase === 13 ? <>", ": phase === 4 ? <>")), "Handoff readiness"],
    14: cardTitles(sliceBetween(page, ": phase === 14 ? <>", ": phase === 16 ? <>")),
    15: cardTitles(sliceBetween(page, ": phase === 15 ? <>", ": phase === 20 ? <>")),
    16: cardTitles(sliceBetween(page, ": phase === 16 ? <>", ": phase === 15 ? <>")),
    17: cardTitles(sliceBetween(page, ": phase === 17 ? <>", ": phase === 22 ? <>")),
    18: cardTitles(sliceBetween(page, "const leagueDeltaComponents", "const actualCard")).map((title) => title.replace("{leagueName}", "NHL")),
    19: cardTitles(sliceBetween(page, "const leagueDeltaComponents", "const actualCard")).map((title) => title.replace("{leagueName}", "NBA")),
    20: cardTitles(sliceBetween(page, ": phase === 20 ? <>", ": phase === 21 ? <>")),
    21: cardTitles(sliceBetween(page, ": phase === 21 ? <>", ": phase === 17 ? <>")),
    22: cardTitles(sliceBetween(page, ": phase === 22 ? <>", ": null;")),
  };

  const groupedIndexPhases = new Set([9, 11, 12, 15, 18, 19, 20]);
  for (const [phase, cards] of Object.entries(codeCards)) {
    assert.ok(cards.length > 0, `Phase ${phase} must expose at least one component card`);
    if (groupedIndexPhases.has(Number(phase))) continue;
    const rows = [...index.matchAll(new RegExp(`^\\| ${phase} \\| ([^|]+)\\|`, "gm"))].map((match) => match[1].trim());
    assert.deepEqual(rows, cards, `Phase ${phase} component-index rows must match the cards the Components tab renders`);
  }

  const expectedGroupedSourceCards = {
    9: ["Transaction history contract", "Type filter", "Ledger row", "Date group", "Transaction details", "Empty state • guidance", "Loading state", "Error recovery"],
    15: ["Search input states", "Search overlay anatomy", "Recent search history", "League result", "Game and event result", "Market and contest result states", "Topic result", "Topic chips and icons", "Keyboard navigation", "Search empty-state recovery", "Search entity coverage"],
    20: ["Search input • predictive completion", "Team result states", "Player result states", "Profile result states", "Market concept result", "Dynamic recent search", "Unavailable search recovery", "Player identity and injury status", "Player next-matchup summary", "Player available-props panel", "Aggregate results summary", "Aggregate matchup group", "Aggregate results empty state", "Search entity coverage"],
  };
  for (const [phase, cards] of Object.entries(expectedGroupedSourceCards)) {
    assert.deepEqual(codeCards[phase], cards, `Phase ${phase} grouped index must still describe the complete Components inventory`);
  }

  const leagueDelta = sliceBetween(page, "const leagueDeltaComponents", "const actualCard");
  for (const suffix of ["matchup card", "market card", "player prop and L5", "lineups and injuries", "scoreboard states", "slip states", "live and settled entry states"]) {
    assert.match(leagueDelta, new RegExp(`<strong>\\{leagueName\\} ${suffix.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}<\\/strong>`), `NHL and NBA component pages must retain the ${suffix}`);
  }
  const expectedGroupedIndexRows = {
    9: ["Transaction history contract", "Type filter", "Ledger row", "Date group", "Transaction details", "Empty state • guidance", "Loading state", "Error recovery"],
    11: ["Live-market ticker default and maximum", "MVP eligibility, behavior, and hidden state"],
    12: ["Portfolio profile follow control", "Social connections dialog", "Community pick card", "New follower notification", "Landing catch-up summary"],
    15: ["Search input states and overlay anatomy", "Four-item recent history and deduped suggestions", "Representative league, event, topic, lifecycle, and alias rows", "Topic chips and icons", "Keyboard interaction and empty recovery", "Complete search coverage audit"],
    18: ["NHL matchup, market, prop/L5, lineups, and scoreboard scenarios", "NHL slip integration", "NHL live and settled entry states"],
    19: ["NBA matchup, market, prop/L5, lineups, and scoreboard scenarios", "NBA slip integration", "NBA live and settled entry states"],
    20: ["Search input • predictive completion", "Team, player, profile, and advanced recovery rows", "Representative market concept and dynamic recents", "Player identity and injury status", "Player next-matchup summary", "Player available-props panel", "Aggregate results summary", "Aggregate matchup group", "Aggregate results empty state", "Cumulative search coverage audit"],
  };
  for (const [phase, expectedRows] of Object.entries(expectedGroupedIndexRows)) {
    const rows = [...index.matchAll(new RegExp(`^\\| ${phase} \\| ([^|]+)\\|`, "gm"))].map((match) => match[1].trim());
    assert.deepEqual(rows, expectedRows, `Phase ${phase} must retain its complete grouped component-index evidence`);
  }

  // Every concrete specimen wrapper cited by the all-phase index has to exist.
  const cited = [...index.matchAll(/^\| ([0-9]+|2–14) \| [^|]+\| `([^`]+)`/gm)]
    .filter((match) => match[1] !== "10")
    .flatMap((match) => match[2].split(/`,\s*`|\s+plus\s+/))
    .map((symbol) => symbol.trim())
    .filter((symbol) => /^[A-Z][A-Za-z0-9]+$/.test(symbol));
  assert.ok(cited.length > 30, "expected the index to cite specimen symbols across all phases");
  for (const symbol of new Set(cited)) {
    assert.match(page, new RegExp(`function ${symbol}\\b|const ${symbol}\\b|import ${symbol} from`), `${symbol} is cited by component-index.md but does not exist`);
  }
});

test("Phase 3 launches multi-term earnings calls and their Portfolio lifecycle only", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const phaseThree = sliceBetween(page, ": phase === 3 ? <>", ": phase === 12 ? <>");
  const confirmedTerms = sliceTopLevelFunction(page, "useMentionSaidTerms");

  // A slate, not a single call: the lobby is a heading above one card without it.
  for (const ticker of ["NBIS", "DDOG", "CEG", "COP", "PH"]) {
    assert.match(page, new RegExp(`identity: \\{ symbol: "${ticker}"`), `${ticker} earnings market missing`);
  }
  assert.match(page, /const EARNINGS_CALL_EVENTS = \{[\s\S]*?nebius: \{ company: "Nebius", period: "Q2 2026", scheduled: "Aug 12 • 8am" \}/);
  assert.match(page, /const earningsCallTitle = \(event: EarningsCallEvent, trackedTerm\?: string\)/);
  assert.match(page, /title: earningsCallTitle\(EARNINGS_CALL_EVENTS\.nebius\)/);
  assert.match(page, /meta: earningsCallSubhead\(EARNINGS_CALL_EVENTS\.nebius\)/);
  assert.match(page, /closes: earningsCallSubhead\(EARNINGS_CALL_EVENTS\.nebius\)/);
  assert.doesNotMatch(page, /say during its Q2(?: 2026)? earnings call/);
  assert.doesNotMatch(page, /meta: "Nebius Q2 2026 • Aug 12 • 8am"/);

  // Launch is one coherent shape: a company call with several word/phrase
  // outcomes. Standalone cards wait for Phase 4; count thresholds are unsupported.
  assert.match(page, /id: "earnings-datadog-terms"/);
  assert.doesNotMatch(phaseThree, /Single-term mention card|Binary odds chart|variant="single"/);
  assert.match(phaseThree, /Earnings market card/);
  assert.match(phaseThree, /Embedded live audio/);
  assert.match(phaseThree, /<PhaseMentionLiveAudioSpecimen\b/);
  assert.match(phaseThree, /Earnings Portfolio card/);
  assert.match(phaseThree, /Earnings Portfolio detail/);
  const mentionHeaderLifecycles = sliceBetween(page, 'mentions: ["scheduled", "live", "resolved"]', 'more: [');
  assert.doesNotMatch(mentionHeaderLifecycles, /suspended/, "an earnings-call header must not expose Suspended as a lifecycle");
  assert.doesNotMatch(mentionHeaderLifecycles, /closed/, "Closed and Resolved share one completed header anatomy and should not be duplicate header controls");
  assert.match(page, /scheduled: "Pre-call"[\s\S]*?live: "Live"[\s\S]*?resolved: "Post-call"/, "the header specimen must label its three visual review moments clearly");
  assert.match(page, /const MARKET_OUTCOME_LIFECYCLES:[\s\S]*?mentions: \["scheduled", "live", "closed", "resolved"\]/, "an earnings outcome row must use the same real call lifecycle");
  assert.match(page, /MARKET_HEADER_LIFECYCLES\[section\]\.map/, "the header specimen must use its category-specific lifecycle set");
  for (const id of ["earnings-conoco-buyback", "earnings-parker-tariff"]) {
    const market = sliceBetween(page, `id: "${id}"`, "resolutionSource");
    assert.match(market, /minPhase: 4/, `${id} must wait for the wider Mention taxonomy`);
  }
  assert.match(portfolio, /data-panel="ulta"[^>]*data-min-phase="3"/);
  assert.match(portfolio, /data-panel="ulta-won"[^>]*data-min-phase="3"/);
  assert.match(portfolio, /data-panel="ulta-lost"[^>]*data-min-phase="3"[^>]*data-doc-only/);
  assert.match(portfolio, /data-panel="ulta-void"[^>]*data-min-phase="3"[^>]*data-doc-only/);
  assert.match(portfolio, /'ulta-won':\{ kind:'resolved'/);
  assert.match(portfolio, /'ulta-lost':\{ kind:'resolved'/);
  assert.match(portfolio, /'ulta-void':\{ kind:'resolved'/);
  assert.match(page, /\[3, 4, 6, 8, 11\]\.includes\(phase\)/, "Owning market phases must expose the Markets / Portfolio switch");

  // The wider mention category is deferred, and the gate is honoured everywhere
  // a market can be reached - related markets was the site filtering on category alone.
  assert.doesNotMatch(page, /mention-fed-inflation|fed-inflation-10/, "unsupported count-threshold inventory must not exist in discovery, Search, or detail fixtures");
  const mayorMarket = sliceBetween(page, 'id: "mention-mayor-transit"', "resolutionSource");
  assert.match(mayorMarket, /minPhase: 4/);
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEntriesPanel");
  assert.match(detail, /const related = [\s\S]{0,160}marketAvailable\(item, demoPhase\)/);
  assert.match(detail, /const showMarketChart = \(!isResolvedMarket \|\| isCultureMarket\) && \(market\.category !== "Mention" \|\| market\.lifecycle === "scheduled" \|\| market\.lifecycle === undefined\)/, "earnings probability charts stay limited to Scheduled while resolved Culture retains its settled history");
  assert.match(detail, /isLiveMention[\s\S]*?<MentionLiveAudio \/>[\s\S]*?: showMarketChart[\s\S]*?: null/, "live calls use embedded audio while closed and resolved calls omit the probability chart");
  assert.match(page, /market\.category === "Mention" && lifecycle === "closed"[\s\S]{0,500}mentionClosedPhraseResult\(market, contract\)/, "closed Mention rows must retain confirmed positive and negative facts while reviewing only unresolved phrases");
  assert.match(page, /useMentionSaidTerms\(market, isLiveMention, isClosedMention\)/, "closed calls must retain the facts confirmed during live play");
  assert.match(confirmedTerms, /filter\(\(contract\) => mentionSettledSide\(contract\) === "yes"\)/, "only phrases actually heard live should be confirmed before final review");
  assert.match(confirmedTerms, /mentionClosedPhraseResult\(market, contract\) === "Mentioned"/, "the ended-call confirmed set must leave its explicitly uncertified phrase under review");
  assert.match(confirmedTerms, /completed \? closedOrder : active \? order\.slice\(0, liveState\.count\) : \[\]/, "closing the call must preserve confirmed phrases instead of resetting them");
  assert.match(detail, /confirmedMentionIds=\{saidTerms\}/, "the same confirmed facts must drive the entry rail");
  assert.match(page, /Undecided entries remain active until their remaining results are confirmed\./, "closed chat must acknowledge entries that have already settled from live facts");
  assert.match(page, /was not mentioned by the end of the call\./, "closed chat must include a confirmed negative example");
  assert.match(page, /demoMentionEntries\(displayedDetailMarket, mentionEntryDemoState\)/, "closed in-context entries must receive the displayed lifecycle and its retained phrase facts");
  assert.match(page, /submittedMarketEntries\.length === 0 \|\| \(demoPhase === 3 && mentionDemoCallState !== "scheduled"\)/, "the Phase 3 review control must own non-scheduled Mention entry rails, even when a prior submission exists");
  assert.match(page, /submittedMarketEntries\.length === 0[\s\S]{0,180}\? demoMentionEntries\(displayedDetailMarket, mentionEntryDemoState\)/, "Multiple must replace a prior real submission with the selected demo fixture");
  const mentionEntries = sliceTopLevelFunction(page, "demoMentionEntries");
  assert.match(mentionEntries, /return \[entry\("single", \[first\], 25\), entry\("combo", \[second, unresolved\], 10\)\];/, "Multiple must render two distinct Mention entries");
  assert.match(page, /market\.category === "Mention" && lifecycle === "resolved"[\s\S]{0,500}"Mentioned" : "Not mentioned"/, "resolved Mention rows must report the factual phrase result rather than render offer controls");
  assert.match(page, /function mentionPhraseFact\(contract: BinaryContract\): MentionPhraseResult \{[\s\S]{0,120}mentionSettledSide\(contract\) === "yes" \? "Mentioned" : "Not mentioned"/, "entry legs must report the phrase result separately from the entry win/loss");

  // The build milestone is specific while the product destination stays concise.
  assert.match(page, /\{ id: 3, name: "Earnings mentions"/);
  assert.match(page, /const mentionSectionLabel = \(\) => "Mentions"/);

  // Cut 2026-08-06: schedule, its fixtures, its demo control and its specimen.
  assert.doesNotMatch(page, /EARNINGS_SCHEDULE/);
  assert.doesNotMatch(page, /demo-earnings-schedule/);
  assert.doesNotMatch(phaseThree, /PhaseEarningsScheduleSpecimen/);
});

test("live Mention audio center-aligns its metadata and uses a calm status blink", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const audio = sliceBetween(page, "function MentionLiveAudio", "const MENTION_SAID_TICK_MS");

  assert.doesNotMatch(audio, /Timer\.svg|Stopwatch/);
  assert.match(audio, /className="mentionLiveAudio__meta">/);
  assert.match(audio, /className="detailLiveStatus"><i aria-hidden="true" \/>Live<\/span>/);
  assert.doesNotMatch(audio, />Live call<\/span>/);
  assert.match(audio, /className="mentionLiveAudio__elapsed" aria-label=\{`Call running for \$\{elapsed\}`\}>\{elapsed\}<\/span>/);
  assert.match(css, /\.mentionLiveAudio__meta \{[^}]*display: inline-flex;[^}]*align-items: center;[^}]*\}/);
  assert.match(css, /\.mentionLiveAudio__copy \{[^}]*height: 20px;[^}]*display: inline-flex;[^}]*align-items: center;[^}]*line-height: 20px;/);
  assert.match(css, /\.mentionLiveAudio__elapsed \{[^}]*height: 20px;[^}]*display: inline-flex;[^}]*align-items: center;[^}]*line-height: 20px;/);
  assert.match(css, /\.detailLiveStatus > i \{[^}]*animation: detail-live-blink 2\.4s ease-in-out infinite;[^}]*\}/);
  assert.doesNotMatch(css, /detail-live-pulse|\.detailLiveStatus > i::after/);
  assert.match(css, /\.mentionLiveAudio__toggle \{[^}]*margin-left: auto;/);
  assert.match(css, /\.mentionWaveform > i \{[^}]*background: var\(--color-audio-waveform\);/);
  assert.match(audio, /Waveform: --color-audio-waveform/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.mentionLiveAudio \{[\s\S]*?display: grid;[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto;[\s\S]*?"waveform waveform";/);
  assert.match(css, /\.mentionLiveAudio__meta \{ grid-area: meta; gap: 12px; \}/);
  assert.match(css, /\.mentionLiveAudio__toggle \{ grid-area: toggle; margin-left: 0; \}/);
  assert.match(css, /\.mentionWaveform \{ grid-area: waveform; width: 100%; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.detailLiveStatus > i \{ animation: none; opacity: 1; \}/);
});

test("the combined Markets lobby keeps Mention discovery concise and leaves overflow to the Mentions lobby", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const allMarkets = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");

  for (const state of ["none", "one", "two", "overflow"]) assert.match(page, new RegExp(`id: "${state}"`));
  assert.match(allMarkets, /DETAIL_MARKETS\.filter\(\(market\) => market\.category === "Mention" && marketAvailable\(market, demoPhase\)\)/);
  assert.doesNotMatch(allMarkets, /MIXED_MARKETS\.filter\(\(market\) => market\.category === "Mention"\)/);
  assert.match(allMarkets, /const railMentionMarkets = availableMentionMarkets\.slice\(0, 2\);/);
  assert.match(allMarkets, /railMentionMarkets\.map\(\(market\) => <MentionMarketCard/);
  assert.match(allMarkets, /breadthHero--withMentions/);
  assert.match(allMarkets, /breadthHero--cryptoOnly/);
  assert.doesNotMatch(allMarkets, /More mention markets/);
  assert.doesNotMatch(allMarkets, /Predict what companies will say on upcoming earnings calls\./);
  assert.doesNotMatch(allMarkets, /overflowMentionMarkets/);
  assert.match(allMarkets, /const featuredMixedMarkets = MIXED_MARKETS\.filter[\s\S]*?\.slice\(0, 3\);/);
  assert.match(allMarkets, /<SectionHeader title="Featured topics" headingId="featured-topics-title" actionLabel="More Culture" onAction=\{onOpenCulture\}/);
  assert.match(page, /onOpenCulture=\{\(\) => selectMarketSection\("more"\)\}/, "The Featured topics link must open the Culture collection");
  assert.doesNotMatch(allMarkets, />Browse markets<\/h2>/);
  assert.match(controls, /demo-phase-five-mentions/);
  assert.match(page, /type PhaseFiveMentionState = "none" \| "one" \| "two" \| "overflow";/);
  assert.match(page, /\{ id: "two", label: "2", count: 2, summary: "Two Mention markets are available\." \}/);
  assert.match(page, /\{ id: "overflow", label: "3", count: 3, summary: "Three Mention markets are available\." \}/);
  assert.match(css, /\.breadthHero--cryptoOnly \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.liveMentionRail--two \{ grid-template-rows: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(css, /\.liveMentionRail--two \.mentionCollectionCard \{ min-height: 0; height: 100%; \}/);
});

test("the Culture lobby demo control exposes every supported visible-card count", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const phaseSelection = sliceBetween(page, "const selectDemoPhase =", "const selectDemoSection =");
  const phaseFourSelection = sliceBetween(phaseSelection, "else if (nextPhase === 4)", "else if (nextPhase === 5)");
  const openDetailMarket = sliceBetween(page, "const openDetailMarket", "const openSportsDetail");

  assert.match(page, /type CultureMarketCount = 0 \| 1 \| 2 \| 3 \| 4 \| 5;/);
  assert.match(page, /const CULTURE_MARKET_COUNTS:[\s\S]*?count: 0[\s\S]*?count: 1[\s\S]*?count: 2[\s\S]*?count: 3[\s\S]*?count: 4[\s\S]*?count: 5/);
  assert.match(page, /useState<CultureMarketCount>\(5\)/, "the shipping Culture lobby should default to all five markets");
  assert.match(page, /const cultureMarketsAvailable = demoPhase >= 4 && cultureMarketCount > 0;/, "Culture navigation must require at least one open market");
  assert.match(page, /market\.category === "More"\)\.slice\(0, cultureMarketCount\)/, "the review control must limit only the rendered Culture collection");
  assert.match(phaseFourSelection, /setActivePage\("Markets"\);\s*setMarketSection\(cultureMarketCount > 0 \? "more" : availableMentionCount > 0 \? "mentions" : "crypto"\);/, "selecting Phase 4 should land on Culture only when inventory exists");
  assert.doesNotMatch(phaseFourSelection, /openDetailMarket|more-bieber-baby|category === "More"/, "the Phase 4 selector should not open a specific Culture event");
  assert.match(page, /if \(!cultureMarketsAvailable && marketSection === "more"\)[\s\S]{0,240}setMarketSection\(demoPhase >= 6 \? "sports" : mentionMarketsAvailable \? "mentions" : "crypto"\)/, "an emptied Culture lobby must return to the next valid destination");
  assert.match(page, /if \(section === "more" && !cultureMarketsAvailable\) return;/, "direct Culture navigation must share the inventory gate");
  assert.match(openDetailMarket, /if \(!marketAvailable\(market, demoPhase\)\) return;/, "Culture detail routes must retain the phase-launch gate");
  assert.doesNotMatch(openDetailMarket, /cultureMarketsAvailable/, "Searchable historical detail must not disappear just because the open Culture lobby inventory is zero");
  assert.match(page, /\.\.\.\(cultureMarketsAvailable\s*\? \[\{\s*label: demoPhase >= 6 \? "Culture" : "Culture markets"/, "the mobile drawer must omit Culture when its inventory is empty and shorten its label only after the accordion gate");
  assert.match(controls, /section === "context" && phase >= 4 && phase <= 5/, "Culture inventory controls should remain available on its launch phase and the Home phase that consumes the gate");
  assert.match(controls, /Available Culture markets/);
  assert.match(controls, /id="demo-culture-market-count"/);
  assert.match(controls, /onCultureMarketCount\(CULTURE_MARKET_COUNTS\[Number\(event\.target\.value\)\]\?\.count \?\? 0\)/);
  assert.match(css, /\.mentionMarketSlider--culture \.mentionMarketSlider__labels \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\); \}/);
});

test("Phases 1 through 5 use the flat desktop navigation and gate future destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const desktopNav = sliceBetween(page, '<nav className={usesEarlyFlatNav', "</nav>");
  const earlyItems = page.match(/const EARLY_PHASE_NAV_ITEMS = \[([^\]]+)\] as const;/);

  assert.ok(earlyItems, "the early desktop navigation must have one canonical item list");
  assert.deepEqual(
    [...earlyItems[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]),
    ["Home", "Contests", "Crypto", "Mentions", "Culture", "Portfolio", "Leaderboard"],
    "the signed-in Phase 5 header must preserve the approved one-line order",
  );
  assert.match(page, /const usesEarlyFlatNav = demoPhase >= 1 && demoPhase <= 5;/);
  assert.match(page, /const earlyMarketGroupEnd = cultureMarketsAvailable \? "Culture" : mentionMarketsAvailable \? "Mentions" : "Crypto";/, "the market-group hairline must follow the last available early market destination");
  assert.match(page, /EARLY_PHASE_NAV_ITEMS\.filter\(\(item\) =>[\s\S]{0,180}\(item !== "Home" \|\| demoPhase >= 5\)[\s\S]{0,120}\(item !== "Mentions" \|\| mentionMarketsAvailable\)[\s\S]{0,120}\(item !== "Culture" \|\| cultureMarketsAvailable\)/, "Home, Mentions, and Culture must remain absent until their routes are available");
  assert.match(page, /const isComponentCatalogView = demoPhase === 0 \|\|/);
  assert.match(page, /\{!isComponentReviewEmbed && !isComponentCatalogView && <header/, "Phase 0 must keep the product header out of its private component catalogue");
  assert.match(page, /item !== "Portfolio" \|\| !isLoggedOut/, "logged-out navigation must retain the existing Portfolio omission");
  assert.match(desktopNav, /className=\{usesEarlyFlatNav \? "desktopNav desktopNav--earlyFlat" : "desktopNav"\}/);
  assert.doesNotMatch(desktopNav, /disabled=\{!earlyPhaseNavItemAvailable\(item\)\}/, "unavailable early destinations must be omitted instead of rendered disabled");
  assert.match(page, /if \(item === "Home"\) return demoPhase >= 5;/);
  assert.match(page, /const mobileDrawerItems: MobileDrawerRow\[\] = \[[\s\S]{0,180}\.\.\.\(demoPhase >= 5[\s\S]{0,180}label: "Home"[\s\S]{0,80}divider: true[\s\S]{0,120}navigatePrimary\("Home"\)/, "the mobile drawer must add a working, divided Home destination at Phase 5 and keep it absent before launch");
  assert.match(page, /\{ label: "All markets", active: activePage === "Markets" && marketSection === "all", onSelect: \(\) => navigatePrimary\("Markets"\) \}/, "the mobile drawer must retain an explicit direct route to the all-markets lobby");
  assert.match(css, /\.drawerLink \{[\s\S]*?font-size: 24px;[\s\S]*?line-height: 32px;/, "the universal mobile drawer must use the compact 24px navigation role");
  assert.match(css, /\.drawerGroup--accordion \.drawerSubLink \{[\s\S]*?min-height: 48px;[\s\S]*?padding: 8px 0;[\s\S]*?font-size: 20px;[\s\S]*?line-height: 28px;/, "expanded market destinations should use the compact, flush accordion-child role");
  assert.match(css, /\.mobileDrawer \{[\s\S]*?overflow: hidden;/, "the mobile navigation drawer must fit without its own scroll container");
  assert.match(css, /\.drawerLink--divided \+ \.drawerGroup \{ border-top: 0; \}/, "the pre-accordion treatment must avoid stacking two dividers");
  assert.match(page, /className=\{demoPhase >= 6 \? "mobileDrawer__inner mobileDrawer__inner--accordion" : "mobileDrawer__inner"\}/, "the accordion-era separator treatment must be phase-gated");
  assert.match(css, /\.mobileDrawer__inner--accordion \.drawerLink--divided,[\s\S]*?\.mobileDrawer__inner--accordion \.drawerGroup \{ border-top: 0; border-bottom: 0; \}/, "once the Markets accordion exists, its disclosure must replace the legacy grouping hairlines");
  assert.match(page, /searchOpen \? "topNav topNav--searchOpen" : drawerOpen \? "topNav topNav--drawerOpen"/, "the open mobile drawer must give its header an explicit shared-surface state");
  assert.match(css, /\.topNav--drawerOpen \{[^}]*background: var\(--color-surface-canvas\);[^}]*backdrop-filter: none;/, "the open drawer header and destination list must use one continuous canvas treatment");
  assert.match(css, /\.page \{[^}]*padding: 122px var\(--page-gutter\) 120px;/, "standard pages and the global header must consume the same horizontal gutter token");
  assert.match(css, /@media \(max-width: 1099px\) \{[\s\S]*?\.topNav__inner \{[^}]*padding: 0 var\(--page-gutter\);/, "the compact header must remain aligned to the fluid page rail until the shared gutter resolves to 16px on phone");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.page \{[^}]*padding: 90px var\(--page-gutter\) 120px;/, "the phone page must retain the same shared gutter token rather than forking its edge alignment");
  assert.match(page, /the product header and page content now consume the same responsive horizontal gutter,[\s\S]{0,220}16px at 900px and below/, "the visible Phase 0 foundation note must explain the shared shell alignment boundary");
  assert.match(page, /if \(item === "Mentions"\) return demoPhase >= 3 && mentionMarketsAvailable;/);
  assert.match(page, /if \(item === "Culture"\) return cultureMarketsAvailable;/);
  assert.match(page, /const mentionMarketsAvailable = demoPhase >= 3 && availableMentionCount > 0;/, "Mentions navigation must require at least one open market");
  assert.match(page, /const cultureMarketsAvailable = demoPhase >= 4 && cultureMarketCount > 0;/, "Culture navigation must require at least one open market");
  assert.match(page, /if \(item === "Crypto"\) return selectMarketSection\("crypto"\);/);
  assert.match(page, /if \(item === "Mentions"\) return selectMarketSection\("mentions"\);/);
  assert.match(page, /if \(item === "Culture"\) return selectMarketSection\("more"\);/);
  assert.match(desktopNav, /item === "Crypto" \? " navLink--marketGroupStart"/);
  assert.match(desktopNav, /item === earlyMarketGroupEnd \? " navLink--marketGroupEnd"/);
  assert.match(css, /\.desktopNav\.desktopNav--earlyFlat > \.navLink \{ display: block; \}/, "every rendered early link must remain visible at narrower desktop widths");
  assert.match(css, /\.desktopNav--earlyFlat \{ gap: clamp\(20px, 1\.8vw, 32px\); \}/, "the early flat row must expand its spacing on wide desktop without changing breakpoints");
  assert.match(css, /\.navLink--marketGroupStart::before \{ left: calc\(clamp\(20px, 1\.8vw, 32px\) \/ -2\); \}/);
  assert.match(css, /\.navLink--marketGroupEnd::after \{ right: calc\(clamp\(20px, 1\.8vw, 32px\) \/ -2\); \}/);
  assert.match(css, /\.desktopNav--earlyFlat \.navLink--marketGroupStart::before,[\s\S]{0,180}\.navLink--marketGroupEnd::after \{[\s\S]{0,260}width: 1px;[\s\S]{0,100}height: 24px;[\s\S]{0,100}background: var\(--color-border-default\);[\s\S]{0,60}opacity: \.45;/);
});

test("mobile All markets is grouped with the market destinations", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const drawerItems = sliceBetween(page, "const mobileDrawerItems", "\n\n  useEffect(() => {");
  const marketsGroup = sliceBetween(drawerItems, 'group: "Markets"', "],\n    },");

  assert.match(marketsGroup, /items: \[\s*\{ label: "All markets"/, "All markets must remain explicit and appear first inside the accordion");
  assert.doesNotMatch(drawerItems.slice(0, drawerItems.indexOf('group: "Markets"')), /label: "All markets"/, "All markets must not sit above the market group");
  assert.match(marketsGroup, /label: demoPhase >= 6 \? \(demoPhase >= 18 \? "Sports" : "NFL"\) : \(demoPhase >= 18 \? "Sports markets" : "NFL markets"\)/);
  assert.match(marketsGroup, /label: demoPhase >= 6 \? "Crypto" : "Crypto markets"/);
  assert.match(marketsGroup, /label: demoPhase >= 6 \? mentionSectionLabel\(\) : `\$\{mentionSectionLabel\(\)\} markets`/);
  assert.match(marketsGroup, /label: demoPhase >= 6 \? "Culture" : "Culture markets"/);
  assert.match(page, /drawerGroup--accordion[\s\S]{0,500}className=\{`drawerGroupTrigger[\s\S]{0,300}aria-expanded=\{marketsDrawerExpanded\}[\s\S]{0,120}aria-controls="mobile-market-destinations"/, "Phase 6+ must expose Markets as one accessible accordion trigger");
  assert.match(page, /className=\{demoPhase >= 6 \? "mobileDrawer__inner mobileDrawer__inner--accordion" : "mobileDrawer__inner"\}/, "the hairline removal must begin at the same phase gate as the accordion");
  assert.match(page, /className="drawerGroup__items" data-expanded=\{demoPhase < 6 \|\| marketsDrawerExpanded\} aria-hidden=\{demoPhase >= 6 && !marketsDrawerExpanded\}/, "collapsed market children must leave the accessibility tree while remaining mounted for animation");
  assert.match(page, /tabIndex=\{demoPhase >= 6 && !marketsDrawerExpanded \? -1 : undefined\}/, "collapsed market children must leave keyboard order");
  assert.match(css, /\.drawerGroup__items \{[^}]*grid-template-rows: 0fr;[^}]*opacity: 0;[^}]*transition:/, "Markets accordion must animate its collapsed state");
  assert.match(css, /\.drawerGroup__items\[data-expanded="true"\] \{[^}]*grid-template-rows: 1fr;[^}]*opacity: 1;/, "Markets accordion must animate to its expanded state");
  assert.match(page, /if \(!drawerOpen\) setMarketsDrawerExpanded\(false\)/, "closing the mobile drawer should reset Markets to collapsed");
});

test("Phase 0 handoff documents one shared header and page gutter contract", async () => {
  const [requirements, shared, acceptance, coverage, handoff] = await Promise.all([
    readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/acceptance-and-handoff.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/phase-coverage-matrix.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/github-handoff-2026-08-27.md", import.meta.url), "utf8"),
  ]);

  for (const [name, document] of [["requirements", requirements], ["shared components", shared], ["acceptance", acceptance], ["coverage", coverage], ["August 27 handoff", handoff]]) {
    assert.match(document, /--page-gutter/, `${name} must name the canonical shared gutter token`);
    assert.match(document, /901[–-]1099px/, `${name} must preserve the fluid compact-header boundary`);
    assert.match(document, /16px/, `${name} must preserve the phone gutter`);
  }
  assert.match(shared, /1512px, 1100px, 1099px, 901px, 900px, 768px, and 390px/, "the component contract must name both sides of each responsive edge handoff");
  assert.match(acceptance, /1100\/1099px and 901\/900px/, "acceptance must explicitly reject edge jumps at both shell boundaries");
  assert.match(coverage, /header\/content edge parity/, "the Phase 0 coverage row must include shell-edge parity");
});

test("desktop Markets navigation prioritizes Culture ahead of Crypto", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const desktopNav = sliceBetween(page, '<nav className={usesEarlyFlatNav', "</nav>");
  const footer = page.slice(page.indexOf("function LobbyFooter"));
  const cultureIndex = desktopNav.indexOf('>Culture</button>');
  const cryptoIndex = desktopNav.indexOf('>Crypto</button>');
  const footerCultureIndex = footer.indexOf('{ label: "Culture"');
  const footerCryptoIndex = footer.indexOf('{ label: "Crypto"');

  assert.ok(cultureIndex >= 0 && cryptoIndex >= 0, "the desktop Markets category row must retain Culture and Crypto");
  assert.ok(cultureIndex < cryptoIndex, "Culture must appear ahead of Crypto in the desktop Markets category row");
  assert.ok(footerCultureIndex >= 0 && footerCryptoIndex >= 0, "the footer Markets column must retain Culture and Crypto");
  assert.ok(footerCultureIndex < footerCryptoIndex, "Culture must appear ahead of Crypto in the footer Markets column");
});

test("Home uses one canonical primary-section order at every width", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const home = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const primarySections = [
    "<YourUpdatesSection",
    "<HomeFeaturedMarkets",
    "<HomeDepositOffer",
    '<SportsLeaguePreview league="NFL"',
    "<HomeFeaturedContests",
    "<RecentSportsWins",
    "<HomeCryptoMarkets",
    "<TailFadeFeed",
    "<HomeLeaderboard",
  ];
  const positions = primarySections.map((marker) => home.indexOf(marker));
  assert.ok(positions.every((position) => position >= 0), "Home must retain every primary section in its cumulative DOM sequence");
  assert.deepEqual([...positions].sort((a, b) => a - b), positions, "desktop and mobile must share Latest updates → Featured markets → Deposit Match → NFL → Featured contests → Recent winners → Crypto → Community picks → Leaderboard DOM order");
  assert.doesNotMatch(css, /\.(?:homeFeaturedMarkets|homeCrypto|homeFeaturedContests|recentWins|homeLeaderboard)\s*\{[^}]*\border\s*:/, "responsive CSS must not reorder the canonical Home sequence");
});

test("logged-out product surfaces never expose account-owned entries or destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const discordIcon = await readFile(new URL("../public/assets/icons/discord-longshot.svg", import.meta.url), "utf8");
  const xIcon = await readFile(new URL("../public/assets/icons/x-longshot.svg", import.meta.url), "utf8");
  assert.match(page, /Get up to 10 credits with your next deposit\./, "The deposit offer should use the customer-facing Credits terminology");
  const logout = sliceBetween(page, "const selectSportsDemoAuthState", "const toggleLeague");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MarketEventRail");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const footer = sliceTopLevelFunction(page, "LobbyFooter");
  const eventChat = sliceTopLevelFunction(page, "EventChat");
  const reactions = sliceTopLevelFunction(page, "Reactions");
  const sportsSlip = sliceBetween(page, "function Slip({", "// Spinner dwell before the confirmation");
  const marketSlip = sliceBetween(page, "function MarketSlip({", "// Kept only as a development hot-reload boundary");
  const accountPanel = sliceBetween(page, "function AccountPanel", "function HomeOverview");

  assert.match(page, /<AccountPanel[\s\S]{0,1800}onLogout=\{\(\) => selectSportsDemoAuthState\("logged-out"\)\}/, "the account panel must invoke the canonical logout transition");
  assert.match(accountPanel, /accountMenu__item accountMenu__item--danger" onClick=\{onLogout\}/, "the visible Log out action must be interactive");

  assert.match(detail, /const visibleEntries = authState === "logged-out" \? \[\] : entries;/, "shared market detail must enforce the private-entry boundary itself");
  assert.doesNotMatch(detail, /entries=\{entries\}/, "no desktop or mobile market rail may bypass the logged-out entry filter");
  assert.match(detail, /entries=\{visibleEntries\}/, "all entry-capable market rails must consume the filtered collection");

  for (const reset of ["setPlacedEntry(null)", "setMarketEntries([])", 'setMentionEntryDemoState("none")', 'setCultureEntryDemoState("none")', "setFollowing([])", "setRecentSearchIds([])"]) {
    assert.match(logout, new RegExp(reset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `${reset} must run when the experience becomes logged out`);
  }
  assert.match(controls, /phase === 3 && authState === "logged-in" && showMentionCallState && mentionCallState !== "scheduled"/, "placed Mention entry fixtures must not be offered while logged out");
  assert.match(controls, /authState === "logged-in" && \[3, 4, 6, 8, 11\]\.includes\(phase\)/, "Portfolio surface controls must be account-only and limited to owning market phases");
  assert.match(page, /surface === "portfolio" && isLoggedOut\) return;/, "the Portfolio demo action must retain a logged-out guard even when its control is hidden");
  assert.match(footer, /!isLoggedOut \|\| !\["Portfolio", "Refer & Earn"\]\.includes\(link\.label\)/, "the footer must omit account-owned destinations while logged out without introducing Vault");
  assert.doesNotMatch(footer, /label: "Vault"/, "Vault must never be rendered as a footer destination");
  assert.match(footer, /className="lobbyFooter__social"[\s\S]*?href="https:\/\/discord\.gg\/natExKXH"[\s\S]*?<img src="\/assets\/icons\/discord-longshot\.svg" alt="" \/><\/a>/, "the footer should expose Discord through the same icon-only link primitive as X");
  assert.match(footer, /href="https:\/\/x\.com\/longshot"[\s\S]*?<img src="\/assets\/icons\/x-longshot\.svg" alt="" \/><\/a>/, "the footer should expose X as an icon-only link");
  assert.match(css, /\.lobbyFooter__socials \{[^}]*flex-direction: row;[^}]*align-items: center;[^}]*gap: 8px;/, "the X and Discord buttons should sit side by side");
  for (const [name, icon] of [["X", xIcon], ["Discord", discordIcon]]) {
    assert.match(icon, /width="40" height="40" viewBox="0 0 40 40"/, `${name} should use the shared 40px footer tile canvas`);
    assert.match(icon, /<rect width="40" height="40" rx="8" fill="#1A1B20"\/>/, `${name} should use the shared footer tile radius and fill`);
    assert.match(icon, /fill="#F5F7FA"/, `${name} should use the shared neutral icon color`);
  }
  assert.match(discordIcon, /<svg x="11\.5" y="11\.5" width="17" height="17"/, "Discord should use the centered square viewport that matches the X mark's optical footprint");
  assert.doesNotMatch(css, /lobbyFooter__social--discord/, "Discord must not keep a one-off footer size override");
  assert.match(page, /\.\.\.\(!isLoggedOut[\s\S]{0,420}label: "Refer and Earn"/, "the mobile drawer must omit referral account actions while logged out");
  assert.match(page, /if \(sportsDemoAuthState === "logged-out"\)[\s\S]{0,120}signInDemo\(\);[\s\S]{0,80}return;/, "Follow must request authentication rather than mutate a logged-out account state");
  assert.match(eventChat, /const react = \(index: number, emoji: string\) => \{[\s\S]{0,100}if \(isLoggedOut\)[\s\S]{0,80}onAuth\(\);[\s\S]{0,40}return;/, "logged-out chat reactions must authenticate before mutation");
  assert.match(eventChat, /if \(isLoggedOut\) \{ onAuth\(\); return; \} setReplyTo/, "logged-out chat replies must authenticate before opening a composer");
  assert.match(reactions, /if \(isLoggedOut\)[\s\S]{0,80}onAuth\(\);[\s\S]{0,40}return;/, "logged-out community reactions must authenticate before mutation");
  assert.match(reactions, /reaction\.mine \? \{ \.\.\.reaction, count: reaction\.count - 1, mine: false \}/, "logged-out feeds must not reveal the current account's prior reactions");
  for (const [name, slip] of [["Sports", sportsSlip], ["Mentions/Culture", marketSlip]]) {
    assert.match(slip, /const submitLabel = isLoggedOut\s*\? "Sign up to submit entry"/, `${name} slips should prioritize the authentication label over provider states`);
    assert.match(slip, /const handlePrimary(?:Action)? = \(\) => \{\s*if \(isLoggedOut\) \{\s*onAuth\(\);\s*return;/, `${name} slips should authenticate before running any entry or recovery action`);
    assert.match(slip, /disabled=\{!isLoggedOut && \(/, `${name} logged-out authentication CTA should remain enabled regardless of draft validity`);
  }
});

test("mobile footer keeps Terms and Privacy on one line above copyright", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const footer = page.slice(page.indexOf("function LobbyFooter"));

  assert.match(footer, /className="lobbyFooter__legalLinks"><button>Terms of Service<\/button><button>Privacy Policy<\/button><\/div><span>© Longshot 2026\. All rights reserved\.<\/span>/, "Terms and Privacy must share one legal-links row before copyright");
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.lobbyFooter__legalLinks \{ flex-wrap: nowrap; \}[\s\S]*?\.lobbyFooter__legalLinks button \{ white-space: nowrap; \}/, "mobile legal links must remain on one line");
});

test("Phase 0 marks the Aug 26 footer update", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const footerFoundation = sliceBetween(page, "function PhaseFooterFoundation", "function PhaseOverlayFoundation");

  assert.match(footerFoundation, /New · Aug 26/, "Phase 0 must visibly date the latest footer decision");
  assert.match(footerFoundation, /Terms of Service and Privacy Policy stay on one line above copyright/, "the dated note must state the mobile legal-row decision");
  assert.match(footerFoundation, /Vault remains excluded at every viewport/, "the dated note must retain the Vault exclusion");
});

test("every Aug 26 prototype documentation change has an in-section change log", async () => {
  const [page, css, index] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8"),
  ]);
  const phaseZero = sliceBetween(page, "function DemoPhaseSpecimen", "function PhaseOverlayFoundation");
  const toastFoundation = sliceBetween(page, "function PhaseToastFoundation", "function LobbyIntro");
  const funding = sliceBetween(page, "function SlipWorkspaceSupportSpecimen", "const SLIP_JOURNEY_GROUPS");
  const phaseEight = sliceBetween(page, ": phase === 8 ? <>", ": phase === 9 ? <>");
  const phaseThirteen = sliceBetween(page, ": phase === 13 ? <>", ": phase === 4 ? <>");

  assert.match(phaseZero, /className="phaseDocumentationUpdate" aria-label="Aug 26 universal foundations update"/);
  assert.match(phaseZero, /Mobile Markets became a non-scrolling animated accordion/);
  assert.match(page, /phaseFooterFoundation__update[\s\S]*?New · Aug 26[\s\S]*?Terms of Service and Privacy Policy stay on one line/);
  assert.match(toastFoundation, /New · Aug 26/);
  assert.match(toastFoundation, /promoted from the in-app share and share-image prototypes on Aug 26/);
  assert.match(funding, /className="slipFundingUpdateNote" aria-label="Aug 26 funding documentation update"/);
  assert.match(funding, /Added the Aug 21 first-deposit match scenario to Funding as well as Eligibility/);
  assert.match(page, /Featured markets and Home hierarchy · Updated Aug 26[\s\S]*?date: "Aug 26"[\s\S]*?Expanded Featured markets to three ranked cards in one shared desktop\/mobile carousel/);
  for (const title of ["Profile editor", "Copyable account field"]) {
    assert.match(phaseEight, new RegExp(`${title} · Updated Aug 26[\\s\\S]*?date: "Aug 26"`));
  }
  for (const title of ["Comment pick chip", "Culture Activity \\+ Chat panel", "Mention Activity \\+ Chat panel"]) {
    assert.match(phaseThirteen, new RegExp(`${title} · Updated Aug 26[\\s\\S]*?date: "Aug 26"`));
  }
  assert.match(css, /\.phaseDocumentationUpdate \{[^}]*background: var\(--color-surface-subtle\);/);
  assert.match(css, /\.slipFundingUpdateNote \{[^}]*margin-bottom: 20px;/);
  assert.match(index, /Every dated component card must render a visible update note inside that section/);
  assert.match(index, /Featured markets and Home hierarchy · Updated Aug 26[\s\S]*?Three ranked cards in one horizontal carousel on desktop and mobile/);
});

test("logged-out sports events retain the shared NFL slip instead of a league-specific gate", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");

  assert.match(page, /const sportsDetailChatInAside = sportsDemoGameState !== "pregame" && !isLoggedOut/);
  assert.doesNotMatch(page, /This matchup is underway|This matchup is final|LoggedOutSportsRail/);
  assert.match(page, /<Slip selections=\{slip\} game=\{sportsDetailGame\}/);
  assert.match(page, /authState=\{sportsDemoAuthState\}/);
  assert.match(detail, /const showEntriesTab = gameState !== "pregame" && myEntries\.length > 0;/);
  assert.doesNotMatch(detail, /authState === "logged-out" \? <LoggedOutSportsRail/);
  assert.doesNotMatch(css, /\.loggedOutSportsRail/);
});

test("Phase 6 restores the Markets parent and all later launched leagues stay in its one-line desktop group", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const desktopNav = sliceBetween(page, '<nav className={usesEarlyFlatNav', "</nav>");

  assert.match(page, /const usesInlineMarketNav = demoPhase >= 6;/, "the Markets parent and one-line category group should remain inline after NHL and NBA launch");
  assert.match(page, /const showNavMarketSections =[^;]*activePage === "Markets"[^;]*;/);
  assert.match(desktopNav, /className=\{showNavMarketSections \? "navLinkGroup navLinkGroup--open" : "navLinkGroup"\}/, "the Markets parent should join its categories inside one bordered group");
  assert.match(desktopNav, /className=\{showNavMarketSections \? "navSubLinks" : "navSubLinks navSubLinks--closed"\}/);
  assert.match(desktopNav, /\{demoPhase >= 6 && \(demoPhase >= 18 \? availableLeagues : \["NFL"\]\)\.map\(\(league\) =>/);
  assert.match(desktopNav, /const activeLeague = marketSection === "sports" && selectedLeagues\.length === 1 && selectedLeagues\[0\] === league/);
  assert.match(desktopNav, /setSelectedLeagues\(\[league\]\)/, "each NFL, NHL, or NBA tab must open only that league");
  assert.match(desktopNav, /\{cultureMarketsAvailable && <button[^>]*aria-selected=\{marketSection === "more"\}[\s\S]{0,400}>Culture<\/button>\}/, "available Phase 4 inventory should add Culture to the one-line Markets group");
  assert.doesNotMatch(desktopNav, /aria-selected=\{marketSection === "more"\}[\s\S]{0,400}>More<\/button>/, "the former More category label should not remain in navigation");
  assert.match(page, /className=\{usesInlineMarketNav \? "marketNavigation marketNavigation--desktopInline" : "marketNavigation"\}/);
  assert.match(css, /\.marketNavigation--desktopInline \{ display: none; \}/, "the redundant second topic row should remain hidden at every breakpoint");
  assert.match(css, /\.topNav__inner \{[\s\S]{0,300}flex-wrap: nowrap;/, "the desktop top navigation should stay on one row");
  assert.match(css, /@media \(max-width: 1500px\) \{[\s\S]{0,220}\.desktopNav \.navLink:nth-child\(n\+5\):nth-child\(-n\+7\) \{ display: none; \}/, "optional market sub-navigation should yield before Search at the intermediate desktop width");
  assert.match(css, /@media \(max-width: 1500px\) \{[\s\S]{0,700}\.globalSearch:not\(\.globalSearch--open\) \{ width: 44px; flex: 0 0 44px; \}[\s\S]{0,180}\.globalSearch:not\(\.globalSearch--open\) \.globalSearchField \{ display: none; \}[\s\S]{0,320}\.globalSearch:not\(\.globalSearch--open\) \.globalSearchMobileTrigger \{[\s\S]{0,180}display: flex;/, "Search should become an icon trigger before its field label truncates");
  assert.match(css, /@media \(max-width: 1500px\) \{[\s\S]{0,1300}\.topNav \.depositMatchNav \{[^}]*width: 44px;[^}]*height: 44px;[^}]*flex: 0 0 44px;[^}]*padding: 0;[^}]*\}[\s\S]{0,100}\.topNav \.depositMatchNav > span \{ display: none; \}/, "Deposit Match should collapse to its gift icon alongside compact Search before header actions collide");
  assert.match(page, /className=\{hasWalletFunds \? "mobileAddFunds mobileAddFunds--funded" : "mobileAddFunds"\} aria-label="Claim deposit match"><GiftIcon \/><span>Claim deposit match<\/span>/, "the narrow header must retain the gift action rather than reverting to Add funds");
  assert.match(css, /@media \(max-width: 1099px\) \{[\s\S]{0,1000}\.mobileAddFunds \{[^}]*width: 44px;[^}]*height: 44px;[^}]*flex: 0 0 44px;[^}]*padding: 0;[\s\S]{0,500}\.mobileAddFunds > span \{ display: none; \}/, "the gift-only compact state must persist through narrower viewports");
  assert.doesNotMatch(css, /@media \(min-width: 1100px\) and \(max-width: 1500px\) \{[\s\S]{0,180}\.globalSearch,[\s\S]{0,80}\.depositMatchNav \{ display: none; \}/, "Search must remain available at the required 1440px desktop review width");
  assert.match(css, /@media \(max-width: 1099px\) \{[\s\S]*?\.globalSearch \{ width: 44px; flex: none; margin-left: auto; margin-right: 0; \}/, "mobile Search must join the top-right action cluster rather than sit beside the left navigation");
  assert.match(css, /\.navLinkGroup--open::before \{[\s\S]{0,240}left: calc\(var\(--desktop-nav-gap\) \/ -2\);[\s\S]{0,180}width: 1px;[\s\S]{0,180}height: 24px;/, "a leading hairline should sit before Markets");
  assert.match(css, /\.navSubLinks::after \{[\s\S]{0,180}width: 1px;[\s\S]{0,180}height: 24px;[\s\S]{0,180}background: var\(--color-border-default\);[\s\S]{0,80}opacity: \.45;/, "a trailing hairline should close the market categories");
  assert.match(css, /\.navSubLinks--closed \{[^}]*max-width: 0;[^}]*opacity: 0;/, "the separator must collapse with the Markets subnavigation");
});

test("Phase 5 defaults to Home before Phase 6 unlocks the NFL vertical slice", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseSelection = sliceBetween(page, "const selectDemoPhase =", "const selectDemoSection =");
  const home = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const allMarkets = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const footer = page.slice(page.indexOf("function LobbyFooter"));

  assert.match(phaseSelection, /if \(nextPhase === 6 \|\| nextPhase === 18 \|\| nextPhase === 19\)/);
  assert.match(phaseSelection, /const league = nextPhase === 6 \? "NFL" : nextPhase === 18 \? "NHL" : "NBA"/);
  assert.match(phaseSelection, /else if \(nextPhase === 15\) \{\s*setActivePage\("Home"\);\s*setSearchOpen\(true\);/, "Search foundation should open the Home search experience rather than a future sports lobby");
  assert.match(phaseSelection, /if \(nextPhase === 13\) \{[\s\S]*?setMarketSection\("more"\);[\s\S]*?setDetailMarketId\(activityMarket\?\.id \?\? null\);/, "Phase 13 should open the Culture activity detail that it introduces");
  assert.match(phaseSelection, /else if \(nextPhase === 5\) \{\s*setActivePage\("Home"\);/);
  assert.match(home, /\{demoPhase >= 5 && <HomeFeaturedContests\b/);
  assert.match(home, /\{demoPhase >= 5 && <HomeDepositOffer\b/);
  assert.match(home, /\{demoPhase >= 5 && <HomeFeaturedMarkets\b/);
  assert.match(home, /\{demoPhase >= 5 && <HomeCryptoMarkets\b/);
  assert.match(home, /\{!isLoggedOut && demoPhase >= 5 && <HomeReferralBanner\b/);
  assert.match(home, /\{demoPhase >= 5 && <HomeLeaderboard\b/);
  assert.match(home, /\{demoPhase >= 6 && <SportsLeaguePreview league="NFL" surface="home"/, "NFL must not leak onto Home before its own phase");
  assert.match(allMarkets, /league === "NFL" \? demoPhase >= 6/);
  assert.match(allMarkets, /if \(demoPhase < 4\) return false;/);
  assert.match(allMarkets, /return market\.category === "More" \|\| market\.category === "Culture";/);
  assert.match(footer, /\{ label: "All markets", minPhase: 6, action: \(\) => onNavigate\("Markets"\) \}/, "the footer must not expose the combined Markets lobby before Phase 6");
  assert.match(footer, /\{ label: demoPhase === 6 \? "NFL" : "Sports", minPhase: 6, action: \(\) => onMarketSection\("sports"\) \}/);
});

test("Phase 4 labels the miscellaneous lobby and its return breadcrumb appropriately", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const collection = sliceBetween(page, "function MarketCollectionLobby", "function buildOddsHistory");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");
  const footer = page.slice(page.indexOf("function LobbyFooter"));

  assert.match(page, /\["more", "Culture", 4, cultureMarketsAvailable\]/, "the responsive Markets navigation should use inventory-gated Culture");
  assert.match(page, /marketSection === "more" \? "Culture markets"/, "the page-level accessible heading should use Culture");
  assert.match(collection, /title=\{isMentions \? "Mentions" : "Culture markets"\}/);
  assert.match(collection, /description=\{isMentions \? "Predict the words and phrases that get said\." : "Markets on what’s new, noteworthy, and making headlines\."\}/);
  assert.match(collection, /isMentions \? "Mention" : "Culture"/);
  assert.match(detail, /market\.category === "More" \? "more"/, "the breadcrumb should use the natural Back to more markets label");
  assert.match(footer, /\.\.\.\(cultureMarketsAvailable \? \[\{ label: "Culture", minPhase: 4, action: \(\) => onMarketSection\("more"\) \}\] : \[\]\)/);
  assert.doesNotMatch(collection, /"More markets"/);
  assert.doesNotMatch(footer, /"Culture & more"/);
});

test("portfolio visitor profiles and Phase 12 share the same follow control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  const accountPanel = sliceBetween(page, "function AccountPanel", "function HomeFeaturedContests");
  const followerNotification = sliceBetween(page, "function FollowerNotification", "function AccountPanel");
  const catchUpSummary = sliceBetween(page, "function NotificationCatchUpSummary", "function AccountPanel");
  const phaseTwelve = sliceBetween(page, ": phase === 12 ? <>", ": phase === 13 ? <>");
  const connectionExpansion = sliceBetween(page, "function expandedConnectionPeople", "function FollowButton");
  const profileBar = sliceBetween(page, "function PortfolioProfileFollowBar", "type ReactionState");
  const portfolioSpecimen = sliceBetween(page, "function PhasePortfolioFollowSpecimen", "/* A specimen catalogues");

  assert.match(appShell, /<PortfolioProfileFollowBar\b/);
  assert.match(appShell, /showNotifications=\{demoPhase >= 12\}/, "The account Notifications tab should launch with Phase 12 and remain unavailable in earlier phases");
  assert.match(accountPanel, /showNotifications[\s\S]*?onTab\("notifications"\)[\s\S]*?<FollowerNotification profile=\{follower\} onOpen=\{onOpenFollower\}/, "Phase 13 should expose the shared follower notification inside the shipping account panel");
  assert.match(followerNotification, /onClick=\{\(\) => onOpen\(profile\)\}[\s\S]*?<strong>\{profile\.name\}<\/strong><p>Started following you<\/p>/, "The follower notification should lead with the display name and use the following event as supporting copy");
  assert.match(followerNotification, /accountNotif__meta[\s\S]*?accountNotif__time[\s\S]*?accountNotif__unread/, "The follower notification should retain the canonical timestamp and unread indicator");
  assert.match(catchUpSummary, /2 new notifications|\{count\} new notifications/);
  assert.match(catchUpSummary, /See what you missed while you were away\.[\s\S]*?Dismiss notification summary/, "The landing catch-up summary should provide concise context and dismissal");
  assert.doesNotMatch(catchUpSummary, /View notifications/, "The simplified landing catch-up summary should not include a destination row");
  assert.match(catchUpSummary, /role="button"[\s\S]*?onClick=\{onOpen\}[\s\S]*?event\.key === "Enter" \|\| event\.key === " "/, "The notification summary should open the notification tray with pointer or keyboard activation");
  assert.match(page, /<NotificationCatchUpSummary count=\{3\} onOpen=\{\(\) => \{ setCatchUpSummaryVisible\(false\); setAccountTab\("notifications"\); setAccountClosing\(false\); setAccountOpen\(true\); \}\}/, "Opening the catch-up summary should reveal the Notifications account tray");
  assert.match(css, /\.notificationCatchUp__icon \{[^}]*background-color: var\(--color-action-primary-bg\);/, "The notification summary icon should use the established primary teal surface");
  assert.match(css, /\.notificationCatchUp__close \{[^}]*width: 32px;[^}]*height: 32px;[^}]*background: transparent;/, "The notification close control should use the compact transparent icon-button treatment");
  assert.match(catchUpSummary, /setTimeout\(\(\) => dismiss\(\(\) => onCloseRef\.current\(\)\), 4000\)/, "The notification summary should auto-dismiss after four seconds through its dismiss animation");
  assert.match(catchUpSummary, /onMouseEnter=\{\(\) => setAutoDismissPaused\(true\)\}[\s\S]*?onFocus=\{\(\) => setAutoDismissPaused\(true\)\}/, "The notification summary should pause auto-dismiss during pointer or keyboard interaction");
  assert.match(css, /\.notificationCatchUp \{[^}]*top: calc\(var\(--nav-height\) \+ 8px\);[^}]*right: max\(var\(--page-gutter\), calc\(\(100vw - var\(--page-max\)\) \/ 2 \+ var\(--page-gutter\)\)\);/, "Desktop notification summaries should anchor below the avatar at the right content edge");
  assert.match(css, /\.notificationCatchUp \{[^}]*width: min\(420px, calc\(100vw - 32px\)\);/, "Desktop notification summaries should remain compact rather than spanning the content rail");
  assert.match(css, /\.notificationCatchUp \{[^}]*border: 0;[^}]*animation: notificationCatchUpIn/, "The notification summary should use a borderless reveal treatment");
  assert.match(css, /\.notificationCatchUp--dismissing \{[^}]*animation: notificationCatchUpOut 180ms/, "The notification summary should animate out before removal");
  assert.match(phaseTwelve, /New follower notification[\s\S]*?<PhaseFollowerNotificationSpecimen/, "Phase 12 Components should document the shipping follower-notification row");
  assert.match(phaseTwelve, /New · Aug 25 Community Picks decisions[\s\S]*?<PhaseCommunityPicksAug25DecisionSpecimen/, "Phase 12 Components must surface the Aug 25 Community Picks decision as new documentation");
  assert.match(page, /community_slip_auto_opened[\s\S]*?Copied-entry submit conversion against the auto-open default/, "Phase 12 analytics must measure conversion against slip auto-open");
  assert.match(page, /C0AJ3J716TB\/p1787349781536489[\s\S]*?Decision thread/, "the prototype decision note must retain its provenance link");
  assert.match(css, /\.accountNotif--action:focus-visible \{ outline: 2px solid var\(--color-border-focus\); outline-offset: 2px; \}/, "The actionable follower notification should use the shared keyboard-focus treatment");
  assert.match(css, /\.accountBody--notifications \{[^}]*margin-inline: -16px;/, "The notification list should extend through the account-panel side padding");
  assert.match(css, /\.accountNotif \{[^}]*width: 100%;[^}]*align-items: flex-start;[^}]*gap: 12px;[^}]*padding: 16px 32px;[^}]*border-bottom: 1px solid var\(--color-divider\);/, "The follower notification should provide a full-width hover surface while preserving the canonical inset content and divider");
  assert.match(css, /\.accountNotif__body strong \{[^}]*font-size: 14px;[^}]*font-weight: 600;[^}]*line-height: 20px;/, "The follower notification title should reuse the canonical deposit-match notification typography");
  assert.match(css, /\.accountNotif__unread \{[^}]*width: 8px;[^}]*height: 8px;[^}]*display: block;[^}]*background: var\(--color-live-content\);/, "Unread notifications should retain a visible fixed-size red status dot");
  assert.match(css, /\.portfolioViewer__stat \{[^}]*min-width: 76px;[^}]*align-items: flex-end;[^}]*text-align: right;/, "Desktop profile social counts should be right-aligned");
  assert.match(css, /\.portfolioViewer__stat strong \{[^}]*font-size: 18px;[^}]*line-height: 22px;/, "Profile social count values should be more prominent than their labels");
  assert.match(css, /\.portfolioViewer__social \.followButton \{ margin-left: 8px; \}/, "The profile follow control should clear the count group");
  assert.match(profileBar, /portfolioViewer__counts/, "The follower and following counts should be a distinct alignment group");
  assert.match(page, /isPortfolioFollowReview \|\| isSocialConnectionsReview\s*\? \[\{ key: "your-account", label: "My account" \}, \{ key: "someone-else", label: "Other account" \}\]/, "Profile documentation should expose My account and Other account previews");
  assert.match(page, /phase >= 12 && authState === "logged-in"[\s\S]*?>Notification summary</, "Phase 12 and later should expose the signed-in notification summary controls");
  assert.match(page, /onCatchUpSummary\(true\)[\s\S]*?>Show notification summary<[\s\S]*?onCatchUpSummary\(false\)/, "The demo trigger should expose both show and hide actions");
  assert.match(profileBar, /const showConnectionCounts = followerCount > 0 \|\| followingCount > 0;/, "The profile header should retain the comparison pair when either connection count has value");
  assert.match(profileBar, /hidden=\{collapsed \|\| \(!showConnectionCounts && isSelf\)\}/, "An owned profile with no connections should omit the empty social row");
  assert.match(profileBar, /\{showConnectionCounts && <div className="portfolioViewer__counts">/, "Both zero-valued connection counters should be suppressed together");
  assert.match(profileBar, /\{!isSelf && <div className="portfolioViewer__follow">/, "A public profile must retain Follow even when both count counters are suppressed");
  assert.match(connectionExpansion, /const people = seed\.slice\(0, visibleCount\);/, "A zero connection total must not retain seeded people, and every rendered list must stay bounded by its displayed count");
  assert.match(profileBar, /portfolioViewer__follow/, "A visitor follow control should remain independently alignable from the counts");
  assert.match(profileBar, /profile\.xHandle && <a className="portfolioViewer__xLink" href=\{`https:\/\/x\.com\/\$\{profile\.xHandle\}`\} target="_blank" rel="noreferrer" aria-label=\{`Open @\$\{profile\.xHandle\} on X`\}/, "A linked profile should expose a named external X destination");
  assert.match(page, /name: "Fourth and Long"[\s\S]*?handle: "fourthandlong"[\s\S]*?xHandle: "fourthandlong"/, "Fourth and Long should explicitly opt into the linked X profile action");
  assert.match(profileBar, /className="portfolioViewer__who"[\s\S]*?className="portfolioViewer__identityLine"[\s\S]*?<strong>\{profile\.name\}<\/strong>[\s\S]*?profile\.xHandle && <a className="portfolioViewer__xLink"[\s\S]*?<small>@\{profile\.handle\}/, "The linked X destination should sit beside the display name and above the profile subtitle");
  assert.match(css, /\.portfolioViewer__id strong \{[^}]*font-family: "Steradian", var\(--font-brand\);[^}]*font-size: 24px;[^}]*line-height: 30px;[^}]*font-weight: 500;/, "Portfolio display names should use the lighter Steradian Medium treatment without changing their established size");
  assert.match(portfolio, /@font-face\{font-family:"Steradian";src:url\("\/assets\/fonts\/Steradian-Md\.otf"\)[\s\S]*?\.profile \.t-heading-sm\{font-family:"Steradian",Inter,sans-serif;font-weight:500;letter-spacing:-\.02em\}/, "The standalone Portfolio profile identity should use the same lighter Steradian Medium display-name treatment");
  assert.match(css, /\.portfolioViewer__xLink \{[^}]*width: 44px;[^}]*height: 44px;[^}]*margin-block: -9px;/, "The linked X destination should retain the universal 44px target without increasing the identity row height");
  assert.match(css, /\.portfolioViewer__xLink img \{[^}]*width: 28px;[^}]*height: 28px;[^}]*opacity: \.72;[^}]*transition: opacity var\(--motion-micro\) var\(--ease-standard\);/, "The visible linked X tile should use a compact shared social-link treatment inside its preserved touch target");
  assert.match(css, /\.portfolioViewer__xLink:hover img,\s*\.portfolioViewer__xLink:focus-visible img \{ opacity: 1; \}/, "Hover and focus should emphasize the X tile itself");
  assert.doesNotMatch(css, /\.portfolioViewer__xLink:hover \{[^}]*background:/, "The X hover state should not add a second filled container around the canonical tile asset");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__id strong \{ font-size: 20px; line-height: 26px; \}/, "Mobile profile display names should step down without shrinking the handle or touch controls");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__who \{[^}]*flex-direction: column;[^}]*align-items: flex-start;[^}]*gap: 12px;/, "Mobile profile identity should stack the avatar above the display-name and subtitle group");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__stat \{[^}]*flex-direction: row;[^}]*align-items: center;[^}]*gap: 4px;[^}]*white-space: nowrap;/, "Mobile follower and following metrics should keep each value and label on one line");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__stat \{[^}]*padding: 4px 0;/, "Mobile connection counts should align flush with the profile content edge");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__stat strong,\s*\.portfolioViewer__stat span \{ font-size: 14px; font-weight: 400; line-height: 20px; \}/, "Follower and Following controls must share compact mobile typography");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__identityLine \{ min-height: 0; \}/, "Linked and unlinked mobile identities should share the same compact text-row height");
  assert.doesNotMatch(css, /\.portfolioViewer__identityLine--linked/, "The linked-X state should not reserve extra identity-row height");
  assert.match(profileBar, /<PortfolioPerformanceSummary empty=\{performanceEmpty\} \/>/, "The external social header should own the desktop performance summary rail and its empty state");
  assert.match(css, /\.portfolioViewer__chart \{[^}]*border-bottom: 1px solid var\(--divider\);/, "The Portfolio performance chart should use the darker shared divider below the graph");
  assert.match(appShell, /externalSummary=1/, "The embedded portfolio should hide its duplicate desktop summary when the outer rail is present");
  assert.match(css, /@media \(min-width: 1100px\) \{[\s\S]*?\.portfolioViewer__social \{ grid-area: 1 \/ 1; justify-self: end; margin-left: 0; \}/, "Desktop follow and connection counts should remain one group at the feed-filter edge");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__social \{[^}]*margin: 0;[^}]*display: grid;[^}]*grid-template-columns: minmax\(0, 1fr\) auto;[^}]*gap: 8px;/, "The mobile profile actions should stay inside the viewport gutter and align to the stacked identity group");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.portfolioViewer__counts \{[^}]*min-width: 0;[^}]*display: flex;[^}]*align-items: center;[^}]*gap: 20px;/, "The mobile connection counts should stay compact without pushing Follow offscreen");
  assert.match(css, /\.portfolioViewer__summary \{ position: absolute;[^}]*top: 16px;[^}]*right: var\(--page-gutter\);[^}]*width: 332px;/, "The desktop performance rail should overlay the open right column without increasing profile-header height");
  assert.match(portfolio, /@media \(min-width:1100px\)\{\.summary\{margin-top:0\}\}/, "Desktop Portfolio should keep the P&L rail inside its frame so the top edge is not clipped");
  assert.doesNotMatch(css, /\.portfolioViewer__follow \{ grid-area: 1 \/ 2;/, "Desktop follow control should not be separated into the analytics-rail column");
  assert.match(phaseTwelve, /<PhasePortfolioFollowSpecimen\b/);
  assert.match(phaseTwelve, /<PhaseSocialConnectionsSpecimen\b/, "The connections dialog should be its own Phase 12 documentation component");
  assert.match(portfolioSpecimen, /const \[connectionTab, setConnectionTab\] = useState<"followers" \| "following" \| null>\(null\);/, "The Social specimen should open connection lists from the follower and following counts");
  assert.match(portfolioSpecimen, /onOpenConnections=\{setConnectionTab\}/, "The Social specimen count controls should open the matching connection list");
  assert.match(portfolioSpecimen, /connectionTab && <SocialConnectionsDialog/, "The Social specimen should render the shipping followers and following dialog");
  assert.match(portfolioSpecimen, /onClose=\{\(\) => setConnectionTab\(null\)\}/, "The Social specimen connection list should be dismissible");
  assert.doesNotMatch(phaseTwelve, /<RecentWinners\b|<PhaseRecentWinnersSpecimen\b/, "The Social component page must not recreate the Recent winners section");
  assert.match(profileBar, /<FollowButton\b/);
  assert.match(profileBar, />Followers</);
  assert.match(profileBar, />Following</);
  assert.match(profileBar, /function SocialConnectionsDialog/);
  assert.match(profileBar, /className="dialogLayer socialConnections"/);
  assert.match(profileBar, /className="dialogScrim socialConnections__scrim"/);
  assert.match(profileBar, /className="socialConnections__close"[\s\S]*?<LibraryIcon name="X"/);
  assert.match(css, /\.socialConnections__head \{[^}]*align-items: center;/, "The dialog title and close control should share one vertical center");
  assert.match(css, /\.socialConnections__dialog \{[^}]*height: min\(680px, calc\(100dvh - 32px\)\);[^}]*max-height: none;[^}]*display: flex;[^}]*flex-direction: column;/, "The dialog should establish a definite responsive height for its internal flex layout");
  assert.match(css, /\.socialConnections__head \{[^}]*flex: none;[^}]*align-items: center;/, "The dialog header should retain its intrinsic height");
  assert.match(css, /\.socialConnections__tabs \{[^}]*flex: none;/, "The connection tabs should retain their intrinsic height");
  assert.match(css, /\.socialConnections__panel \{[^}]*min-height: 0;[^}]*flex: 1 1 auto;[^}]*display: flex;[^}]*flex-direction: column;/, "The selected connections tabpanel should own all remaining dialog height");
  assert.match(css, /\.socialConnections__list \{[^}]*min-height: 0;[^}]*flex: 1;[^}]*overflow-y: auto;[^}]*overscroll-behavior: contain;[^}]*scrollbar-gutter: stable;[^}]*margin-top: 8px;[^}]*padding: 0 0 12px;/, "The connection list should contain overscroll and leave clearance around its rows");
  assert.match(profileBar, /isSelf && tab === "following" \? following : fixtureHandles/, "the owner's Following list should use live follow state");
  assert.match(profileBar, /const profileConnections = socialConnectionsFor\(profile\.handle\)/, "Each profile should resolve independent Followers and Following fixtures through the Social registry");
  assert.match(profileBar, /role="list" aria-label=\{visibleCountLabel\} aria-describedby=\{partialDescriptionId\}/, "The connections list should announce how many people are actually rendered");
  assert.match(profileBar, /className="socialConnections__row" role="listitem"/, "Rendered connection rows should expose list-item semantics");
  assert.match(profileBar, /visiblePeople\.map[\s\S]*?<FollowButton\b/, "connection rows should allow follow and unfollow");
  assert.match(profileBar, /followLabel=\{isSelf && tab === "followers" \? "Follow back" : "Follow"\}/, "non-mutual followers on the owned Portfolio should offer Follow back");
  assert.match(appShell, /portfolioProfile \?\? \{ \.\.\.SELF_PROFILE, avatar: linkedXAccount\?\.avatar \?\? SELF_PROFILE\.avatar, xHandle: linkedXAccount\?\.handle \}/, "The owned Portfolio header should conserve the signed-in account's avatar and X linkage state");
  assert.match(appShell, /socialHeader=1/, "the embedded portfolio should hide its duplicate identity header");
  assert.match(portfolio, /social-header-external/);
  assert.match(css, /\.socialConnections__dialog/);
  assert.match(phaseTwelve, /Portfolio profile follow control/);
  assert.match(phaseTwelve, /Social connections dialog/);
  assert.match(page, /const SOCIAL_CONNECTION_LIST_OPTIONS[\s\S]*?Followers[\s\S]*?Following/, "The dialog review should expose both connection lists");
  assert.match(page, /const SOCIAL_CONNECTION_COUNT_OPTIONS[\s\S]*?Populated[\s\S]*?0 followers[\s\S]*?0 following/, "Social documentation should expose populated and each useful single-list empty state");
  assert.doesNotMatch(page, /label: "Both 0"/, "Social documentation should not expose a redundant all-zero connection control");
  assert.match(page, /const SOCIAL_X_LINK_OPTIONS[\s\S]*?Linked X[\s\S]*?No linked X/, "Profile documentation should expose linked and unlinked X states");
  assert.match(page, /useSpecimenUrlState\("profileX", SOCIAL_X_LINK_OPTIONS\)/, "The linked-X review state should survive direct component review links");
  assert.match(page, /isPortfolioFollowReview[\s\S]*?>Linked account<[\s\S]*?SOCIAL_X_LINK_OPTIONS\.map/, "The Portfolio profile toolbar should expose the linked-account control");
  assert.match(page, /function PhaseSocialConnectionsSpecimen[\s\S]*?accountState[\s\S]*?isSelf[\s\S]*?<SocialConnectionsDialog/, "The dialog review should cover public and owned portfolios with the shipping dialog");
  assert.match(page, /function useBottomSheetFocus[\s\S]*?lockPageScroll = true[\s\S]*?if \(lockPageScroll\) document\.body\.style\.overflow = "hidden"/, "Shipping modal sheets must retain background scroll locking by default");
  assert.match(page, /function PhaseSocialConnectionsSpecimen[\s\S]*?<SocialConnectionsDialog[\s\S]*?lockPageScroll=\{false\}/, "The staged Social dialog must not lock the outer documentation page");
  assert.match(page, /isSocialConnectionsReview[\s\S]*?>List<[\s\S]*?SOCIAL_CONNECTION_LIST_OPTIONS\.map/, "The dedicated dialog section should outline its list scenarios in the review toolbar");
  assert.match(page, /isPortfolioFollowReview \|\| isSocialConnectionsReview[\s\S]*?phaseComponentReviewConnectionControls[\s\S]*?>Connections<[\s\S]*?SOCIAL_CONNECTION_COUNT_OPTIONS\.map/, "Profile and dialog documentation should share one dedicated-row zero-count control group");
  assert.match(css, /\.phaseComponentReviewConnectionControls \{[^}]*flex: 1 0 100%;[^}]*display: flex;[^}]*flex-wrap: wrap;/, "The Connections group must move to a complete second toolbar row before any individual option can wrap");
});

test("Community components use shared cards and expose disclosure, copied, and reaction states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const socialRegistry = await readFile(new URL("../app/social/registry.ts", import.meta.url), "utf8");
  const shareholderPrototype = await readFile(new URL("../docs/handoff/phase-12-community-picks-shareholder-prototype.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const feed = sliceBetween(page, "function TailFadeFeed", "function SettingsProfileCard");
  const reactions = sliceBetween(page, "function Reactions", "type CryptoAssetId");
  const card = sliceBetween(page, "function CommunityPickCard", "function TailFadeFeed");
  const followButton = sliceBetween(page, "function FollowButton", "function PortfolioProfileFollowBar");
  const compactCopy = sliceBetween(page, "function communityPickCopy", "function slipLegDetail");
  const specimens = sliceBetween(page, "function PhaseCommunityPickCardSpecimen", "function PhasePortfolioFollowSpecimen");
  const phaseTwelve = sliceBetween(page, ": phase === 12 ? <>", ": phase === 13 ? <>");

  assert.match(feed, /<CommunityPickCard\b/);
  assert.match(feed, /if \(entries\.length === 0\) return null;/, "The Community section should be hidden when it has no picks");
  assert.doesNotMatch(feed, /<CommunityFeedEmpty\b/);
  assert.match(page, /function rankedCommunityFeed[\s\S]*?selectVisibleSocialFeed\([\s\S]*?phase,[\s\S]*?isEligible: communityEntryIsEligible/, "The lobby should apply launch phase and market eligibility before prioritizing followed profiles");
  assert.match(feed, /useState\(\(\) => rankedCommunityFeed\(following, demoPhase\)\)/, "The initial Community ranking should use current phase and follow state");
  assert.match(page, /const HOME_COMMUNITY_PICK_LIMIT = 2;/, "Day 1 Home must cap Community picks at two cards");
  assert.match(page, /function rankedCommunityFeed[\s\S]*?\.slice\(0, HOME_COMMUNITY_PICK_LIMIT\)/, "The Home cap must apply after eligibility and followed-first ranking");
  assert.match(feed, /rankedCommunityFeed\(following, demoPhase, retiredEntryIds\.current\)/, "Phase or following changes should immediately rerank the visible Community feed");
  assert.match(socialRegistry, /id: "feed-mahomes", domain: "sports"[\s\S]*?id: "feed-crypto", domain: "crypto"[\s\S]*?id: "feed-mentions", domain: "mentions"[\s\S]*?id: "feed-culture", domain: "culture"/, "The canonical initial Community feed should represent Sports, Crypto, Mentions, and Culture together");
  assert.doesNotMatch(feed, /FOLLOW_FEED\.filter\(\(entry\) => following\.includes\(entry\.handle\)\)/);
  assert.match(feed, /following=\{following\.includes\(entry\.handle\)\} onToggleFollow=\{onToggleFollow\}/);
  assert.match(feed, /onCopySelections=\{onCopySelections\}/);
  assert.equal((card.match(/<FollowButton\b/g) ?? []).length, 1, "Community cards should expose the shared follow control only in the desktop header");
  assert.match(card, /<FollowButton handle=\{entry\.handle\} following=\{following\} onToggle=\{onToggleFollow\} size="sm" \/>/);
  assert.match(page, /const DEFAULT_FOLLOWING = SOCIAL_DEFAULT_FOLLOWING/, "The initial Community following state should come from the governed Social connections registry");
  assert.match(page, /SOCIAL_REACTION_EMOJI\.map\(\(emoji\) =>/, "The reaction picker should use the governed Social reaction set");
  assert.match(socialRegistry, /SOCIAL_MAX_UNIQUE_REACTIONS = 5/, "Community reactions must govern the five-unique cap in the Social registry");
  assert.match(reactions, /current\.length >= SOCIAL_MAX_UNIQUE_REACTIONS/, "Community cards must refuse a sixth active unique reaction");
  assert.match(reactions, /\{!uniqueReactionLimitReached && <div className="reactionAddWrap">/, "The plus-style Add reaction control must disappear when five unique reactions are visible");
  assert.doesNotMatch(reactions, /disabled=\{uniqueReactionLimitReached/, "The cap state must hide Add reaction rather than expose an inert picker");
  assert.match(specimens, /effectiveState === "reaction-limit"[\s\S]*emoji: "👍", count: 1, mine: true[\s\S]*emoji: "💀"[\s\S]*emoji: "🔥"[\s\S]*emoji: "😂"[\s\S]*emoji: "🚀"/, "The reaction-limit specimen must exercise all five active slots and provide one removable viewer reaction so Add reaction restoration can be verified");
  assert.match(shareholderPrototype, /const SOCIAL_MAX_UNIQUE_REACTIONS = 5;/, "The standalone Phase 12 prototype must share the five-unique cap");
  assert.match(shareholderPrototype, /const add = list\.length < SOCIAL_MAX_UNIQUE_REACTIONS \? `<div class="reactionAddWrap">[\s\S]*: "";/, "The standalone prototype must omit Add reaction at the cap and restore it below the cap");
  assert.doesNotMatch(shareholderPrototype, /reactionPicker__option:disabled|data-pick-react="\$\{e\}"\$\{/, "The standalone prototype must not preserve the retired disabled-at-cap picker behavior");
  assert.match(card, /const copyAll = \(\) => onCopySelections\(isTailed \? slipLegs : slipLegs\.filter\(\(leg\) => !selected\.some\(\(item\) => item\.id === leg\.id\)\)\);/);
  assert.match(page, /availableSelections\.every\(\(selection\) => items\.some\(\(item\) => item\.id === selection\.id\)\)[\s\S]*?items\.filter\(\(item\) => !availableSelections\.some\(\(selection\) => selection\.id === item\.id\)\)/, "Copied Community combos should remove all of their picks on a second click");
  assert.match(card, /communityPickCopy\(leg, legGame\)/, "Community rows should use one compact pick sentence");
  assert.match(page, /function communityPickMobileCopy[\s\S]*?return copy\.replace\(metric\.player, `\$\{nameParts\[0\]\[0\]\}\. \$\{nameParts\.at\(-1\)\}`\);/, "Mobile Community player props should use first-initial last-name copy");
  assert.match(card, /const hasCompactMobileCopy = mobilePickCopy !== displayPickCopy;/, "Community rows should detect player props that need a compact mobile name");
  assert.match(card, /feedEntry__copyFull[\s\S]*?feedEntry__copyMobile/, "Community player props should render desktop and mobile copy variants");
  assert.match(compactCopy, /function communityPickDisplayCopy[\s\S]*?replace\(\/\\bup\\b\/gi, "▲"\)\.replace\(\/\\bdown\\b\/gi, "▼"\)/, "Crypto Community picks must reuse the shared triangle direction language");
  assert.match(card, /aria-label=\{hasCompactMobileCopy \|\| leg\.feed\?\.domain === "crypto" \? pickCopy : undefined\}/, "Compact player props and crypto direction summaries must retain their full spoken labels");
  assert.match(compactCopy, /replace\(\/ yards\$\/, " yds"\)/, "Yardage props should use the compact yds label");
  assert.doesNotMatch(compactCopy, /opponentSuffix/, "Sports pick titles should not append the opponent inline");
  assert.match(compactCopy, /if \(selection\.feed\) return includeSchedule \? selection\.feed\.context \?\? "" : "";/, "Non-sports picks should show shared market timing only once per event");
  assert.match(compactCopy, /const schedule = `\$\{shortDay\(game\.day\)\}, \$\{shortTime\(game\.time\)\}`;/, "Sports pick subtitles should separate the event date and time with a comma");
  assert.match(compactCopy, /return includeSchedule \? `@ \$\{opponent\} • \$\{schedule\}` : `@ \$\{opponent\}`;/, "Team and player picks should show the shared schedule once and retain opponent context on later same-event legs");
  assert.doesNotMatch(compactCopy, /selection\.detail\}\$\{selection\.feed\.context/, "Community pick titles should not repeat subtitle details inline");
  assert.match(card, /const subtitle = communityPickSubtitle\(leg, legGame, isFirstLegForEvent\);/);
  assert.match(card, /const isFirstLegForEvent = legs\.find\(\(candidate\) => candidate\.gameId === leg\.gameId\)\?\.id === leg\.id;/, "Grouped picks should only show shared event context on their first leg");
  assert.match(card, /\{subtitle && <small>\{subtitle\}<\/small>\}/);
  assert.match(socialRegistry, /id: "feed-crypto"[\s\S]*?selectionIds: \["mkt-crypto-multi"\]/, "Kai's Community card should use the complete BTC, ETH, and SOL multi-asset market");
  assert.match(page, /function pickCountForSelections[\s\S]*?selection\.feed\?\.domain === "crypto"[\s\S]*?selection\.feed\.assets\.length/, "A grouped multi-asset Crypto window must count each underlying asset as a pick");
  assert.match(page, /title: "Choose one Crypto window type", body: "A multi-asset window can’t be combined with a single-asset window\. Remove one to continue\."/, "The slip must explain the incompatible Crypto window shapes");
  assert.match(page, /Boolean\(item\.feed\.assets\?\.length\) !== selectionIsMultiAsset/, "The slip must detect a multi-asset and single-asset window in the same Crypto interval");
  assert.match(page, /"Bitcoin price up", 1\.5[\s\S]*?"Ethereum price up", 1\.5[\s\S]*?"Solana price down", 1\.5/, "Crypto Community picks must use the source product's per-leg multiplier");
  assert.match(socialRegistry, /id: "feed-hurts"[\s\S]*?selectionIds: \["kc-ml", "kc-over", "mahomes-275", "kelce-6rec"\]/, "The Community feed should retain a valid same-game combo longer than three picks");
  assert.match(card, /const visibleLegs = legs\.slice\(0, 3\);/, "Long Community entries should keep three picks visible on the card");
  assert.match(card, /aria-haspopup="dialog"[\s\S]*?setEntryModalOpen\(true\)/, "The long-entry disclosure should open the full entry modal");
  assert.match(card, />\+ \{hiddenCount\} more<\/button>/, "Long Community entries should state how many picks remain hidden");
  assert.match(card, /className="winnerEntryModal communityEntryModal" role="dialog"/, "Long Community entries should reuse the winner-style modal treatment");
  assert.match(card, /useBottomSheetFocus<HTMLElement>\(entryModalOpen[\s\S]*?ref=\{entryModalFocus\.ref\} tabIndex=\{-1\} onKeyDown=\{entryModalFocus\.onKeyDown\}/, "The Community full-entry modal should move, trap, and restore focus through the shared contract");
  assert.match(socialRegistry, /selectionIds: \["mkt-nebius-cash", "mkt-nebius-gigawatt"\]/, "The Community feed should support multi-pick Mention entries");
  assert.match(socialRegistry, /selectionIds: \["mkt-bieber-boy"\]/, "The Community feed should support Culture entries");
  assert.match(page, /context: "Today, 10–10:15am", windowMinutes: 15/, "Crypto picks should use a Community-safe window of at least 15 minutes");
  assert.doesNotMatch(page, /context: "Today, 10–10:05am"/, "Five-minute Crypto windows should not be featured in Community Picks");
  assert.match(page, /function communityEntryIsEligible[\s\S]*?windowMinutes \?\? 0\) >= 15/, "Community eligibility should reject Crypto windows under 15 minutes");
  assert.match(page, /function communityEntryDomain[\s\S]*?domains\.size === 1/, "Community feed replacement should identify entries with a single market domain");
  assert.match(feed, /const nextEntries = rankedCommunityFeed\(followingRef\.current, demoPhase, retiredEntryIds\.current\)/, "A refreshed Community card must preserve phase safety, personalization, and the visible domain mix");
  assert.match(page, /function personFor[\s\S]*?followers: 0, following: 0/, "Fallback identities must include typed follower and following counts");
  assert.match(page, /if \(!componentReviewRouteResolved\) \{[\s\S]*?appShell--routeResolving/, "Phase review links should hold a neutral shell until their URL-backed route resolves");
  assert.match(feed, /setRefreshMessage\(SOCIAL_REFRESH_START_MESSAGE\)[\s\S]*?setRefreshMessage\(SOCIAL_REFRESH_COMPLETE_MESSAGE\)/, "Unavailable Community entries should use the canonical announcement contract");
  assert.match(socialRegistry, /SOCIAL_REFRESH_START_MESSAGE = "Refreshing an unavailable combo…"[\s\S]*?SOCIAL_REFRESH_COMPLETE_MESSAGE = "Community picks refreshed"/);
  assert.match(feed, /prefers-reduced-motion: reduce/, "The replacement timing should honor reduced-motion preferences");
  assert.match(card, /feedCard--replacing[\s\S]*?feedCard--refreshed/, "Community cards should expose outgoing and replacement animation states");
  assert.match(page, /context: "Nebius Q2 call • Aug 12, 8am"/, "Mention picks should separate the call date and time with a comma");
  assert.match(page, /context: "To be a boy"/, "Culture picks should separate the market title from the selected outcome");
  assert.match(page, /artwork: "\/assets\/social\/bitcoin-community\.png"/, "Bitcoin picks should use the supplied Bitcoin artwork");
  assert.match(page, /artwork: "\/assets\/social\/ethereum-community\.png"/, "Ethereum picks should use the supplied Ethereum artwork");
  assert.match(page, /artwork: "\/assets\/social\/solana-community\.png"/, "Solana picks should use the supplied Solana artwork");
  assert.match(page, /artwork: "\/assets\/markets\/nebius-mark\.svg"/, "Nebius picks should use the Nebius identity mark rather than a generic topic image");
  assert.match(page, /mark: "MULTI"[\s\S]*?artwork: "\/assets\/markets\/crypto-price-multiasset\.png"/, "Multi-asset Community picks should use the shared multi-asset chart artwork");
  assert.match(page, /artwork: "\/assets\/markets\/culture-thumb-family\.jpg"/, "Culture picks should use their topic image");
  assert.match(card, /feedEntry__asset feedEntry__asset--\$\{leg\.feed\.domain\} feedEntry__asset--\$\{leg\.feed\.mark\.toLowerCase\(\)\}/, "Community rows should render available asset and topic artwork");
  assert.match(card, /leg\.feed\?\.assets && leg\.feed\.artwork/, "Multi-asset Community picks should render their shared artwork ahead of the directional fallback");
  assert.match(page, /const copySelectionsToSlip = \(selections: Selection\[\]\) => \{[\s\S]*?availableSelections\.every\(\(selection\) => items\.some\(\(item\) => item\.id === selection\.id\)\)[\s\S]*?availableSelections\.reduce\([\s\S]*?nextSportsSelection\(next, selection\)/, "Community cards should toggle every leg in one functional slip update");
  assert.match(page, /const isFeedMarketSelection = Boolean\(selection\.feed\)[\s\S]*?!isFeedMarketSelection && item\.group === selection\.group/, "Non-sports Community selections with the same outcome direction must remain distinct picks");
  assert.doesNotMatch(card, /className=[^\n]*followButton/, "Community cards must not hand-roll a parallel follow control");
  assert.match(followButton, /aria-pressed=\{following\}/);
  assert.match(followButton, /event\.stopPropagation\(\); onToggle\(handle\);/);
  assert.match(css, /\.feedCard__headActions \{[^}]*display: flex;[^}]*align-items: center;[^}]*gap: 8px;/);
  assert.match(css, /\.feedCard__headActions \.sharePageMenu \{ margin-left: 0; \}/);
  assert.match(css, /@media \(max-width: 520px\) \{[\s\S]{0,240}\.feedCard__head \{[^}]*flex-wrap: nowrap;[^}]*\}[\s\S]{0,180}\.feedCard__headActions \{[^}]*width: auto;[^}]*justify-content: flex-end;/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.tailFadeList \{[^}]*grid-auto-flow: column;[^}]*overflow-x: auto;[\s\S]*?\.feedCard__headActions \.followButton \{ display: none; \}/, "Community cards should use the reviewed mobile rail and hide the Follow action on compact screens");
  assert.doesNotMatch(card, /feedCard__followMobile/, "Community cards should not render a second Follow action in the mobile footer");
  assert.match(css, /\.feedCopyButton--on \{ background: var\(--color-text-primary\); color: var\(--color-text-inverse\); \}/, "Copied Community picks should use the shared inverse selected-selector treatment");
  assert.match(css, /\.feedCopyButton--on img \{ opacity: 1; filter: brightness\(0\); \}/);
  assert.match(css, /\.feedCard--replacing \{[^}]*opacity: 0;[^}]*transform: translateY\(8px\);/);
  assert.match(css, /\.feedCard--refreshed \{ animation: communityCardRefreshIn/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.feedCard--refreshed \{ animation: none; \}/);
  assert.match(css, /\.tailFadeList \{[^}]*align-items: stretch;/, "Desktop Community grid rows should stretch shorter cards to the height of their tallest sibling");
  assert.match(css, /\.feedCard \{[^}]*height: 100%;/, "Desktop Community cards should fill their grid row so footer actions align across columns");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.tailFadeList \{[^}]*align-items: stretch;[^}]*\}[\s\S]*?\.feedCard \{ height: auto; \}/, "Mobile Community rail cards should retain natural content height within a consistent track");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.followButton--sm \{ min-height: 44px; \}[\s\S]*?\.reactionChip \{[\s\S]*?height: 44px;[\s\S]*?\.reactionChip::before \{[\s\S]*?inset: 7px 0;[\s\S]*?\.feedCopyButton \{ min-height: 44px; \}/, "Community card controls must provide 44px touch targets while reactions retain a compact 30px painted pill");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.feedCard__footer,[\s\S]*?\.reactionsRow \{ flex-wrap: nowrap; \}[\s\S]*?\.reactionsRow \{ flex: 1 1 auto; gap: 4px; \}/, "Phone Community reactions, add, and copy controls must stay on one line");
  assert.match(css, /\.feedShareMenu--header \{[\s\S]*?margin-right: -12px;[\s\S]*?\}/, "The mobile share glyph should align with the card's trailing content edge while retaining its 44px target");
  assert.match(css, /\.feedEntry__more \{[^}]*font-weight: 400;/, "Community disclosure text should use a regular, lighter weight");
  assert.match(css, /\.feedEntry > \.teamChip--sm \{ width: 32px; height: 32px; font-size: 10px; \}/, "Community team chips should use the requested 32px size without changing shared small chips");
  assert.match(css, /\.feedEntry__mark \{[\s\S]*?width: 32px;[\s\S]*?height: 32px;/, "Non-sports Community entries should retain the same identity-mark footprint as sports");
  assert.match(css, /\.feedEntry__asset \{[\s\S]*?width: 32px;[\s\S]*?height: 32px;/, "Community artwork should align to the shared identity footprint");
  assert.match(css, /\.feedEntry__asset \{[^}]*?border-radius: 8px;/, "Every Community market thumbnail should use the shared square treatment");
  assert.match(css, /\.feedAvatar \{[^}]*?border-radius: 50%;/, "Community member avatars should remain circular");
  assert.match(css, /@media \(max-width: 520px\) \{\s*\.feedEntry__copy strong \{ white-space: normal; \}\s*\}/, "Compact pick sentences should wrap rather than truncate on phones");
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.feedEntry__copyFull \{ display: none; \}[\s\S]*?\.feedEntry__copyMobile \{ display: inline; \}/, "Mobile Community cards should reveal abbreviated player-prop copy");
  assert.match(card, /<Reactions\b/);
  assert.match(card, /<SharePageMenu\b/);
  for (const state of ["collapsed", "expanded", "copied", "reaction-limit", "no-reactions"]) {
    assert.match(specimens, new RegExp(`"${state}"`), `Community cards must expose ${state}`);
  }
  assert.match(specimens, /const \[following, setFollowing\] = useState\(false\);/);
  assert.match(specimens, /<CommunityPickCard[^>]*following=\{following\}[^>]*onToggleFollow=\{\(\) => setFollowing/);
  assert.doesNotMatch(phaseTwelve, /<PhaseCommunityEmptySpecimen\b/);
  assert.doesNotMatch(phaseTwelve, /<PhaseCommunityPicksSpecimen\b|<TailFadeFeed\b/, "The component page must not recreate the full feed");
});

test("mobile share uses an edge-anchored sheet without a filled icon state", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const shareMenu = sliceTopLevelFunction(page, "SharePageMenu");

  assert.match(shareMenu, /className="sharePageBackdrop"[\s\S]*?aria-label="Close share menu"[\s\S]*?setOpen\(false\)/);
  assert.match(css, /@media \(max-width: 520px\) \{[\s\S]*?\.sharePageTrigger \{ width: 44px; height: 44px; padding: 12px; \}/);
  assert.match(css, /\.sharePageTrigger:hover,[\s\S]*?\.sharePageTrigger\[aria-expanded="true"\] \{ background: transparent; color: var\(--color-text-primary\); \}/);
  assert.match(css, /\.sharePageBackdrop \{[^}]*position: fixed;[^}]*inset: 0;[^}]*background: rgb\(0 0 0 \/ \.48\);/);
  assert.match(css, /\.sharePagePopover \{[^}]*position: fixed;[^}]*right: 0;[^}]*bottom: 0;[^}]*left: 0;[^}]*width: 100%;[^}]*border-radius: var\(--radius-24\) var\(--radius-24\) 0 0;/);
  assert.match(css, /@keyframes sharePageSheetIn[\s\S]*?translateY\(100%\)[\s\S]*?translateY\(0\)/);
});

test("phase 1 exposes Featured contest card variants through one shared specimen", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const phaseOne = sliceBetween(page, "const content = phase === 1 ? <>", ": phase === 2 ? <>");
  const variants = sliceBetween(page, "const FEATURED_CONTEST_COMPONENT_VARIANTS", "function PhaseFeaturedContestCardSpecimen");

  assert.match(phaseOne, /<PhaseFeaturedContestCardSpecimen\b/);
  for (const variant of ["core-roster", "core-survivor", "crypto-prediction", "crypto-outcast", "culture-tweet", "culture-mentions"]) assert.match(variants, new RegExp(`card: "${variant}"`));
  assert.match(css, /\.homeContestCard__titles \{[^}]*display: flex;[^}]*flex-direction: column;[^}]*gap: var\(--space-12\);/s, "Wide featured-card chips should remain beneath the title block");
  assert.match(css, /\.homeContestCard__chips \{[^}]*justify-content: flex-start;/s, "Wide featured-card chips should stay left-aligned with the title");
  assert.match(css, /\.homeContestCard__titles > div:first-child \{[^}]*align-self: stretch;/s, "Wide featured-card titles should stay adjacent to their medallions instead of centering in the remaining width");
});

test("sports specimens reuse the in-context component renderers and expose lifecycle states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");
  const slipNotices = sliceBetween(page, "const SLIP_NOTICE_SPECIMENS", "function SportsSlipWarningsSpecimen");

  for (const sharedRenderer of ["SportsHeroBlockSpecimen", "SportsCompactMatchupSpecimen", "HomeComboCard", "SportsScoreboardSpecimen", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsSlipVariantsSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(sportsInventory, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must be rendered by the sports component pages`);
  }
  assert.match(sportsInventory, /<SportsSlipVariantsSpecimen game=\{specimenGame\}/);
  assert.match(sportsInventory, /<SportsSlipWarningsSpecimen/);
  assert.match(sportsInventory, /Phase 0 and Phase 6 catalogue follows the seven-case priority/);
  assert.match(sportsInventory, /Cross-game Sports parlays are valid and never produce a composition warning by themselves/);
  assert.doesNotMatch(page, /One game per combo/, "Cross-game Sports parlays must not restore the retired same-game warning");
  assert.doesNotMatch(page, /const spansGames =|\|\| spansGames|spansGames &&/, "Multiple fixture IDs must not block submission");
  assert.match(slipNotices, /id: "correlated"[\s\S]*?title: "These picks can’t be quoted together"[\s\S]*?These outcomes are too closely related to price together\. Keep one and remove the rest\./);
  assert.ok(slipNotices.indexOf('id: "suspended"') < slipNotices.indexOf('id: "correlated"'));
  assert.ok(slipNotices.indexOf('id: "correlated"') < slipNotices.indexOf('id: "price-unavailable"'));
  assert.match(slipNotices, /without IDs, show the notice without guessing which legs to highlight\. Unknown failures remain Price unavailable\./);
  assert.doesNotMatch(sportsInventory, /phaseMatchupCard|phaseComboCard|phaseScoreboard|phaseGameMatrix|phasePropRow|phaseLineupCard/, "Sports specimens must not use parallel mock renderers");

  for (const sharedRenderer of ["CompactMatchupCard", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsScoreboardSpecimen", "SportsSlipVariantsSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(leagueDeltas, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must render the NHL and NBA difference`);
  }
  assert.match(leagueDeltas, /<SportsSlipVariantsSpecimen game=\{specimenGame\}/);
  assert.match(leagueDeltas, /NHL-compatible picks/);
  assert.match(leagueDeltas, /NBA-compatible picks/);
  assert.match(leagueDeltas, /shared entry lifecycle uses hockey stats/);
  assert.match(leagueDeltas, /shared entry lifecycle uses basketball stats/);
  assert.equal((leagueDeltas.match(/className="phaseComponentDeltaNote"/g) ?? []).length, 7);
  assert.equal((leagueDeltas.match(/<span>Different from NFL\/NBA<\/span>/g) ?? []).length, 7);
  assert.match(css, /> \.phaseComponentDeltaNote \{[^}]*display: block;[^}]*border-left: 2px solid var\(--color-border-strong\);/);
  assert.match(specimen, /differences from NFL/);
  assert.doesNotMatch(leagueDeltas, /HomeComboCard|SportsProbabilityChart/, "Unchanged NFL discovery components must not be repeated on NHL or NBA pages");

  const scoreboard = sliceBetween(page, "function SportsScoreboardSpecimen", "function SportsGameCardSpecimen");
  assert.match(page, /type SportsDemoGameState =/);
  for (const state of ["nhl-power-play", "nhl-penalties", "nhl-two-man-advantage", "nhl-empty-net", "nhl-intermission", "nhl-playoff-overtime", "nhl-shootout", "nhl-final-so", "nba-bonus-both", "nba-end-quarter", "nba-halftime", "nba-double-overtime", "nba-final-2ot"]) {
    assert.match(page, new RegExp(`\\| "${state}"`), `League-aware scoreboard state ${state} must be typed`);
  }
  assert.match(page, /const sportsDemoStatesForLeague = \(league: LeagueId\) => league === "NHL" \? NHL_DEMO_GAME_STATES : league === "NBA" \? NBA_DEMO_GAME_STATES : SPORTS_DEMO_GAME_STATES;/);
  assert.match(scoreboard, /const availableStates = sportsDemoStatesForLeague\(reviewGame\.league\);/);
  assert.match(scoreboard, /availableStates\.map/);
  const productionScoreboard = sliceBetween(page, "function SportsScoreboard({", "function sportsLiveInventoryFor");
  assert.match(productionScoreboard, /game\.league !== "NBA" && presentation\.context/, "NBA matchup headers must omit launch-day possession and shot-clock context");
  const possessionMark = sliceBetween(page, "function PossessionMark", "function TimeoutIndicator");
  assert.doesNotMatch(possessionMark, /"Basketball"/, "NBA matchup headers must not show a possession icon before the live-data contract supports it");
  assert.match(scoreboard, /<SportsScoreboard game=\{reviewGame\} gameState=\{gameState\}/);
  assert.match(scoreboard, /!sportsStateHidesProbability\(gameState\) && <SportsProbabilityChart/);
  assert.match(scoreboard, /const presentation = reviewPresentation === "collapsed" \? "collapsed" : "expanded";/);
  assert.doesNotMatch(scoreboard, /Scoreboard presentation|>Expanded<|>Collapsed</, "automatic sticky behavior must not be exposed as a specimen toggle");
  assert.match(scoreboard, /phaseScoreboardSpecimen--\$\{presentation\}/);

  const entry = sliceBetween(page, "function SportsEntryStateSpecimen", "function PhaseReferralSpecimen");
  assert.doesNotMatch(entry, /\["pregame",/);
  assert.match(entry, /\["live", "won", "lost", "void", "partial"\]/);
  assert.match(entry, /gameState="live" started/);
  assert.match(entry, /\{ key: "game-prop", label: "Game prop" \}/);
  assert.match(entry, /phase-6-entry-game-prop/);
  assert.match(entry, /First-half total points/);
  assert.match(css, /\.entryCard__head \+ \.entryCard__legs:not\(:empty\) \{ margin-top: 12px; \}/);
  assert.match(entry, /<SportsEntriesPanel/);
  assert.doesNotMatch(entry, /<SportsLiveEntry|<SportsSettledEntry/, "The specimen must use the same entries panel as the event rail");
  assert.match(page, /decidedOutcome === "void"[\s\S]*?"entryCard__pill entryCard__pill--void"/);
  assert.match(css, /\.entryCard__pill--void \{ background: var\(--color-warning-bg\); color: var\(--color-warning-content\); \}/);
  assert.match(page, /<span className="entryCard__voidIcon" aria-label="Voided pick" \/>/);
  assert.match(css, /\.entryCard__voidIcon \{ width: 16px; height: 16px;[^}]*background: var\(--color-warning-content\);[^}]*mask: url\("\/assets\/icons\/MinusCircle\.svg"\)/);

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

test("Phase 6 portfolio documentation covers market entries, not contests", async () => {
  const [{ PORTFOLIO_SPORTS_SCENARIOS }, page] = await Promise.all([
    portfolioRegistryModule,
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
  ]);
  const portfolioStates = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");
  const phaseSix = sliceBetween(page, "const nflComponents =", "const leagueName =");
  const cards = sliceBetween(page, "function SportsPortfolioCardsSpecimen", "function SportsPortfolioSidepanelSpecimen");
  const panel = sliceBetween(page, "function SportsPortfolioSidepanelSpecimen", "const EARNINGS_PORTFOLIO_STATES");

  assert.doesNotMatch(portfolioStates, /key: "contest"/);
  assert.doesNotMatch(phaseSix, /scheduled roster contests|multi-entry contests/);
  assert.match(cards, /<PortfolioSpecimenFrame[^>]*phase=\{6\}/, "NFL Portfolio cards must frame the Phase 6 shipping inventory");
  assert.match(panel, /<PortfolioSpecimenFrame[^>]*phase=\{6\}/, "NFL Portfolio sidepanels must frame the Phase 6 shipping inventory");
  assert.match(panel, /function SportsPortfolioSidepanelSpecimen\(\{ reviewViewport \}/, "NFL Portfolio detail must receive the selected review viewport");
  assert.match(panel, /reviewViewport=\{reviewViewport\}/, "NFL Portfolio detail must pass the selected viewport to the shared Portfolio renderer");
  assert.doesNotMatch(panel, /<PortfolioSpecimenFrame[^>]*\smobile(?:\s|\/|>)/, "NFL Portfolio detail must not force the mobile bottom-sheet presentation");
  assert.match(phaseSix, /<SportsPortfolioSidepanelSpecimen reviewViewport=\{reviewViewport\}/, "Phase 6 must keep the detail presentation synchronized with its viewport control");

  const phaseSixCatalog = [...portfolioStates.matchAll(/\{ key: "([^"]+)", label: "([^"]+)"(?:, market: "([^"]+)")? \}/g)]
    .map(([, fixture, label, market]) => ({ fixture, label, market }));
  const supplementalPhaseZeroFixtures = new Set([
    "eagles-spread-won",
    "kelce-atd-single",
    "mahomes-passing-single",
    "brown-atd-won",
  ]);
  const phaseSixFixtures = new Set(phaseSixCatalog.map(({ fixture }) => fixture));
  const phaseZeroNflScenarios = PORTFOLIO_SPORTS_SCENARIOS.filter(({ id }) => id.startsWith("nfl-"));

  for (const authoritative of phaseSixCatalog) {
    const mirrors = phaseZeroNflScenarios.filter(({ fixture }) => fixture === authoritative.fixture);
    assert.equal(mirrors.length, 1, `Phase 0 must mirror authoritative Phase 6 fixture ${authoritative.fixture} exactly once`);
    assert.equal(mirrors[0].choiceLabel, authoritative.label, `Phase 0 label drifted from Phase 6 for ${authoritative.fixture}`);
    if (authoritative.market && mirrors[0].axes.family !== "operations") {
      const expectedGroup = {
        moneyline: "Moneyline",
        spread: "Spread / puck line",
        total: "Full-game total",
        "game-prop": "Game props",
        prop: "Player props",
      }[authoritative.market];
      assert.equal(mirrors[0].groupLabel, expectedGroup, `Phase 0 market assignment drifted from Phase 6 for ${authoritative.fixture}`);
    }
  }
  assert.deepEqual(
    phaseZeroNflScenarios.filter(({ fixture }) => !phaseSixFixtures.has(fixture)).map(({ fixture }) => fixture).sort(),
    [...supplementalPhaseZeroFixtures].sort(),
    "Phase 0-only NFL fixtures must remain an explicit supplemental set rather than silently extending Phase 6",
  );
  assert.match(page, /const PHASE_SIX_VARIABLE_COMBO_FIXTURE = "sgp-kc-buf"/);
  assert.match(page, /value\.specimen === PHASE_SIX_VARIABLE_COMBO_FIXTURE \? <PortfolioPickCountControl/);
});

test("Phase 6 combo lifecycle uses matchup titles and keeps pick counts out of titles", async () => {
  const [page, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const states = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");

  assert.match(states, /key: "combo"[\s\S]*?key: "sgp-phi-sf-pre", label: "Pregame"[\s\S]*?key: "sgp-kc-buf", label: "Live"/);
  assert.match(portfolio, /data-panel="sgp-cross-lost"[\s\S]{0,700}<div class="ft">Bills @ Chiefs Combo<\/div>/);
  assert.match(portfolio, /'sgp-cross-lost':\{[^\n]*brand:pteam\(\['BUF','KC'\],'nfl','Bills @ Chiefs Combo','Lost'\)/);
  assert.match(portfolio, /data-panel="sgp-kelce-void"[\s\S]{0,700}<div class="ft">Bills @ Chiefs Combo<\/div>/);
  assert.match(portfolio, /'sgp-kelce-void':\{[^\n]*brand:pteam\(\['BUF','KC'\],'nfl','Bills @ Chiefs Combo','Void'\)/);
  assert.match(portfolio, /cardMetrics=metrics; title='Bills @ Chiefs Combo'; subtitle='Sep 13'/);
  assert.doesNotMatch(portfolio, /Sunday 3-pick Combo/);
  assert.doesNotMatch(portfolio, /\d+-pick Combo/);
});

test("delayed and rescheduled sports events preserve their pregame context and probability history", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const probabilityRule = page.match(/const sportsStateHidesProbability[^\n]+/)?.[0] ?? "";
  const chart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "type EventChatMessage");

  assert.match(css, /\.matchupHeroProbe \{ display: none; \}/, "desktop scoreboard and entry rail must share one top edge");
  assert.match(css, /\.matchupHeroProbe \{ height: 1px; margin-bottom: -25px; display: block; \}/, "the sticky-scoreboard sentinel must remain active on mobile");
  assert.doesNotMatch(probabilityRule, /delayed|rescheduled/, "schedule interruptions must not discard the existing pregame probability history");
  assert.match(page, /const sportsStatePreservesPregameContext = \(state: SportsDemoGameState\) => state === "pregame" \|\| state === "delayed" \|\| state === "rescheduled";/);
  assert.match(scoreboard, /const showsPregameContext = sportsStatePreservesPregameContext\(gameState\);/);
  assert.match(scoreboard, /\{showsPregameContext && <em>\{game\.home\.record\}<\/em>\}/);
  assert.match(scoreboard, /\{showsPregameContext && <em>\{game\.away\.record\}<\/em>\}/);
  assert.match(scoreboard, /\{showsPregameContext && game\.league !== "NHL" && <small><CoverageMeta coverage=\{game\.coverage\} \/><\/small>\}/);
  assert.doesNotMatch(scoreboard, /Expected goalies • TBD/, "unknown goalie data should not create a placeholder row");
  assert.match(scoreboard, /\{showsPregameContext && <MatchupFormStats game=\{game\} variant="detail" \/>\}/);
  assert.match(chart, /const isPregameTimeline = sportsStateUsesPregameProbabilityTimeline\(gameState\);/);
  assert.match(chart, /const dateLabel = isPregameTimeline/);
  assert.match(detail, /const hideProbability = !showProbabilityCharts \|\| sportsStateHidesProbability\(gameState\);/);
  assert.match(detail, /\{!hideProbability && <SportsProbabilityChart game=\{game\} gameState=\{gameState\}/);
  assert.match(detail, /const marketsVisible = marketMode === "pregame-open" \|\| marketMode === "live-open";/, "only open NFL, NHL, and NBA markets may render the market surface");
  assert.match(detail, /\{marketsVisible && <div className="eventSection" data-section="markets">/);
  assert.doesNotMatch(detail, /sportsMarketNotice/, "unavailable sports markets must not be replaced by explanatory banners");
});

test("postponed sports events retain a paused pregame probability history", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const probabilityRule = page.match(/const sportsStateHidesProbability[^\n]+/)?.[0] ?? "";
  const chart = sliceBetween(page, "function SportsProbabilityChart", "function OddsLineChart");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "type EventChatMessage");

  assert.doesNotMatch(probabilityRule, /postponed/, "postponement must not discard the existing probability history");
  assert.match(page, /const sportsStateUsesPregameProbabilityTimeline = \(state: SportsDemoGameState\) => sportsStatePreservesPregameContext\(state\) \|\| state === "postponed";/);
  assert.match(chart, /const isPregameTimeline = sportsStateUsesPregameProbabilityTimeline\(gameState\);/);
  assert.match(chart, /const pulseEndpoints = gameState === "pregame" \|\| scenario\.presentation\.running;/);
  assert.match(detail, /\{marketsVisible && <div className="matchupWinnerPair"/);
  assert.match(scenario, /gameState === "postponed"[\s\S]{0,100}Markets are unavailable until a new date is confirmed/);
  assert.match(scenario, /disabledMessage[\s\S]{0,80}\? "disabled"/);
  assert.match(detail, /const marketsVisible = marketMode === "pregame-open" \|\| marketMode === "live-open";/);
  assert.doesNotMatch(detail, /lockVisibleMarkets/, "postponed inventory must be hidden instead of rendered as locked rows");
  assert.doesNotMatch(detail, /sportsMarketNotice/, "postponed events must not show a market-unavailable banner");
});

test("suspended scoreboards omit live context and possession while keeping a clear score lane", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");

  assert.match(scenario, /gameState === "suspended"[\s\S]{0,220}status: game\.league === "NHL" \? "Game paused" : "Game suspended", period: base\.period, context: `\$\{base\.clock\} · Existing entries remain active`/);
  assert.match(scoreboard, /const accessibleContext = isSuspended \? ""/);
  assert.match(scoreboard, /presentation\.period && !isSuspended && <span className="scoreboardCenter__state">/);
  assert.match(scoreboard, /hasLiveScore && !isSuspended && game\.league !== "NBA" && presentation\.context && <div/);
  assert.match(scoreboard, /presentation\.period && !isSuspended && <small>/);
  assert.match(scoreboard, /presentation\.context && !isSuspended && game\.league !== "NBA" && <span className=/);
  assert.equal((scoreboard.match(/hasLiveScore && !isSuspended && <PossessionMark/g) ?? []).length, 2);
  assert.match(scoreboard, /\{showsSettledDetail && <small className="scoreboardCenter__eventMessage">\{activeDetail\}<\/small>\}/);
  assert.doesNotMatch(scoreboard, /\{isSuspended && <small/);
  assert.match(css, /@media \(min-width: 901px\) \{[\s\S]{0,300}\.matchupScoreboard--suspended \{ grid-template-columns: minmax\(0, 1fr\) 280px minmax\(0, 1fr\); \}/);
  assert.match(css, /\.matchupScoreboard--suspended\.matchupScoreboard--active \{[\s\S]{0,160}grid-template-columns: 68px auto minmax\(116px, 1fr\) auto 68px;/, "the shared mobile suspended state should reserve enough width for its status");
  assert.match(css, /\.matchupScoreboard--suspended \.scoreboardMobileScoreline__state strong \{ font-size: 16px; line-height: 18px; white-space: nowrap; \}/, "the mobile suspended label should stay subordinate to the scores and remain on one line");
});

test("NHL power plays identify the advantaged team without an unsupported countdown", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const scoreboard = sliceTopLevelFunction(page, "SportsScoreboard");

  assert.doesNotMatch(scenario, /5-on-4/);
  assert.doesNotMatch(scenario.match(/"nhl-power-play": \{[^\n]+/)?.[0] ?? "", /context:/);
  assert.doesNotMatch(scenario, /1:12 remaining/);
  assert.match(scoreboard, /\["nhl-power-play", "nhl-penalties", "nhl-two-man-advantage"\]\.includes\(gameState\) \? \{ team: game\.home\.abbr \}/);
  assert.match(scoreboard, /powerPlay\?\.team === game\.home\.abbr && <NhlPowerPlayBadge \/>/);
  assert.match(scoreboard, /powerPlay\?\.team === game\.away\.abbr && <NhlPowerPlayBadge \/>/);
  assert.doesNotMatch(scoreboard, /powerPlay\.time/);
  assert.doesNotMatch(scoreboard, /NhlPowerPlayMeta/);
  assert.match(page, /className="scoreboardPowerPlay__badge" aria-label="Power play">PP<\/b>/);
  assert.match(css, /\.scoreboardPowerPlay__badge \{[^}]*background: var\(--color-warning-content\);[^}]*color: var\(--color-text-inverse\);/);
});

test("NHL multiple-penalty scoreboards identify the advantaged team without unsupported penalty clocks", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const scoreboard = sliceTopLevelFunction(page, "SportsScoreboard");
  const penalties = scenario.match(/"nhl-penalties": \{[^\n]+/)?.[0] ?? "";

  assert.match(penalties, /context: "4-on-3"/);
  assert.doesNotMatch(penalties, /game\.(?:home|away)\.abbr/);
  assert.doesNotMatch(penalties, /\d+:\d+[^\"]*\d+:\d+/);
  assert.match(scoreboard, /\["nhl-power-play", "nhl-penalties", "nhl-two-man-advantage"\]\.includes\(gameState\) \? \{ team: game\.home\.abbr \}/);
  assert.match(scoreboard, /powerPlay\?\.team === game\.home\.abbr && <NhlPowerPlayBadge \/>/);
});

test("NHL empty-net scoreboards lead with the affected team", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const emptyNet = scenario.match(/"nhl-empty-net": \{[^\n]+/)?.[0] ?? "";

  assert.match(emptyNet, /context: `\$\{game\.away\.abbr\} empty net`/);
  assert.doesNotMatch(emptyNet, /Empty net ·/);
});

test("NHL intermission scoreboards use one concise period-end label", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const intermission = scenario.match(/"nhl-intermission": \{[^\n]+/)?.[0] ?? "";

  assert.match(intermission, /presentation: \{ running: false, status: "End 2nd" \}/);
  assert.doesNotMatch(intermission, /status: "Intermission"|context: "5-on-5"/);
});

test("NHL default and overtime scoreboards omit routine manpower metadata", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");

  assert.doesNotMatch(scenario, /5-on-5|3-on-3/);
  assert.match(scenario, /"nhl-overtime"[^\n]+presentation: \{ running: true, status: "2:14", period: "OT" \}/);
  assert.match(scenario, /"nhl-playoff-overtime"[^\n]+presentation: \{ running: true, status: "12:41", period: "2OT" \}/);
  assert.doesNotMatch(scenario, /Playoffs/);
  assert.match(scenario, /"nhl-penalties"[^\n]+context: "4-on-3"/);
  assert.match(scenario, /"nhl-two-man-advantage"[^\n]+context: "5-on-3"/);
});

test("NHL shootouts replace SOG with distinct made and missed attempt indicators", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const situation = sliceTopLevelFunction(page, "ScoreboardTeamSituation");
  const shootout = scenario.match(/"nhl-shootout": \{[^\n]+/)?.[0] ?? "";

  assert.match(shootout, /presentation: \{ running: false, status: "Shootout", period: "Round 3" \}/);
  assert.doesNotMatch(shootout, /leads shootout/);
  assert.match(situation, /gameState === "nhl-shootout"/);
  assert.match(situation, /side === "home" \? \[true, true, false\] : \[true, false, false\]/);
  assert.match(page, /aria-label=\{`\$\{made\} scored, \$\{missed\} missed in \$\{results\.length\} shootout attempts`\}/);
  assert.match(css, /\.scoreboardShootout__attempt--made \{[^}]*background: var\(--color-text-primary\);/);
  assert.match(css, /\.scoreboardShootout__attempt--missed::before \{[^}]*content: "×";/);
  assert.match(css, /\.scoreboardShootout__attempt--missed::before \{[^}]*top: calc\(50% - 1px\);[^}]*left: 50%;[^}]*transform: translate\(-50%, -50%\);/);
});

test("NHL final shootout scoreboards state the shootout result", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const scoreboard = sliceTopLevelFunction(page, "SportsScoreboard");
  const finalShootout = scenario.match(/"nhl-final-so": \{[^\n]+/)?.[0] ?? "";

  assert.match(finalShootout, /status: "Final", context: `\$\{game\.home\.abbr\} won shootout 2–1`/);
  assert.match(scoreboard, /const showsSettledDetail = gameState === "nhl-final-so";/);
  assert.match(scoreboard, /showsSettledDetail && <small className="scoreboardCenter__eventMessage">\{activeDetail\}<\/small>/);
  assert.match(scoreboard, /presentation\.context && !isSuspended && game\.league !== "NBA" && <span className=/, "mobile scoreline should retain supported result context");
});

test("every sports scoreboard offers an optional postseason context header", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const scoreboard = sliceTopLevelFunction(page, "SportsScoreboard");
  const specimen = sliceTopLevelFunction(page, "SportsScoreboardSpecimen");

  assert.match(page, /if \(game\.league === "NHL"\) return \{ stage: "Game 6 · Eastern Conference Final", detail: `\$\{game\.home\.abbr\} leads series 3–2` \}/);
  assert.match(page, /if \(game\.league === "NBA"\) return \{ stage: "Game 6 · Western Conference Finals", detail: `\$\{game\.home\.abbr\} leads series 3–2` \}/);
  assert.match(page, /return \{ stage: "NFC Championship" \}/);
  assert.doesNotMatch(page, /stage: "NFC Championship", detail:/, "NFL postseason context must not repeat records from the team lanes");
  assert.match(scoreboard, /postseason \? " matchupScoreboard--postseason"/);
  assert.match(scoreboard, /className="scoreboardPostseasonHeader"/);
  assert.match(scoreboard, /\{postseason\.detail && <span>\{postseason\.detail\}<\/span>\}/);
  assert.doesNotMatch(scoreboard, /<strong>\{postseason\.stage\}<\/strong>/);
  assert.match(specimen, /aria-label="Season context"/);
  assert.match(specimen, />Regular season<\/button>/);
  assert.match(specimen, />Postseason<\/button>/);
  assert.match(specimen, /postseason=\{postseason \? sportsPostseasonContext\(reviewGame\) : undefined\}/);
  const postseasonHeaderCss = css.match(/\.scoreboardPostseasonHeader \{[^}]*\}/)?.[0] ?? "";
  assert.match(postseasonHeaderCss, /grid-column: 1 \/ -1;/);
  assert.doesNotMatch(postseasonHeaderCss, /border(?:-bottom)?:/, "postseason context must not add a divider hairline");
  assert.match(css, /\.scoreboardPostseasonHeader > span \{ color: inherit; font: inherit; \}/);
  assert.match(css, /\.matchupDetail\[data-hero-stuck="true"\] \.scoreboardPostseasonHeader \{ display: none; \}/);
});

test("sports event controls exclude entry-only settlement and correction states while Portfolio retains them", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const scoreboard = sliceBetween(page, "function SportsScoreboard", "function SportsMatchupDetail");
  const scenario = sliceBetween(page, "function sportsScenarioFor", "function sportsScoreboardPresentation");
  const portfolioStates = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");
  const nflEventStates = sliceBetween(page, "const SPORTS_DEMO_GAME_STATES", "const NHL_DEMO_GAME_STATES");
  const nhlEventStates = sliceBetween(page, "const NHL_DEMO_GAME_STATES", "const NBA_DEMO_GAME_STATES");
  const nbaEventStates = sliceBetween(page, "const NBA_DEMO_GAME_STATES", "const sportsDemoStatesForLeague");

  for (const [id, label] of [["delayed", "Delayed"], ["suspended", "Suspended"], ["rescheduled", "Rescheduled"], ["no-contest", "No contest"], ["postponed", "Postponed"], ["canceled", "Canceled"]]) {
    assert.match(page, new RegExp(`\\{ id: "${id}", label: "${label}" \\}`));
  }
  for (const catalog of [nflEventStates, nhlEventStates, nbaEventStates]) {
    assert.doesNotMatch(catalog, /settlement-pending|Settlement pending|stat-correction|Stat correction/);
  }
  assert.doesNotMatch(nflEventStates, /forfeit/i, "NFL should not offer a forfeit scenario because the league has no recorded forfeited games");
  assert.doesNotMatch(nhlEventStates, /forfeit/i, "NHL should not offer a forfeit scenario");
  assert.doesNotMatch(nbaEventStates, /forfeit/i, "NBA should not offer a forfeit scenario");
  assert.match(nhlEventStates, /\["delayed", "suspended", "rescheduled", "no-contest", "postponed", "canceled"\]/);
  assert.match(nbaEventStates, /\["delayed", "suspended", "rescheduled", "no-contest", "postponed", "canceled"\]/);
  assert.match(page, /const phaseGameStates = sportsDemoStatesForLeague\(phaseLeague\);/);
  assert.match(page, /const availableStates = sportsDemoStatesForLeague\(reviewGame\.league\);/);
  assert.match(page, /if \(!supportsState\) setSportsDemoGameState\("pregame"\);/);
  assert.match(page, /const gameState = availableStates\.some\(\(item\) => item\.id === requestedState\) \? requestedState : "pregame";/);
  assert.match(page, /New date to be announced/);
  assert.doesNotMatch(page, /New start time pending/);
  assert.match(scoreboard, /const mobileEventMessage = isCanceled \|\| isNoContest \? "Entries refunded" : eventMessage;/);
  assert.match(scoreboard, /isUnavailable && eventMessage && <small className="scoreboardCenter__eventMessage"><span className="scoreboardCenter__eventMessageDesktop">\{eventMessage\}<\/span><span className="scoreboardCenter__eventMessageMobile">\{mobileEventMessage\}<\/span><\/small>/);
  assert.match(scenario, /Game suspended/);
  assert.match(scenario, /game\.league === "NHL" \? "Game paused" : "Game suspended"/);
  assert.match(page, /No contest/);
  assert.doesNotMatch(page, /forfeit/i, "forfeit is not a supported Sports lifecycle concept");
  assert.doesNotMatch(portfolio, /forfeit/i, "forfeit is not a supported Portfolio scenario");
  assert.match(scoreboard, /const showsSettledDetail = gameState === "nhl-final-so";/);
  assert.match(scoreboard, /showsSettledDetail \? presentation\.context \?\? "" : ""/);
  assert.match(scoreboard, /showsSettledDetail \? null : presentation\.context/);
  assert.match(scoreboard, /<strong>\{presentation\.status\}<\/strong>[\s\S]*?\{presentation\.context && !isSuspended && game\.league !== "NBA" && <span/);
  assert.match(page, /Affected entries will be refunded/);
  assert.match(css, /\.matchupScoreboard--canceled \.scoreboardCenter__eventStatus \{ color: var\(--color-text-primary\); \}/);
  assert.match(css, /\.scoreboardCenter__eventMessageMobile \{ display: none; \}/);
  assert.match(css, /\.matchupScoreboard--unavailable:not\(\.matchupScoreboard--active\) > \.scoreboardCenter > small\.scoreboardCenter__eventMessage \{[\s\S]*?white-space: nowrap;/);
  assert.match(css, /\.scoreboardCenter__eventMessageDesktop \{ display: none; \}[\s\S]*?\.scoreboardCenter__eventMessageMobile \{ display: inline; \}/);
  assert.match(css, /@media \(min-width: 901px\)[\s\S]*?\.matchupScoreboard--canceled \.scoreboardCenter__eventMessage,[\s\S]*?\.matchupScoreboard--no-contest \.scoreboardCenter__eventMessage \{ max-width: none; white-space: nowrap; \}/);
  assert.doesNotMatch(scoreboard, /isUnavailable\s*&&\s*<SportsProbabilityChart/);
  assert.match(portfolioStates, /key: "phi-ml-postponed", label: "Postponed"/);
  assert.match(portfolioStates, /key: "phi-ml-canceled", label: "Canceled • refunded"/);
  for (const key of ["phi-ml-delayed", "phi-ml-suspended", "phi-ml-rescheduled", "phi-ml-settlement-pending", "phi-stat-correction", "phi-ml-no-contest"]) {
    assert.match(portfolioStates, new RegExp(`key: "${key}"`));
    assert.match(portfolio, new RegExp(`data-panel="${key}"`));
    assert.match(portfolio, new RegExp(`'${key}':\\{`));
  }
  assert.match(portfolio, /data-panel="phi-ml-postponed"[\s\S]*?SF @ PHI • Postponed/);
  assert.match(portfolio, /data-panel="phi-ml-canceled"[\s\S]*?<div class="fs">Canceled<\/div>/);
  assert.match(portfolio, /data-panel="phi-ml-suspended"[\s\S]*?Game suspended • Q3 7:12/);
  assert.doesNotMatch(portfolio, /Game suspended • Q3 7:12 • Awaiting ruling/);
  assert.match(portfolio, /data-panel="phi-ml-rescheduled"[\s\S]*?Rescheduled • Mon, Sep 14, 7:20pm/);
  assert.doesNotMatch(portfolio, /Rescheduled • Mon, Sep 14, 7:20pm • Pick carries over/);
  assert.doesNotMatch(portfolio, /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}(?:, \d{4})? • \d{1,2}(?::\d{2})?(?:am|pm)\b/);
  for (const key of ["phi-ml-postponed", "phi-ml-delayed", "phi-ml-suspended", "phi-ml-rescheduled", "phi-ml-settlement-pending"]) {
    const fixture = sliceBetween(portfolio, `'${key}':{`, "cta:{label:'Share'");
    assert.match(fixture, /metrics:\[\['1\.74x','Multiplier'\],\['\$25','Amount'\],\['\$43\.50','Potential payout'\]\]/);
    assert.doesNotMatch(fixture, /\['(?:Date TBD|Start pending|Active|Carries over|Settlement pending)','(?:Status|Pick)'\]/);
  }
  assert.match(portfolio, /'phi-ml-canceled':\{[\s\S]*?\['\$25','Refunded'\]/);
  assert.match(portfolio, /The game was canceled, so the pick was voided and your \$25 was refunded\./);
  assert.match(portfolio, /This demo uses the carry-over policy/);
  assert.match(portfolio, /remains Active until the official result is confirmed/);
  assert.match(portfolio, /changed from Won to Lost/);
});

test("sports entry sidebars use the concise Voided result only where leg-level status is useful", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const entryLeg = sliceBetween(page, "function SportsEntryLeg", "function SportsEntryCard");
  const settledRow = sliceBetween(page, "function SportsSettledPickRow", "function SportsSettledEntry");

  assert.match(entryLeg, /voidLeg && !simplifyVoid \? "Voided" : null/);
  assert.match(settledRow, /result === "void" \? "Voided"/);
  assert.doesNotMatch(`${entryLeg}\n${settledRow}`, /Pick void/);
});

test("scoreboard-only event heroes use even vertical padding", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "function SportsScoreboardSpecimen");

  assert.match(detail, /className=\{hideProbability \? "matchupDetailHero matchupDetailHero--scoreboardOnly" : "matchupDetailHero"\}/);
  assert.match(css, /\.matchupDetailHero--scoreboardOnly \{ padding-bottom: 24px; \}/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?\.matchupDetailHero--scoreboardOnly \{ padding-bottom: 16px; \}/);
});

test("interrupted, rescheduled, postponed, and voided sports events omit lineups and injuries", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const helpers = sliceBetween(page, "const sportsStateHidesProbability", "const sportsStatePreservesPregameContext");
  const detail = sliceBetween(page, "function SportsMatchupDetail", "function SportsScoreboardSpecimen");

  assert.match(helpers, /sportsStateHidesAvailability = \(state: SportsDemoGameState\) => \["suspended", "rescheduled", "postponed", "canceled", "no-contest"\]\.includes\(state\)/);
  assert.match(detail, /!sportsStateHidesAvailability\(gameState\) && <div className="eventSection" data-section="info"><LineupsAndInjuries/);
});

test("mobile portfolio cards omit collapsed pick-chip overflow", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const mobile = sliceBetween(portfolio, "@media (max-width:768px)", "/* contest rows:");

  assert.match(mobile, /\.card > \.optrow\{display:none!important\}/);
  assert.match(portfolio, /embeddedPortfolioParams\.get\('viewport'\)==='mobile'/);
  assert.match(portfolio, /html\.mobile-preview \.card > \.optrow\{display:none!important\}/);
  assert.match(portfolio, /html\.mobile-preview \.pv-list \.pm-label,[\s\S]*html\.mobile-preview \.pv-list \.pl-live-price\{font-size:14px;line-height:20px\}/, "all mobile-preview Portfolio sheet row families must use the compact readable type scale");
  assert.equal((portfolio.match(/\.pv-list \.pl-live-price\{font-size:14px;line-height:20px\}/g) ?? []).length, 2, "mobile previews and shipping mobile sheets must share the same row type scale");
  assert.match(portfolio, /\.rrow \.fid:has\(> \.tag\)\{padding-right:88px\}/, "mobile Portfolio titles must reserve the status-chip corner");
  assert.match(portfolio, /\.rrow \.fid > \.tag\{position:absolute;top:16px;right:16px;margin:0\}/, "mobile resolved-card status chips must stay in the top-right corner");
  assert.match(page, /mobile \|\| new URLSearchParams\(window\.location\.search\)\.get\("viewport"\) === "mobile"/);
  assert.match(page, /isMobileReview \? "&viewport=mobile" : reviewViewport \? `&viewport=\$\{reviewViewport\}` : ""/);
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

test("desktop resolved Portfolio metrics cluster beside their actions", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.doesNotMatch(portfolio, /class="metric rspacer"/);
  assert.doesNotMatch(portfolio, /\.rmetrics \.rspacer\{display:flex\}/);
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
  assert.match(portfolio, /html\.mobile-preview\.specimen-panel \.pv\{padding:32px 20px calc\(24px \+ env\(safe-area-inset-bottom\)\)\}/);
});

test("mobile portfolio sheets omit neighbouring-entry arrows and retain an explicit close action", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /html\.mobile-preview \.pv-arrows\{display:none\}/);
  assert.match(portfolio, /html\.mobile-preview \.pv-dots\{display:none\}/);
  assert.match(portfolio, /@media \(max-width:600px\)\{[\s\S]*?\.pv-arrows\{display:none\}/);
  assert.doesNotMatch(portfolio, /\.pv-x\{display:none\}/);
  assert.doesNotMatch(portfolio, /<button class="pv-x"\$\{navigationDisabled\}/);
  assert.match(portfolio, /<aside class="panel" id="panel" role="dialog" aria-modal="true"[^>]*tabindex="-1"/);
  assert.match(portfolio, /\.pv-x,\.pv-etab\{min-height:44px\}/);
});

test("compact Portfolio cards and detail panels preserve keyboard and safe-area behavior", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /html\.specimen,html\.specimen body\{scrollbar-width:none\}/);
  assert.match(portfolio, /html\.specimen::-webkit-scrollbar,html\.specimen body::-webkit-scrollbar\{display:none\}/);
  assert.match(portfolio, /function installCompactPortfolioDetailsTriggers\(\)/);
  assert.match(portfolio, /trigger\.className='mobile-card-details-trigger'/);
  assert.match(portfolio, /trigger\.setAttribute\('aria-haspopup','dialog'\)/);
  assert.match(portfolio, /trigger\.setAttribute\('aria-expanded','false'\)/);
  assert.match(portfolio, /trigger\.addEventListener\('click',event=>\{event\.stopPropagation\(\);openPanel\(key,trigger\);\}\)/);
  assert.match(portfolio, /trigger\.addEventListener\('keydown',event=>\{[\s\S]*?event\.key!==['"]Enter['"][\s\S]*?event\.key!==['"] ['"][\s\S]*?event\.preventDefault\(\);event\.stopPropagation\(\);openPanel\(key,trigger\)/);
  assert.match(portfolio, /function openPanel\(key,trigger\)/);
  assert.match(portfolio, /panelReturnFocus=trigger instanceof HTMLElement/);
  assert.match(portfolio, /focusSelector=panelNextFocusSelector\|\|\(!wasOpen\?'\.pv-x:not\(:disabled\)'/);
  assert.match(portfolio, /function panelFocusableElements\(\)/);
  assert.match(portfolio, /if\(e\.key==='Tab'\)/);
  assert.match(portfolio, /returnTarget\.focus\(\{preventScroll:true\}\)/);
  assert.match(portfolio, /\.pv\{padding-bottom:max\(32px,calc\(24px \+ env\(safe-area-inset-bottom\)\)\)\}/);
});

test("sports portfolio details keep scheduled starts in the subtitle instead of a metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const sportsPregame = sliceBetween(portfolio, "'first-half-total-pre':", "'nvidia-ai-mention-single':");

  assert.doesNotMatch(sportsPregame, /\['[^']+','Starts'\]/);
  assert.doesNotMatch(portfolio, /m\[1\]==='Starts'/);
});

test("three-column portfolio metric rows centre their middle value", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.pv-metrics \.metric:nth-child\(2\):nth-last-child\(2\)\{align-items:center;text-align:center\}/);
});

test("two-column portfolio detail metrics anchor to opposite edges", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.pv-metrics:has\(> \.metric:nth-child\(2\):last-child\)\{justify-content:flex-start;gap:24px\}/);
  assert.match(portfolio, /\.pv-metrics:has\(> \.metric:nth-child\(2\):last-child\) > \.metric:last-child\{\s*margin-left:auto;align-items:flex-end;text-align:right\s*\}/);
});

test("live sports detail subheaders own the game clock without a duplicate Status metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const moneyline = sliceBetween(portfolio, "'chiefs-winner-single':", "'kc-spread-single':");
  const spread = sliceBetween(portfolio, "'kc-spread-single':", "'kc-total-single':");

  assert.match(moneyline, /BUF 17 – KC 20 • Q3 7:12/);
  assert.doesNotMatch(moneyline, /\['Q3 7:12','Status'\]/);
  assert.match(spread, /GB 10 – DET 21 • Q3 4:12/);
  assert.doesNotMatch(spread, /\['Q3 4:12','Status'\]/);
});

test("portfolio sheets omit the metric divider when no detail follows", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const hasDetailBelowMetrics = Boolean\(chart \|\| etabs \|\| rows \|\| linescore \|\| scoreSelection \|\| fill\);/);
  assert.match(portfolio, /const detailDivider = hasDetailBelowMetrics \? `<div class="pv-divider\$\{t\.linescore&&!chart&&!etabs\?' pv-divider--linescore':''\}"><\/div>` : '';/);
  assert.match(portfolio, /const dividerBeforeDetails = scoreOutcome \? '' : detailDivider;/);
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
  assert.match(portfolio, /\{state:'miss', label:'Over 47\.5 game total', result:'44 points'\}/);
  assert.match(portfolio, /\{state:'miss', label:'Travis Kelce anytime TD', result:'No touchdown'\}/);
  assert.match(hitIcon, /viewBox="0 0 36 36"/);
  assert.match(missIcon, /viewBox="0 0 36 36"/);
});

test("portfolio detail bodies scroll beneath a pinned header", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.pv-top\{[^}]*position:sticky;top:0;z-index:2;[^}]*background:var\(--surface-base\)/);
  assert.match(portfolio, /\.pv-scroll\{[^}]*flex:1;overflow-y:auto;min-height:0;/);
  assert.match(portfolio, /<div class="pv-top">[\s\S]*?<\/div>\n    <div class="pv-scroll">/);
  assert.match(portfolio, /<div class="pv-scroll">\n      \$\{copy\}\$\{ctatop\}\$\{metrics\}\n      \$\{dividerBeforeDetails\}[\s\S]*?\$\{linescore\}\n      \$\{scoreSelection\}\$\{dividerAfterScoreOutcome\}[\s\S]*?<div class="pv-list[^`]+>\$\{rows\}<\/div>\$\{fill\}\n    <\/div>/);
});

test("single moneyline portfolio panels put the opponent and start time beneath the pick", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const phiMoneyline = sliceBetween(portfolio, "'phi-ml-pre':", "'phi-atd-pre':");

  assert.match(phiMoneyline, /brand:pteam\(\['SF','PHI'\],'nfl','PHI Eagles to win','vs SF • 3:25pm'\)/);
  assert.doesNotMatch(phiMoneyline, /\['3:25pm','Starts'\]/);
  assert.doesNotMatch(phiMoneyline, /SF @ PHI • Starts 3:25pm/);
});

test("sports portfolio timing uses the time without a redundant Starts prefix", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const sportsTiming = sliceBetween(portfolio, "'sf-total-under':", "'nvidia-ai-mention-single':");

  assert.match(sportsTiming, /'SF @ PHI • 3:25pm'/);
  assert.match(sportsTiming, /'BOS @ OKC • 7:30pm'/);
  assert.match(portfolio, /TOR @ NYR • 6pm/);
  assert.doesNotMatch(sportsTiming, /Starts \d/);
});

test("scheduled Mention card and detail keep their date in the header subtitle instead of a metric column", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const card = sliceBetween(portfolio, 'data-panel="nvidia-ai-mention-single"', 'data-panel="ai-launch-no-single"');
  const mention = sliceBetween(portfolio, "'nvidia-ai-mention-single':", "'ai-launch-no-single':");

  assert.match(card, /Q3 earnings call • Aug 6 4:30pm/);
  assert.match(mention, /'Aug 6 4:30pm'/);
  assert.doesNotMatch(mention, /'Mention • Aug 6 4:30pm'/);
  assert.doesNotMatch(card, /Aug 6 • 4:30pm/);
  assert.match(mention, /metrics:\[\['1\.28x','Multiplier'\],\['\$20','Amount'\],\['\$25\.60','Potential payout'\]\]/);
  assert.doesNotMatch(mention, /\['Aug 6 • 4:30pm','Scheduled'\]/);
});

test("customer-facing wall-clock copy uses compact lowercase meridiem", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const cryptoMarkets = await readFile(new URL("../app/crypto/data/markets.js", import.meta.url), "utf8");
  const gameSource = sliceBetween(page, "const GAMES: Game[]", "type AvailabilityStatus");
  const customerCopy = page.replace(gameSource, "");

  assert.match(page, /closes: "Sep 30 • 11:59pm CT"/);
  assert.match(page, /closes: "Mar 8 • 7pm CT"/);
  assert.match(page, /meta: `\$\{game\.league\} • \$\{shortDay\(game\.day\)\}, \$\{compactTimeCopy\(game\.time\)\}`/, "Search event metadata must derive from the same compact time formatter as the shipping game data");
  assert.match(page, /10–10:15am window/);
  assert.match(page, /, 2am"/);
  assert.doesNotMatch(customerCopy, /\b(?:1[0-2]|[1-9])(?::[0-5]\d)?\s+(?:AM|PM)\b/);
  assert.doesNotMatch(customerCopy, /\b(?:1[0-2]|[1-9]):00(?:am|pm)\b/i);
  assert.doesNotMatch(portfolio, /\b(?:1[0-2]|[1-9])(?::[0-5]\d)?\s+(?:AM|PM)\b/);
  assert.doesNotMatch(portfolio, /\b(?:1[0-2]|[1-9]):00\s*[–-]/);
  assert.match(portfolio, /May 30, 5pm/, "scheduled Portfolio dates separate date and time with a comma");
  assert.match(portfolio, /'Which films will win an award\?',\s*'Mar 8, 7pm'/);
  assert.doesNotMatch(portfolio, /Technology • Sep 30|Culture • (?:Mar 8|No fixed settlement date)/, "Culture card subtitles must not repeat the topic category");
  assert.match(portfolio, /12–12:05pm/);
  assert.match(page, /compactTimeCopy\(game\.time\)/);
  assert.match(page, /shortTime\(game\.time\)/);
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

test("every NFL event derives a populated anytime-touchdown category", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const touchdownInventory = sliceBetween(page, "function nflAnytimeTouchdownPropsFor", "function withNflAnytimeTouchdowns");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const acceptance = await readFile(new URL("../docs/handoff/acceptance-and-handoff.md", import.meta.url), "utf8");

  assert.match(detail, /const categoryCandidates[\s\S]{0,300}"Touchdowns"/, "NFL All props must expose Touchdowns without freezing its neighboring category order");
  assert.match(touchdownInventory, /game\.league !== "NFL"/);
  assert.match(touchdownInventory, /position === "RB" \|\| position === "WR" \|\| position === "TE"/);
  assert.match(touchdownInventory, /label: "1\+ touchdowns"/);
  assert.match(touchdownInventory, /detail: `\$\{player\} anytime touchdown`/);
  assert.match(touchdownInventory, /milestoneMultipliers: index === 1 \? \[firstMultiplier\] : \[firstMultiplier, secondMultiplier\]/);
  assert.match(page, /function isSingleAnytimeTouchdownSelection\(selection: Selection\) \{\s*return selection\.milestoneMultipliers\?\.length === 1 && \/ anytime touchdown\$\/i\.test\(selection\.detail\);\s*\}/);
  assert.match(page, /const isSingleAnytimeTouchdown = isSingleAnytimeTouchdownSelection\(selection\)/);
  assert.match(page, /label: isSingleAnytimeTouchdown \? "Anytime touchdown" : `\$\{index \+ 1\}\+`/);
  assert.match(page, /const hideRepeatedSingleTouchdownLabel = altView !== "twoSided" && milestones\.length === 1 && milestones\[0\]\?\.label === "Anytime touchdown"/);
  assert.match(page, /milestones\.length === 1 \? "propMilestoneOptions--single"/);
  assert.doesNotMatch(page, /metric\.binary \? "propMilestoneOptions--single"/);
  assert.match(page, /identityMeta && <small>\{identityMeta\}<\/small>/);
  assert.match(page, /function touchdownUnderUnavailable\(selection: Selection\) \{\s*return isSingleAnytimeTouchdownSelection\(selection\);\s*\}/);
  assert.match(page, /suspended: Boolean\(selection\.suspended\) \|\| touchdownUnderUnavailable\(selection\)/);
  assert.match(page, /milestones\.length === 2 \? "propMilestoneOptions--pair"/);
  assert.doesNotMatch(page, /propMilestoneRow--pair/);
  assert.doesNotMatch(css, /\.propMilestoneRow--pair/);
  assert.match(css, /\.propMilestoneRow \{[\s\S]*?grid-template-columns: minmax\(320px, 0\.8fr\) minmax\(440px, 1\.2fr\);/);
  assert.match(css, /@container \(max-width: 840px\) \{\s*\.propMilestoneRow \{ grid-template-columns: minmax\(0, 1fr\); gap: 12px; \}/);
  assert.match(css, /\.propMilestoneOptions--pair \.propMilestoneButton \{ min-width: 0; flex: 1 1 0; \}/);
  assert.match(css, /\.propMilestoneOptions--single \.propMilestoneButton \{ min-width: 0; width: 100%; flex: 1 1 100%; padding-inline: 20px; \}/);
  assert.match(css, /\.propMilestoneOptions--single \.propMilestoneButton:first-child \{ margin-left: 0; \}/);
  assert.match(css, /\.propMilestoneOptions--single \.propMilestoneButton span \{ white-space: nowrap; \}/);
  assert.match(css, /\.propMilestoneOptions--pair \{[^}]*overflow-x: hidden;[^}]*mask-image: none;/);
  assert.match(css, /@media \(min-width: 901px\) and \(max-width: 1099px\) \{[\s\S]*?\.appShell\[data-event-detail="true"\] \.sportsDetailLayout \{ display: block; \}[\s\S]*?\.appShell\[data-event-detail="true"\] \.sportsDetailSlip \{ display: none; \}[\s\S]*?\.appShell\[data-event-detail="true"\] \.mobileSlipBar \{/);
  assert.match(css, /@media \(min-width: 1100px\) and \(max-width: 1180px\) \{[\s\S]*?\.sportsDetailSlip \.stakeRow \{ grid-template-columns: minmax\(0, 1fr\) 96px; gap: 8px; \}[\s\S]*?\.sportsDetailSlip \.quickAdds \{ grid-template-columns: repeat\(3, minmax\(48px, 1fr\)\); \}[\s\S]*?\.sportsDetailSlip \.stakeInput \{ min-width: 0; padding-inline: 10px; \}/);
  assert.match(css, /\.phaseComponentUpdate \{[^}]*border-left: 2px solid var\(--color-border-default\);[^}]*background: var\(--color-surface-subtle\);/);
  assert.match(css, /\.phaseComponentUpdate > strong \{[^}]*color: var\(--color-text-primary\);/);
  assert.doesNotMatch(css, /\.phaseComponentUpdate(?: > strong)? \{[^}]*var\(--color-live-content\)/);
  assert.match(detail, /const eventGame = withNflAnytimeTouchdowns\(game\)/);
  assert.match(detail, /sportsLiveInventoryFor\(eventGame, gameState\)/);
  assert.match(requirements, /\*\*New Aug 27 improvement — NFL anytime touchdowns:\*\*[\s\S]{0,500}Every open NFL event exposes a non-empty, reachable \*\*Touchdowns\*\* category/);
  assert.match(acceptance, /\*\*New Aug 27 improvement — NFL anytime touchdowns:\*\*[\s\S]{0,500}Every open NFL event exposes a non-empty, reachable \*\*Touchdowns\*\* category[\s\S]{0,500}relative position[\s\S]{0,200}analytics-informed/i);
  assert.doesNotMatch(acceptance, /after \*\*Receiving\*\* and before \*\*Game props\*\*/i);
  assert.match(requirements, /Sports event responsive handoff[\s\S]{0,500}`1099px` and below[\s\S]{0,500}Winner, Spread, and Total/i);
  assert.match(acceptance, /Sports event responsive handoff[\s\S]{0,500}`1100px` and above[\s\S]{0,700}no clipping/i);
});

test("paired NFL identity falls back from visually similar primary colors", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const teamSource = sliceBetween(page, "const TEAM_SOURCE", "const TEAM:");
  const resolver = sliceBetween(page, "const NFL_MATCHUP_COLOR_MIN_DISTANCE", "const s = (");
  const scoreboard = sliceTopLevelFunction(page, "SportsScoreboard");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");
  const gameCard = sliceTopLevelFunction(page, "GameCard");
  const compactHeader = sliceTopLevelFunction(page, "CompactMatchupHeader");
  const matchupVisual = sliceTopLevelFunction(page, "MatchupVisual");
  const scoreboardSpecimen = sliceTopLevelFunction(page, "SportsScoreboardSpecimen");
  const colorContract = sliceTopLevelFunction(page, "NflColorDifferentiationContract");
  const nflComponents = sliceBetween(page, "const nflComponents", "const leagueDeltaComponents");
  const nflTeamKeys = sliceBetween(page, "const NFL_TEAM_KEYS", "type NflTeamKey");
  const requirements = await readFile(new URL("../docs/handoff/feature-requirements.md", import.meta.url), "utf8");
  const acceptance = await readFile(new URL("../docs/handoff/acceptance-and-handoff.md", import.meta.url), "utf8");
  const shared = await readFile(new URL("../docs/handoff/shared-components.md", import.meta.url), "utf8");

  assert.match(teamSource, /NE: \{[^\n]+color: "#002244", secondaryColor: "#c60c30"/);
  assert.match(teamSource, /SEA: \{[^\n]+color: "#002244", secondaryColor: "#69be28"/);
  assert.match(resolver, /NFL_MATCHUP_COLOR_MIN_DISTANCE = 0\.08/);
  assert.match(resolver, /function oklabFromHex/);
  assert.match(resolver, /game\.league !== "NFL" \|\| primaryDistance >= NFL_MATCHUP_COLOR_MIN_DISTANCE/);
  assert.match(resolver, /awayDistance >= NFL_MATCHUP_COLOR_MIN_DISTANCE[\s\S]{0,180}fallback: "away"/);
  assert.match(resolver, /homeDistance >= NFL_MATCHUP_COLOR_MIN_DISTANCE \|\| homeDistance > awayDistance/);
  for (const consumer of [scoreboard, detail, gameCard, compactHeader, matchupVisual]) {
    assert.match(consumer, /nflMatchupDisplayTeams\(game\)|displayTeams\.(?:home|away)/);
  }
  assert.match(page, /colorPair === "collision"[\s\S]{0,100}home: TEAM\.NE, away: TEAM\.SEA/);
  assert.match(page, /near: \{ home: "HOU", away: "TEN" \}/);
  assert.match(page, /type NflColorPairReview = "fixture" \| "collision" \| "near"/);
  assert.doesNotMatch(scoreboardSpecimen, /Home fallback QA|HME|AWY|Synthetic QA-only fixture/);
  assert.equal(nflTeamKeys.match(/"[A-Z]+"/g)?.length, 32, "The matchup explorer must expose all 32 NFL teams");
  assert.match(page, /const NFL_TEAM_OPTIONS:[\s\S]{0,240}TEAM\[key\]\.city[\s\S]{0,120}localeCompare/);
  assert.match(scoreboardSpecimen, /aria-label="Home team color"[\s\S]{0,500}NFL_TEAM_OPTIONS\.map/);
  assert.match(scoreboardSpecimen, /aria-label="Away team color"[\s\S]{0,500}NFL_TEAM_OPTIONS\.map/);
  assert.match(scoreboardSpecimen, /disabled=\{option\.key === awayTeam\.key\}/);
  assert.match(scoreboardSpecimen, /disabled=\{option\.key === homeTeam\.key\}/);
  assert.match(scoreboardSpecimen, /Expected scoreboard colors/);
  assert.match(scoreboardSpecimen, /\{homeColorRole\} · \{displayTeams\.home\.color\.toUpperCase\(\)\}/);
  assert.match(scoreboardSpecimen, /\{awayColorRole\} · \{displayTeams\.away\.color\.toUpperCase\(\)\}/);
  assert.match(scoreboardSpecimen, /\{primaryDistance\.toFixed\(3\)\} OKLab primary distance/);
  assert.match(page, /useSpecimenUrlState\("nflHomeTeam", NFL_TEAM_OPTIONS, \{\}, undefined, "SF"\)/);
  assert.match(page, /useSpecimenUrlState\("nflAwayTeam", NFL_TEAM_OPTIONS, \{\}, undefined, "PHI"\)/);
  assert.match(page, /aria-label="Review home team color"[\s\S]{0,1200}aria-label="Review away team color"/);
  assert.match(colorContract, /New Aug 27 improvement/);
  assert.match(colorContract, /all 32 teams and every valid home\/away pairing/);
  assert.match(colorContract, /A distance of <code>0\.08<\/code> or more keeps both primaries/);
  assert.match(colorContract, /Protect home first/);
  assert.match(colorContract, /never invent a color/);
  assert.match(colorContract, /Color examples/);
  assert.match(colorContract, /Primary colors/);
  assert.match(colorContract, /Resolved pair/);
  assert.match(colorContract, /nflMatchupDisplayTeams\(example\.game\)/);
  assert.match(colorContract, /--nfl-example-fill/);
  assert.ok(nflComponents.indexOf("<SportsScoreboardSpecimen") < nflComponents.indexOf("<NflColorDifferentiationContract"), "The scoreboard specimen must appear before its supporting color contract");
  assert.match(page, /\n        \)\}\n        \{isFramedComponentReview\(reviewViewport\) && isScoreboardReview && phase === 6 && <NflColorDifferentiationContract \/>\}/, "Framed scoreboard reviews must place the color contract below the component frame");
  assert.match(css, /\.nflColorContract__comparison \{[^}]*grid-template-columns: minmax\(0, 1fr\) 16px minmax\(0, 1fr\)/);
  assert.match(css, /\.nflColorContract__pair i \{[^}]*width: 42px;[^}]*height: 42px;[^}]*background: var\(--nfl-example-fill\)/);
  assert.match(css, /\.nflColorWorkspace \{[^}]*grid-template-columns: minmax\(560px, 1\.35fr\) minmax\(360px, \.75fr\)/);
  assert.match(css, /\.nflColorExplorer__selectors \{[^}]*grid-template-columns: minmax\(0, 1fr\) auto minmax\(0, 1fr\)/);
  assert.match(css, /\.nflColorContract__resolvedTeams \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 980px\) \{[\s\S]*?\.nflColorWorkspace \{ grid-template-columns: 1fr; \}[\s\S]*?\.nflColorContract__exampleGrid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]*?\.nflColorContract__exampleGrid \{ grid-template-columns: 1fr; \}[\s\S]*?\.nflColorExplorer__selectors \{ grid-template-columns: 1fr; \}[\s\S]*?\.nflColorContract__resolvedTeams \{ grid-template-columns: 1fr; \}/);
  for (const reviewCase of ["Primary pair passes", "Exact primary match", "Near-primary collision"]) {
    assert.match(colorContract, new RegExp(reviewCase));
  }
  assert.doesNotMatch(colorContract, /Away fallback also fails|Synthetic QA fixture|HME|AWY/);
  assert.match(colorContract, /home-secondary escalation remains an automated engineering test/);
  for (const boundary of ["Must update together", "Explicitly unchanged", "Acceptance gate"]) {
    assert.match(colorContract, new RegExp(boundary));
  }
  for (const contract of [requirements, acceptance, shared]) {
    assert.match(contract, /\*\*New Aug 27 improvement — (?:paired NFL color differentiation|NFL paired-color resolver):\*\*/);
    assert.match(contract, /0\.08/);
    assert.match(contract, /home-secondary escalation[\s\S]{0,160}automat/i);
    assert.match(contract, /(?:must never introduce synthetic|must not create synthetic|does not create a synthetic|does not appear as a synthetic)/i);
    assert.match(contract, /all 32 NFL teams|all 32 teams/);
    assert.match(contract, /Primary or Secondary|Primary\/Secondary role|Primary or Secondary role/i);
  }
});

test("Portfolio positions unlock in the phase that introduces their market", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const expectedGates = new Map([
    ["sgp-kc-buf", 6],
    ["chiefs-winner-resolved", 6],
    ["ravens-winner-lost", 6],
    ["nba-total-single", 15],
    ["nhl-spread-single", 14],
    ["nvidia-ai-mention-single", 4],
    ["ai-launch-no-single", 4],
    ["ulta", 3],
    ["ulta-won", 3],
    ["sgp-bos-okc-won", 15],
  ]);

  for (const [panel, phase] of expectedGates) {
    assert.match(portfolio, new RegExp(`data-panel="${panel}"[^>]*data-min-phase="${phase}"`), `${panel} must unlock in Phase ${phase}`);
  }

  assert.doesNotMatch(portfolio, /data-min-phase="5"/, "Home launches no Portfolio-only market fixtures before the Phase 6 NFL slice");
  const panelGate = sliceBetween(portfolio, "function panelAvailableInPhase", "function panelKeysInOrder");
  const panelOrder = sliceBetween(portfolio, "function panelKeysInOrder", "function panelGo");
  const panelOpen = sliceBetween(portfolio, "function openPanel", "/* QA deep-link");
  const specimenMode = sliceBetween(portfolio, "/* Specimen mode for the component catalogue.", "/* The catalogue frames this page");
  assert.match(panelGate, /minPhase<=portfolioDemoPhase/, "Portfolio detail availability must compare the fixture's launch phase to the active review phase");
  assert.match(panelOrder, /panelAvailableInPhase\(key\)/, "Portfolio detail navigation must skip fixtures that have not launched");
  assert.match(panelOpen, /!panelAvailableInPhase\(key\)/, "direct panel links must not bypass market launch phases");
  assert.match(specimenMode, /!panelAvailableInPhase\(specimenKey\)/, "component specimen links must not bypass market launch phases");
  assert.match(portfolio, /data-panel="ulta"[^>]*data-min-phase="3"[^>]*>[\s\S]{0,800}What will Ulta say during their next earnings call\?/, "The Ulta multi-term earnings position must unlock with earnings markets");
});

test("Portfolio puts each phase's newest available entries first in both lifecycle tabs", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const ordering = sliceBetween(portfolio, "function sortPortfolioCards", "sortPortfolioCards();");

  assert.match(ordering, /\['screen-active','screen-resolved'\]/, "Active and Resolved must share the phase-aware ordering rule");
  assert.match(ordering, /const latestPhase=Math\.max\(0,\.\.\.cards\.map\(launchPhase\)\)/, "each lifecycle tab should identify its newest available launch cohort");
  assert.match(ordering, /phase<=portfolioDemoPhase\?phase:0/, "future-phase entries must never influence the current phase's ordering");
  assert.match(ordering, /launchPhase\(a\)===latestPhase\?0:1[\s\S]{0,180}phaseRankA-phaseRankB\|\|priority\(a\)-priority\(b\)/, "newly included entries should lead while preserving the established priority within each cohort");
});

test("single Mention and Culture Portfolio cards reuse the NFL single-entry anatomy", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const cards = [
    sliceBetween(portfolio, 'data-panel="nvidia-ai-mention-single"', 'data-panel="ai-launch-no-single"'),
    sliceBetween(portfolio, 'data-panel="ai-launch-no-single"', 'data-panel="culture-bieber-active"'),
    sliceBetween(portfolio, 'data-panel="culture-bieber-active"', 'data-panel="culture-awards-active"'),
  ];

  for (const card of cards) {
    assert.match(card, /<span class="mk">Multiplier<\/span><span class="mv">[\d.]+x<\/span>/);
    assert.doesNotMatch(card, /<span class="mk">Pick<\/span>|(?:Yes|No) • [\d.]+x/, "the selected outcome belongs in the single-entry title, not a redundant metric column");
  }
  assert.match(cards[1], /<div class="ft">No new flagship AI model before October<\/div>/);
  assert.match(cards[2], /<div class="ft">Will Justin Bieber’s next child be a boy\?<\/div>/);
});

test("every phase component specimen stays on the shared production renderers", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");
  assert.match(specimen, /const actualCard =/);
  assert.match(sportsInventory, /<SportsSlipVariantsSpecimen\b/);
  assert.match(sportsInventory, /<SportsEntryStateSpecimen\b/);
  assert.match(leagueDeltas, /<SportsSlipVariantsSpecimen\b/);
  assert.match(leagueDeltas, /<SportsEntryStateSpecimen\b/);
  assert.doesNotMatch(specimen, /phaseSharedParts|sharedSubcomponentsFor|PhaseSharedSubcomponents/);
});

test("the handoff index maps every phase card to its renderer and data source", async () => {
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");
  const readme = await readFile(new URL("../docs/handoff/README.md", import.meta.url), "utf8");

  assert.match(index, /Components-tab card \| Specimen wrapper \| Product renderer\(s\) \| Fixture\/data source \| States exposed in the card \| Fidelity/);
  for (const phase of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) {
    assert.match(index, new RegExp(`\\| [^|\\n]*\\b${phase}\\b[^|\\n]*\\|`), `The component index must cover Phase ${phase}`);
  }
  for (const symbol of ["PhaseSettingsProfileSpecimen", "SportsSlipVariantsSpecimen", "SportsEntryStateSpecimen", "PhaseReleaseReadinessSpecimen", "PhaseSearchCoverageSpecimen", "PlayerNoUpcomingMatchup"]) {
    assert.match(index, new RegExp(`\\b${symbol}\\b`), `The component index must point engineers to ${symbol}`);
  }
  assert.match(index, /Phase…Specimen.*prototype-only controls/);
  assert.match(readme, /\[Component specimen index\]\(\.\/component-index\.md\)/);
});

test("Search foundation documents representative states plus generated coverage without Phase 20 leakage", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const phaseFifteen = sliceBetween(page, ": phase === 15 ? <>", ": phase === 20 ? <>");
  const phaseTwenty = sliceBetween(page, ": phase === 20 ? <>", ": phase === 21 ? <>");
  const rowsSpecimen = sliceBetween(page, "function PhaseSearchRowsSpecimen", "type PhaseSearchFieldState");
  const fieldSpecimen = sliceBetween(page, "function PhaseSearchFieldSpecimen", "function PhasePlayerIdentitySpecimen");
  const inputStatesSpecimen = sliceBetween(page, "function PhaseSearchInputStatesSpecimen", "function PhaseSearchLifecycleSpecimen");
  const lifecycleSpecimen = sliceBetween(page, "function PhaseSearchLifecycleSpecimen", "function PhaseSearchKeyboardSpecimen");
  const keyboardSpecimen = sliceBetween(page, "function PhaseSearchKeyboardSpecimen", "const searchDestinationLabel");
  const coverageSpecimen = sliceBetween(page, "function PhaseSearchCoverageSpecimen", "function PhaseProfileSearchSpecimen");
  const optionRenderer = sliceBetween(page, "function SearchOption", "function AggregateSearchOption");
  const aggregateOptionRenderer = sliceBetween(page, "function AggregateSearchOption", "function GlobalSearchField");
  const recentSpecimen = sliceBetween(page, "function PhaseRecentSearchesSpecimen", "function PhaseSearchRecoverySpecimen");
  const recoverySpecimen = sliceBetween(page, "function PhaseSearchRecoverySpecimen", "type PhaseSearchFieldState");
  const topicChipSpecimen = sliceBetween(page, "const TOPIC_CHIP_ICON_GUIDANCE", "function PhaseSearchRowsSpecimen");

  assert.match(phaseFifteen, /<PhaseSearchInputStatesSpecimen\b/);
  assert.match(phaseFifteen, /actualCard\("Topic chips and icons", <PhaseTopicChipIconSpecimen/);
  assert.match(topicChipSpecimen, /topic: "Health and science", icon: "Atom"/);
  assert.match(topicChipSpecimen, /Reserve Star for unknown or temporary taxonomy only/);
  assert.match(css, /\.phaseTopicIconGuide__grid \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(inputStatesSpecimen, /\["default", "focused", "query"\] as const/, "One compact specimen must expose all foundation input states");
  assert.doesNotMatch(phaseFifteen, /state="typeahead"|PhaseAggregateSearchOptionsSpecimen|Search-all-markets/, "Phase 15 must not document predictive or aggregate search");
  assert.match(phaseTwenty, /<PhaseSearchFieldSpecimen state="typeahead"/, "Predictive completion belongs to Phase 20");
  assert.match(phaseTwenty, /<PhaseAggregateSearchOptionsSpecimen\b/, "Aggregate query results belong to Phase 20");
  for (const mode of ["suggested", "league", "event", "topic"]) {
    assert.match(phaseFifteen, new RegExp(`<PhaseSearchRowsSpecimen mode="${mode}"`), `Search components must expose a representative ${mode} result`);
  }
  assert.match(fieldSpecimen, /typeaheadSuffix=/);
  assert.match(fieldSpecimen, /typeaheadLabel=/);
  assert.match(fieldSpecimen, /inputRef=\{inputRef\}/);
  assert.match(fieldSpecimen, /inputRef\.current\?\.focus\(\)/);
  assert.match(phaseFifteen, /actualCard\("Search overlay anatomy", <PhaseSearchRowsSpecimen mode="suggested"/);
  assert.match(rowsSpecimen, /mode === "suggested"/);
  assert.match(rowsSpecimen, /QUICK_SEARCH_RESULTS\.filter\(\(result\) => result\.kind !== "Profile"\)\.map/);
  assert.match(rowsSpecimen, /<p className="globalSearchMenu__label">Suggested searches<\/p>/);
  assert.match(rowsSpecimen, /const groupedKind: SearchEntityKind \| null/);
  assert.match(rowsSpecimen, /GLOBAL_SEARCH_RESULTS\.find\(\(candidate\) => candidate\.kind === groupedKind\)/, "Entity cards must render representative rows rather than duplicate the complete registry");
  assert.doesNotMatch(rowsSpecimen, /GLOBAL_SEARCH_RESULTS\.filter\([\s\S]*?\.map/, "Completeness belongs in the generated audit, not the carousel");
  assert.match(rowsSpecimen, /SEARCH_KIND_LABEL\[groupedKind\]/);
  assert.match(phaseFifteen, /<PhaseRecentSearchesSpecimen\b/);
  assert.match(aggregateOptionRenderer, /aria-label=\{`View all \$\{definition\.label\} markets`\}/, "Aggregate rows should retain an accessible action label");
  assert.match(aggregateOptionRenderer, /<LibraryIcon name="ArrowRight" className="globalSearchOption__arrow" \/>/, "Aggregate rows should use the shared navigation arrow");
  assert.doesNotMatch(aggregateOptionRenderer, />View all</, "Aggregate rows should not repeat View all visually");
  assert.match(recentSpecimen, /PHASE_SEARCH_RECENT_IDS/);
  assert.match(recentSpecimen, /!PHASE_SEARCH_RECENT_IDS\.includes\(result\.id\)/, "Recent results must be suppressed from suggestions");
  assert.match(page, /const PHASE_SEARCH_RECENT_IDS = \["search-event-kc-buf", "search-league-nfl", "search-contest-btc-daily-live", "search-topic-crypto"\]/, "The Phase 11 history specimen must show four launched canonical IDs");
  assert.match(recoverySpecimen, /<GlobalSearchEmptyState\b/);
  assert.match(recoverySpecimen, /QUICK_SEARCH_RESULTS[\s\S]*?<SearchOption\b/, "Recovery must include real suggested destinations");
  assert.match(lifecycleSpecimen, /\["open", "live", "resolved", "settled", "alias", "unavailable"\] as const/);
  assert.match(lifecycleSpecimen, /findSearchResults\(SEARCH_ENTITY_CANDIDATES, "North Star", 11\)/, "Alias evidence must come from the real matcher");
  assert.match(lifecycleSpecimen, /const resolvedMarket = GLOBAL_SEARCH_RESULTS\.find\(\(result\) => result\.id === "search-market-more-awards-winners"\)!/);
  assert.match(lifecycleSpecimen, /const settledContest = GLOBAL_SEARCH_RESULTS\.find\(\(result\) => result\.id === "search-contest-btc-daily-settled"\)!/);
  assert.match(lifecycleSpecimen, /const illustrative = state === "unavailable"/);
  assert.match(lifecycleSpecimen, /Illustrative, non-shipping lifecycle treatment/);
  assert.doesNotMatch(lifecycleSpecimen, /Mar 8, 2027/, "Illustrative lifecycle evidence must not invent a future factual date");
  assert.match(optionRenderer, /globalSearchOption__kind--\$\{result\.lifecycle\}/, "Historical status must be visible on the shipping result row");
  assert.doesNotMatch(optionRenderer, /:\s*result\.kind/, "Search result rows must not show their result type as a trailing label");
  assert.match(optionRenderer, /Matched outcome:/, "Alias matches must explain the matched child while preserving the parent row");
  for (const semantic of [/onNavigate=\{navigate\}/, /activeDescendant=\{activeId\}/, /role="listbox"/, /selected=\{activeIndex === index\}/]) {
    assert.match(keyboardSpecimen, semantic, "The keyboard specimen must exercise the real combobox/listbox contract");
  }
  assert.match(keyboardSpecimen, /useState\("NFL"\)/, "The keyboard specimen must start with a deterministic multi-result query");
  assert.match(css, /\.globalSearchOption--active \{[\s\S]*?background: var\(--color-surface-strong\);[\s\S]*?box-shadow: inset 0 0 0 1px var\(--border-strong\);/, "The keyboard active descendant must have a visible full-row treatment");
  assert.match(phaseFifteen, /<PhaseSearchCoverageSpecimen phase=\{15\}/);
  assert.match(coverageSpecimen, /SEARCH_ENTITY_CANDIDATES\.filter\(\(candidate\) => candidate\.introducedInPhase <= phase\)/);
  assert.match(coverageSpecimen, /summarizeSearchCoverage\(SEARCH_ENTITY_CANDIDATES, phase\)/);
  assert.match(coverageSpecimen, /candidate\.coverageStatus/);
  assert.match(coverageSpecimen, /candidate\.exclusionReason/);
  assert.match(css, /\.globalSearchOption small \{[\s\S]*?font-size: var\(--type-desktop-default-sm-font-size\);[\s\S]*?line-height: var\(--type-desktop-default-sm-line-height\);/);
  assert.doesNotMatch(css, /\.globalSearchOption small \{[^}]*font-size: 10px;/);
});

test("Search close does not refocus the field and reopen the overlay", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const closeHandler = sliceBetween(page, "const closeSearch = () =>", "useEffect(() => {\n    const media");
  assert.match(closeHandler, /!searchOverlayRef\.current\?\.contains\(returnTarget\)/, "closing Search must not return focus to an element inside its own overlay");
  assert.match(page, /if \(!searchOverlayRef\.current\?\.contains\(activeElement\)\) searchReturnFocusRef\.current = activeElement/, "opening Search must retain only an external focus target");
  assert.match(page, /event\.key === "Escape"\)[\s\S]{0,80}closeSearch\(\)/, "Escape and the close button must share the same dismissal path");
  assert.match(page, /onClose=\{closeSearch\}/, "the visible close button must dismiss Search");
  assert.ok(page.indexOf('id="search-recent-searches"') < page.indexOf('id="search-trending-markets"'), "Recent searches must precede Trending markets in the empty mobile search state");
  assert.match(css, /\.globalSearchTrending \{ padding-bottom: 8px; \}/, "Trending must not add a hairline divider between search groups");
  assert.match(css, /\.globalSearch--open \.globalSearchClose \{ margin-right: -14px; \}/, "The mobile X glyph must align to the content gutter while retaining its touch target");
});

test("Recent winners limits the intermediate two-column breakpoint to two cards", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 1000px\) \{\s*\.recentWins \.winnersGrid > :nth-child\(n \+ 3\) \{ display: none; \}/, "the tablet breakpoint must not wrap a third Recent winners card onto an orphaned row");
});

test("Community follow controls stay visually compact at the intermediate breakpoint", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(min-width: 721px\) and \(max-width: 900px\) \{[\s\S]{0,220}\.feedCard__headActions \.followButton \{[\s\S]{0,120}min-height: 36px;/, "tablet Community cards should use compact 36px Follow and Following pills");
  assert.match(css, /\.feedCard__headActions \.followButton::after \{[\s\S]{0,120}inset: -4px 0;/, "the compact pill must retain a 44px touch target");
});

test("Community picks becomes a snap-scrolling card rail in one-column layouts", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(css, /\.tailFadeList \{[^}]*grid-auto-flow: column;[^}]*grid-auto-columns: calc\(100% - \(var\(--page-gutter\) \* 2\)\);[^}]*overflow-x: auto;[^}]*scroll-snap-type: inline proximity;/s, "mobile Community picks must use a horizontal rail with a visible next-card cue");
  assert.match(css, /\.tailFadeList > \.feedCard \{ scroll-snap-align: start; \}/, "each Community card must snap to the rail's leading edge");
  assert.match(page, /<div className="tailFadeViewport">[\s\S]*?<div className="tailFadeList" onScroll=\{syncCarouselEdgeState\}>/);
  assert.match(css, /\.tailFadeViewport::after \{[\s\S]{0,300}width: 48px;[\s\S]{0,220}linear-gradient\(90deg, transparent, var\(--color-surface-canvas\)\);/);
  assert.match(css, /\.tailFadeViewport\.carouselViewport--atEnd::after \{ opacity: 0; \}/, "Community picks must remove the trailing feather at the final card");
  assert.match(css, /\.tailFadeViewport \{[^}]*margin-right: calc\(var\(--page-gutter\) \* -1\);/s);
});

test("Recent winners becomes a snap-scrolling card rail in one-column layouts", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /feedState === "loaded" \? "recentWins__viewport recentWins__viewport--overflow" : "recentWins__viewport"/, "only loaded winner rails should expose the overflow treatment");
  assert.match(css, /\.recentWins__viewport--overflow::before,[\s\S]{0,100}\.recentWins__viewport--overflow::after \{[^}]*width: 48px;/s, "mobile Recent winners must feather both overflow edges");
  assert.match(css, /\.recentWins__viewport--overflow::before \{[^}]*linear-gradient\(90deg, var\(--color-surface-canvas\), transparent\);/s, "the Recent winners leading feather must soften a partially clipped card");
  assert.match(css, /\.recentWins__viewport--overflow \{[^}]*margin-left: 0;[^}]*margin-right: calc\(var\(--page-gutter\) \* -1\);/s);
  assert.match(css, /\.recentWins \.winnersGrid \{[^}]*padding: 0 var\(--page-gutter\) 4px 0;[^}]*grid-auto-flow: column;[^}]*grid-auto-columns: min\(86vw, 360px\);[^}]*overflow-x: auto;[^}]*scroll-snap-type: inline proximity;/s, "mobile Recent winners must stop at the standard end inset without an empty feather-width tail");
  assert.match(css, /\.recentWins \.winnersGrid > \* \{ scroll-snap-align: start; \}/, "each winner card must snap to the rail's leading edge");
});

test("Featured markets exposes its destination link at every width", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const rail = sliceBetween(page, "function FeaturedMarketRail", "// ─── Social layer");
  assert.match(rail, /<SectionHeader title="Featured markets" description="What people are talking about right now\." headingId="featured-market-rail-title" actionLabel=\{onViewMore \? "More markets" : undefined\} onAction=\{onViewMore\}/, "Featured markets must consume the Phase 0 shared section-header renderer");
  assert.match(page, /<HomeFeaturedMarkets[^>]*onViewMore=\{onOpenMarkets\}/, "the Home action must route through the Markets destination");
  assert.doesNotMatch(css, /\.featuredMarketRail__head(?:Top)?\b/, "Featured markets must not fork the shared header geometry in local CSS");
});

test("Home card surfaces stay stable on hover except Latest updates", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.homeOverview \.featuredMarketCard:hover,[\s\S]{0,260}\.homeOverview \.winnerCard:hover \{\s*background: var\(--color-surface-base\);\s*\}/, "Home card families must retain their resting surface on pointer hover");
  assert.match(css, /\.yourUpdateTickerCard:hover \{ background: var\(--color-surface-overlay\); \}/, "the Latest updates ticker card must retain its deliberate hover surface");
  assert.match(css, /\.yourUpdateCard:hover \{ background: var\(--color-surface-overlay\); \}/, "the Latest updates card must retain its deliberate hover surface");
});

test("Featured markets uses the same three-card carousel contract on desktop and mobile", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /const FEATURED_TECH_MARKET_IDS = \[[^\]]+,[^\]]+,[^\]]+\]/, "the ranked fixture must supply three featured markets");
  assert.match(page, /const FEATURED_TECH_MARKET_IDS = \["earnings-datadog-terms", "more-ai-model-release", "more-moderna-events"\]/, "the reviewed third Featured market must be the Moderna example");
  assert.match(page, /featuredMarketRail__viewport[\s\S]{0,180}featuredMarketRail__cards/, "the scroll rail must sit inside a dedicated overflow viewport");
  assert.match(css, /\.featuredMarketRail__cards \{[\s\S]{0,360}grid-auto-flow: column;[\s\S]{0,180}grid-auto-columns: minmax\(280px, calc\(\(100% - 32px\) \/ 3\)\);[\s\S]{0,220}overflow-x: auto;[\s\S]{0,180}scroll-snap-type: inline proximity;/, "desktop must expose three cards across in a horizontal snap rail");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.featuredMarketRail__cards \{[\s\S]{0,300}padding: 0 var\(--page-gutter\) 0 0;[\s\S]{0,180}grid-auto-flow: column;[\s\S]{0,180}grid-auto-columns: calc\(100% - \(var\(--page-gutter\) \* 2\)\);[\s\S]{0,180}align-items: stretch;[\s\S]{0,180}overflow-x: auto;/, "mobile must preserve the horizontal carousel, fill the usable rail width, and stop at the standard end inset");
  assert.match(css, /\.featuredMarketRail__viewport \{[\s\S]{0,180}margin-right: -16px;[\s\S]{0,100}overflow: hidden;/, "the mobile viewport must reach the trailing page gutter instead of clipping early");
  assert.match(css, /\.featuredMarketRail \{[\s\S]{0,180}container: featured-market-rail \/ inline-size;/, "the overflow treatment must follow the rail width rather than browser width alone");
  assert.match(css, /@container featured-market-rail \(max-width: 900px\) \{[\s\S]{0,1400}\.featuredMarketRail__viewport::before,[\s\S]{0,100}\.featuredMarketRail__viewport::after \{[\s\S]{0,320}z-index: 4;[\s\S]{0,220}width: 48px;/, "the 768px review frame and narrow product rails must receive two-sided overlay feathers");
  assert.match(css, /\.featuredMarketRail__viewport::before \{[^}]*linear-gradient\(90deg, var\(--color-surface-canvas\)/s, "Featured markets must soften content clipped at its leading boundary");
  assert.match(page, /featuredMarketRail__cards[^>]*onScroll=\{syncCarouselEdgeState\}/, "Featured markets must update both edge feathers from its scroll position");
  assert.match(css, /\.featuredMarketRail__viewport::before \{[^}]*opacity: 0;[^}]*\}[\s\S]*?\.featuredMarketRail__viewport\.carouselViewport--pastStart::before \{ opacity: \.76; \}/, "the first Featured card must remain unfaded at the start boundary and the revealed leading feather must stay subtle");
  assert.match(css, /\.featuredMarketRail__viewport::after \{[^}]*opacity: \.76;/, "the Featured markets trailing feather must remain a subtle overflow cue");
  assert.match(css, /\.featuredMarketRail__viewport\.carouselViewport--atEnd::after \{ opacity: 0; \}/, "the Featured markets trailing feather must disappear at the final card");
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*?\.featuredMarketCard \{[\s\S]{0,100}height: 100%;/, "mobile cards must stretch to one shared carousel height");
  assert.doesNotMatch(css, /@media \(max-width: 900px\) \{[\s\S]*?\.featuredMarketCard \{\s*min-height: 250px;/, "the former fixed mobile card height must stay removed");
});

test("Featured market cards cap sentence-length selection previews at two rows", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /const usesLongSelectionPreview = market\.contracts\.length > 1 && market\.contracts\.some\(\(item\) => item\.label\.length > 42\)/);
  assert.match(page, /const previewLimit = usesLongSelectionPreview \? 1 : contractLimit/);
  assert.match(page, /className=\{usesLongSelectionPreview \? "selectionOverflowCount" : undefined\}>\+\{hiddenSelectionCount\} more/);
  assert.match(page, /className="featuredMarketCard__selectionLabel">\{item\.label\}<\/span>[\s\S]*?market\.category === "More" && <strong>\{formatMultiplier\(item\.yes\)\}<\/strong>/, "Only Culture previews may render a representative price; Mention selection chips must remain label-only");
  assert.match(page, /const metadata = market\.closes\?\.replace\(\/ • \(\?=\[\^•\]\+\$\)\/, ", "\) \|\| market\.description;/, "only the final date-to-time separator becomes a comma so Q2 2026 keeps its bullet boundary");
  assert.match(page, /className="mentionCollectionCard__more selectionOverflowCount"/);
  assert.match(css, /\.featuredMarketCard__chips--long \{[^}]*grid-template-rows: repeat\(2, minmax\(34px, auto\)\)/s);
  assert.match(css, /\.selectionOverflowCount \{[^}]*background: transparent;[^}]*color: var\(--color-text-tertiary\);[^}]*font-size: 14px;/s);
  assert.match(css, /\.featuredMarketRail \{[^}]*gap: 0;/s);
});

test("mobile drawer starts its navigation list on the compact top inset", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.mobileDrawer__inner \{\s*padding: var\(--space-24\) var\(--space-32\) var\(--space-48\);/, "the mobile list should use the reviewed 24px header-to-list inset");
});

test("mobile Recent winners does not feather its first card on the leading edge", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /className="winnersGrid"[^>]*onScroll=\{syncCarouselEdgeState\}/);
  assert.match(css, /\.recentWins__viewport--overflow::before \{[^}]*opacity: 0;[^}]*\}[\s\S]*?\.recentWins__viewport--overflow\.carouselViewport--pastStart::before \{ opacity: \.76; \}/);
  assert.match(css, /\.recentWins__viewport--overflow::after \{[^}]*opacity: \.76;/);
  assert.match(css, /\.recentWins__viewport--overflow\.carouselViewport--atEnd::after \{ opacity: 0; \}/);
});

test("carousel edge state uses a small endpoint threshold", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /const CAROUSEL_EDGE_THRESHOLD_PX = 8;/);
  assert.match(page, /rail\.scrollWidth - rail\.clientWidth - rail\.scrollLeft <= CAROUSEL_EDGE_THRESHOLD_PX/);
});

test("Home Crypto uses five desktop windows without changing the shared default", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const cryptoModule = await readFile(new URL("../app/crypto/components/CryptoModule.jsx", import.meta.url), "utf8");
  const cryptoCss = await readFile(new URL("../app/crypto/components/CryptoModule.module.css", import.meta.url), "utf8");

  assert.match(page, /HomeCryptoMarkets[\s\S]*?<CryptoModule[^>]*desktopWindowCount=\{5\}[^>]*compactDesktop/);
  assert.match(cryptoModule, /desktopWindowCount = 4/);
  assert.match(cryptoModule, /compactDesktop = false/);
  assert.match(cryptoModule, /compactDesktop \? styles\.cardCompactDesktop : ""/);
  assert.match(cryptoCss, /\.card \{[\s\S]{0,180}height: 600px;/, "the shared desktop Crypto route must retain its 600px card");
  assert.match(cryptoCss, /\.cardCompactDesktop \{\s*height: 520px;\s*\}/, "Home must use the shorter desktop card that reveals the following section");
  assert.match(cryptoModule, /showExpandedDesktopRail = desktopWindowCount >= 5/);
  assert.match(cryptoModule, /next2: fmtRange\(liveMin \+ 2 \* iv, liveMin \+ 3 \* iv\)/);
  assert.match(cryptoModule, /showExpandedDesktopRail && \([\s\S]*?secondGhostLeft[\s\S]*?ghostCol/);
});

test("Advanced search specimens cover player availability, scheduling, grouping, and empty states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const candidateBuilder = sliceBetween(page, "function buildSearchCandidates", "const SEARCH_ENTITY_CANDIDATES");
  const advancedRows = sliceBetween(page, "function PhasePlayerSearchResultSpecimen", "function PhasePlayerIdentitySpecimen");
  const player = sliceBetween(page, "function PhasePlayerIdentitySpecimen", "function PhaseAggregateSearchHeaderSpecimen");
  const aggregate = sliceBetween(page, "function PhaseAggregateSearchHeaderSpecimen", "function PhaseTeamSearchSpecimen");
  const team = sliceBetween(page, "function PhaseTeamSearchSpecimen", "function PhaseYourUpdatesActionSpecimen");
  const playerView = sliceBetween(page, "function PlayerSearchView", "function AggregateMarketSearchView");
  const aggregateView = sliceBetween(page, "function AggregateMarketSearchView", "function SlipToast");
  const sharedAdvanced = sliceBetween(page, "function playerSearchData", "function PlayerSearchView");
  const phaseTwenty = sliceBetween(page, ": phase === 20 ? <>", ": phase === 21 ? <>");
  const responsiveControls = sliceBetween(page, "const phaseThreeStateOptions", "const phaseThreeStateForReview");
  const demoControls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");

  for (const state of ["available", "questionable", "out", "player-out", "team-no-game"]) {
    assert.match(advancedRows, new RegExp(`"${state}"`), `Advanced result rows must expose ${state}`);
  }
  assert.match(advancedRows, /playerSearchResultFor\(target\)/, "The component specimen must use the same player-result factory as product search");
  assert.match(candidateBuilder, /const result = playerSearchResultFor\(\{ name, team: teamKey \}\)/, "The canonical player index must use the shared product result factory");
  assert.match(page, /availableOptionCount === 0[\s\S]*?\? "No open options"/, "Players without markets should have one unambiguous availability message");
  assert.match(page, /`\$\{availableOptionCount\} \$\{availableOptionCount === 1 \? "market" : "markets"\}`/, "Playable player rows should use concise market-count copy");
  assert.match(page, /const playerProps = status === "Available"[\s\S]*?: \[\];/, "Injured players must not retain active prop inventory");
  assert.match(page, /globalSearchOption__injuryStatus/, "Injured player rows should use the concise warning-color status treatment");
  assert.match(page, /meta: status === "Available"/, "Injured player rows should omit contradictory market counts");
  assert.match(page, /demoPhase >= 15 && !detailMarket && !sportsDetailGame && !playerSearchTarget && !activeAggregateSearch/, "Search destination pages should not inherit the Markets topic filters");
  assert.match(page, /playerSearchIdentity__status/, "Injury status should sit in the player identity subheader");
  assert.doesNotMatch(page, /<div className=\{`playerAvailability/, "Player detail should not render a detached injury badge");
  assert.match(playerView, /shortDay\(nextGame\.day\)\} \{compactTimeCopy\(nextGame\.time\)\}/, "Player matchup metadata should join date and time without a bullet");
  assert.doesNotMatch(playerView, /nextGame\.league|CoverageMeta coverage=\{nextGame\.coverage\}/, "Player matchup metadata should omit league and weather detail");
  assert.match(page, /function playerSearchRecommendations[\s\S]*?\.slice\(0, 3\)/, "Unavailable player props should recover with a concise recommendation set");
  assert.doesNotMatch(aggregateView, /<span>Search results<\/span>/, "Aggregate destinations should lead directly with the searched market concept");
  assert.match(page, /<h2>\{playerProps\.length > 0 \? "Available props" : recommendations\.length > 0 \? "Players to watch"/, "Recommendations should replace the dead-end empty heading");
  assert.match(page, /resultTeam \? \([\s\S]*?<TeamChip team=\{resultTeam\} size="sm"/, "Recommendation rows should reuse team identity bubbles");
  assert.match(page, /recommendations\.map\(\(result\) => <SearchOption[^>]*teamBubble/, "Player recommendations should opt into team bubbles without changing ordinary Search rows");
  assert.match(page, /return \{ \.\.\.result, meta: `\$\{team\.abbr\} \$\{team\.name\} • \$\{profile\?\.position \?\? "Player"\}` \}/, "Player recommendations should show position instead of market count");
  assert.doesNotMatch(sharedAdvanced, /<small>Player props<\/small>/, "Player search identity should lead directly with the player's name");
  assert.match(sharedAdvanced, /` • \$\{profile\.position\} • #\$\{profile\.number\}`/, "Player search identity should always include the jersey number when profile data exists");
  assert.match(page, /label: "Injured player · Christian McCaffrey", query: "Christian McCaffrey"/, "Demo Controls should explicitly identify an injured-player search example");
  assert.match(page, /findSearchResults\(SEARCH_ENTITY_CANDIDATES, normalizedSearchQuery, demoPhase\)/, "Product search must query the canonical candidate index");
  assert.match(demoControls, /phase === 20[\s\S]*?Example searches[\s\S]*?ADVANCED_SEARCH_DEMO_QUERIES\.map/, "Phase 20 demo controls should expose the runnable example-query set");
  assert.match(page, /onExampleSearch=\{\(query\) => \{[\s\S]*?setSearchQuery\(query\);[\s\S]*?setSearchOpen\(true\);[\s\S]*?setDemoControlsMinimized\(true\);/, "Example queries should open Search and collapse the controls so results are visible");
  assert.match(advancedRows, /candidate\.id === "winner"/);
  assert.match(advancedRows, /candidate\.id === "passing-yards"/);
  assert.match(advancedRows, /<GlobalSearchNotice\b/);
  assert.match(advancedRows, /teamSearchResultForGame\(GAMES\[0\], "recommended"\)/);
  assert.match(responsiveControls, /phase === 20/);
  for (const state of ["scheduled", "ambiguous", "no-game", "available", "questionable", "out", "player-out", "team-no-game", "next-matchup", "no-matchup", "not-open", "winner", "player-prop", "empty", "selected"]) {
    assert.match(responsiveControls, new RegExp(`key: "${state}"`), `Responsive Phase 11 review controls must expose ${state}`);
  }
  for (const specimen of ["PhasePlayerSearchResultSpecimen", "PhaseTeamSearchSpecimen", "PhaseAdvancedSearchRecoverySpecimen", "PhasePlayerIdentitySpecimen", "PhasePlayerMatchupSpecimen", "PhasePlayerPropsSpecimen", "PhaseAggregateSearchHeaderSpecimen", "PhaseAggregateSearchGroupSpecimen"]) {
    assert.match(phaseTwenty, new RegExp(`<${specimen} reviewState=`), `${specimen} must accept the responsive review state`);
  }
  assert.match(phaseTwenty, /actualCard\("Market concept result", <PhaseAggregateSearchOptionsSpecimen/);
  assert.match(phaseTwenty, /actualCard\("Profile result states", <PhaseProfileSearchSpecimen/);
  assert.match(page, /function PhaseProfileSearchSpecimen[\s\S]*?search-profile-northstar[\s\S]*?<SearchOption/, "Profile documentation must render a representative canonical profile");
  assert.match(phaseTwenty, /actualCard\("Dynamic recent search", <PhaseDynamicRecentSearchSpecimen/);
  assert.match(page, /function PhaseDynamicRecentSearchSpecimen[\s\S]*?"player" \| "team" \| "concept"/, "Dynamic recents must cover all advanced result families without cloning their inventories");
  for (const state of ["available", "questionable", "out", "next-matchup", "no-matchup", "selected", "not-open"]) {
    assert.match(player, new RegExp(`"${state}"`), `Player search must expose ${state}`);
  }
  assert.match(player, /Christian McCaffrey/);
  assert.match(player, /Matt Milano/);
  assert.match(player, /Isiah Pacheco/);
  assert.match(playerView, /games = GAMES/);
  assert.doesNotMatch(playerView, /Back to Markets|aggregateSearchBack/, "Player search destinations should not imply they originated in the Markets browse page");
  for (const component of ["PlayerSearchIdentityHeader", "MatchupLinkHeader", "PlayerPropsPanel"]) {
    assert.match(playerView, new RegExp(`<${component}\\b`), `PlayerSearchView must assemble ${component}`);
    assert.match(phaseTwenty, new RegExp(`<Phase${component.replace("Search", "").replace("Header", "").replace("Panel", "")}Specimen\\b|<PhasePlayer`), `Phase 20 must catalogue the player molecules`);
  }
  for (const component of ["PlayerSearchIdentityHeader", "MatchupLinkHeader", "PlayerPropsPanel", "AggregateSearchHeader", "AggregateSearchGameGroup", "AggregateSearchEmpty"]) {
    assert.match(sharedAdvanced, new RegExp(`function ${component}\\b`), `Advanced search must define shared ${component}`);
  }

  for (const state of ["winner", "player-prop", "empty", "selected"]) {
    assert.match(aggregate, new RegExp(`"${state}"`), `Aggregated search must expose ${state}`);
  }
  assert.match(aggregateView, /<AggregateSearchEmpty\b/);
  assert.match(aggregateView, /<AggregateSearchGameGroup\b/);
  assert.match(aggregateView, /groups\.reduce/);
  assert.doesNotMatch(aggregateView, /Back to Markets|aggregateSearchBack/, "Aggregate search destinations should not imply they originated in the Markets browse page");
  assert.doesNotMatch(phaseTwenty, /<PlayerSearchView\b|<AggregateMarketSearchView\b/, "Phase 20 must catalogue molecules rather than recreate destination pages");
  for (const state of ["scheduled", "ambiguous", "no-game"]) assert.match(team, new RegExp(`"${state}"`));
  assert.match(team, /findSearchResults\(SEARCH_ENTITY_CANDIDATES, "Dallas", 20\)/, "Ambiguity evidence must come from the canonical matcher");
  assert.match(page, /matchedTeamDestination[\s\S]*?GAMES\.filter\(\(game\) => game\.home\.key === matchedTeamDestination\.teamKey \|\| game\.away\.key === matchedTeamDestination\.teamKey\)/, "Product team routing must preserve canonical team keys");
  assert.match(page, /alternateGame \? \[teamSearchResultForGame\(alternateGame, "recommended"\)\]/, "Product recovery search must use the same fixture factory");
  assert.match(phaseTwenty, /<PhaseSearchCoverageSpecimen phase=\{20\}/, "Phase 20 must finish with the cumulative generated coverage audit");
  assert.match(playerView, /<PlayerNoUpcomingMatchup\b/, "The product player view must use the shared no-matchup renderer");
  assert.match(player, /<PlayerNoUpcomingMatchup\b/, "The Phase 16 specimen must use the shared no-matchup renderer");
  assert.doesNotMatch(player, /<section className="playerSearchEmpty"><strong>No upcoming matchup listed/, "The specimen must not hand-roll the no-matchup state");
});

test("Your updates registry covers every feed, variant, and golden scenario", async () => {
  const [registry, model] = await Promise.all([
    readFile(new URL("../app/updates/registry.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/updates/model.ts", import.meta.url), "utf8"),
  ]);
  const scenarios = sliceBetween(registry, "export const YOUR_UPDATE_SCENARIOS", "export const YOUR_UPDATES_FEEDS");
  const feeds = sliceBetween(registry, "export const YOUR_UPDATES_FEEDS", "export const YOUR_UPDATE_SCENARIO_BY_ID");
  const scenarioIds = [...scenarios.matchAll(/^\s{4}id: "([^"]+)"/gm)].map((match) => match[1]);
  const feedIds = [...feeds.matchAll(/^\s{2}\{ id: "([^"]+)"/gm)].map((match) => match[1]);
  const referencedScenarioIds = [...feeds.matchAll(/scenarioIds: \[([^\]]*)\]/g)]
    .flatMap((match) => [...match[1].matchAll(/"([^"]+)"/g)].map((idMatch) => idMatch[1]));

  assert.equal(scenarioIds.length, 23, "The MVP and fast-follow matrices must retain every canonical return scenario");
  assert.equal(new Set(scenarioIds).size, scenarioIds.length, "Every Your updates scenario needs a stable unique ID");
  assert.deepEqual(feedIds, ["mvp-live-markets", "mvp-combo", "mvp-starting-soon", "mvp-two-markets", "mvp-hidden", "mixed", "live", "results", "celebrations", "reminders", "multi-entry", "empty"]);
  for (const id of referencedScenarioIds) {
    assert.ok(scenarioIds.includes(id), `Feed references unknown Your updates scenario: ${id}`);
  }

  const variantContract = model.match(/export type YourUpdateVariant = ([^;]+);/)?.[1] ?? "";
  const variants = [...variantContract.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(variants, ["action", "live-delta", "boundary", "multi-entry", "result", "achievement"]);
  for (const id of ["streak-live-next-pick", "crypto-position-moved-away", "crypto-position-lost"]) {
    assert.ok(scenarioIds.includes(id), `Missing return-state coverage: ${id}`);
  }
  assert.match(model, /export type YourUpdateRankingFamily/);
  assert.match(registry, /sort\(compareYourUpdates\)/);
  assert.match(registry, /YOUR_UPDATE_FAMILY_WEIGHT\[second\.rankingFamily\]/);
  assert.match(registry, /seenObjects\.has\(scenario\.objectId\)/, "Ranking must dedupe stories that describe the same underlying object");
  assert.match(registry, /explicitlySuperseded\.has\(scenario\.id\)/);
  assert.match(registry, /validateYourUpdatesRegistry/);
});

test("Trending markets shares one ranked source across Home, Markets, and focused Search", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const home = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const markets = sliceTopLevelFunction(page, "AllMarketsLobby");
  const trending = sliceTopLevelFunction(page, "TrendingMarkets");
  const phaseSixteen = sliceBetween(page, ": phase === 16 ? <>", ": phase === 15 ? <>");

  assert.match(page, /const TRENDING_MARKETS: TrendingMarket\[\]/);
  assert.match(page, /const TRENDING_MARKET_DISPLAY_LIMIT = 3;/, "Trending sections intentionally show only the three highest-ranked markets");
  for (const marketId of ["sports-kc-buf", "crypto-btc-targets", "mention-earnings-words", "more-bieber-baby"]) {
    assert.match(page, new RegExp(`marketId: "${marketId}"`), `Trending source must include ${marketId}`);
  }
  assert.match(home, /\{demoPhase >= 16 && <TrendingMarkets surface="home"/);
  assert.ok(home.indexOf('<TrendingMarkets surface="home"') < home.indexOf("<HomeFeaturedContests"), "Trending markets must lead the Home feed before Featured contests");
  assert.ok(home.indexOf("<YourUpdatesSection") < home.indexOf('<TrendingMarkets surface="home"'), "Personalized updates must lead the Home feed when they are available");
  assert.match(markets, /\{demoPhase >= 16 && <TrendingMarkets surface="markets"/);
  assert.ok(markets.indexOf('<TrendingMarkets surface="markets"') < markets.indexOf('className="sportsLeagueSections"'), "Trending markets must lead the Markets feed before the league sections");
  assert.match(page, /function trendingSearchResultsForPhase\(phase: number, excludedMarketIds: readonly string\[\] = \[\]\)/, "Focused Search must derive Trending rows from the active demo phase");
  assert.match(page, /missing its searchable destination/, "A broken Trending/Search source mapping must fail closed instead of silently drifting");
  assert.match(page, /const trendingSearchResults = demoPhase >= 16 \? trendingSearchResultsForPhase\(demoPhase, unavailableTrendingMarketIds\) : \[\]/);
  assert.match(page, /id="search-trending-markets">Trending markets<\/p>/);
  assert.match(trending, /entries = TRENDING_MARKETS/);
  assert.match(trending, /entries\.flatMap\([\s\S]*\)\.slice\(0, TRENDING_MARKET_DISPLAY_LIMIT\)/, "Home and Markets must first remove ineligible inventory, then cap the shared rail at three markets");
  assert.match(trending, /if \(excludedMarketIds\.includes\(entry\.marketId\)\) return \[\];/, "Resolved or unavailable Trending destinations must be excluded before rendering");
  assert.match(trending, /if \(trendingMarkets\.length === 0\) return null;/, "An empty Trending source must remove the entire section rather than leaving a shell");
  assert.match(css, /\.trendingMarkets__grid \{[^}]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/, "The three-card rail must use the full desktop width");
  assert.match(page, /marketId: "mention-earnings-words"[^\n]+image: "\/assets\/markets\/nebius-trending\.png"[^\n]+imageAlt: "Nebius wordmark on a bright lime background"/, "The Nebius Trending card must use the supplied brand artwork without changing the market's artwork elsewhere");
  assert.match(page, /marketId: "crypto-btc-targets"[^\n]+image: "\/assets\/markets\/bitcoin-trending\.png"[^\n]+imageAlt: "Glowing blurred Bitcoin symbol on black"/, "The Bitcoin Trending card must use the supplied artwork without changing the market's artwork elsewhere");
  assert.match(page, /marketId: "sports-kc-buf"[^\n]+image: "\/assets\/markets\/kansas-city-trending\.png"[^\n]+imageAlt: "Kansas City football player running with the ball"/, "The Kansas City Trending card must use the supplied artwork without changing football imagery elsewhere");
  assert.match(trending, /src=\{entry\.image \?\? market\.image\} alt=\{entry\.imageAlt \?\? market\.imageAlt\}/, "Trending-specific artwork must override only its ranked card");
  assert.doesNotMatch(trending, /View all markets|actionLabel=|onViewAll/, "Trending markets must not add redundant navigation to its section header");
  assert.doesNotMatch(trending, /#\{rank\} trending|rank: index \+ 1/, "Trending cards must not repeat their section context with numbered rank labels");
  assert.match(trending, /<small className="trendingMarketCard__socialProof">\{entry\.activity\}<\/small>/, "Trending cards must lead their copy with left-aligned social proof");
  assert.match(css, /\.trendingMarketCard__socialProof \{[^}]*color: var\(--color-text-secondary\);[^}]*font-size: var\(--type-desktop-default-sm-font-size\);[^}]*line-height: 20px;[^}]*text-align: left;/, "Trending social proof must use the standard readable left-aligned metadata role");
  assert.match(css, /\.trendingMarketCard__copy > small:not\(\.trendingMarketCard__socialProof\)/, "The compact metadata rule must not override the 14px social-proof role");
  assert.match(trending, /market\.selectionChips \? <span className="trendingMarketCard__chips">/, "Multi-selection Trending cards must reuse the established selection-chip anatomy");
  assert.match(trending, /\{market\.selectionChips\.map\(\(selection\) => <span key=\{selection\}>\{selection\}<\/span>\)\}/, "Trending Mention chips must expose their authored selections");
  assert.match(trending, /\+\{market\.remainingSelections\} more/, "Trending Mention chips must disclose additional selections");
  assert.match(page, /id: "crypto-btc-targets"[\s\S]{0,900}selectionChips: \["Above \$60K", "Above \$65K", "Above \$70K"\],[\s\S]{0,100}remainingSelections: 2/, "The multi-threshold Bitcoin market must disclose its five selections rather than masquerading as a binary market");
  assert.match(css, /\.trendingMarketCard__chips > span \{[^}]*min-height: 34px;[^}]*border-radius: var\(--radius-control-pill\);[^}]*background: var\(--color-action-tertiary-bg\);/, "Trending selection chips must share the featured-market chip treatment");
  assert.match(phaseSixteen, /<PhaseTrendingMarketsSpecimen\b/);
  assert.match(page, /actualCard\("Culture trending card shapes", <PhaseTrendingMarketsSpecimen surface="markets" cultureShapes \/>/);
  assert.match(page, /marketId: "more-awards-winners"[\s\S]{0,180}activity: "2\.9K picks today"/);
  assert.match(phaseSixteen, /<PhaseTrendingSearchSpecimen\b/);
  assert.match(page, /sportsGameId: "kc-buf"/, "Trending sports cards must declare their canonical destination instead of branching on a fixture id");
  assert.match(trending, /loading=\{index === 0 \? "eager" : "lazy"\}/, "The lead Trending card must not defer its above-the-fold image");
});

test("Your updates uses one shared card system, documented variants, and isolated Phase 17 composition", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const card = sliceTopLevelFunction(page, "YourUpdateCard");
  const section = sliceTopLevelFunction(page, "YourUpdatesSection");
  const home = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const phaseSixteen = sliceBetween(page, ": phase === 16 ? <>", ": phase === 15 ? <>");
  const phaseSeventeen = sliceBetween(page, ": phase === 17 ? <>", ": phase === 22 ? <>");
  const contract = sliceTopLevelFunction(page, "PhaseYourUpdatesContractSpecimen");
  const matrix = sliceTopLevelFunction(page, "PhaseYourUpdatesScenarioMatrixSpecimen");
  const analyticsCatalog = sliceBetween(page, "const PHASE_ANALYTICS", "const FINAL_DEMO_PHASE");
  const analytics = sliceBetween(analyticsCatalog, "  17: {", "\n  },");
  const variants = [
    "Action",
    "LiveDelta",
    "Boundary",
    "MultiEntry",
    "Result",
    "Achievement",
  ];

  assert.match(page, /from "\.\/updates\/registry"/);
  for (const registrySymbol of ["YOUR_UPDATE_SCENARIOS", "YOUR_UPDATES_FEED_OPTIONS", "selectYourUpdates", "validateYourUpdatesRegistry"]) {
    assert.match(page, new RegExp(`\\b${registrySymbol}\\b`), `Page must consume ${registrySymbol} from the canonical Your updates registry`);
  }
  assert.match(card, /scenario: YourUpdateScenario/);
  assert.match(card, /scenario\.variant/);
  assert.match(section, /selectYourUpdates\(/, "The Home section must consume the ranked and deduped registry selection");
  assert.match(section, /<SectionHeader title="Your updates"/, "Your updates must use the shared section header rather than a bespoke header treatment");
  assert.match(section, /yourUpdates__grid--count-\$\{visibleStoryCount\}/, "The Home section must collapse unused supporting-card tracks instead of leaving blank layout slots");
  assert.match(css, /\.yourUpdates__grid--count-1:not\(\.yourUpdates__grid--single\) \{ grid-template-columns: minmax\(0, 1fr\); grid-template-rows: auto; \}/);
  assert.match(css, /\.yourUpdates__grid--count-2 \.yourUpdateCard--primary \{ grid-row: auto; \}/);
  assert.match(section, /<YourUpdateCard\b/);
  assert.match(css, /\.yourUpdateCard:hover \{ background: var\(--color-surface-overlay\); \}/, "Update cards must use the shared Home-card hover surface");
  assert.doesNotMatch(css, /yourUpdateCard__eyebrow[^}]*text-transform: uppercase/, "Update metadata must remain sentence case");
  assert.doesNotMatch(css, /yourUpdateCard--(?:urgent|live|positive|negative) \.yourUpdateCard__status/, "Update status labels must not introduce bespoke semantic color treatments");
  for (const variant of variants) {
    const specimenName = `PhaseYourUpdates${variant}Specimen`;
    assert.match(page, new RegExp(`function ${specimenName}\\b`), `Missing ${variant} documentation specimen`);
    assert.match(phaseSeventeen, new RegExp(`<${specimenName}\\b`), `Phase 17 must catalogue ${variant} independently`);
  }
  for (const specimenName of [
    "PhaseYourUpdatesContractSpecimen",
    "PhaseYourUpdatesScenarioMatrixSpecimen",
    "PhaseYourUpdatesLoggedOutSpecimen",
    "PhaseYourUpdatesEmptySpecimen",
  ]) {
    assert.match(phaseSeventeen, new RegExp(`<${specimenName}\\b`), `Phase 17 must render ${specimenName}`);
  }
  assert.match(contract, /eligib|priority|rank/i, "The Components page must explain selection and priority, not only card visuals");
  assert.match(contract, /supersed|dedup/i, "The Components page must document story replacement and deduplication");
  assert.match(matrix, /YOUR_UPDATE_SCENARIOS\.map/, "The scenario matrix must be generated from the canonical registry");
  for (const heading of ["Trigger", "Priority", "Lifetime"]) assert.match(matrix, new RegExp(heading));

  assert.match(home, /\{demoPhase >= 11 && <YourUpdatesSection\b/);
  assert.doesNotMatch(phaseSixteen, /YourUpdates|YourUpdate/, "Phase 17 fast-follow component names must not leak into the Phase 16 branch");

  assert.match(analytics, /Your updates/);
  for (const event of ["updates_module_impression", "update_story_impression", "update_story_opened", "update_action_started", "update_action_completed"]) {
    assert.match(analytics, new RegExp(`name: "${event}"`), `Missing Phase 17 analytics event: ${event}`);
  }
  assert.doesNotMatch(analytics, /pickup_/i, "The old resume-rail analytics vocabulary must not survive the Your updates redesign");
});

test("tab and segmented-control families share the motion contract", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const cryptoTabs = await readFile(new URL("../app/crypto/full/components/TabBar.module.css", import.meta.url), "utf8");
  const cryptoSegments = await readFile(new URL("../app/crypto/full/components/SegmentedControl.module.css", import.meta.url), "utf8");

  for (const selector of [".viewTab", ".leagueTab", ".cryptoAssetTab", ".unifiedTab", ".phaseComponentTabs button", ".phaseStateTabs button", ".contestStateTab"]) {
    const exactLine = `\n${selector} {`;
    const exactStart = styles.indexOf(exactLine);
    const start = exactStart === -1 ? styles.indexOf(`${selector} {`) : exactStart + 1;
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
  assert.match(portfolio, /\.catbar::before\{[^}]*transition:transform var\(--motion-tab\)/, "Portfolio category filters must use the universal sliding selected pill");
  assert.match(portfolio, /catbar\.dataset\.catIndex=String/, "Portfolio category selection must move the shared pill between segments");
  assert.match(portfolio, /\.tab-underline,\.catbar::before,\.nav-panel,\.nav-dd-menu\{transition:none\}/, "Portfolio segmented motion must stop under reduced motion");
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
  assert.match(styles, /@media \(max-width: 720px\) \{[\s\S]*?\.accountPanel \{[^}]*height: min\(92dvh, 760px\);[^}]*overflow: hidden;[\s\S]*?\.accountPanel > \.accountBody \{[^}]*flex: 1 1 auto;[^}]*overflow-y: auto;/, "The mobile Notifications and Account tabs should share one stable sheet height and scroll internally");
});

test("mobile navigation and Account are mutually exclusive overlays", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /const openAccountPanel = \(tab:[\s\S]{0,260}setDrawerOpen\(false\);[\s\S]{0,120}setMarketsDrawerExpanded\(false\);[\s\S]{0,180}setAccountOpen\(true\);/, "opening Account should dismiss navigation first");
  assert.match(page, /className="avatar"[\s\S]{0,180}onClick=\{\(\) => openAccountPanel\("account"\)\}/, "the avatar should use the exclusive Account opener");
  assert.match(page, /className="menuButton"[\s\S]{0,420}if \(nextOpen\) \{ setAccountOpen\(false\); setAccountClosing\(false\); \}/, "opening navigation should dismiss Account first");
  assert.match(page, /openAccountPanel\("notifications"\)/, "notification entry should share the same overlay ownership rule");
});

test("Transaction history is a Phase 9 account destination with transfer and Credits detail states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const account = sliceBetween(page, "function AccountPanel", "function HomeFeaturedContests");
  const transactions = sliceBetween(page, "type TransactionFilter", "function AccountPanel");

  assert.match(page, /showTransactionHistory=\{demoPhase >= 9\}/);
  assert.match(page, /type TransactionDemoState = "loaded" \| "empty" \| "loading" \| "error"/);
  assert.match(page, /<TransactionHistoryPage[\s\S]*?specimenState=\{transactionDemoState\}[\s\S]*?onSpecimenStateChange=\{setTransactionDemoState\}/, "The in-context page must respond to and synchronize its transaction-state demo control");
  assert.match(page, /phase === 9 && authState === "logged-in"[\s\S]*?<span>Transaction state<\/span>[\s\S]*?\["loaded", "empty", "loading", "error"\]/, "Phase 9 in-context controls must expose the complete transaction page-state set");
  assert.doesNotMatch(page, /\[3, 4, 6, 8, 9, 11\]\.includes\(phase\)/, "Phase 9 must not expose irrelevant Markets / Portfolio surface controls");
  assert.match(page, /state === "loading" \? "Skeleton loader"/, "The loading-state demo control must explicitly name its skeleton treatment");
  assert.match(transactions, /useEffect\(\(\) => setState\(specimenState\), \[specimenState\]\)/, "Changing the demo control must update the already-mounted Transaction history page");
  assert.match(account, />Portfolio<[\s\S]*?>Transaction history<[\s\S]*?>Settings</, "The account panel must place Transaction history between Portfolio and Settings");
  for (const icon of ["TrendUpOutline", "ArrowsDownUpOutline", "GearOutline", "SignOutOutline"]) assert.match(account, new RegExp(`/assets/icons/${icon}\\.svg`));
  for (const modifier of ["portfolio", "transactions", "settings", "logout"]) assert.match(account, new RegExp(`accountMenu__icon--${modifier}`), "Each Account destination needs an explicit optical-size hook");
  assert.match(css, /\.accountMenu__icon \{[^}]*width: 24px;[^}]*height: 24px;/, "Account destination icons must share one fixed layout slot");
  assert.match(css, /\.accountMenu__icon \{[^}]*mask-size: contain;/, "Account destinations need a proportional fallback when a new icon lacks an optical modifier");
  assert.match(css, /\.accountMenu__icon--portfolio \{[^}]*24px auto;[\s\S]*\.accountMenu__icon--transactions \{[^}]*20px 20px;[\s\S]*\.accountMenu__icon--settings \{[^}]*19px 19px;[\s\S]*\.accountMenu__icon--logout \{[^}]*19px 19px;/, "Account destination glyphs must be optically balanced without distorting the wide Portfolio icon");
  assert.doesNotMatch(account, /longshot-icon-ArrowsDownUp\.svg/, "The account menu must not use the older solid transfer glyph");
  for (const filter of ["All", "Deposits", "Withdrawals", "Credits", "Markets", "Contests"]) assert.match(transactions, new RegExp(`label: "${filter}"`));
  for (const range of ["All time", "Last 7 days", "Last 30 days", "Last 90 days"]) assert.match(transactions, new RegExp(`label: "${range}"`));
  assert.match(transactions, /transaction\.ageDays < rangeDays\[timeRange\]/, "The time-range control must use the requested number of inclusive calendar dates without adding an eighth day");
  assert.match(transactions, /sort\(\(a, b\) => a\.ageDays - b\.ageDays \|\| transactionMinutes\(b\.timestamp\) - transactionMinutes\(a\.timestamp\)\)/, "Transactions must remain newest-first within every date group");
  assert.match(transactions, /minimumFractionDigits: Number\.isInteger\(absolute\) \? 0 : 2, maximumFractionDigits: 2/, "Whole-dollar USDC transaction amounts must omit trailing .00 while fractional values retain cents");
  assert.match(transactions, /transaction\.status === "Failed" \? ""/, "Failed rows must not imply a signed balance delta");
  assert.match(transactions, /aria-label="Time range"/);
  assert.doesNotMatch(transactions, /<span>Time range<\/span>/, "The time-range dropdown must keep its accessible name without rendering a redundant visible label");
  assert.doesNotMatch(transactions, /<select/, "The time-range control must not fall back to a browser-native menu");
  assert.match(transactions, /aria-haspopup="listbox"[\s\S]*?role="listbox"[\s\S]*?role="option"/, "The time-range control must use the established custom listbox pattern");
  assert.match(transactions, /closeOnOutsideClick[\s\S]*?event\.key === "Escape"[\s\S]*?event\.key === "ArrowDown"[\s\S]*?event\.key === "ArrowUp"/, "The custom listbox must support dismissal and keyboard navigation");
  assert.match(css, /\.transactionRange__menu \{[^}]*background: var\(--color-surface-overlay\);[^}]*box-shadow:/, "The custom menu must use the design-system overlay surface");
  assert.match(transactions, /<header className="transactionHistoryHeader"><h1>Transaction history<\/h1><\/header>/);
  assert.match(css, /\.transactionHistoryPage \{ max-width: var\(--page-max\);/, "Transaction history must align its desktop shell with the global navigation instead of adding oversized side gutters");
  assert.doesNotMatch(transactions, /Deposits, withdrawals, Credits, and entry spending in one place\./);
  for (const status of ["Completed", "Pending", "Failed", "Expired", "Entered", "Won", "Earned"]) assert.match(transactions, new RegExp(`status: "${status}"`));
  assert.doesNotMatch(transactions, /Reversed/, "Transaction history must not expose an undefined reversal state");
  assert.match(transactions, /type: "market"[\s\S]*title: "Market entry"[\s\S]*amount: -10[\s\S]*reference: "MKT-8421"/);
  assert.match(transactions, /id: "market-entry-8421"[\s\S]*detail: "Aug 16, 2026 · KC @ BUF · Combo"/, "Market spending must repeat its explicit calendar date and time context");
  for (const marketExample of [
    "market-sports-single",
    "market-entry-8421",
    "market-mentions-single",
    "market-mentions-combo",
    "market-mixed-funding",
    "market-crypto-eth",
    "market-crypto-sol",
    "market-crypto-multi",
    "market-culture-binary",
    "market-culture-multi",
  ]) assert.ok(transactions.includes(`id: "${marketExample}"`), `Markets must include ${marketExample}`);
  for (const marketCopy of [
    "Patrick Mahomes over 275.5 passing yards",
    "KC @ BUF · Combo",
    "Nebius Q2 earnings call · “Cash” mentioned",
    "Nebius Q2 earnings call · Cash + Gigawatt",
    "BTC 1-hour window",
    "ETH 15-minute window",
    "SOL 15-minute window",
    "BTC up · ETH up · SOL down",
    "Will Justin Bieber’s next child be a boy?",
    "Which films will win an award?",
  ]) assert.ok(transactions.includes(marketCopy), `Markets must render ${marketCopy}`);
  assert.doesNotMatch(transactions, /detail: "[^"]* · \d+ picks"/, "Transaction-history rows should not repeat market leg counts");
  assert.match(transactions, /type: "contest"[\s\S]*title: "UFC 330: Makhachev vs Garry"[\s\S]*detail: "Aug 15, 2026"[\s\S]*amount: -5[\s\S]*reference: "CON-1907"/);
  assert.match(transactions, /id: "contest-multi-entry"[\s\S]*title: "Bitcoin Daily · Jun 7, 2026"[\s\S]*amount: -5/, "Contest rows must use the actual customer-facing event title rather than a prize-pool label");
  assert.doesNotMatch(transactions, /title: "NFL Sunday \$(?:10K|50K)/, "Prize-pool marketing labels must not stand in for contest titles");
  assert.doesNotMatch(transactions, /id: "contest-multi-entry"[\s\S]{0,260}amount: -1248/, "Contest entry fees must remain realistic rather than borrowing a winner payout fixture");
  assert.match(transactions, /id: "market-win-8421"[\s\S]*title: "Market winnings"[\s\S]*amount: 68\.5[\s\S]*status: "Won"[\s\S]*reference: "MKT-8421"/, "Market winnings must be a separate positive settlement tied to the original entry");
  assert.match(transactions, /id: "contest-win-1907"[\s\S]*title: "UFC 330: Makhachev vs Garry"[\s\S]*amount: 45[\s\S]*status: "Won"[\s\S]*reference: "CON-1907"/, "Contest winnings must repeat the actual contest title in a separate positive settlement tied to the original entry");
  assert.match(css, /transactionRow__amount--won[^}]*color: var\(--color-text-accent\)/, "Winning payouts must use the established accent-green text token");
  assert.doesNotMatch(css, /transactionRow__amount--won strong,\s*\.transactionRow__amount--won small/, "The Won status label must remain secondary text rather than inheriting the green amount treatment");
  assert.match(css, /transactionDetail__status--won[^}]*color: var\(--color-text-secondary\)/, "Won status text in details must remain secondary while the amount carries the accent");
  assert.match(transactions, /isTransactionAccent[\s\S]*transaction\.status === "Won"[\s\S]*transaction\.type === "credits"[\s\S]*transaction\.status === "Completed"[\s\S]*transaction\.amount > 0/, "Won payouts and positive completed Credits additions must share the accent treatment");
  assert.match(css, /\.transactionRow--accent \.transactionRow__amount strong \{ color: var\(--color-text-accent\); \}/, "Accent transaction amounts must use the design-system accent-green token");
  assert.match(css, /\.transactionDetail__summary--accent > span:first-child strong \{ color: var\(--color-text-accent\); \}/, "The detail amount must retain the same accent treatment as its ledger row");
  assert.match(transactions, /const hasMeaningfulStatus = \["Pending", "Failed", "Expired", "Won", "Earned"\]\.includes\(transaction\.status\);/, "Transaction details must omit redundant Completed and Entered statuses while preserving outcome-changing and earned states");
  assert.doesNotMatch(transactions, /detail: "NFL Sunday \$10K · 1 lineup"/, "Each contest entry must be its own line item without a redundant lineup count");
  assert.doesNotMatch(transactions, /selectionCount/, "Entry count metadata must not leak into transaction history or its detail modals");
  assert.match(transactions, /Entry reference[\s\S]*Paid with/);
  assert.doesNotMatch(transactions, /Funding source/);
  assert.doesNotMatch(transactions, /<dt>\{transaction\.type === "contest" \? "Lineups" : "Picks"\}<\/dt>/, "Transaction details must not repeat pick or lineup counts");
  assert.match(transactions, /\{hasMeaningfulStatus && <span><small>Status<\/small>/, "Transaction details must conditionally render outcome-changing status summaries");
  for (const layer of ["StackFillBottom", "StackFillMiddle", "StackFillTop"]) assert.match(transactions, new RegExp(`/assets/icons/${layer}\\.svg`));
  assert.match(transactions, /transaction\.creatorFee[\s\S]*transactionMark--creatorFee[\s\S]*HandsClappingFill\.svg/, "Creator fee rows must use the exact Hands Clapping mark from the linked Figma icon library");
  assert.match(css, /\.transactionMark__creatorFeeIcon \{[^}]*width: 32px;[^}]*height: 32px;/, "The Creator fee icon must retain the Figma component's 32px box");
  assert.match(css, /\.transactionMark__creatorFeeIcon img \{[^}]*object-fit: contain;/, "The non-square Figma mark must retain its native proportions inside the 32px box");
  assert.match(css, /\.transactionStackIcon \{[^}]*width: 27px;[^}]*height: 27px;[^}]*position: relative;/, "Market entries must bake their optical correction into the layered Stack geometry");
  assert.doesNotMatch(css, /\.transactionStackIcon \{[^}]*transform:/, "The layered Market mark must not rely on a fractional runtime transform");
  assert.match(css, /\.transactionMark--credits > img \{[^}]*width: 24px;[^}]*height: 24px;/, "Credits must own an explicit identity-size rule rather than inherit a generic image selector");
  assert.match(css, /\.transactionMark--contest \.transactionMark__category[^{]*\{[^}]*TrophyFill\.svg/);
  assert.match(css, /\.transactionMark--deposit \.transactionMark__transfer[^{]*\{[^}]*ArrowUpOutline\.svg/);
  assert.match(css, /\.transactionMark--withdrawal \.transactionMark__transfer[^{]*\{[^}]*ArrowDownOutline\.svg/);
  assert.match(transactions, /transaction\.status === "Failed"[\s\S]*transactionMark--error[\s\S]*name="WarningFill"/, "Failed transactions must use the canonical exclamation icon instead of a transfer-direction glyph");
  assert.match(css, /\.transactionMark--error \.libraryIcon[^{]*\{[^}]*width: 22px;[^}]*height: 22px;/);
  assert.match(css, /\.transactionMark__category \{[^}]*width: 24px;[^}]*height: 24px;/, "The lighter Contest trophy needs the larger optical box");
  assert.match(css, /\.transactionMark__transfer \{[^}]*width: 20px;[^}]*height: 20px;/, "Long-stemmed directional arrows need a smaller optical box than the filled warning mark");
  assert.doesNotMatch(css, /\.transactionMark--withdrawal \.transactionMark__transfer \{[^}]*transform:/, "Withdrawal must use its own canonical glyph rather than rotating the deposit glyph");
  assert.match(transactions, /portfolio\/assets\/figma\/coins\.svg/, "Credits activity must use the stacked coin identity");
  assert.doesNotMatch(css, /\.transactionMark--credits\s*\{/, "Credits activity must use the shared neutral transaction mark without an off-system category tint");
  assert.match(css, /\.transactionGroup > h2 \{[^}]*text-transform:\s*none;[^}]*letter-spacing:\s*normal;/, "Transaction date headers must preserve title case instead of forcing all caps");
  assert.match(css, /\.transactionRow \+ \.transactionRow \{ border-top: 1px solid var\(--divider\); \}/, "Ledger row separators must use the darker design-system divider token");
  assert.match(css, /\.transactionGroup > div \{[^}]*border: 0;/, "Transaction date groups must not add an outer stroke around the ledger rows");
  assert.match(css, /\.phaseActualComponent--transaction-rows > div \{[^}]*border: 0;/, "The transaction-row specimen must not reintroduce a perimeter stroke around Creator fee rows");
  assert.match(transactions, /transaction\.network[\s\S]*transaction\.wallet[\s\S]*transaction\.transactionHash/);
  assert.match(transactions, /winnerEntryModal transactionDetail/, "Transaction details must reuse the established modal shell");
  assert.match(transactions, /winnerEntryModal__head[\s\S]*winnerEntryModal__summary/, "Transaction details must reuse the established modal header and summary anatomy");
  assert.doesNotMatch(transactions, /transactionDetail__hero/, "Transaction details must not invent a centered receipt-card hero");
  assert.match(transactions, /navigator\.clipboard\.writeText\(value\)/);
  assert.match(transactions, /"Copied"/);
  assert.match(transactions, /<dt>Transaction ID<\/dt>[\s\S]*transactionDetail__copyInline[\s\S]*"Copy transaction ID"/, "The copy icon must sit beside the Transaction ID rather than in the modal footer");
  assert.match(transactions, /<dt>Entry reference<\/dt>[\s\S]*transactionDetail__copyInline[\s\S]*"Copy entry reference"/, "Market and contest entry references must expose the same compact copy affordance");
  assert.doesNotMatch(transactions, /className="transactionDetail__copy"/, "Transaction details must not render a large copy button");
  assert.match(transactions, /aria-live="polite"[\s\S]*Transaction ID copied/, "The compact copy action must keep an accessible confirmation");
  assert.match(transactions, /href=\{`https:\/\/basescan\.org\/tx\/\$\{transaction\.transactionHashFull/, "The explorer action must open the selected transaction instead of rendering an inert control");
  assert.match(transactions, /document\.body\.style\.overflow = "hidden"[\s\S]*dialogRef\.current\?\.focus\(\{ preventScroll: true \}\)[\s\S]*event\.key !== "Tab"[\s\S]*previouslyFocused\?\.focus\(\{ preventScroll: true \}\)/, "Transaction details must lock background scroll, contain focus without shifting the review canvas, and restore it to the opening row");
  assert.match(transactions, /useEffect\(\(\) => \(\) => window\.clearTimeout\(copyTimer\.current\), \[\]\)/, "Copy-confirmation cleanup must remain independent from dialog focus management");
  assert.match(css, /\.transactionDetail__explorer \{[^}]*text-decoration: none;/, "The BaseScan action must retain button styling without link underlining");
  assert.match(css, /\.transactionDetail__facts > div:last-child \{ border-bottom: 0; \}/, "The final transaction-detail fact must not render a trailing divider");
  assert.match(css, /\.transactionDetail__facts > div \{[^}]*border-bottom: 1px solid var\(--divider\);/, "Transaction-detail facts must use the darker shared divider token");
  assert.match(transactions, /const closeSelected = useCallback\(\(\) => setSelected\(null\), \[\]\);[\s\S]*onClose=\{closeSelected\}/, "The detail lifecycle must receive a stable close callback so timers and focus state survive unrelated renders");
  assert.match(transactions, /aria-label=\{`Open \$\{transaction\.title\}, \$\{transaction\.detail\}, \$\{transaction\.timestamp\}/, "A transaction row's accessible name must retain its context and timestamp");
  assert.doesNotMatch(transactions, /className="transactionRow__chevron"/, "Transaction rows must not repeat a disclosure arrow when the whole row is already the detail target");
  assert.doesNotMatch(css, /\.transactionRow__chevron/, "Removed transaction disclosure arrows must not retain dead styling");
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*\.winnerEntryModal\.transactionDetail \{[^}]*bottom: 0;[^}]*border-radius: var\(--radius-24\) var\(--radius-24\) 0 0;[^}]*overscroll-behavior: contain;[^}]*animation: sheetIn/, "Transaction details must use the shared contained bottom-sheet presentation on mobile");
  assert.match(css, /\.winnerEntryModal\.transactionDetail::before \{[^}]*position: sticky;[^}]*top: -12px;/, "The mobile sheet handle must remain visible as the detail content scrolls");
  assert.match(page, /Empty state • guidance[\s\S]*<PhaseTransactionStateSpecimen state="empty"/, "The Phase 9 Components demo must expose the empty state directly");
  assert.doesNotMatch(transactions, />Reset filters</, "The empty state should use guidance text without adding an extra reset action");
  assert.match(transactions, /groups\.length === 0 \? <TransactionStateContent state="empty"/, "The empty state should use the shared text-only state component");
  assert.match(css, /\.transactionState \{[^}]*border: 0;[^}]*border-radius: 0;[^}]*background: transparent;/, "All transaction states should sit directly on the page without a card surface");
  assert.match(transactions, /state === "loading"\) return <div className="transactionState transactionState--loading"><span \/><span \/><span \/><\/div>/, "The shared skeleton loader should render without visible helper copy");
  assert.doesNotMatch(transactions, /transactionState--loading[\s\S]{0,180}role="status"/, "Loading must have one page-level live announcement rather than duplicate screen-reader messages");
  assert.match(css, /\.transactionState--loading \{ width: 100%; align-items: stretch; \}/, "Transaction skeletons should span the ledger width instead of reading as centered cards");
  assert.match(css, /\.transactionState--loading > span \{ width: 100%; height: 76px;/, "Desktop transaction skeletons should match the expected ledger-row footprint");
  assert.match(css, /\.transactionState \{[^}]*border: 0;[^}]*border-radius: 0;[^}]*background: transparent;/, "Transaction empty, loading, and error states must not add a tinted wrapper panel");
  assert.doesNotMatch(transactions, /transactionState__icon/, "Transaction error recovery must not add a standalone icon");
  assert.match(css, /\.transactionDetail__copyInline \{[^}]*width: 44px;[^}]*height: 44px;[^}]*background: transparent;/);
  assert.match(css, /\.transactionDetail__copyInline \.libraryIcon \{ width: 16px; height: 16px; \}/, "The copy glyph must remain compact inside its accessible touch target");
  assert.match(css, /\.transactionFilters button\[aria-selected="true"\][^{]*\{[^}]*color:\s*var\(--color-action-secondary-text\);/, "The light selected segment must use inverse dark text instead of disappearing into its background");
  assert.match(transactions, /transactionFilters__indicator[\s\S]*indicator\.left[\s\S]*indicator\.width/, "Transaction filters must render a measured sliding selection indicator");
  assert.match(transactions, /button\.offsetLeft[\s\S]*button\.offsetWidth[\s\S]*window\.addEventListener\("resize"/, "The sliding indicator must track variable label widths and responsive resizing");
  assert.match(transactions, /current\.left === button\.offsetLeft && current\.width === button\.offsetWidth[\s\S]*?\? current[\s\S]*?: \{ left: button\.offsetLeft, width: button\.offsetWidth \}/, "Indicator measurement must avoid redundant resize-state writes");
  assert.match(transactions, /role="status" aria-live="polite"[\s\S]*transactions\.length\} transactions, \$\{selectedTimeRange\.label\}/, "Filter changes must announce a concise result summary rather than replaying the ledger");
  assert.doesNotMatch(transactions, /className="transactionLedger" aria-live=/, "The entire transaction ledger must not be a live region");
  assert.match(transactions, /className="transactionMobileControl transactionMobileFilter"[\s\S]*?name="FadersHorizontal"/, "Mobile transaction filtering must use the approved faders icon");
  assert.match(transactions, /aria-label=\{`Filter transactions: \$\{selectedFilter\.label\}`\}/, "The mobile filter button must name the selected transaction type");
  assert.match(transactions, /transactionMobileFilter[\s\S]*?<span>\{selectedFilter\.label\}<\/span>/, "The mobile filter control must visibly name the selected transaction type");
  assert.match(transactions, /id="transaction-mobile-filter-sheet"/, "Mobile transaction filters must open in a bottom sheet");
  assert.match(transactions, /id="transaction-mobile-time-range-sheet"/, "Mobile time ranges must use the same bottom-sheet disclosure model as transaction types");
  assert.doesNotMatch(transactions, /transaction-mobile-(?:filter|time-range)-sheet[\s\S]{0,700}mobileSheetClose/, "Transaction filter sheets must not add a redundant X close button");
  assert.match(transactions, /role="radiogroup" aria-label="Transaction type"/, "The mobile filter sheet must expose its options as a radio group");
  assert.match(transactions, /role="radiogroup" aria-label="Time range"/, "The mobile time-range sheet must expose its options as a radio group");
  assert.match(transactions, /aria-checked=\{filter === item\.id\}/, "The mobile filter sheet must expose the selected transaction type");
  assert.match(transactions, /useBottomSheetFocus\(mobileFilterOpen, closeMobileFilter\)/, "The mobile transaction filter sheet must manage and restore focus");
  assert.match(transactions, /useBottomSheetFocus\(mobileTimeRangeOpen, closeMobileTimeRange\)/, "The mobile time-range sheet must manage and restore focus");
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.transactionHistoryPage \{[^}]*padding: calc\(var\(--nav-height-mobile\) \+ 16px\) 16px 48px/, "Mobile Transaction history must retain 16px side gutters");
  assert.match(css, /\.transactionFilters--desktop \{ display: none; \}[\s\S]*?\.transactionMobileControl \{[^}]*height: 44px;[^}]*display: flex/, "Mobile must replace desktop controls with labelled 44px triggers");
  assert.match(css, /\.transactionFilterBar \{ align-items: center; flex-direction: row; gap: 8px; \}/, "The mobile filter and time-range controls must share one compact row");
  assert.match(css, /\.transactionMobileControl \{[^}]*flex: 1 1 0;/, "The two mobile disclosure controls must share the row without overflow");
  assert.match(css, /\.transactionRange--desktop \{ display: none; \}/, "The inline time-range listbox must remain desktop-only");
  assert.match(css, /\.transactionFilters__indicator \{[^}]*background: var\(--color-action-secondary-bg\);[^}]*transition: left var\(--motion-tab\)[^}]*width var\(--motion-tab\)/, "The filter indicator must use the selected token and shared tab motion contract");
  assert.match(css, /@keyframes transactionLedgerIn[\s\S]*translateY\(4px\)/, "Filtered transaction results must transition into place");
  assert.match(css, /prefers-reduced-motion: reduce[^}]*\.transactionFilters__indicator \{ transition: none; \}[^}]*\.transactionLedger__content \{ animation: none; \}/, "Transaction filter motion must respect reduced-motion preferences");
  assert.match(transactions, /transaction\.source[\s\S]*transaction\.expires/);
  assert.match(transactions, /detail: "Welcome offer"[\s\S]*source: "Welcome offer"/, "Expired welcome Credits must use customer-facing offer language in both the row and details");
  assert.match(transactions, /id: "credit-deposit-match-history"[\s\S]*detail: "Deposit match"[\s\S]*ageDays: 140/, "All time must contain defined product activity beyond the Last 90 days fixture boundary");
  assert.doesNotMatch(transactions, /Spring offer/, "Transaction history must not invent an undefined seasonal campaign");
  assert.doesNotMatch(transactions, /airdrop/i);
  assert.doesNotMatch(transactions, /bonus credits/i);
  assert.doesNotMatch(css, /\.transactionDetailLayer/, "Transaction details must not maintain a separate modal-positioning system");
  assert.match(transactions, /function PhaseTransactionTypeFiltersSpecimen[\s\S]*<TransactionTypeFilterControl/, "Phase documentation must exercise the same type-filter control as the shipped page");
  assert.match(transactions, /function PhaseTransactionStateSpecimen[\s\S]*<TransactionStateContent/, "Phase documentation must exercise the same empty, loading, and error states as the shipped page");
  assert.match(transactions, /function PhaseTransactionRowsSpecimen[\s\S]*sortTransactionsNewestFirst/, "Phase row specimens must preserve newest-first ledger ordering");
  assert.match(transactions, /function PhaseTransactionDetailSpecimen[\s\S]*useState\(false\)[\s\S]*useEffect\(\(\) => setOpen\(false\), \[transactionId\]\)/, "Detail documentation must begin closed and close when its subtype changes");
  assert.match(transactions, /id: "contest-win-bitcoin-daily"[\s\S]*amount: 1248/, "The fixtures must cover four-digit transaction formatting");
  assert.match(transactions, /onRetry=\{\(\) => \{ setState\("loaded"\); onSpecimenStateChange\?\.\("loaded"\); \}\}/, "Retry must synchronize the page and demo-control state");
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

test("zero-value sports progress markers pin to the rail origin", async () => {
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /const zero = current === 0;/);
  assert.match(page, /\$\{zero \? " legProgress--zero" : ""\}/);
  assert.match(styles, /\.legProgress--zero \.legProgress__marker \{ left: 0; transform: none; animation: none; \}/);
});

test("sports entry rails stay full width while end-position updates avoid clipping", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.doesNotMatch(css, /\.legProgress__track \{[^}]*margin-inline-end/);
  assert.match(css, /:is\(\.legProgress--close, \.legProgress--imminent, \.legProgress--complete, \.legProgress--hit\) \.legProgress__gain \{[\s\S]*?left: auto;[\s\S]*?right: 0;[\s\S]*?animation-name: legProgressGainAtEnd;/);
  assert.match(css, /@keyframes legProgressGainAtEnd/);
});

test("sports entry result icons center in single-line rows and align with the label in two-line rows", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.doesNotMatch(css, /\.entriesPanel\[data-entry-domain="sports"\] :is\(\.entryCard__mark, \.entryCard__resultIcon, \.entryCard__voidIcon\)/, "single-line rows must retain the grid's vertical centering");
  assert.match(css, /\.entriesPanel\[data-entry-domain="sports"\] \.entryCard__leg:has\(\.entryCard__legCopy small\) :is\(\.entryCard__mark, \.entryCard__resultIcon\) \{ align-self: start; margin-top: 2px; \}/);
  assert.match(css, /\.entriesPanel\[data-entry-domain="sports"\] \.entryCard__leg:has\(\.entryCard__legCopy small\) \.entryCard__voidIcon \{ align-self: start; margin-top: 4px; \}/);
});

test("single player props without an evidence rail fold their selection into the subheader", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const helper = sliceBetween(page, "function sportsEntryHeaderPlayerName", "function SportsEntryCard");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(helper, /return `\$\{parts\[0\]\.charAt\(0\)\.toUpperCase\(\)\}\. \$\{lastName\}`/);
  assert.match(helper, /parts\.slice\(-2\)\.join\(" "\)/, "suffixes such as Jr. stay attached to the last name");
  assert.match(card, /singleStat \? sportsEntryHeaderPlayerName\(singleMetric!\.player\)/);
  assert.match(card, /const compactSinglePlayerProp = !isCombo && Boolean\(singleStat\)[\s\S]{0,180}gameState === "pregame" && !settled[\s\S]{0,100}settled && outcome === "void"/);
  assert.match(card, /compactSinglePlayerProp \? single!\.label : singleStat/);
  assert.match(card, /!foldedSingle && !compactSinglePlayerProp && <div className="entryCard__legs">/, "live, won, and lost entries retain their evidence rows while pregame and fully voided singles stay compact");
});

test("sports hit and miss icons have matching visible diameters", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.entryCard__mark--correct \{ width: 16px; height: 16px;/);
  assert.match(css, /\.entryCard__resultIcon \{ width: 16px; height: 16px; padding: 1\.5px;/);
});

test("live Under progress uses concise left copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const rail = sliceTopLevelFunction(page, "LiveLegProgressRail");

  assert.match(rail, /`\$\{legProgressNumber\(delta\)\} left`/);
  assert.doesNotMatch(rail, /of room/);
});

test("settled sports misses use final off-by copy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const rail = sliceTopLevelFunction(page, "LiveLegProgressRail");
  const leg = sliceTopLevelFunction(page, "SportsEntryLeg");

  assert.match(rail, /missed\s*\? `Off by \$\{legProgressNumber\(delta\)\}/);
  assert.match(leg, /missed=\{settled && lostLeg\}/);
});

test("a live Under that crosses its line immediately marks the entry Lost", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const leg = sliceBetween(page, "function SportsEntryLeg", "function SportsEntryCard");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(leg, /liveBusted = !settled && Boolean\(progress\) && state\.busted/);
  assert.match(leg, /onLiveResult\?\.\(selection\.id, \{ hit: liveHit, busted: liveBusted \}\)/);
  assert.match(card, /const liveLost = !settled && entry\.selections\.some/);
  assert.match(card, /const decided = settled \|\| liveLost \|\| liveWon/);
  assert.match(card, /liveLost \? "lost" : "won"/);
  assert.match(card, /decidedOutcome === "lost" \? 0/);
  assert.match(css, /\.entryCard\[data-entry-state="lost"\] \.legProgress__track::before \{ background: var\(--color-surface-inset\); \}/);
  assert.match(css, /\.entryCard\[data-entry-state="lost"\] \.legProgress__fill \{ background: var\(--color-surface-strong\); \}/);
  assert.match(css, /\.entryCard\[data-entry-state="lost"\] \.legProgress__marker \{[\s\S]*?background: var\(--color-surface-strong\);[\s\S]*?color: var\(--color-text-primary\);/);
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
  assert.match(entries, /onLiveResult=\{reportLiveResult\}/);
  assert.match(entries, /const progressRunning = sportsStateHasRunningClock\(gameState\);/);
  assert.match(entries, /Boolean\(progress\) && !settled && progressRunning/);
  assert.match(entries, /live=\{!settled && progressRunning\}/, "suspended and paused games must freeze entry progress and its live animation");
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
  assert.match(portfolio, /function openSettingsPage\(\)\{[\s\S]*?type:'portfolio-open-settings'[\s\S]*?window\.location\.assign\('\/\?phase=8'\)/);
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
  assert.match(portfolio, /\.pv-linescore\{width:100%;margin:14px 0 2px;border-collapse:collapse;table-layout:fixed;font:400 14px\/20px Inter;/);
  assert.match(portfolio, /\.pv-linescore th:not\(:first-child\),\.pv-linescore td\{width:42px;min-width:42px;padding-left:0\}/);
  assert.match(portfolio, /\.pv-linescore td\{color:var\(--text-secondary\);font-size:14px;line-height:20px\}/);
});

test("portfolio box scores sit close to their preceding metric divider", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pv-divider\.pv-divider--linescore\{margin-bottom:6px\}/);
  assert.match(portfolio, /\.pv-divider--linescore \+ \.pv-linescore\{margin-top:6px\}/);
  assert.match(portfolio, /pv-divider\$\{t\.linescore&&!chart&&!etabs\?' pv-divider--linescore':''\}/);
});

test("portfolio box scores keep one section gap before their selection list", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pv-linescore \+ \.pv-list:not\(:empty\)\{margin-top:14px\}/);
});

test("voided portfolio legs wrap their full pick label instead of truncating it", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /\.pm-row\.is-void \.pm-label\{white-space:normal;overflow:visible;text-overflow:clip\}/);
  assert.match(portfolio, /\.pm-row\.is-void \.pm-l\{align-items:center;flex:1\}/);
  assert.match(portfolio, /cardSubtitle\.textContent=subtitle\.replace\(\/May 30\/g,'May\\u00a030'\)/);
  assert.match(portfolio, /May 30, 5pm/);
  assert.doesNotMatch(portfolio, /May 30 • 5pm/);
  assert.match(portfolio, /1 of the selections couldn't be verified, so it was voided and the multiplier was adjusted\./);
  assert.doesNotMatch(portfolio, /pbrand\('assets\/figma\/topic-ulta\.png','Ulta earnings call','Won(?: after recalculation| • recalculated)'/);
  assert.doesNotMatch(portfolio, /remaining \$\{priced\.length\}[^`]*repriced to \$\{recalculatedLabel\} and won/);
  assert.match(portfolio, /html\.mobile-preview \.card > \.optrow\{display:none!important\}/);
  assert.match(portfolio, /\$\{r\.state==='void'\?' is-void':''\}/);
  assert.match(portfolio, /label:'De\\u2019Von Achane rushing yds', result:'Inactive \\u2022 pick voided'/);
});

test("single game-total panels place the box score before the selected outcome and its hairline", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const scoreOutcome = t\.linescore && listRows\.length===1 && listRows\[0\]\?\.progress/);
  assert.match(portfolio, /const scrollRows = scoreOutcome \? \[\] : listRows;/);
  assert.match(portfolio, /\$\{linescore\}\n      \$\{scoreSelection\}\$\{dividerAfterScoreOutcome\}/);
  assert.match(portfolio, /const dividerAfterScoreOutcome = scoreOutcome \? detailDivider : '';/);
  assert.match(portfolio, /\.pv-score-outcome\{flex:none;margin:14px 0 0\}/);
});

test("single game-total entries keep the market and selected outcome on one header line", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(card, /const priorityProgress = !isCombo && single\?\.group === "total"/);
  assert.match(card, /entryCard--priorityProgress/);
  assert.match(card, /priorityProgress && single \? `\$\{single\.detail\} · \$\{single\.label\}`/);
  assert.match(card, /hideSelectionLabel=\{priorityProgress\}/);
});

test("sports loss examples use picks and stat values that actually miss", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const settledProgress = sliceTopLevelFunction(page, "settledSelectionProgress");
  const componentSpecimen = sliceTopLevelFunction(page, "SportsEntryStateSpecimen");
  const scenarioSelections = sliceTopLevelFunction(page, "sportsEntrySelectionsForDocumentation");

  assert.match(page, /function settledGameMarketWon\(selection: Selection, game: Game\)/);
  assert.match(settledProgress, /const recordedWon = live\.dir === "under" \? recorded < live\.target : recorded >= live\.target/);
  assert.match(settledProgress, /if \(recordedWon === won\) return \{ \.\.\.live, current: recorded \}/);
  assert.match(componentSpecimen, /state === "lost" && !combo[\s\S]*?settledGameMarketWon\(item, game\) === false/);
  assert.match(scenarioSelections, /state === "lost" \? candidates\.find\(\(selection\) => settledGameMarketWon\(selection, game\) === false\)/);
});

test("lost sports entries omit the redundant zero payout line", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(card, /\{!\(decided && decidedOutcome === "lost"\) && <div className="entryCard__stats">/);
});

test("recalculated sports combos explain revised payouts from the multiplier", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceBetween(page, "function SportsEntryCard", "function SportsEntriesPanel");

  assert.match(card, /const recalculated = decided && decidedOutcome === "partial";/);
  assert.match(card, /const pill = !decided \|\| recalculated \? null/);
  assert.match(card, /className="entryCard__recalculatedDisclosure"/);
  assert.match(card, /remaining .* changed the multiplier from .* and recalculated the payout from/);
  assert.match(card, /aria-label=\{`\$\{formatMultiplier\(displayedMultiplier, 1\)\} recalculated multiplier\. Show payout explanation`\}/);
  assert.match(css, /\.entryCard__recalculatedDisclosure:is\(\[open\], :hover, :focus-within\) \.entryCard__recalculatedTooltip \{ display: block; \}/);
  assert.match(css, /\.entryCard__recalculatedTooltip \{[^}]*border: 0;/);
  assert.doesNotMatch(css, /\.entryCard__recalculatedTooltip \{[^}]*border: 1px/);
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

test("Home sports previews fill the desktop matchup rail with three cards", async () => {
  const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const preview = source.slice(source.indexOf("function SportsLeaguePreview"), source.indexOf("function MixedMarketCard"));
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const rail = css.match(/^\.homeMatchupRail \{[^}]+\}/m)?.[0] ?? "";
  assert.match(preview, /slice\(0, 3\)/);
  assert.match(rail, /grid-template-rows: repeat\(3, minmax\(0, 1fr\)\)/);
});

test("the eight-film Culture card uses the multi-selection preview treatment", async () => {
  const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixture = source.match(/\{ id: "more-awards-winners"[^\n]+/)?.[0] ?? "";
  assert.match(fixture, /selectionChips: \["North Star", "Afterlight", "Second City"\]/);
  assert.match(fixture, /remainingSelections: 5/);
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
        ["entries-scenarios", null],
        ["entries-coverage", "01"],
      ],
      navigation: false,
      footer: false,
    },
    {
      name: "Slip",
      functionName: "SharedSlipScenarioDocumentation",
      sections: [
        ["slip-workspace", "01"],
        ["slip-messaging", "02"],
        ["slip-coverage", "03"],
      ],
    },
    {
      name: "Portfolio",
      functionName: "SharedPortfolioScenarioDocumentation",
      sections: [
        ["portfolio-scenarios", null],
      ],
      navigation: false,
      coverage: false,
      footer: false,
    },
  ];

  for (const contract of contracts) {
    const documentation = sliceTopLevelFunction(page, contract.functionName);
    const nav = documentation.match(/<nav className="slipScenarioNav"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
    const navTargets = [...nav.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
    const numberedSections = [...documentation.matchAll(/<section className="[^"]*\bslipScenarioSection\b[^"]*" id="([^"]+)">\s*(?:\{SLIP_WORKSPACE_LEGACY_HASH_IDS\.map\(\(hashId\) => <span[^>]+\/>\)\}\s*)?<div className="slipScenarioSection__head"><span>(\d{2})<\/span>/g)]
      .map((match) => [match[1], match[2]]);
    const expectedSections = contract.sections;
    const coverageId = expectedSections.at(-1)[0];
    const coverageStart = documentation.indexOf(`<section className="slipScenarioSection" id="${coverageId}">`);
    const footerStart = documentation.indexOf('<footer className="slipScenarioFooter">');
    const endBoundary = footerStart >= 0 ? footerStart : documentation.lastIndexOf("</main>");

    assert.deepEqual(navTargets, contract.navigation === false ? [] : expectedSections.map(([id]) => id), `${contract.name} navigation must follow the visible section order`);
    assert.deepEqual(numberedSections, expectedSections.filter(([, number]) => number), `${contract.name} numbered sections must keep their visible order in the DOM`);
    assert.equal(footerStart >= 0, contract.footer !== false, `${contract.name} footer presence must match its page contract`);
    if (contract.coverage === false) {
      assert.doesNotMatch(documentation, /Coverage matrix|portfolio-coverage/, `${contract.name} must omit the retired visible coverage matrix`);
      continue;
    }
    assert.ok(coverageStart >= 0, `${contract.name} must render its coverage matrix`);
    assert.ok(endBoundary > coverageStart, `${contract.name} coverage matrix must precede the end of the page`);
    assert.match(documentation.slice(coverageStart, endBoundary), /<\/section>\s*$/, `${contract.name} coverage matrix must remain the final section`);
  }
});

test("phase 0 exposes one canonical slip-scenario review section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedSlipScenarioDocumentation");
  const conflictSpecimen = sliceBetween(page, "function CrossVerticalSlipSpecimen", "type SlipRecoveryState");
  const workspaceOptionsSource = sliceBetween(page, "const SLIP_WORKSPACE_OPTIONS", "function slipWorkspaceForHash");
  const workspaceOptions = [...workspaceOptionsSource.matchAll(/^\s*\{([^}]+)\},?$/gm)].map(([, body]) => Object.fromEntries(
    ["key", "label", "hashId", "panelId"].map((field) => [field, body.match(new RegExp(`${field}: "([^"]+)"`))?.[1]]),
  ));
  const workspaceHashResolver = sliceBetween(page, "function slipWorkspaceForHash", "const SLIP_WORKSPACE_LEGACY_HASH_IDS");
  const workspaceSupport = sliceBetween(page, "function SlipWorkspaceSupportSpecimen", "const SLIP_JOURNEY_GROUPS");
  const domainOptionsSource = sliceBetween(page, "const SLIP_DOMAIN_OPTIONS", "type SlipWorkspaceKey");
  const domainOptions = [...domainOptionsSource.matchAll(/^\s*\{([^}]+)\},?$/gm)].map(([, body]) => ({
    key: body.match(/key: "([^"]+)"/)?.[1],
    label: body.match(/label: "([^"]+)"/)?.[1],
  }));

  assert.match(page, /type DemoSection = "components" \| "context" \| "slips" \| "portfolio" \| "entries";/);
  assert.match(page, /requestedSection === "slips"/);
  assert.match(page, /requestedSection === "slips" && phase === 0/);
  assert.match(page, /b • Slip scenarios/);
  assert.match(page, /function SharedSlipScenarioDocumentation/);
  assert.deepEqual(workspaceOptions, [
    { key: "core", label: "Core", hashId: "slip-scenarios", panelId: "slip-workspace-panel-core" },
    { key: "composition", label: "Conflicts", hashId: "slip-composition", panelId: "slip-workspace-panel-composition" },
    { key: "recovery", label: "Recovery", hashId: "slip-recovery", panelId: "slip-workspace-panel-recovery" },
    { key: "eligibility", label: "Eligibility", hashId: "slip-eligibility", panelId: "slip-workspace-panel-eligibility" },
    { key: "funding", label: "Funding", hashId: "slip-funding", panelId: "slip-workspace-panel-funding" },
  ], "the outer workspace must expose exactly the five conserved review groups");
  assert.deepEqual(domainOptions, [
    { key: "sports", label: "Sports" },
    { key: "mentions", label: "Mentions" },
    { key: "culture", label: "Culture" },
    { key: "crypto", label: "Crypto" },
  ], "Core must retain the exact four-domain inventory");
  assert.match(documentation, /<section className="slipScenarioSection" id="slip-workspace">/);
  assert.match(page, /const SLIP_WORKSPACE_LEGACY_HASH_IDS = \["slip-scenarios", "slip-states", "slip-composition", "slip-recovery", "slip-eligibility", "slip-funding"\];/);
  assert.match(documentation, /SLIP_WORKSPACE_LEGACY_HASH_IDS\.map\(\(hashId\) => <span className="slipLegacyAnchor" id=\{hashId\} aria-hidden="true" key=\{hashId\} \/>\)/, "all public and legacy hashes need always-mounted workspace anchors");
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Slip workspace groups"[^>]*options=\{SLIP_WORKSPACE_OPTIONS\}[^>]*value=\{workspaceState\}[^>]*onChange=\{selectWorkspaceState\}[^>]*tabIdPrefix="slip-workspace"[^>]*panelId=\{\(item\) => item\.panelId\}/);
  assert.match(documentation, /SLIP_WORKSPACE_OPTIONS\.map\(\(item\) => <div className=\{`slipWorkspacePanel slipWorkspacePanel--\$\{item\.key\}`\} id=\{item\.panelId\} role="tabpanel" aria-labelledby=\{`slip-workspace-tab-\$\{item\.key\}`\} key=\{item\.key\} hidden=\{workspaceState\.key !== item\.key\}/, "all outer panels must stay mounted and use the native hidden state");
  assert.match(css, /#slip-workspace \.slipWorkspacePanel\[hidden\] \{ display: none; \}/);
  assert.match(workspaceHashResolver, /if \(!hashId \|\| hashId === "slip-workspace"\) return SLIP_WORKSPACE_OPTIONS\[0\]/, "the section hash and an absent hash must select Core");
  assert.match(workspaceHashResolver, /if \(hashId === "slip-states"\) return SLIP_WORKSPACE_OPTIONS\.find\(\(item\) => item\.key === "composition"\)/, "the legacy Slip states hash must select Conflicts");
  assert.match(workspaceHashResolver, /return SLIP_WORKSPACE_OPTIONS\.find\(\(item\) => hashId === item\.hashId\)/, "each public panel hash must resolve through the canonical option registry");
  assert.match(documentation, /const \[workspaceState, setWorkspaceState\] = useState\(SLIP_WORKSPACE_OPTIONS\[0\]\)/);
  assert.match(documentation, /const syncWorkspaceFromHash = \(\) => \{[\s\S]*?slipWorkspaceForHash\(window\.location\.hash\)[\s\S]*?setWorkspaceState\(next\)[\s\S]*?\};\s*syncWorkspaceFromHash\(\);/);
  for (const eventName of ["hashchange", "popstate"]) {
    assert.match(documentation, new RegExp(`window\\.addEventListener\\("${eventName}", syncWorkspaceFromHash\\)`), `${eventName} must resynchronize the selected workspace panel`);
    assert.match(documentation, new RegExp(`window\\.removeEventListener\\("${eventName}", syncWorkspaceFromHash\\)`), `${eventName} cleanup must be retained`);
  }
  assert.match(documentation, /url\.hash = next\.hashId;[\s\S]{0,100}window\.history\.replaceState\(\{\}, "", url\.toString\(\)\)/, "outer tab selection must replace the public hash without adding history entries");
  assert.match(documentation, /useSpecimenUrlState\("slipDomain", SLIP_DOMAIN_OPTIONS\)/);
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Slip scenario domains"[^>]*options=\{SLIP_DOMAIN_OPTIONS\}[^>]*tabIdPrefix="slip-domain"[^>]*panelId="slip-scenarios-panel"/);
  assert.match(documentation, /SLIP_DOMAIN_OPTIONS\.map\(\(domainOption\) => <div className="scenarioDomainContent"[^>]*hidden=\{domain\.key !== domainOption\.key\}/);
  assert.match(documentation, /domainOption\.key === "sports" \? <SportsSlipVariantsSpecimen game=\{game\} \/> : domainOption\.key === "mentions" \? <MentionsSlipScenarioSpecimen \/> : domainOption\.key === "culture" \? <CultureSlipScenarioSpecimen \/> : <CryptoSlipScenarioSpecimen \/>/);
  assert.match(documentation, /id="slip-scenarios-panel"[^>]*role="tabpanel"[^>]*aria-labelledby=\{`slip-domain-tab-\$\{domain\.key\}`\}/);
  assert.match(documentation, /<SlipWorkspaceSupportSpecimen workspaceKey=\{item\.key\} game=\{game\} \/>/);
  assert.match(workspaceSupport, /case "composition": return <CrossVerticalSlipSpecimen \/>/);
  assert.match(workspaceSupport, /case "recovery": return <SlipRecoverySpecimen game=\{game\} \/>/);
  assert.match(workspaceSupport, /case "eligibility": return <SlipEligibilitySpecimen game=\{game\} \/>/);
  assert.match(workspaceSupport, /case "funding": return <WalletFundingScenarioSpecimen game=\{game\} \/>/, "Funding must have an explicit renderer case");
  assert.doesNotMatch(workspaceSupport, /default\s*:/, "an unknown future workspace key must not silently fall through to a renderer");
  assert.doesNotMatch(documentation, /<section[^>]*id="slip-(?:scenarios|states|funding)"/, "legacy hashes must not restore the old standalone sections");
  assert.doesNotMatch(documentation, /SlipScenarioFinder|Find a scenario|Scenario directory/);
  assert.match(documentation, /<h2>Coverage matrix<\/h2><p>Select any scenario to open rendered examples for each applicable domain/);
  assert.match(css, /\.slipWorkspacePanel--core \{[^}]*grid-template-columns: minmax\(0, \.85fr\) minmax\(0, 1\.15fr\);[^}]*row-gap: 20px;[^}]*\}/);
  assert.match(documentation, /slipScenarioControlGroup slipScenarioControlGroup--domain[^>]*>[\s\S]{0,120}>Domain<\/span>[\s\S]{0,120}<ScenarioDomainTabs/);
  assert.match(css, /\.slipWorkspacePanel--core > \.slipScenarioControlGroup--domain \{[^}]*grid-column: 1;[^}]*grid-row: 1;[^}]*\}/);
  assert.match(css, /\.slipWorkspacePanel--core \.phaseSlipComparison > \.phaseStateControlGroup,[\s\S]*?\.cryptoSlipSpecimen > \.cryptoSlipSpecimen__count \{[^}]*grid-column: 2;[^}]*grid-row: 1;[^}]*\}/);
  assert.equal((page.match(/slipScenarioControlGroup slipScenarioControlGroup--state/g) ?? []).length, 4, "every slip domain should label and group its scenario states consistently");
  assert.match(css, /\.slipScenarioControlGroup--state > \.phaseStateTabs \{[\s\S]{0,180}display: inline-flex;[\s\S]{0,100}flex-wrap: wrap;/);
  assert.match(css, /\.slipScenarioControlGroup > \.phaseStateTabs \{[^}]*width: fit-content;[^}]*justify-self: start;/);
  assert.match(css, /\.scenarioDomainTabs \{[^}]*width: fit-content;[^}]*max-width: 100%;/);
  assert.doesNotMatch(css, /\.scenarioDomainTabs button \{[^}]*flex: 1/);
  assert.doesNotMatch(documentation, /Switch domains inside one shared review workspace/);
  assert.doesNotMatch(documentation, /<div className="scenarioDomainIntro"><strong>\{item\.label\} slip<\/strong>/);
  assert.doesNotMatch(documentation, /id="(?:sports-slips|mentions-slips|crypto-slips)"/);
  assert.match(page, /<SportsSlipWarningsSpecimen \/>/);
  assert.match(page, /<CrossVerticalSlipSpecimen \/>/);
  assert.match(conflictSpecimen, /<CrossVerticalConflictSlip scenario="sports-mentions" \/>/);
  assert.doesNotMatch(conflictSpecimen, /phaseStateTabs|tablist|CROSS_VERTICAL_SCENARIOS\.map|Object\.keys\(CROSS_VERTICAL_SCENARIOS\)/);
  assert.match(page, /function CrossVerticalConflictSlip[\s\S]*?<Slip[\s\S]*?demoState=\{selections\.length > 1 \? "cannot-combine" : "normal"\}/);
  assert.match(page, /blockedWith: \["cross-market-attempted"\][\s\S]*?blockedWith: \["cross-market-current"\]/);
  assert.match(page, /title: "These picks can’t be combined", body: "Keep one and remove the rest\."/);
  assert.match(page, /crossesProductVerticals && \{ id: "cross-vertical", title: "These picks can’t be combined", body: `\$\{slipVerticals\.join\(" and "\)\} picks need separate entries\.` \}/);
  assert.match(page, /const highlightsConflictingSelections = topSlipWarning\?\.id === "cannot-combine" \|\| topSlipWarning\?\.id === "crypto-window-shape" \|\| topSlipWarning\?\.id === "cross-vertical";/);
  assert.match(page, /const isConflicting = highlightsConflictingSelections && \(topSlipWarning\?\.id === "cross-vertical" \|\| conflictPick\?\.id === selection\.id \|\| conflictAgainst\?\.id === selection\.id\);/);
  assert.match(page, /crossVerticalSpecimen__slip/);
  assert.match(page, /demoState === "cannot-combine"[\s\S]{0,100}"Remove picks to continue"/);
  assert.match(css, /\.crossVerticalSpecimen \{ width: min\(100%, 800px\); \}/);
  assert.match(css, /\.crossVerticalSpecimen__slip \{[^}]*max-width: 360px;[^}]*justify-self: center;/);
  assert.match(css, /\.slipProviderState \{[\s\S]{0,80}margin: 12px 0 16px;/);
  assert.match(css, /\.slipProviderState--warning \{[^}]*margin-top: 8px;[^}]*background: var\(--color-warning-bg\);/);
  assert.doesNotMatch(page, /These picks need separate slips/);
  assert.doesNotMatch(page, /Start \{data\.attempted\} slip/);
  assert.match(page, /<SlipRecoverySpecimen game=\{game\} \/>/);
  assert.match(page, /function SlipRecoverySpecimen\(\{ game \}[\s\S]*?<SportsSlipVariantsSpecimen game=\{game\} reviewState="normal" reviewPicks="3" interruption=\{recovery\} focused \/>/);
  const recoveryStates = sliceBetween(page, "const SLIP_RECOVERY_STATES", "function SlipRecoverySpecimen");
  assert.match(recoveryStates, /disconnected: \{ title: "You’re offline", body: "Your picks are saved\. Reconnect to submit\."/);
  assert.match(recoveryStates, /reconnecting: \{ title: "Reconnecting…", body: "Your picks are saved while we reconnect\."/);
  assert.match(recoveryStates, /"session-expired": \{ title: "Sign in to continue", body: "Your picks are saved\. Sign in to submit\."/);
  assert.doesNotMatch(recoveryStates, /stake/i, "Recovery notices should not mention stake or repeat the wager amount");
  assert.match(page, /interruption\?: SlipInterruptionPresentation/);
  assert.match(page, /interruption[\s\S]*?<SlipProviderNotice tone=\{interruption\.tone\} title=\{interruption\.title\} body=\{interruption\.body\} \/>/);
  assert.doesNotMatch(page, /slipRecoveryCard/);
  assert.match(page, /<SlipEligibilitySpecimen game=\{game\} \/>/);
  assert.match(page, /function SlipEligibilitySpecimen\(\{ game \}[\s\S]*?<SportsSlipVariantsSpecimen game=\{game\} reviewState="normal" reviewPicks="3" reviewStake=\{reviewStake\} interruption=\{interruption\} funding=\{funding\} focused \/>/);
  const eligibilityStates = sliceBetween(page, "const SLIP_ELIGIBILITY_STATES", "function SlipEligibilitySpecimen");
  for (const state of ["insufficient", "minimum", "maximum", "bonus"]) assert.match(eligibilityStates, new RegExp(`\\b${state}:`));
  assert.match(eligibilityStates, /"first-deposit": \{ title: "Not enough balance"[\s\S]*?actionLabel: "Get a 100% deposit match"/, "First-deposit customers should receive the offer-led funding action");
  assert.match(page, /useSpecimenUrlState\("eligibilityState", SLIP_ELIGIBILITY_OPTIONS\)/, "The first-deposit eligibility variant should support a direct review URL");
  assert.match(page, /item\.key === "first-deposit" && <span className="scenarioNewBadge">New Aug 21<\/span>/, "The new eligibility variant should carry its dated New marker");
  assert.match(page, /hideNotice: state === "first-deposit"/, "The first-deposit CTA should not duplicate itself in a warning banner");
  assert.match(page, /state === "first-deposit" \? \{ bonusAvailable: 0, initialUseBonus: false \} : undefined/, "The first-deposit slip should omit bonus credits before an initial deposit");
  assert.match(page, /submitLabel === "Get a 100% deposit match" && <GiftIcon \/>/, "The first-deposit CTA should use the established gift icon");
  assert.match(page, /className="slipDepositMatchHelper">Make a deposit to place this entry<\/p>/, "The first-deposit CTA should explain that depositing is required to place the configured entry");
  assert.match(css, /\.slipDepositMatchHelper \{ margin: -8px 0 0;/, "The helper should offset the footer's 16px stack gap to leave 8px below the CTA");
  const fundingFixtures = sliceBetween(page, "const WALLET_FUNDING_FIXTURES", "const WALLET_FUNDING_SCENARIO_ORDER");
  const fundingInterruptions = sliceBetween(page, "function walletFundingInterruption", "function WalletFundingScenarioSpecimen");
  assert.match(fundingFixtures, /"first-deposit": \{ label: "First-deposit match eligible · New Aug 21"[\s\S]*?cash: 0, credits: 0,[\s\S]*?stake: 4/, "Funding must expose the dated first-deposit match fixture separately from ordinary no funds");
  assert.match(fundingInterruptions, /scenario === "first-deposit"[\s\S]*?actionLabel: "Get a 100% deposit match"[\s\S]*?hideNotice: true/, "the Funding first-deposit fixture must reuse the offer-led CTA without a duplicate warning");
  assert.doesNotMatch(eligibilityStates, /location|kyc|responsible-play/i);
  assert.doesNotMatch(page, /slipEligibilityCard/);
  assert.doesNotMatch(page, /SlipAccessibilityMatrix|slip-accessibility/);
});

test("phase 0 exposes one canonical portfolio-scenario review section", async () => {
  const [{
    PORTFOLIO_CRYPTO_SCENARIOS,
    PORTFOLIO_CULTURE_SCENARIOS,
    PORTFOLIO_MENTION_SCENARIOS,
    PORTFOLIO_STREAK_SCENARIOS,
  }, page, css, shippingPortfolio] = await Promise.all([
    portfolioRegistryModule,
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const reviewOptions = sliceBetween(page, "const PORTFOLIO_DOMAIN_OPTIONS", "function SharedPortfolioScenarioDocumentation");
  const pair = sliceBetween(page, "function PortfolioAuditPair", "function PortfolioLifecycleAuditSpecimen");
  const viewportPair = sliceTopLevelFunction(page, "PortfolioAuditViewportPair");
  const buttonGroup = sliceTopLevelFunction(page, "PortfolioAuditButtonGroup");
  const pickCount = sliceTopLevelFunction(page, "PortfolioPickCountControl");
  const sportsPicker = sliceTopLevelFunction(page, "SportsPortfolioAuditPicker");
  const mentionsPicker = sliceTopLevelFunction(page, "MentionsPortfolioAuditPicker");
  const picker = sliceTopLevelFunction(page, "PortfolioAuditPicker");

  assert.match(page, /requestedSection === "portfolio" && phase === 0/);
  assert.match(page, /c • Portfolio scenarios/);
  assert.match(page, /function SharedPortfolioScenarioDocumentation/);
  assert.doesNotMatch(page, /const PORTFOLIO_AUDIT_(?:SPORTS|MENTIONS|CRYPTO|CULTURE|CONTESTS)/, "the page must not retain a shadow scenario registry");
  assert.match(page, /registeredPortfolioAuditOptions\(REGISTERED_PORTFOLIO_SPORTS\)/, "the rendered controls must derive from the executable registry");
  assert.deepEqual(
    [...reviewOptions.matchAll(/\{\s*key: "([^"]+)",\s*label: "([^"]+)"/g)].map(([, key, label]) => [key, label]),
    [
      ["sports", "Sports · NFL Portfolio ready"],
      ["mentions", "Mentions · Ready"],
      ["crypto", "Crypto · WIP"],
      ["culture", "Culture / general · Ready"],
      ["contests", "Contests · WIP"],
      ["streaks", "Streaks · WIP"],
    ],
    "Portfolio review must expose exactly the six shipping categories in their canonical order",
  );
  assert.match(documentation, /useSpecimenUrlState\("portfolioDomain", PORTFOLIO_DOMAIN_OPTIONS, PORTFOLIO_DOMAIN_ALIASES\)/);
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Portfolio scenario views"[^>]*options=\{PORTFOLIO_DOMAIN_OPTIONS\}[^>]*tabIdPrefix="portfolio-domain"[^>]*panelId="portfolio-scenarios-panel"/);
  assert.match(documentation, /const activeDomain = \{[\s\S]*sports:[\s\S]*mentions:[\s\S]*crypto:[\s\S]*culture:[\s\S]*contests:[\s\S]*streaks:[\s\S]*\}\[domain\.key\]/, "every visible Portfolio tab must resolve directly to one shipping domain");
  assert.doesNotMatch(page, /from "\.\/portfolio\/master"/);
  assert.doesNotMatch(documentation, /<PortfolioMaster|function PortfolioMasterControls|domain\.key === "master"|Master contract preview|Master is a reference shell/);
  assert.match(page, /const PORTFOLIO_DOMAIN_ALIASES = \{ master: "sports" \}/, "retired Master URLs must fall back to the first shipping category");
  assert.match(documentation, /canonicalizeOption\("portfolioDomain", domain, PORTFOLIO_DOMAIN_OPTIONS, PORTFOLIO_DOMAIN_ALIASES\)/, "legacy Master URLs must canonicalize through the domain alias without exposing a seventh tab");
  assert.match(documentation, /\["portfolioMasterArchetype", "portfolioMasterLifecycle"\][\s\S]*url\.searchParams\.delete\(parameter\)/, "retired Master-only parameters must be removed");
  assert.match(documentation, /domain\.key === "sports"[\s\S]*?<SportsPortfolioAuditPicker options=\{REGISTERED_PORTFOLIO_AUDIT_SPORTS\} value=\{sports\} onChange=\{setSports\} pickCount=\{sportsPickCount\} onPickCountChange=\{setSportsPickCount\} operationEntry=\{sportsOperationEntry\} onOperationEntryChange=\{setSportsOperationEntry\} \/>[\s\S]*?domain\.key === "mentions"[\s\S]*?<MentionsPortfolioAuditPicker[\s\S]*?domain\.key === "culture"[\s\S]*?<CulturePortfolioAuditPicker[\s\S]*?: <PortfolioAuditPicker/);
  assert.match(documentation, /useSpecimenUrlState\("portfolioStreaks", REGISTERED_PORTFOLIO_AUDIT_STREAKS\)/);
  assert.doesNotMatch(documentation, /Browse all \{REGISTERED_PORTFOLIO_SCENARIOS\.length\} category scenarios/);
  assert.match(documentation, /Culture \+ Mentions \+ NFL · Ready for handoff/);
  assert.match(documentation, /PORTFOLIO_HANDOFF_READY_DOMAINS\.has\(domain\.key\)/);
  assert.match(documentation, /NFL Portfolio · Ready for handoff/);
  assert.match(documentation, /Phase 6 remains authoritative/);
  assert.doesNotMatch(documentation, /Scenario coverage, paired in-context|Existing scenarios remain available/, "readiness must remain a compact label rather than a callout");
  assert.doesNotMatch(documentation, /Coverage matrix|portfolio-coverage|REGISTERED_PORTFOLIO_COVERAGE\.map/);
  assert.deepEqual(PORTFOLIO_STREAK_SCENARIOS.map(({ id }) => id), ["streak-ready", "streak-voided", "streak-pending", "streak-completed", "streak-expired", "streak-ended"]);
  for (const fixture of ["streak", "streak-voided", "streak-pending", "streak-done", "streak-expired", "streak-ended"]) {
    assert.match(shippingPortfolio, new RegExp(`data-panel="${fixture}"`), `${fixture} must deep-link the shipping in-context Streaks component`);
  }
  assert.match(sportsPicker, /label="Scenario family"/);
  assert.match(sportsPicker, /label="Selection type"/);
  assert.match(sportsPicker, /"single"[\s\S]*"combo"[\s\S]*"operations"/);
  assert.match(buttonGroup, /aria-pressed=\{item\.key === value\}/);
  assert.match(pickCount, /<legend>Picks in entry<\/legend>/);
  assert.match(pickCount, /aria-pressed=\{item\.key === value\.key\}/);
  assert.match(pickCount, /<output className="srOnly" aria-live="polite">/);
  assert.match(sportsPicker, /value\.specimen === PHASE_SIX_VARIABLE_COMBO_FIXTURE \? <PortfolioPickCountControl/);
  assert.doesNotMatch(`${sportsPicker}${mentionsPicker}${picker}${buttonGroup}${pickCount}`, /<select\b|role="tablist"/, "Portfolio scenario filters should use visible pressed buttons instead of a dropdown or tab semantics");
  assert.equal((documentation.match(/<PortfolioAuditPair\b/g) ?? []).length, 1, "category tabs should keep one evidence renderer");
  assert.match(documentation, /<PortfolioAuditPair option=\{activeDomain\.value\}[^>]*legCount=\{activeLegCount\}/);
  assert.match(documentation, /className="portfolioScenarioToolbar"/);
  assert.match(documentation, /className={`portfolioScenarioWorkspace/);
  assert.match(documentation, /className="portfolioScenarioControls"/);
  assert.match(documentation, /className="portfolioScenarioPreview"/);
  assert.match(css, /\.portfolioScenarioToolbar\s*\{/);
  assert.match(css, /\.portfolioScenarioWorkspace\s*\{[\s\S]{0,240}grid-template-columns:/);
  assert.match(css, /\.portfolioScenarioControls\s*\{/);
  assert.match(css, /\.portfolioScenarioPreview\s*\{/);
  assert.doesNotMatch(`${documentation}${pair}`, /portfolio-behavior|slipAuditSummary|Scan and compare/);
  assert.doesNotMatch(documentation, /Switch domains inside one shared review workspace/);
  assert.doesNotMatch(documentation, /scenarioDomainIntro/, "Portfolio should begin with domain tabs and controls without a repeated domain intro");
  assert.doesNotMatch(documentation, /<section className="slipScenarioSection" id="portfolio-scenarios"><div className="slipScenarioSection__head">/);
  assert.match(documentation, /id="portfolio-scenarios-panel"[^>]*role="tabpanel"[^>]*aria-labelledby=\{`portfolio-domain-tab-\$\{domain\.key\}`\}/);
  assert.doesNotMatch(documentation, /id="portfolio-(?:sports|mentions|crypto|culture|contests)"/);
  assert.match(page, /if \(option\.provenance === "local-audit"\)[\s\S]*?<PortfolioLifecycleAuditSpecimen option=\{option\}/);
  assert.match(page, /auditKind\?: "crypto"/);
  assert.ok(PORTFOLIO_MENTION_SCENARIOS.some(({ fixture, groupLabel }) => fixture === "nvidia-ai-mention-single" && groupLabel === "Single selection"), "Phase 0 must expose the shipping single-selection Mention card and panel");
  assert.ok(PORTFOLIO_CULTURE_SCENARIOS.some(({ fixture, groupLabel }) => fixture === "ai-launch-no-single" && groupLabel === "Standalone Yes / No"), "Phase 0 must expose the shipping standalone Yes/No card and panel");
  for (const fixture of ["culture-bieber-active", "culture-bieber-won", "culture-awards-active", "culture-awards-won"]) {
    const scenario = PORTFOLIO_CULTURE_SCENARIOS.find((candidate) => candidate.fixture === fixture);
    assert.ok(scenario, `${fixture} must be a selectable shipping Portfolio fixture`);
    assert.equal(scenario.reviewKind, undefined, `${fixture} must not fall back to a hand-built lifecycle specimen`);
  }
  assert.match(viewportPair, /<PortfolioSpecimenFrame specimen=\{option\.specimen\}/);
  assert.match(viewportPair, /<PortfolioSpecimenFrame specimen=\{`panel:\$\{option\.specimen\}`\}/);
  assert.match(page, /portfolioCrypto/);
  assert.match(page, /portfolioCulture/);
  for (const [id, fixture] of [
    ["crypto-single-window-active", "btc"],
    ["crypto-single-window-won", "won"],
    ["crypto-single-window-lost", "lost"],
    ["crypto-multi-window-active", "multi-parlay"],
    ["crypto-multi-window-won", "multi-parlay-won"],
  ]) assert.equal(PORTFOLIO_CRYPTO_SCENARIOS.find((scenario) => scenario.id === id)?.fixture, fixture, `Crypto Portfolio should reuse shipping fixture ${fixture}`);
});

test("Portfolio review defaults to stacked full-width desktop and mobile evidence and retains focused viewports", async () => {
  const [page, css, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const frame = sliceTopLevelFunction(page, "PortfolioSpecimenFrame");
  assert.match(frame, /const specimenIdentity = `\$\{specimen\}:\$\{reviewViewport[\s\S]*:\$\{legCount[\s\S]*:\$\{phase\}`/, "Portfolio evidence frames must have an identity that changes with the selected fixture and count");
  assert.match(frame, /<iframe[\s\S]*key=\{specimenIdentity\}/, "changing a Portfolio scenario must remount its evidence frame instead of retaining stale lifecycle content");
  const viewportPair = sliceTopLevelFunction(page, "PortfolioAuditViewportPair");
  const pair = sliceTopLevelFunction(page, "PortfolioAuditPair");

  assert.match(page, /type PortfolioReviewViewport = "both" \| "desktop" \| "responsive" \| "mobile"/);
  assert.match(page, /type PortfolioSingleViewport = Exclude<PortfolioReviewViewport, "both">/);
  assert.match(page, /const PORTFOLIO_VIEWPORT_OPTIONS:[\s\S]*?key: "both", label: "Desktop \+ mobile"[\s\S]*?key: "desktop", label: "Desktop"[\s\S]*?key: "responsive", label: "Responsive · 768px"[\s\S]*?key: "mobile", label: "Mobile · 390px"/, "Desktop + mobile must be the first/default review option");
  assert.match(documentation, /useSpecimenUrlState\("portfolioViewport", PORTFOLIO_VIEWPORT_OPTIONS\)/);
  assert.match(documentation, /className="phaseStateTabs" role="group" aria-label="Portfolio review viewport"/);
  assert.match(documentation, /aria-pressed=\{viewport\.key === item\.key\}/);
  assert.doesNotMatch(documentation, /role="tab" aria-selected=\{viewport\.key/);

  assert.match(pair, /if \(viewport === "both"\)[\s\S]*aria-label="Desktop and mobile shipping evidence"/);
  assert.match(pair, /<header><span>Desktop<\/span><strong>Full width · card and sidepanel<\/strong><\/header>/, "the default desktop stage must describe its fluid width accurately");
  assert.match(pair, /<PortfolioAuditViewportPair option=\{option\} viewport="desktop" phase=\{phase\} legCount=\{legCount\} \/>/);
  assert.match(pair, /<PortfolioAuditViewportPair option=\{option\} viewport="mobile" phase=\{phase\} legCount=\{legCount\} \/>/);
  assert.match(pair, /return <PortfolioAuditViewportPair option=\{option\} viewport=\{viewport\}/, "focused category modes must keep the existing evidence renderer");
  assert.match(viewportPair, /const detailSurface = mobile \? "Mobile bottom sheet" : responsive \? "Responsive sidepanel" : "Desktop sidepanel"/);
  assert.doesNotMatch(viewportPair, /Inspect and understand/, "detail specimen headers must not add redundant helper labels");
  assert.match(viewportPair, /<PortfolioLifecycleAuditSpecimen option=\{option\} detail=\{false\} viewport=\{viewport\}/, "local audit cards must receive the selected review viewport explicitly");
  assert.match(viewportPair, /<PortfolioLifecycleAuditSpecimen option=\{option\} detail viewport=\{viewport\}/, "local audit details must receive the selected review viewport explicitly");
  assert.match(viewportPair, /reviewViewport=\{viewport\}/);
  assert.match(frame, /reviewViewport\s*\? reviewViewport === "mobile"/);
  assert.match(frame, /isMobileReview \? "&viewport=mobile" : reviewViewport \? `&viewport=\$\{reviewViewport\}` : ""/);

  assert.match(css, /\.portfolioScenarioWorkspace--compare \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.portfolioScenarioWorkspace--compare > \.portfolioScenarioControls \{ width: 100%; \}/);
  assert.match(css, /@media \(min-width: 1100px\)[\s\S]{0,600}\.portfolioScenarioWorkspace--compare \.portfolioAuditPicker__buttons,[\s\S]{0,240}display: flex;[\s\S]{0,100}flex-wrap: wrap;/);
  assert.match(css, /\.portfolioScenarioWorkspace--compare \.portfolioAuditPicker__count \.portfolioAuditPicker__buttons button \{[\s\S]{0,100}min-width: 48px;/);
  assert.match(css, /\.portfolioScenarioWorkspace--compare > \.portfolioScenarioPreview \{ grid-column: 1; \}/);
  assert.match(css, /\.portfolioAuditCompare \{[^}]*grid-template-columns: minmax\(0, 1fr\);/, "combined review must stack its surfaces in one full-width column");
  assert.doesNotMatch(css, /\.portfolioAuditCompare \{[^}]*grid-template-columns: minmax\(0, 1242px\) minmax\(340px, 416px\);/, "combined review must not squeeze desktop beside mobile");
  assert.match(css, /\.portfolioAuditCompare__surface--desktop \{[^}]*width: 100%;/, "the combined desktop surface must fill the available review width");
  assert.match(css, /\.portfolioAuditCompare__surface--desktop \.portfolioSpecimenFrame \{[^}]*width: 100%;[^}]*min-width: 0;/, "the combined desktop specimen must not retain a clipping 1200px minimum");
  assert.match(css, /\.portfolioAuditCompare__surface--mobile \{[^}]*width: 100%;[^}]*overflow-x: auto;/, "the mobile documentation stage must make room for the paired specimens");
  assert.match(css, /\.portfolioAuditCompare__surface--mobile \.portfolioAuditPair--mobile \{[^}]*grid-template-columns: repeat\(2, minmax\(320px, 416px\)\);[^}]*width: max-content;/, "mobile card and bottom sheet must remain side by side in the combined review");
  assert.match(css, /\.portfolioAuditCompare__surface--mobile \.portfolioAuditPane \{ width: 416px; \}/, "each mobile documentation pane must preserve its true phone-width specimen");
  assert.match(css, /\.portfolioAuditPair--desktop \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.portfolioAuditPair--desktop \.portfolioSpecimenFrame \{ width: 100%; min-width: 0; \}/, "desktop review must fill the available width without a fixed minimum");
  assert.match(css, /\.portfolioAuditPair--responsive \{ grid-template-columns: minmax\(0, 810px\); \}/);
  assert.match(css, /\.portfolioAuditPair--responsive \.portfolioSpecimenFrame \{ width: 768px; min-width: 768px; \}/);
  assert.match(css, /\.portfolioAuditPair--mobile \.portfolioSpecimenFrame \{ width: 390px; min-width: 390px; \}/);
  assert.match(css, /\.portfolioLifecycleAudit--mobile \.portfolioLifecycleAudit__metrics \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/, "host-rendered local audits must not depend on the outer browser width for mobile reflow");
  assert.match(portfolio, /viewport'\)==='responsive'\)document\.documentElement\.classList\.add\('responsive-preview','sidepanel-preview'\)/);
  assert.match(portfolio, /html\.sidepanel-preview\.specimen-panel \.panel\{width:480px;max-width:92vw;margin-left:auto\}/);
  assert.match(portfolio, /--page-max:1760px;/, "Portfolio should share the wide desktop shell cap");
  assert.match(portfolio, /\.wrap\{max-width:var\(--page-max\);margin:0 auto;padding:0 var\(--gutter\)\}/, "Portfolio content should align with the shared shell and gutter");
  for (const specimen of ["btc", "won", "lost", "multi-parlay", "multi-parlay-won"]) {
    assert.match(portfolio, new RegExp(`data-panel="${specimen}"`), `shipping Crypto Portfolio card ${specimen} must be frame-addressable`);
  }
  assert.match(portfolio, /'multi-parlay':\{[\s\S]{0,260}chart:\{ multi:true \}/, "active multi-window Crypto detail must retain its live graph");
  assert.match(portfolio, /'multi-parlay-won':\{[\s\S]{0,300}chart:\{ multi:true, settled:true \}/, "settled multi-window Crypto detail must retain its resulted graph");
});

test("Portfolio labels Crypto controls with the actual shipping entry shapes", async () => {
  const [page, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const optionProjection = sliceBetween(page, "const registeredPortfolioAuditOptions", "const REGISTERED_PORTFOLIO_AUDIT_SPORTS");
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const btcCard = sliceBetween(portfolio, 'data-panel="btc"', 'data-panel="multi-parlay"');
  const multiAssetCard = sliceBetween(portfolio, 'data-panel="multi-parlay"', 'data-panel="sgp-kc-buf"');

  assert.match(optionProjection, /scenario\.domain === "crypto"[\s\S]*scenario\.axes\.composition === "single-window"[\s\S]*"BTC · 8 windows"[\s\S]*"BTC \+ ETH \+ SOL · 2 windows"/);
  assert.match(documentation, /crypto: \{ label: "Crypto scenario", groupLegend: "Entry shape"/);
  assert.doesNotMatch(documentation, /Legacy composition labels|“Single window” maps|“Multiple windows” maps/, "reviewer controls must not expose stale internal composition names");
  assert.match(btcCard, /BTC entry[\s\S]*Crypto • 8 windows[\s\S]*<span class="mk">Amount<\/span><span class="mv">\$10<\/span>/);
  assert.match(multiAssetCard, /alt="BTC"[\s\S]*alt="ETH"[\s\S]*alt="SOL"[\s\S]*Crypto • 2 windows[\s\S]*<span class="mk">Amount<\/span><span class="mv">\$50<\/span>/);
});

test("desktop Portfolio combo cards use compact vertical padding across domains", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /@media \(min-width:769px\)\{\s*\.portfolioComboCard\{padding-top:12px;padding-bottom:12px\}\s*\}/);
  for (const panel of ["sgp-kc-buf", "multi-parlay", "ulta", "culture-awards-active", "sgp-recalc", "multi-parlay-won"]) {
    assert.match(
      portfolio,
      new RegExp(`<div class="card (?:fcard|rrow) portfolioComboCard"[^>]*data-panel="${panel}"`),
      `${panel} must opt into the shared desktop combo spacing`,
    );
  }
  assert.match(portfolio, /<div class="card fcard"[^>]*data-panel="chiefs-winner-single"/, "single entries must retain their existing desktop padding");
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.fcard\{padding:16px;gap:16px/, "mobile combo cards must retain the established mobile padding");
});

test("desktop Portfolio single cards keep one height rhythm across lifecycle states", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.fcard\{display:flex;flex-direction:column;gap:24px;min-height:84px;padding:20px 20px 16px;box-sizing:border-box\}/);
  assert.match(portfolio, /\.rrow\{display:flex;align-items:center;justify-content:space-between;min-height:84px;padding:20px 20px 16px;gap:16px;box-sizing:border-box\}/);
  for (const panel of ["phi-ml-pre", "phi-ml-no-contest", "phi-ml-canceled", "chiefs-winner-resolved"]) {
    assert.match(
      portfolio,
      new RegExp(`<div class="card (?:fcard|rrow)"[^>]*data-panel="${panel}"`),
      `${panel} must use the shared single-entry card rhythm`,
    );
  }
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.rrow\{flex-direction:column;align-items:stretch;gap:16px;padding:16px\}/, "mobile resolved cards must retain the shared mobile padding");
});

test("desktop resolved Portfolio metrics use stable semantic rails", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(
    portfolio,
    /const resolvedMetricRailByLabel=\{[\s\S]*?Picks:1[\s\S]*?Multiplier:2[\s\S]*?Amount:3[\s\S]*?Won:4,Refunded:4/,
    "Resolved metrics must map to meaning-based rails rather than shifting with row contents",
  );
  assert.match(
    portfolio,
    /const label=metric\.querySelector\('\.mk'\)\?\.textContent\?\.trim\(\)\|\|'';[\s\S]*?const rail=resolvedMetricRailByLabel\[label\]\|\|Math\.min\(4,index\+1\);/,
    "Resolved rows must apply the semantic rail map without visible placeholders",
  );
  assert.match(
    portfolio,
    /data-panel="phi-spread-correction-lost"[\s\S]{0,700}<div class="rmetrics"><div class="metric"><span class="mk">Amount<\/span><span class="mv">\$20<\/span>/,
    "a corrected loss must render Amount through the shared terminal metric rail",
  );
});

test("active Portfolio cards consistently label future returns Potential payout", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const activeCards = sliceBetween(portfolio, 'id="screen-active"', 'id="screen-resolved"');

  assert.doesNotMatch(activeCards, /<span class="mk">Payout<\/span>/, "active in-context cards must not use the ambiguous Payout label");
  for (const panel of ["btc", "sgp-kc-buf", "phi-ml-pre", "nvidia-ai-mention-single", "culture-awards-active", "ulta"]) {
    const cardStart = activeCards.indexOf(`data-panel="${panel}"`);
    assert.notEqual(cardStart, -1, `${panel} must remain represented in the active Portfolio feed`);
    assert.match(activeCards.slice(cardStart, cardStart + 1800), /<span class="mk">Potential payout<\/span>/, `${panel} must use the shared Potential payout label`);
  }
  assert.match(portfolio, /'multi-parlay':\{[\s\S]{0,260}\['\$569\.53','Potential payout'\]/, "the dynamic Crypto detail must use the same label");
});

test("Portfolio stacks its analytics rail when the shared navigation compacts", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const collapsed=w<1100/);
  assert.match(portfolio, /\.fleg-time\{width:112px;white-space:nowrap;flex:none;/, "wide Portfolio window ranges should stay on one line");
  assert.match(portfolio, /@media \(max-width:1099px\)\{[\s\S]*?\.main-grid\{grid-template-columns:1fr;gap:16px\}/);
  assert.match(portfolio, /@media \(max-width:1099px\)\{[\s\S]*?\.summary\{position:static;display:none\}/);
  assert.match(portfolio, /@media \(max-width:1099px\)\{[\s\S]*?\.mobile-summary\{display:block;order:0;margin-bottom:20px\}/);
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.fcard\{padding:16px;gap:16px/);
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.mobile-summary \.sp-head\{display:grid;grid-template-columns:minmax\(0,1fr\) auto\}/, "mobile P&L labels and the range control should share a bounded row");
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.mobile-summary \.sp-stats\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.25fr\);gap:8px\}/, "mobile P&L stat tiles should stay within the card width");
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.tabrow\{order:0;background:var\(--surface-canvas\);backdrop-filter:none;-webkit-backdrop-filter:none\}/, "mobile Portfolio tabs should sit on the page canvas without a darker translucent strip");
  assert.match(portfolio, /id="tab-active"[^>]*>Active<\/div>[\s\S]*?id="tab-resolved"[^>]*>Resolved<\/div>[\s\S]*?id="tab-record"[^>]*>Record<\/div>/, "mobile Portfolio should expose Active, Resolved, and Record in one tab row");
  assert.match(portfolio, /\.tab-record\{display:none\}[\s\S]*?@media \(max-width:768px\)\{[\s\S]*?\.tab-record\{display:flex\}/, "Record should be a mobile-only destination");
  assert.match(portfolio, /@media \(max-width:600px\)\{[\s\S]*?\.tabs\{width:100%;gap:0\}[\s\S]*?\.tab\{min-width:0;min-height:44px;flex:1 1 0;justify-content:center;font:400 14px\/20px Inter;padding:0;/, "Portfolio mobile tabs must use equal compact columns without shrinking the safe target");
  assert.match(portfolio, /const record = which==='record'&&window\.innerWidth<=768;[\s\S]*?mobileSummary\.classList\.toggle\('record-active',record\);/, "Record should reuse the shipping performance summary without duplicating it");
  assert.match(portfolio, /@media \(max-width:768px\)\{[\s\S]*?\.mobile-summary\.record-active \.sum-perf\{padding:0;background:transparent;border-radius:0\}/, "the mobile Record tab must present edge-to-edge performance content without redundant outer padding or a nested card");
  assert.match(portfolio, /@media \(max-width:600px\)\{[\s\S]*?\.catbar\{[^}]*grid-template-columns:80px repeat\(2,minmax\(0,1fr\)\)[\s\S]*?\.catbar::before\{width:80px;transform:none;[\s\S]*?transition:left var\(--motion-tab\)/, "the mobile All category segment should be narrower while retaining the shared sliding selection treatment");
});

test("the runtime Portfolio registry covers every domain and responsive detail surface", async () => {
  const [{ PORTFOLIO_SCENARIOS, PORTFOLIO_SCENARIOS_BY_DOMAIN }, page] = await Promise.all([
    portfolioRegistryModule,
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
  ]);
  const viewportPair = sliceTopLevelFunction(page, "PortfolioAuditViewportPair");
  const optionProjection = sliceBetween(page, "function portfolioAuditGroupKey", "const REGISTERED_PORTFOLIO_AUDIT_SPORTS");
  const picker = sliceTopLevelFunction(page, "PortfolioAuditPicker");

  assert.equal(PORTFOLIO_SCENARIOS.length, 92);
  assert.deepEqual(Object.keys(PORTFOLIO_SCENARIOS_BY_DOMAIN), ["sports", "mentions", "crypto", "culture", "contests", "streaks"]);
  assert.equal(PORTFOLIO_SCENARIOS_BY_DOMAIN.master, undefined, "Master is a review architecture reference, not a seventh registry domain");
  assert.deepEqual(
    [...new Set(PORTFOLIO_SCENARIOS_BY_DOMAIN.sports.map(({ groupLabel }) => groupLabel))],
    ["Moneyline", "Spread / puck line", "Full-game total", "Game props", "Player props", "Combo", "Operations"],
  );
  assert.deepEqual(
    PORTFOLIO_SCENARIOS_BY_DOMAIN.crypto.map(({ axes }) => `${axes.composition}:${axes.lifecycle}`),
    ["single-window:active", "single-window:settling", "single-window:won", "single-window:lost", "single-window:voided", "multi-window:active", "multi-window:settling", "multi-window:won", "multi-window:lost", "multi-window:voided"],
  );
  assert.deepEqual(
    PORTFOLIO_SCENARIOS_BY_DOMAIN.contests.map(({ axes }) => `${axes.entryCount}:${axes.lifecycle}`),
    ["one:scheduled", "one:live", "one:resolved", "one:resolved", "multiple:scheduled", "multiple:live", "multiple:resolved", "multiple:resolved"],
  );
  assert.deepEqual(
    PORTFOLIO_SCENARIOS_BY_DOMAIN.contests.map(({ choiceLabel }) => choiceLabel),
    ["Scheduled", "Live", "Won", "Out of money", "Scheduled", "Live", "Out of money", "Won"],
  );
  for (const family of ["general-binary", "binary", "multi-outcome"]) {
    const labels = PORTFOLIO_SCENARIOS_BY_DOMAIN.culture.filter(({ axes }) => axes.family === family).map(({ choiceLabel }) => choiceLabel);
    assert.ok(labels.some((label) => label.startsWith("Won")), `${family} must expose an explicit Won result`);
    assert.ok(labels.some((label) => label.startsWith("Lost")), `${family} must expose an explicit Lost result`);
    assert.ok(labels.some((label) => /^(?:Void \/ refunded|Full entry void)/.test(label)), `${family} must expose an explicit full-entry Void/refunded result`);
    assert.ok(!labels.includes("Resolved"), `${family} must not hide the entry result behind a generic Resolved control`);
  }
  assert.match(optionProjection, /scenario\.domain === "crypto"\) return scenario\.axes\.composition/);
  assert.match(optionProjection, /scenario\.domain === "contests"\) return scenario\.axes\.entryCount/);
  assert.match(picker, /option\.choiceLabel === value\.choiceLabel/);
  assert.match(viewportPair, /Desktop sidepanel/);
  assert.match(viewportPair, /Mobile bottom sheet/);
  assert.match(viewportPair, /Local lifecycle audit · non-shipping/g);
  assert.doesNotMatch(page, /PORTFOLIO_RESULT_COMPLETENESS_MATRIX as REGISTERED_PORTFOLIO_RESULT_COMPLETENESS|<h3>Result completeness<\/h3>|portfolio-coverage/);
  assert.doesNotMatch(page, /Product decision required before this result becomes part of the Culture contract/);
  assert.match(page, /Product decision required for contest cancellation and returned-entry treatment/);
});
test("Portfolio Sports exposes market type, scenario family, and contextual examples without a giant dropdown", async () => {
  const [{ PORTFOLIO_SPORTS_SCENARIOS }, page, css, portfolio] = await Promise.all([
    portfolioRegistryModule,
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const picker = sliceTopLevelFunction(page, "SportsPortfolioAuditPicker");

  for (const market of ["Moneyline", "Spread / puck line", "Full-game total", "Game props", "Player props", "Combo", "Operations"]) {
    assert.ok(PORTFOLIO_SPORTS_SCENARIOS.some(({ groupLabel }) => groupLabel === market), `missing visible Portfolio Sports group: ${market}`);
  }
  for (const specimen of ["phi-ml-pre", "sf-spread-pre", "kc-spread-single", "sf-total-under", "kc-total-single", "min-total-won", "first-half-total-pre", "phi-atd-pre", "mahomes-passing-single", "cook-rush-under", "kelce-rec-under", "sgp-phi-sf-pre", "sgp-kc-buf"]) {
    assert.ok(PORTFOLIO_SPORTS_SCENARIOS.some(({ fixture }) => fixture === specimen), `missing grouped Portfolio Sports specimen: ${specimen}`);
  }
  assert.match(picker, /label="Scenario family"/);
  assert.match(picker, /label="Selection type"/);
  assert.match(picker, /descriptionId="portfolio-sports-scenario-note"/);
  assert.match(picker, /semanticStateFor/);
  assert.match(picker, /option\.financialMeaning === "recalculated"/);
  assert.match(picker, /if \(option\.result\) return option\.result/);
  assert.match(picker, /option\.lifecycleKey\.toLowerCase\(\)/);
  assert.doesNotMatch(picker, /const text = `\$\{option\.choiceLabel/, "cross-family preservation must use structured semantics rather than parse visible labels");
  assert.match(picker, /preferredOption\(group\.options\)/);
  assert.ok(PORTFOLIO_SPORTS_SCENARIOS.some(({ fixture, choiceLabel }) => fixture === "first-half-total-pre" && choiceLabel === "Pregame"));
  assert.match(portfolio, /data-panel="first-half-total-pre"[^>]*data-doc-only/);
  assert.match(portfolio, /'first-half-total-pre':\{ kind:'active'/);
  assert.match(portfolio, /First-half total points · Over 24\.5/);
  assert.match(css, /\.portfolioAuditPicker__buttons button \{[\s\S]{0,180}min-height: 44px;/);
  assert.match(css, /\.portfolioAuditPicker__group:last-of-type \.portfolioAuditPicker__buttons \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); justify-content: start; \}/);
  assert.match(css, /\.portfolioAuditPicker__buttons button \{[\s\S]{0,420}cursor: pointer;/);
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]*?\.portfolioAuditPicker__group:last-of-type \.portfolioAuditPicker__buttons \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
});

test("Portfolio enforces composition-aware pick counts without losing lifecycle state", async () => {
  const [page, css, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const documentation = sliceTopLevelFunction(page, "SharedPortfolioScenarioDocumentation");
  const frame = sliceTopLevelFunction(page, "PortfolioSpecimenFrame");
  const sportsPicker = sliceTopLevelFunction(page, "SportsPortfolioAuditPicker");
  const mentionsPicker = sliceTopLevelFunction(page, "MentionsPortfolioAuditPicker");
  const countControl = sliceTopLevelFunction(page, "PortfolioPickCountControl");
  const pickCountUrlState = sliceTopLevelFunction(page, "usePortfolioPickCountUrlState");
  const sportsOptions = sliceBetween(page, "const PORTFOLIO_SPORTS_PICK_COUNT_OPTIONS", "const PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS");
  const mentionsOptions = sliceBetween(page, "const PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS", "function PortfolioAuditButtonGroup");

  assert.match(documentation, /usePortfolioPickCountUrlState\("portfolioSportsPicks", PORTFOLIO_SPORTS_PICK_COUNT_OPTIONS, "2", "comboSize"\)/);
  assert.match(documentation, /usePortfolioPickCountUrlState\("portfolioMentionsPicks", PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS, "1"\)/, "the default standalone Mention fixture must start at one pick");
  assert.match(sportsOptions, /= COMBO_SIZE_OPTIONS/);
  assert.match(mentionsOptions, /length: 9/);
  assert.match(mentionsOptions, /String\(index \+ 1\)/);
  assert.doesNotMatch(mentionsOptions, /key: "0"/);
  assert.match(mentionsOptions, /PORTFOLIO_MENTIONS_MULTIPLE_PICK_COUNT_OPTIONS = PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS\.filter\(\(item\) => Number\(item\.key\) >= 2\)/, "Multiple selections must expose only 2–9 picks");
  assert.match(sportsPicker, /entryType === "combo" && value\.specimen === PHASE_SIX_VARIABLE_COMBO_FIXTURE \? <PortfolioPickCountControl domain="Sports combo"/);
  assert.match(mentionsPicker, /<legend>Selection composition<\/legend>/);
  assert.match(mentionsPicker, />Single selection<\/button>[\s\S]*>Multiple selections<\/button>/);
  assert.match(mentionsPicker, /composition === "multiple" \? <PortfolioPickCountControl domain="Mentions" options=\{PORTFOLIO_MENTIONS_MULTIPLE_PICK_COUNT_OPTIONS\}/, "Single must hide the redundant count control while Multiple exposes 2–9");
  assert.match(mentionsPicker, /options\.filter\(\(option\) => portfolioMentionScenarioIsCompatible\(option\.key, count\)\)/, "incompatible lifecycle/count combinations must not remain selectable");
  assert.match(documentation, /normalizePortfolioMentionControlState\(mentions\.key, Number\(mentionsPickCount\.key\)\)/);
  assert.match(documentation, /activeMentions\.key === PORTFOLIO_MENTION_SINGLE_ACTIVE_ID \? undefined : Number\(activeMentionsPickCount\.key\)/, "the fixed Nvidia single must never receive a stale multi-pick legCount");
  assert.match(documentation, /url\.searchParams\.has\("portfolioMentions"\)[\s\S]*url\.searchParams\.get\("portfolioMentions"\) !== activeMentions\.key[\s\S]*url\.searchParams\.set\("portfolioMentions", activeMentions\.key\)[\s\S]*url\.searchParams\.has\("portfolioMentionsPicks"\)[\s\S]*url\.searchParams\.get\("portfolioMentionsPicks"\) !== activeMentionsPickCount\.key[\s\S]*url\.searchParams\.set\("portfolioMentionsPicks", activeMentionsPickCount\.key\)/, "invalid or dependent direct-link values must be replaced with the normalized pair");
  assert.match(documentation, /lastMultipleMentionPickCount[\s\S]*changePortfolioMentionComposition[\s\S]*lastMultiplePickCount: lastMultipleMentionPickCount\.current/, "switching back to Multiple must retain the prior valid count");
  assert.match(pickCountUrlState, /window\.addEventListener\("popstate", syncFromHistory\)/, "back and forward navigation must resynchronize pick-count state");
  assert.match(frame, /legCount \? `&legCount=\$\{legCount\}` : ""/);
  assert.match(countControl, /<legend>Picks in entry<\/legend>/);
  assert.match(countControl, /aria-live="polite"/);
  assert.match(css, /\.portfolioAuditPicker__count \.portfolioAuditPicker__buttons button \{ min-width: 44px;/);
  assert.match(portfolio, /const PORTFOLIO_MENTION_KEYS=\['ulta','ulta-live','ulta-closed','ulta-won','ulta-lost','ulta-partial-void','ulta-void'\]/);
  assert.doesNotMatch(portfolio, /Ulta earnings-call terms/, "Mentions portfolio titles must not describe submitted phrases as terms");
  assert.match(portfolio, /The official call recording was invalidated, so no phrase result was declared\./, "the fully voided Mentions detail must explain why no phrase result exists");
  assert.doesNotMatch(portfolio, /Every prediction was voided and your \$10 was returned\./, "the fully voided Mentions detail must not repeat the visible void and refund values");
  assert.match(portfolio, /'ulta-void':\{[\s\S]{0,220}hideCta:true,/, "fully voided Mentions details must suppress terminal CTAs");
  assert.match(portfolio, /'ulta-void':\{[^\n]*brand:pbrand\('assets\/figma\/topic-ulta\.png','Ulta earnings call','Entry voided'/, "full-entry void details must identify that the entry, not merely a selection, was voided");
  assert.match(portfolio, /const showShareCta = !t\.hideCta && t\.cta\?\.label === 'Share';/, "the shared detail renderer must omit CTAs for fully voided entries");
  assert.match(portfolio, /target\.hideCta=true;[\s\S]{0,40}delete target\.cta;/, "one-selection full voids must not inherit the recalculated-entry Share action");
  assert.doesNotMatch(portfolio, /subtitle=(?:`|'|\")\$?\{?selection\}?[\s\S]{0,30}Refunded|subtitle=(?:`|'|\")May 30 • Refunded/, "fully voided Mentions cards must not repeat Refunded in the subtitle and financial metric");
  assert.match(portfolio, /Ulta earnings call/, "Mentions portfolio fixtures must use the concise source title");
  assert.match(portfolio, /const PORTFOLIO_SPORTS_COMBO_KEYS=\['sgp-kc-buf','sgp-phi-sf-pre','sgp-buf-kc-won','sgp-cross-lost','sgp-recalc','sgp-kelce-void'\]/);
  assert.match(portfolio, /function applySportsComboSize\(key,count\)/);
  assert.match(portfolio, /function applySportsOperationLegCount\(key,count\)/);
  assert.match(portfolio, /function applyMentionLegCount\(key,count\)/);
  assert.match(portfolio, /portfolioWriteCardChips\(card,rows,target\.kind!==\'resolved\'\);[\s\S]{0,100}chipRow\.hidden=count===1/, "unresolved Mention cards must show chips for multiple selections and hide them for single selections");
  assert.match(portfolio, /\.optrow\[hidden\]\{display:none!important\}/, "single-selection cards must not let the option-row display rule override the hidden state");
  assert.match(portfolio, /if\(count===1&&rows\[0\]\)[\s\S]*?const selection=[\s\S]*?subtitle=`\$\{selection\}/, "single-selection Mention states must move the selected phrase into the card header context");
  assert.match(portfolio, /target\.brand=pbrand\([\s\S]*?'Live','live',1\)[\s\S]*?`Won • \$\{selection\}`[\s\S]*?`Lost • \$\{selection\}`[\s\S]*?`Entry voided • \$\{selection\}`/, "live details must use a lifecycle-only subtitle while terminal single-selection headers retain the selected phrase");
  assert.doesNotMatch(portfolio, /`Live • \$\{selection\}`/, "Mentions and Culture live detail subtitles must not repeat the selected option");
  assert.match(portfolio, /if\(key==='ulta-lost'\)rows\.sort\(\(a,b\)=>\(a\.state==='miss'\?0:1\)-\(b\.state==='miss'\?0:1\)\)/, "lost multi-selection Mentions entries must keep the incorrect pick visible ahead of collapsed correct picks");
  assert.match(portfolio, /if\(key==='ulta-partial-void'\)rows\.sort\(\(a,b\)=>\(a\.state==='void'\?0:1\)-\(b\.state==='void'\?0:1\)\)/, "recalculated multi-selection Mentions entries must keep the voided pick visible ahead of collapsed correct picks");
  assert.match(portfolio, /function portfolioWriteCardChips\(card,rows,visible=true\)[\s\S]*?if\(!visible\)\{if\(chips\)chips\.remove\(\);return;\}/, "the shared card renderer must remove selection pills from resolved summaries");
  assert.match(portfolio, /\.rrow > \.optrow\{display:none!important\}/, "resolved summaries must remain compact even if stale selection pills exist");
  assert.match(portfolio, /\[portfolioCash\(recalculatedPayout\),'Won','won'\][\s\S]{0,220}subtitle='May 30'/, "partial-void cards must label the successful result Won without repeating it in the subtitle");
  assert.doesNotMatch(portfolio, /Won after 1 selection was voided/);
  assert.match(portfolio, /const voidOutcomeIcon='<img class="pl-outcome-icon" src="assets\/figma\/void\.svg" alt="Voided">'/, "voided detail rows must use the Icon Library MinusCircle asset");
  assert.match(portfolio, /row\.state==='void'\?'<img src="assets\/figma\/void\.svg" class="optchip__void" alt="Voided">'/, "voided selection chips must use the Icon Library MinusCircle asset");
  assert.match(await readFile(new URL("../public/portfolio/assets/figma/void.svg", import.meta.url), "utf8"), /fill="#FFB516"/, "the canonical void icon must use warning yellow");
  assert.match(portfolio, /row\.state==='miss'\?'<img src="assets\/figma\/miss\.svg" class="optchip__miss" alt="Miss">'/, "lost selection chips must show the canonical miss icon");
  const partialVoidCard = sliceBetween(portfolio, 'data-panel="ulta-partial-void"', 'data-panel="ulta-void"');
  assert.doesNotMatch(partialVoidCard, /<span class="tag void">/, "the recalculated subtitle must not be repeated in a status badge");
  assert.match(portfolio, /portfolioRowsWithRequiredState\(TPL\['sgp-kc-buf-9'\]\.rows,count,'live'\)/, "every resized live combo must retain an unresolved pick");
  assert.match(portfolio, /key==='ulta-live'\?'live':key==='ulta-lost'\?'miss':key==='ulta-partial-void'\?'void'/, "small Mention fixtures must preserve lifecycle truth");
  assert.match(portfolio, /if\(key==='sgp-phi-sf-pre'\)[\s\S]{0,900}'Potential payout'/, "resized pregame combos must remain active and potential, never fall through to Void");
  assert.match(portfolio, /Gross margin • Yes/, "the 1–9 Mentions control needs a ninth authored phrase");
  assert.match(portfolio, /_portfolioCountParams\.has\('legCount'\)[\s\S]*?_portfolioCountParams\.get\('comboSize'\)/);
  assert.match(portfolio, /_portfolioLegCount>=2&&_portfolioLegCount<=9[\s\S]*?_portfolioLegCount>=1&&_portfolioLegCount<=9/);
  assert.match(portfolio, /PORTFOLIO_SPORTS_OPERATION_KEYS\.includes\(_portfolioSpecimenNormalized\)[\s\S]*?applySportsOperationLegCount/);
});

test("portfolio fixtures include live and settlement-pending mentions details", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const liveCard = sliceBetween(portfolio, 'data-panel="ulta-live"', 'data-panel="ulta-closed"');
  const liveDetail = sliceBetween(portfolio, "'ulta-live':{ kind:'active'", "'ulta-closed':{ kind:'active'");

  assert.match(portfolio, /html:not\(\.specimen\) \.card\[data-doc-only\]/);
  assert.match(portfolio, /data-panel="ulta-live"[^>]*data-doc-only/);
  assert.match(portfolio, /data-panel="ulta-closed"[^>]*data-doc-only/);
  assert.match(portfolio, /'ulta-live':\{ kind:'active'/);
  assert.match(portfolio, /'ulta-closed':\{ kind:'active'/);
  assert.match(portfolio, /'ulta-closed':\{ kind:'active', brand:pbrand\('assets\/figma\/topic-ulta\.png','Ulta earnings call',''/);
  assert.doesNotMatch(portfolio, /target\.brand=pbrand\('assets\/figma\/topic-ulta\.png','Ulta earnings call','Settlement pending'/);
  assert.doesNotMatch(portfolio, /subtitle=`\$\{selection\} • Settlement pending`/, "the pending-settlement metric must own that state without repeating it in the detail subtitle");
  assert.doesNotMatch(portfolio, /Closed • settlement pending/);
  assert.doesNotMatch(portfolio, /official call record is certified/, "pending Mention details should rely on the settlement metric without an explainer");
  assert.match(liveCard, /<span class="mk">Multiplier<\/span><span class="mv">1\.57x<\/span>/);
  assert.match(liveCard, /<span class="mk">Amount<\/span><span class="mv">\$10<\/span>/);
  assert.match(liveCard, /<span class="mk">Potential payout<\/span><span class="mv">\$15\.70<\/span>/);
  assert.doesNotMatch(liveCard, /<span class="mk">Progress<\/span>/);
  assert.doesNotMatch(liveDetail, /result:'Listening'/, "unresolved Mention phrases should not repeat a Listening status");
  assert.match(liveCard, /class="optrow"/);
  assert.equal((liveCard.match(/class="optchip__hit"/g) ?? []).length, 4, "four already-mentioned Yes predictions should carry completed marks");
  for (const prediction of ["Loyalty members • Yes", "E.l.f. • No", "Same-store sales • Yes", "New store formats • No"]) {
    assert.match(liveCard, new RegExp(`<span class="optchip">${prediction.replaceAll(".", "\\.")}<\\/span>`), `${prediction} must remain visible without a premature result mark`);
  }
});

test("Portfolio live row indicators are inset from the panel clip edge", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /\.pm-row \.pm-l > \.pl-state\.pending,\.pm-row \.pm-l > \.pl-state\.live\{margin-left:2px\}/);
});

test("Portfolio side-panel footers only render Share actions", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /const showShareCta = !t\.hideCta && t\.cta\?\.label === 'Share';/);
  assert.match(portfolio, /const detailCta = showShareCta \?/);
  assert.doesNotMatch(portfolio, /const ctaClick =/);
});

test("sports detail panels never render a Live result metric column", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");

  assert.match(portfolio, /m\[1\]!==['"]Live result['"] &&/);
  assert.doesNotMatch(portfolio, /\[['"][^'"\]]+['"],['"]Live result['"]\]/);
});

test("shipping Portfolio exposes explicit Culture Won and Lost card-and-panel fixtures with neutral factual language", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const activeBinaryCard = sliceBetween(portfolio, 'data-panel="culture-bieber-active"', 'data-panel="culture-awards-active"');
  const activeAwardsCard = sliceBetween(portfolio, 'data-panel="culture-awards-active"', "<!-- ULTA mentions market");
  const wonBinaryCard = sliceBetween(portfolio, 'data-panel="culture-bieber-won"', 'data-panel="culture-bieber-lost"');
  const lostBinaryCard = sliceBetween(portfolio, 'data-panel="culture-bieber-lost"', 'data-panel="culture-awards-won"');
  const wonAwardsCard = sliceBetween(portfolio, 'data-panel="culture-awards-won"', 'data-panel="culture-awards-lost"');
  const lostAwardsCard = sliceBetween(portfolio, 'data-panel="culture-awards-lost"', "<!-- NFL winner single");
  const activeBinaryPanel = sliceBetween(portfolio, "'culture-bieber-active':", "'culture-awards-active':");
  const activeAwardsPanel = sliceBetween(portfolio, "'culture-awards-active':", "'multi-parlay-won':");
  const wonBinaryPanel = sliceBetween(portfolio, "'culture-bieber-won':", "'culture-bieber-lost':");
  const lostBinaryPanel = sliceBetween(portfolio, "'culture-bieber-lost':", "'culture-awards-won':");
  const wonAwardsPanel = sliceBetween(portfolio, "'culture-awards-won':", "'culture-awards-lost':");
  const lostAwardsPanel = sliceBetween(portfolio, "'culture-awards-lost':", "/* ================= RESOLVED");
  const cultureFixtures = [activeBinaryCard, activeAwardsCard, wonBinaryCard, lostBinaryCard, wonAwardsCard, lostAwardsCard, activeBinaryPanel, activeAwardsPanel, wonBinaryPanel, lostBinaryPanel, wonAwardsPanel, lostAwardsPanel].join("\n");

  for (const panel of ["culture-bieber-active", "culture-awards-active", "culture-bieber-won", "culture-bieber-lost", "culture-awards-won", "culture-awards-lost"]) {
    assert.match(portfolio, new RegExp(`data-panel="${panel}"[^>]*data-min-phase="4"`), `${panel} must ship in the Phase 4 Portfolio feed`);
    assert.match(portfolio, new RegExp(`'${panel}':\\{ kind:'(?:active|resolved)'`), `${panel} must have a shipping Portfolio detail panel`);
  }
  assert.match(activeBinaryPanel, /Awaiting official confirmation/);
  assert.doesNotMatch(activeBinaryCard + activeBinaryPanel, /Dec 31|11:59|Scheduled|Resolves/);
  assert.doesNotMatch(sliceBetween(portfolio, "'ai-launch-no-single':", "'culture-bieber-active':"), /'Resolves'/, "the Culture subtitle already owns the resolution date");
  assert.match(activeAwardsPanel, /North Star • Yes[\s\S]*Afterlight • No[\s\S]*Second City • Yes/);
  assert.doesNotMatch(activeAwardsPanel, /Awaiting ceremony/, "unresolved Culture selections do not need a repeated status label");
  assert.match(wonBinaryPanel, /Official result[\s\S]*Child was a boy/);
  assert.doesNotMatch(cultureFixtures, /Resolved (?:Yes|No) •/, "Culture resolution rows should leave detailed reasoning to the explainer below");
  assert.match(lostBinaryPanel, /Official result[\s\S]*Next child is a boy • Yes[\s\S]*Child was not a boy/);
  assert.match(lostBinaryCard, /next child be a boy\?[\s\S]*<div class="fs">Dec 14<\/div>/i);
  assert.doesNotMatch(lostBinaryCard, /class="fs">[^<]*\bLost\b/i);
  assert.doesNotMatch(lostBinaryCard, /<span class="mk">Returned<\/span>/, "a lost Culture card must not render an empty zero-return column");
  assert.match(wonAwardsPanel, /Official result[\s\S]*Won an award[\s\S]*Did not win an award/);
  assert.doesNotMatch(wonAwardsPanel + lostAwardsPanel, /Resolved (?:Yes|No)/, "Culture award results should use the factual outcome only");
  assert.match(lostAwardsPanel, /Official result[\s\S]*state:'miss'/);
  assert.doesNotMatch(lostAwardsPanel, /combined entry lost/, "lost selections already explain the outcome without an extra paragraph");
  for (const panel of [lostBinaryPanel, lostAwardsPanel]) {
    assert.match(panel, /cta:\{label:'Share', icon:'share-fat\.svg', cls:'primary'\}/, "resolved Culture losses should keep the standard Share action");
  }
  assert.match(lostAwardsCard, /<div class="fs">Mar 8<\/div>/);
  assert.doesNotMatch(lostAwardsCard, /class="fs">[^<]*\bLost\b/i);
  assert.doesNotMatch(lostAwardsCard, /<span class="mk">Returned<\/span>/, "a lost multi-outcome card must not render an empty zero-return column");
  assert.match(portfolio, /function hydrateCultureMultiSelectionCardChips\(\)[\s\S]*culture-awards-active[\s\S]*culture-awards-won[\s\S]*culture-awards-lost[\s\S]*portfolioWriteCardChips\(card,target\.rows\|\|\[\],target\.kind!==\'resolved\'\)/, "Culture must show option pills only while a multi-selection entry is unresolved");
  assert.match(portfolio, /hydrateCultureMultiSelectionCardChips\(\);/, "Culture multi-selection option chips must be hydrated on load");
  assert.doesNotMatch(portfolio, /\['culture-bieber-active','culture-awards-active'/, "single-selection Culture cards must remain chip-free");
  const partialVoidCard = sliceBetween(portfolio, 'data-panel="culture-awards-partial-void"', '<!-- Additive Sports lifecycle specimens');
  assert.doesNotMatch(partialVoidCard, /<span class="tag void">1 selection voided<\/span>/, "Culture must not add a redundant partial-void badge that Mentions does not use");
  assert.doesNotMatch(cultureFixtures, /\b(?:Mentioned|Not mentioned|phrases?|transcript)\b/i);
});

test("won Culture cards do not repeat the result in their subheaders", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  for (const [panel, date] of [["ai-launch-no-won", "Sep 30"], ["culture-bieber-won", "Dec 14"], ["culture-awards-won", "Mar 8"]]) {
    const card = sliceBetween(portfolio, `data-panel="${panel}"`, "</div>\n    </div>");
    assert.match(card, new RegExp(`<div class="fs">${date}<\\/div>`));
    assert.doesNotMatch(card, /class="fs">[^<]*\bWon\b/, "the won amount already communicates the result");
  }
});

test("standalone Culture/general No exposes explicit Won and Lost shipping outcomes", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  for (const fixture of ["ai-launch-no-won", "ai-launch-no-lost"]) {
    assert.match(portfolio, new RegExp(`data-panel="${fixture}"[^>]*data-min-phase="4"[^>]*data-doc-only`));
    assert.match(portfolio, new RegExp(`'${fixture}':\\{ kind:'resolved'`));
  }
  const won = sliceBetween(portfolio, "'ai-launch-no-won':", "'ai-launch-no-lost':");
  const lost = sliceBetween(portfolio, "'ai-launch-no-lost':", "'culture-bieber-won':");
  assert.match(won, /\['\$32\.10','Won','won'\][\s\S]*Official result[\s\S]*No qualifying model announced/);
  assert.match(lost, /\['\$0','Returned'\][\s\S]*Official result[\s\S]*Qualifying model announced/);
  assert.match(lost, /cta:\{label:'Share', icon:'share-fat\.svg', cls:'primary'\}/);
});

test("Portfolio universally omits zero Returned metrics while presenting refunds once", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const lostCards = [
    sliceBetween(portfolio, 'data-panel="ai-launch-no-lost"', 'data-panel="culture-bieber-won"'),
    sliceBetween(portfolio, 'data-panel="culture-bieber-lost"', 'data-panel="culture-awards-won"'),
    sliceBetween(portfolio, 'data-panel="culture-awards-lost"', "<!-- NFL winner single"),
    sliceBetween(portfolio, 'data-panel="ravens-winner-lost"', "<!-- A canceled game"),
  ];

  for (const card of lostCards) {
    assert.doesNotMatch(card, /<span class="mk">Returned<\/span>/, "zero-return loss cards must omit the Returned metric before hydration");
  }
  assert.match(portfolio, /const portfolioMetricIsHiddenZeroOutcome=metric=>\['Potential payout','Payout','Returned'\]\.includes\(metric\?\.\[1\]\)[\s\S]*?===0;/);
  assert.match(portfolio, /function portfolioPruneHiddenZeroOutcomeMetrics\(root\)[\s\S]*?\['Potential payout','Payout','Returned'\]\.includes\(label\)[\s\S]*?metric\.remove\(\)/, "current and legacy zero-outcome labels must be pruned by the same universal rule");
  assert.match(portfolio, /portfolioPruneHiddenZeroOutcomeMetrics\(document\);/, "portfolio startup must invoke the current zero-outcome pruning helper");
  assert.doesNotMatch(portfolio, /portfolioPruneZeroReturnedMetrics/, "portfolio startup must not reference the retired zero-outcome helper");
  assert.match(portfolio, /const panelMetrics = \(t\.metrics\|\|\[\]\)\.filter\(m=>[\s\S]*?!portfolioMetricIsHiddenZeroOutcome\(m\)/, "details must filter zero Payout and Returned metrics");
  assert.match(portfolio, /const visibleMetrics=metrics\.filter\(metric=>[\s\S]{0,180}!portfolioMetricIsHiddenZeroOutcome\(metric\)\)/, "parameterized cards must filter zero Payout and Returned metrics");
  assert.doesNotMatch(portfolio, /showZeroReturned/, "zero Returned must not be controlled by per-fixture exceptions");
  const refundedComboCard = sliceBetween(portfolio, 'data-panel="sgp-kelce-void"', 'data-panel="sgp-bos-okc-won"');
  const refundedComboDetail = sliceBetween(portfolio, "'sgp-kelce-void':", "'sgp-bos-okc-won':");
  assert.match(refundedComboCard, /<span class="mk">Refunded<\/span><span class="mv">\$25<\/span>/, "a real refund must remain visible on cards");
  assert.doesNotMatch(refundedComboCard, /<span class="mk">(?:Amount|Returned)<\/span>/, "a refunded card must not duplicate the stake or use Returned");
  assert.match(refundedComboDetail, /\['\$25','Refunded'\]/, "a real refund must remain visible in details");
  assert.doesNotMatch(refundedComboDetail, /\['\$25','(?:Amount|Returned)'\]/, "refunded details must present the refund once");
});

test("Contest Portfolio completes Won and out-of-money results for one and multiple entries", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  for (const fixture of ["roster-nba-res-1", "roster-nba-res-lost-1", "roster-nba-res-2", "roster-nba-res-won-2"]) {
    assert.match(portfolio, new RegExp(`data-panel="${fixture}"`), `${fixture} needs an in-context card`);
    assert.match(portfolio, new RegExp(`'${fixture}':\\{ kind:'resolved'`), `${fixture} needs a matching detail`);
  }
  const lostOne = sliceBetween(portfolio, "'roster-nba-res-lost-1':", "'roster-nba-res-2':");
  const wonMulti = sliceBetween(portfolio, "'roster-nba-res-won-2':", "'roster-x-res-1':");
  assert.match(lostOne, /Out of money[\s\S]*14\/49[\s\S]*Tier 1[\s\S]*Tiebreaker/);
  assert.match(lostOne, /\['\$0','Prize'\]/, "an out-of-money result must use non-win wording for its zero prize");
  assert.doesNotMatch(lostOne, /entryTabs\s*:/, "a one-entry result must not render an entry switcher");
  assert.match(wonMulti, /Won • 2 entries[\s\S]*entryTabs\s*:[\s\S]*Entry 1 • 1st[\s\S]*Entry 2 • 14th/);
});

test("resolved Mentions portfolio results use factual Mentioned vocabulary", async () => {
  const [{ PORTFOLIO_MENTION_SCENARIOS }, page, portfolio] = await Promise.all([
    portfolioRegistryModule,
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);

  assert.ok(PORTFOLIO_MENTION_SCENARIOS.some(({ id, axes }) => id === "mentions-won" && axes.lifecycle === "won"));
  assert.ok(PORTFOLIO_MENTION_SCENARIOS.some(({ id, axes }) => id === "mentions-lost" && axes.lifecycle === "lost"));
  assert.match(portfolio, /result:'Mentioned'/);
  assert.match(portfolio, /result:'Not mentioned'/);
  assert.doesNotMatch(page, /Said \/ Not said/);
  assert.doesNotMatch(portfolio, /result:'Said'/);
  assert.doesNotMatch(portfolio, /result:'Not said'/);
  assert.doesNotMatch(page, /Placed before the call/);
});

test("resolved Mentions portfolio documents won, lost, and void outcomes", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const states = sliceBetween(page, "const EARNINGS_PORTFOLIO_STATES", "function EarningsPortfolioStateTabs");
  const lost = sliceBetween(portfolio, "'ulta-lost':", "'ulta-partial-void':");
  const partialVoid = sliceBetween(portfolio, "'ulta-partial-void':", "'ulta-void':");
  const voided = sliceBetween(portfolio, "'ulta-void':", "'culture-bieber-won':");
  const lostCard = sliceBetween(portfolio, 'data-panel="ulta-lost"', 'data-panel="ulta-partial-void"');

  for (const label of ["Won", "Lost", "Void"]) assert.match(states, new RegExp(`label: "${label}"`));
  assert.match(lost, /Target • Yes', result:'Not mentioned'/);
  assert.match(lost, /state:'miss'/);
  assert.doesNotMatch(lost, /combined entry lost|prediction missed/, "the failed selection and result replace the redundant loss explainer");
  assert.match(lost, /cta:\{label:'Share', icon:'share-fat\.svg', cls:'primary'\}/, "a lost Mention entry remains shareable");
  assert.match(lostCard, /<div class="fs">May 30<\/div>/);
  assert.doesNotMatch(lostCard, /class="fs">[^<]*\bLost\b/);
  assert.doesNotMatch(lostCard, /<span class="mk">Result<\/span><span class="mv">Lost<\/span>/);
  assert.equal((partialVoid.match(/state:'void'/g) ?? []).length, 1);
  assert.equal((partialVoid.match(/state:'done'/g) ?? []).length, 7);
  assert.match(partialVoid, /result:'Voided'/);
  assert.doesNotMatch(partialVoid, /not certifiable/);
  assert.match(partialVoid, /Financial meaning: recalculated after a partial void/);
  assert.doesNotMatch(partialVoid, /remaining seven recalculated the entry from 1\.57x to 1\.42x/);
  assert.match(partialVoid, /\['\$14\.20','Won','won'\]/);
  assert.ok((voided.match(/state:'void'/g) ?? []).length >= 8);
  assert.ok((voided.match(/result:'Voided'/g) ?? []).length >= 8);
  assert.doesNotMatch(voided, /result:'(?:Mentioned|Not mentioned)'/);
  assert.match(voided, /\['\$10','Refunded'\]/);
  assert.match(voided, /no phrase result was declared/);
});

test("single-selection Mentions portfolio omits the redundant pick-count metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const mentionCount = sliceBetween(portfolio, "function applyMentionLegCount", "const _portfolioCountParams");

  assert.match(mentionCount, /count===1&&rows\[0\]/);
  assert.match(mentionCount, /metrics=metrics\.filter\(metric=>metric\[1\]!==\'Picks\'\)/);
  assert.match(mentionCount, /cardMetrics=cardMetrics\.filter\(metric=>metric\[1\]!==\'Picks\'\)/);
});

test("resolved loss cards keep Lost out of card summaries and metric columns", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const statCorrectionCard = sliceBetween(portfolio, 'data-panel="phi-stat-correction"', 'data-panel="phi-ml-no-contest"');

  assert.match(statCorrectionCard, /Stat corrected • 224 yds/);
  assert.doesNotMatch(statCorrectionCard, /\bLost\b/);
  assert.doesNotMatch(portfolio, /<span class="mk">Result<\/span><span class="mv">Lost<\/span>/);
});

test("no-contest Portfolio subtitles do not repeat the refund treatment", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const card = sliceBetween(portfolio, 'data-panel="phi-ml-no-contest"', 'data-panel="kelce-rec-under"');
  const detail = sliceBetween(portfolio, "'phi-ml-no-contest':{", "'min-total-won':{");

  assert.match(card, /<div class="fs">No contest<\/div>/);
  assert.match(detail, /'PHI Eagles to win','No contest'/);
  assert.doesNotMatch(card, /No contest • Refunded/);
  assert.doesNotMatch(detail, /No contest • Refunded/);
  assert.match(card, /<span class="mk">Refunded<\/span><span class="mv">\$25<\/span>/);
});

test("canceled Portfolio subtitles do not repeat the refund treatment", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const card = sliceBetween(portfolio, 'data-panel="phi-ml-canceled"', 'data-panel="phi-spread-correction-won"');
  const detail = sliceBetween(portfolio, "'phi-ml-canceled':{", "'phi-spread-correction-won':{");

  assert.match(card, /<div class="fs">Canceled<\/div>/);
  assert.match(detail, /'PHI Eagles to win','Canceled'/);
  assert.doesNotMatch(card, /Canceled • Refunded/);
  assert.doesNotMatch(detail, /Canceled • Refunded/);
  assert.match(card, /<span class="mk">Refunded<\/span><span class="mv">\$25<\/span>/);
});

test("fully refunded single-entry details move the refund into the subtitle", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const renderer = sliceBetween(portfolio, "const panelMetrics =", "const copy =");

  assert.match(renderer, /const refundOnlySummary = panelMetrics\.length===2/);
  assert.match(renderer, /m\[1\]===['"]Multiplier['"]/);
  assert.match(renderer, /m\[1\]===['"]Refunded['"]/);
  assert.match(renderer, /visiblePanelMetrics = refundOnlySummary \? \[\] : panelMetrics/);
  assert.match(renderer, /\$\{status\} • \$\{refundMetric\[0\]\} refunded/);
  assert.match(portfolio, /<div class="pv-brand">\$\{detailBrand\}<\/div>/);
});

test("Portfolio whole-dollar amounts omit redundant cents", async () => {
  const [page, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(portfolio, /\$[0-9][0-9,]*\.00\b/);
  assert.match(portfolio, /<span class="mk">Potential payout<\/span><span class="mv">\$38<\/span>/);
  assert.match(page, /<b>\{formatEntryAmount\(payout\)\}<\/b>/);
  assert.match(page, /\[formatEntryAmount\(payout\), "Potential payout"\]/);
  assert.match(page, /\[formatEntryAmount\(displayedPayout\), "Paid"\]/);
});

test("stat corrections cover both result directions across every statistic-settled Sports market", async () => {
  const [page, portfolio] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8"),
  ]);
  const states = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");

  assert.doesNotMatch(states, /phi-stat-correction[^\n]+market: "moneyline"/);
  assert.match(page, /key: "game-prop", label: "Game prop"/);
  for (const fixture of [
    "phi-spread-correction-won", "phi-spread-correction-lost",
    "phi-total-correction-won", "phi-total-correction-lost",
    "phi-game-prop-correction-won", "phi-game-prop-correction-lost",
    "phi-prop-correction-won", "phi-stat-correction",
  ]) {
    assert.match(states, new RegExp(`key: "${fixture}"`));
    assert.match(portfolio, new RegExp(`data-panel="${fixture}"`));
    assert.match(portfolio, new RegExp(`'${fixture}':\\{`));
  }
  assert.match(portfolio, /official final score changed from 23–21 to 24–21[\s\S]*changed from Lost to Won/);
  assert.match(portfolio, /official statistic changed from 225 to 224 passing yards[\s\S]*changed from Won to Lost/);
});

test("stat-corrected Portfolio cards fold the official result into the subtitle", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const fixtures = [
    ["phi-spread-correction-won", "phi-spread-correction-lost", "Stat corrected • Won • PHI 24–21"],
    ["phi-spread-correction-lost", "phi-total-correction-won", "Stat corrected • PHI 23–21"],
    ["phi-total-correction-won", "phi-total-correction-lost", "Stat corrected • Won • 45 points"],
    ["phi-total-correction-lost", "phi-game-prop-correction-won", "Stat corrected • 44 points"],
    ["phi-game-prop-correction-won", "phi-game-prop-correction-lost", "Stat corrected • Won • 21 points"],
    ["phi-game-prop-correction-lost", "phi-prop-correction-won", "Stat corrected • 20 points"],
    ["phi-prop-correction-won", "phi-stat-correction", "Stat corrected • Won • 225 yds"],
    ["phi-stat-correction", "phi-ml-no-contest", "Stat corrected • 224 yds"],
  ];

  for (const [fixture, nextFixture, subtitle] of fixtures) {
    const card = sliceBetween(portfolio, `data-panel="${fixture}"`, `data-panel="${nextFixture}"`);
    assert.match(card, new RegExp(subtitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.doesNotMatch(card, /<span class="mk">Official<\/span>/);
  }
});

test("corrected-to-won sports detail panels keep the subheader concise", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  for (const fixture of [
    "phi-spread-correction-won",
    "phi-total-correction-won",
    "phi-game-prop-correction-won",
    "phi-prop-correction-won",
  ]) {
    const panelFixture = sliceBetween(portfolio, `'${fixture}':{`, "cta:{label:'Share'");
    assert.match(panelFixture, /brand:pteam\([^\n]+,'Won','won'\)/);
    assert.doesNotMatch(panelFixture, /Stat corrected • Won/);
  }
});

test("portfolio fixtures expose ordinary settled sports single losses separately from corrections", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const states = sliceBetween(page, "const PORTFOLIO_ENTRY_TYPES", "const PORTFOLIO_ENTRY_STATES");
  const ordinaryLosses = [
    ["ravens-winner-lost", "moneyline"],
    ["niners-spread-lost", "spread"],
    ["sf-total-lost", "total"],
    ["first-half-total-lost", "game-prop"],
    ["kelce-rec-under", "prop"],
  ];

  for (const [fixture, market] of ordinaryLosses) {
    assert.match(states, new RegExp(`key: "${fixture}", label: "Lost", market: "${market}"`));
    assert.match(portfolio, new RegExp(`data-panel="${fixture}"`));
    assert.doesNotMatch(portfolio, new RegExp(`data-panel="${fixture}"[^>]*data-doc-only`));
    assert.match(portfolio, new RegExp(`'${fixture}':\\{ kind:'resolved'`));
  }

  assert.doesNotMatch(states, /key: "kelce-rec-under", label: "Missed"/);
});

test("the portfolio handoff documents the desktop and mobile behavior contract", async () => {
  const handoff = await readFile(new URL("../docs/handoff/portfolio-scenarios.md", import.meta.url), "utf8");

  assert.match(handoff, /## Sports single entries/);
  assert.match(handoff, /## Sports combo entries/);
  assert.match(handoff, /## Earnings-call Mentions entries/);
  assert.match(handoff, /## Crypto entries/);
  assert.match(handoff, /## Culture entries/);
  assert.match(handoff, /## Contest entries/);
  assert.match(handoff, /## Desktop behavior/);
  assert.match(handoff, /## Mobile behavior/);
});

test("the shared slip audit covers composition, recovery, submission, and responsive behavior", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const audit = sliceBetween(page, "const SLIP_SCENARIO_AUDIT", "function SharedSlipScenarioDocumentation");
  const reviewPage = sliceBetween(page, "function SharedSlipScenarioDocumentation", "// See TradeTicket above");

  assert.doesNotMatch(reviewPage, /slipAuditSummary/);
  assert.match(page, /function SlipScenarioExamples/);
  assert.match(page, /function SlipScenarioDomainExample/);
  assert.match(page, /row\[domain\] !== "N\/A"/);
  assert.match(page, /CultureSlipScenarioSpecimen initialState=\{state\}[^>]*focused/);
  assert.match(page, /<th>Sports<\/th><th>Mentions<\/th><th>Culture<\/th><th>Crypto<\/th>/);
  assert.match(page, /<td>\{row\.culture\}<\/td>/);
  assert.match(reviewPage, /aria-expanded=\{expanded\}/);
  assert.match(reviewPage, /<SlipScenarioExamples row=\{row\} game=\{game\}/);
  assert.match(page, /SportsSlipVariantsSpecimen game=\{game\}[^>]*focused/);
  assert.match(page, /MentionsSlipScenarioSpecimen initialState=\{state\}[^>]*focused/);
  assert.match(page, /CryptoSlipScenarioSpecimen initialState=\{state\}[^>]*focused/);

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
    "Stale / disconnected data",
    "Reconnecting",
    "Submission result unknown",
  ]) assert.match(audit, new RegExp(`scenario: "${scenario.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
});

test("the master slip surface documents crypto timed-window composition and settlement", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const crypto = sliceBetween(page, "const CRYPTO_SLIP_WINDOWS", "const SLIP_SCENARIO_AUDIT");

  assert.match(crypto, /"btc"/);
  assert.match(crypto, /"eth"/);
  assert.match(crypto, /"sol"/);
  assert.match(crypto, /Choose 1 asset or all 3/);
  assert.match(crypto, /Settling latest window/);
  assert.match(crypto, /Entry lost/);
  assert.match(crypto, /Mobile launcher \+ bottom sheet/);
  assert.match(crypto, /<CryptoBetSlip/);
  assert.match(crypto, /<CryptoParlaySheet/);
  assert.doesNotMatch(crypto, /cryptoSlipDoc/);
});

test("the master slip handoff covers Sports, Mentions, Culture, and Crypto", async () => {
  const handoff = await readFile(new URL("../docs/handoff/slip-scenarios.md", import.meta.url), "utf8");

  assert.match(handoff, /## Sports rules/);
  assert.match(handoff, /## Mentions rules/);
  assert.match(handoff, /## Culture rules/);
  assert.match(handoff, /## Crypto rules/);
  assert.match(handoff, /## Cross-market conflicts/);
  assert.match(handoff, /These picks can’t be combined/);
  assert.match(handoff, /Remove picks to continue/);
  assert.match(handoff, /Shared warning callouts sit 8px below the final selection across embedded panels, floating drawers, and mobile sheets/);
  assert.match(handoff, /Keep the shared warning callout 8px below the final affected leg/);
  assert.doesNotMatch(handoff, /Composition warnings sit 12px below|with 20px of vertical space/);
  assert.match(handoff, /## Recovery and submission certainty/);
  assert.match(handoff, /## Balance, amount, and bonus checks/);
  assert.match(handoff, /First-deposit match eligible[\s\S]*?\*\*Get a 100% deposit match\*\*[\s\S]*?opens the full deposit-match screen/, "The slip handoff should distinguish the first-deposit CTA and document its full-screen destination");
  assert.doesNotMatch(handoff, /Location restriction|Identity\/KYC restriction|Responsible-play limit/);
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

test("Ready defaults preserve each source domain and Culture is documented", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const sports = sliceBetween(page, "function SportsSlipVariantsSpecimen", "function MentionsSlipScenarioSpecimen");
  const mentions = sliceBetween(page, "function MentionsSlipScenarioSpecimen", "function CultureSlipScenarioSpecimen");
  const culture = sliceBetween(page, "function CultureSlipScenarioSpecimen", "type PortfolioAuditOption");
  const crypto = sliceBetween(page, "function CryptoSlipScenarioSpecimen", "type CrossVerticalScenario");
  const marketSlip = sliceBetween(page, "function MarketSlip", "// Kept only as a development hot-reload boundary");

  assert.match(sports, /const \[pickCount, setPickCount\] = useState\(1\)/);
  assert.match(mentions, /initialState = "ready", initialCount = 1/);
  assert.match(culture, /initialState = "ready", initialCount = 1, marketId = "more-bieber-baby"/);
  assert.match(culture, /<MarketSlip\b/);
  assert.match(marketSlip, /const isCultureMarket = market\.category === "More"/);
  assert.match(marketSlip, /isCultureMarket \? " tradeTicket__leg--culture"/);
  assert.match(marketSlip, /\{!isMentionMarket && !isCultureMarket && <DetailIdentity market=\{market\} \/>\}/, "Culture slips should keep their selection rows text-only");
  assert.match(css, /\.tradeTicket__leg--culture \{ grid-template-columns: minmax\(0, 1fr\) auto 20px; \}/);
  assert.match(crypto, /initialState = "ready", initialWindowCount = 2, initialStake = 50/);
  assert.match(page, /type SlipDomainKey = "sports" \| "mentions" \| "culture" \| "crypto"/);
  assert.match(page, /\{ key: "culture", label: "Culture"/);
  assert.match(page, /"culture-sports": \{[\s\S]{0,80}?current: "Culture"/);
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

test("all mobile slip families share the compact top inset", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const cryptoSheet = await readFile(new URL("../app/crypto/full/components/Sheet.module.css", import.meta.url), "utf8");
  const handoff = await readFile(new URL("../docs/handoff/slip-scenarios.md", import.meta.url), "utf8");

  assert.match(css, /\.mobileSheet \{[^}]*padding-top: 12px;/s);
  assert.match(css, /\.mobileSheet \.slip \{[^}]*padding: 8px 20px/s);
  assert.match(css, /\.mobileTradeSheet \{ padding-top: 12px; \}/);
  assert.match(css, /\.mobileTradeSheet \.tradeTicket \{[^}]*padding: 8px 20px/s);
  assert.match(css, /\.slipScenarioMobileStage \.phaseMentionSlipSpecimen__sheet \{[^}]*padding-top: 12px;/s);
  assert.match(css, /\.slipScenarioMobileStage \.phaseMentionSlipSpecimen__sheet \.slip \{[^}]*padding-top: 8px;/s);
  assert.match(cryptoSheet, /\.grab \{[^}]*height: 20px;/s);
  assert.match(cryptoSheet, /\.body \{[^}]*padding-top: 0;/s);
  assert.match(handoff, /compact 20px top rhythm/);
});

test("crypto window summaries preserve the source one-row mobile anatomy", async () => {
  const summary = await readFile(new URL("../app/crypto/full/components/WindowSummary.module.css", import.meta.url), "utf8");
  const handoff = await readFile(new URL("../docs/handoff/slip-scenarios.md", import.meta.url), "utf8");

  assert.match(summary, /\.card \{[^}]*display: flex;[^}]*justify-content: space-between;/s);
  assert.doesNotMatch(summary, /flex-direction: column/);
  assert.match(handoff, /Preserve the source one-row arrangement at the 390px mobile width/i);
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
  assert.match(page, /if \(scenario === "pricing\.repricing"\) return \{ state: "repricing", count: 2 \}/);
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
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const cryptoEntries = await readFile(new URL("../app/crypto/full/components/EntriesList.jsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const pair = sliceTopLevelFunction(page, "EntriesScenarioPair");
  const sports = sliceTopLevelFunction(page, "SportsEntriesScenarioSpecimen");
  const mentions = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  const crypto = sliceTopLevelFunction(page, "CryptoEntriesScenarioSpecimen");
  const cryptoResolution = sliceTopLevelFunction(page, "cryptoResolutionForDocumentation");
  const culture = sliceTopLevelFunction(page, "CultureEntriesScenarioSpecimen");

  assert.match(page, /import CryptoEntriesList from "\.\/crypto\/full\/components\/EntriesList\.jsx"/);
  assert.match(page, /import \{ resolveEntry as resolveCryptoEntry \} from "\.\/crypto\/full\/data\/settle\.js"/);
  assert.match(documentation, /<SportsEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<MentionsEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<CryptoEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<CultureEntriesScenarioSpecimen\b/);
  assert.match(documentation, /<EntriesScenarioPair\b/);
  assert.match(sports, /<SportsEntriesPanel\b/);
  assert.match(mentions, /<MentionEntriesPanel\b/);
  assert.match(crypto, /<CryptoEntriesList\b/);
  assert.match(cryptoResolution, /resolveCryptoEntry\(/, "Crypto documentation must use the shipping settlement resolver");
  assert.match(page, /buildCryptoEntrySnapshot\(cryptoLegsForDocumentation/, "Crypto documentation must use the shipping submitted-entry snapshot builder");
  assert.doesNotMatch(cryptoResolution, /status\s*=\s*state ===|windowState\s*=/, "Crypto documentation must not recreate production settlement states");
  assert.match(culture, /<MarketEntriesPanel\b/);
  assert.doesNotMatch(culture, /<MentionEntriesPanel\b/);
  assert.match(cryptoEntries, /import LiveEntryCard from "\.\/LiveEntryCard\.jsx"/);
  assert.match(cryptoEntries, /<LiveEntryCard\b/);

  assert.match(pair, /Desktop event rail/i);
  assert.match(pair, /Mobile My entries tab/i);
  assert.doesNotMatch(page, /EntryScenarioFinder|Find an entry state|entriesStateFinder/, "the redundant entry scenario finder must stay out of the documentation UI");
  assert.doesNotMatch(css, /entriesStateFinder/, "removed finder styles must not linger");
  assert.doesNotMatch(page, /entriesScenarioGlossary|Scenario terminology/, "the redundant entry terminology glossary must stay out of the documentation UI");
  assert.doesNotMatch(css, /entriesScenarioGlossary/, "removed glossary styles must not linger");
  assert.doesNotMatch(documentation, /State and evidence coverage|entriesStateCoverage|openEntriesComparison/, "the redundant state coverage directory must stay out of the documentation UI");
  assert.doesNotMatch(css, /entriesStateCoverage/, "removed state coverage styles must not linger");
  assert.match(documentation, /<span>01<\/span><div><h2>Market-type coverage<\/h2>/, "the remaining coverage section must restart the visible numbering");
  assert.match(documentation, /aria-label="Entry scenario review mode"[\s\S]{0,300}aria-pressed=\{mode\.key === item\.key\}/, "review mode must expose its selected option");
  assert.match(documentation, /aria-label="My entries review surfaces"[\s\S]{0,300}aria-pressed=\{viewport\.key === item\.key\}/, "surface mode must expose its selected option");
  assert.match(css, /\.entriesScenarioToolbar \.phaseStateTabs button\[aria-pressed="true"\] \{ background: var\(--color-surface-strong\); color: var\(--color-text-primary\); \}/, "selected toolbar options must use the filled segmented-control treatment");
  assert.match(css, /\.entriesScenarioPane--desktop \.entriesScenarioPane__frame \{ padding-top: 16px; \}/, "desktop documentation headers must not touch their shipping component");
  assert.match(documentation, /entriesViewport/);
  assert.match(documentation, /both/);
  assert.match(documentation, /desktop/);
  assert.match(documentation, /mobile/);
  assert.match(crypto, /bare=\{true\}|\bbare\b/, "the mobile crypto specimen must use EntriesList's bare tab presentation");
});

test("Crypto entry documentation preserves the desktop panel width and a collision-free window row", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const pair = sliceTopLevelFunction(page, "EntriesScenarioPair");
  const documentationStyles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const entryStyles = await readFile(new URL("../app/crypto/full/components/LiveEntryCard.module.css", import.meta.url), "utf8");

  assert.match(pair, /wideDesktop\s*=\s*false/);
  assert.match(pair, /entriesScenarioPair--wide-desktop/);
  assert.match(documentation, /domain\.key === "crypto"[\s\S]*?<EntriesScenarioPair\b[^>]*\bwideDesktop\b/);
  assert.match(documentationStyles, /\.entriesScenarioPair--wide-desktop\s*\{[^}]*grid-template-columns:\s*minmax\(420px,\s*480px\)/s);
  assert.match(documentationStyles, /\.entriesScenarioPane__frame\s*\{[^}]*padding:\s*0;/s, "desktop specimens must not inset an already padded shipping panel");
  assert.match(documentationStyles, /\.entriesScenarioPane--mobile \.entriesScenarioPane__frame\s*\{[^}]*padding:\s*16px;/s, "mobile specimens retain the product page gutter");

  assert.match(entryStyles, /\.winRow\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*auto minmax\(0,\s*1fr\) auto;/s);
  assert.match(entryStyles, /\.chips\s*\{[^}]*flex-wrap:\s*wrap;/s);
  assert.match(entryStyles, /\.winLabel\s*\{[^}]*white-space:\s*nowrap;/s);
});

test("live Crypto entry dots center against their window labels", async () => {
  const card = await readFile(new URL("../app/crypto/full/components/LiveEntryCard.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/crypto/full/components/LiveEntryCard.module.css", import.meta.url), "utf8");

  assert.match(card, /isLive && <span className=\{styles\.liveDot\}/);
  assert.match(css, /\.winLabel \{[\s\S]{0,160}display: inline-flex;[\s\S]{0,80}align-items: center;[\s\S]{0,80}gap: 6px;/);
  assert.match(css, /\.liveDot \{[\s\S]{0,120}display: block;[\s\S]{0,100}flex: none;/);
  assert.doesNotMatch(css, /\.liveDot \{[\s\S]{0,180}vertical-align:/);
});

test("My entries Culture scenarios use the shipping general-market entry contract", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const culture = sliceTopLevelFunction(page, "CultureEntriesScenarioSpecimen");
  const entry = sliceTopLevelFunction(page, "cultureEntryForDocumentation");

  assert.match(culture, /more-bieber-baby/);
  assert.match(culture, /more-awards-winners/);
  assert.match(culture, /state === "active" \? "scheduled" : "resolved"/);
  assert.match(culture, /<MarketEntriesPanel\b/);
  assert.doesNotMatch(culture, /<MentionEntriesPanel\b/);
  assert.match(entry, /category: "More"/);
  assert.match(entry, /marketSettledSide\(contract\)/);
});

test("My entries controls cover every requested Sports, Mentions, Crypto, and Culture market shape", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const counts = sliceBetween(page, "const ENTRIES_COUNT_OPTIONS", "const ENTRIES_SPORTS_TYPES");

  for (const queryParameter of [
    "entriesDomain",
    "entriesSportsType", "entriesSportsLegs", "entriesSportsState", "entriesSportsCount",
    "entriesMentionsSide", "entriesMentionsLegs", "entriesMentionsState", "entriesMentionsCount",
    "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount",
    "entriesCultureType", "entriesCultureState", "entriesCultureCount",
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

  assert.match(page, /const ENTRIES_MENTIONS_SIDES:[\s\S]*?key: "yes"[\s\S]*?key: "no"/);
  assert.match(page, /const ENTRIES_SPORTS_LEG_COUNTS[\s\S]*?Array\.from\(\{ length: 9 \}/);
  assert.match(page, /const ENTRIES_MENTIONS_LEG_COUNTS[\s\S]*?Array\.from\(\{ length: 9 \}/);

  for (const key of ["binary", "multi-outcome"]) {
    assert.match(page, new RegExp(`key: ["']${key}["']`), `missing Culture entries market key: ${key}`);
  }
  assert.match(page, /Binary market/);
  assert.match(page, /Multi-outcome market/);

  assert.match(counts, /No maximum\./);
  assert.match(counts, /Number\.isSafeInteger\(parsed\) \? Math\.max\(1, parsed\) : 1/);
  assert.match(counts, /function useEntriesCountUrlState/);
  assert.doesNotMatch(counts, /Math\.min\(9/);
  assert.match(counts, /single: "1", multiple: "2"/);

  const countControl = sliceTopLevelFunction(page, "EntriesCountControl");
  assert.match(countControl, /<label htmlFor=\{id\}>Entry count<\/label>/);
  assert.match(countControl, /<output htmlFor=\{id\}>/);
  assert.match(countControl, /type="number"/);
  assert.match(countControl, /min="1"/);
  assert.match(countControl, /step="1"/);
  assert.doesNotMatch(countControl, /max=/);
  assert.match(countControl, /aria-describedby={`\$\{noteId\} \$\{rangeId\}`}/);
  assert.match(countControl, /className="srOnly" id={rangeId}>No maximum\.<\/span>/);
  assert.match(countControl, /disabled=\{empty\}/);
  assert.match(countControl, /aria-label="Decrease entry count"/);
  assert.match(countControl, /aria-label="Increase entry count"/);
  assert.match(countControl, /aria-pressed=\{empty\}/);
  assert.match(css, /\.entriesCountControl__stepper \{[^}]*min-height:\s*44px/);
  assert.match(css, /\.entriesCountControl__stepper input\[type="number"\]/);
  assert.match(css, /\.entriesCountControl__stepper:focus-within/);

  const sportsLegCount = sliceTopLevelFunction(page, "SportsEntryLegCountControl");
  assert.match(sportsLegCount, /<label htmlFor=\{id\}>Leg count<\/label>/);
  assert.match(sportsLegCount, /type="range"/);
  assert.match(sportsLegCount, /min="1"/);
  assert.match(sportsLegCount, /max="9"/);
  assert.match(sportsLegCount, /9 maximum/);
  assert.match(documentation, /<SportsEntryLegCountControl\b/);
  assert.match(documentation, /legCount=\{entriesSportsLegNumber\(shownSportsLegCount\.key\)\}/);
  assert.match(page, /uniqueSelections\.slice\(0, normalizedLegCount\)/);

  const resultToggle = sliceTopLevelFunction(page, "EntriesScenarioToggle");
  assert.match(resultToggle, /role="group"/);
  assert.match(resultToggle, /aria-labelledby=\{labelId\}/);
  assert.match(resultToggle, /aria-describedby=\{noteId\}/);
  assert.match(resultToggle, /<button[^>]*type="button"/);
  assert.match(resultToggle, /aria-pressed=\{value\.key === item\.key\}/);
  assert.match(resultToggle, /aria-label=\{item\.label\}/);
  assert.doesNotMatch(resultToggle, /title=\{item\.label\}/);
  assert.match(resultToggle, /onClick=\{\(\) => onChange\(item\)\}/);
  assert.equal((documentation.match(/<EntriesScenarioToggle\b/g) ?? []).length, 4, "every Entries domain must use the same result toggle");
  assert.doesNotMatch(documentation, /<EntriesScenarioSelect label="(?:Entry and pick result|Call and entry result|Entry and direction result|Entry and outcome result)"/);
  assert.match(css, /\.entriesScenarioToggle \{[^}]*width: fit-content;[^}]*display: inline-flex;[^}]*flex-wrap: nowrap;[^}]*justify-self: start;[^}]*overflow-x: auto;[^}]*scrollbar-width: none;/);
  assert.match(css, /\.entriesScenarioToggle button \{[^}]*padding: 0 14px;[^}]*flex: 0 0 auto;/);
  assert.doesNotMatch(css, /\.entriesScenarioToggle(?:\[data-option-count="[2-6]"\])? \{[^}]*grid-template-columns/);
  assert.doesNotMatch(css, /\.entriesScenarioToggle button \{[^}]*text-overflow: ellipsis/);
  assert.match(css, /\.entriesScenarioToggle button\[aria-pressed="true"\]/);
  assert.match(css, /\.entriesScenarioToggle button:focus-visible/);
  assert.match(css, /\.entriesScenarioToggle::\-webkit-scrollbar \{ display: none; \}/);

  const mentionsComposition = sliceTopLevelFunction(page, "MentionsEntryCompositionControl");
  assert.match(mentionsComposition, /<label htmlFor=\{id\}>Leg count<\/label>/);
  assert.match(mentionsComposition, /type="range"/);
  assert.match(mentionsComposition, /min="1"/);
  assert.match(mentionsComposition, /max="9"/);
  assert.match(mentionsComposition, /Prediction side/);
  assert.match(mentionsComposition, /ENTRIES_MENTIONS_SIDES\.map/);
  assert.match(mentionsComposition, /single \? [\s\S]*entriesMentionCompositionControl__side[\s\S]*: [\s\S]*entriesMentionCompositionControl__mixed/);
  assert.match(documentation, /<MentionsEntryCompositionControl\b/);
  assert.doesNotMatch(documentation, /<EntriesScenarioSelect label="Mention type"/);
  assert.match(resultToggle, /data-option-count=\{options\.length\}/);
  assert.match(css, /\.entriesCountControl__ticks[^{]*\{[^}]*repeat\(9,/);
});

test("My entries control grids use the number of controls shown by each domain", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(page, /entriesScenarioControls entriesScenarioControls--\$\{domain\.key\}/);
  assert.match(css, /\.entriesScenarioControls \{[^}]*grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);[^}]*align-items: start;/s);
  assert.match(css, /\.entriesScenarioControls--sports \{ grid-template-columns: repeat\(5, minmax\(0, 1fr\)\); \}/);
  assert.match(css, /\.entriesScenarioControls--mentions \{ grid-template-columns: minmax\(0, 1\.2fr\) minmax\(0, 1\.35fr\) minmax\(0, 1fr\) minmax\(0, \.85fr\); \}/);
  assert.match(css, /\.entriesScenarioToggle\[data-option-count="5"\] button \{ padding-inline: 10px; \}/);
});

test("entry combo counts use unhyphenated customer labels", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.doesNotMatch(page, /\$\{(?:legs\.length|entry\.selections\.length)\}-pick combo/);
  assert.equal((page.match(/\$\{legs\.length\} pick combo/g) ?? []).length, 3);
  assert.match(page, /\$\{entry\.selections\.length\} pick combo/);
});

test("My entries documentation explains won and lost entries through pick-level results", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");

  assert.equal((documentation.match(/label="Entry state"/g) ?? []).length, 4, "every domain must expose entry state independently");
  assert.equal((documentation.match(/label="Evidence preset"/g) ?? []).length, 4, "every domain must expose pick evidence independently");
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

  assert.match(documentation, /Evidence preset/i);
  assert.match(documentation, /Entry state/i);
});

test("Mention entry cards separate entry Pending from phrase-specific review", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceTopLevelFunction(page, "MentionEntryCard");
  const pendingResult = sliceTopLevelFunction(page, "pendingMentionPhraseResult");
  const fixture = sliceTopLevelFunction(page, "mentionEntryForDocumentation");
  const inContextFixture = sliceTopLevelFunction(page, "demoMentionEntries");
  const coverage = sliceBetween(page, "const ENTRIES_COVERAGE_MATRIX", "function EntriesScenarioSelect");

  assert.match(card, /const decided = state === "resolved" \|\| \(\(state === "live" \|\| state === "pending"\) && \(hasKnownMiss \|\| allKnown\)\)/);
  assert.match(card, /const status = voided \? "Voided" : partialVoid \? "Won" : decided \? \(won \? "Won" : "Lost"\) : state === "pending" \? "Pending" : null/);
  assert.match(card, /\{status && <span className=/);
  assert.match(card, /const phraseResults = legs\.map\(\(\{ contract \}, index\) => voided \|\| \(partialVoid && index === 0\) \? null : state === "resolved" \? mentionPhraseFact\(contract\) : confirmedMentionIds\.has\(contract\.id\) \? "Mentioned" : state === "pending" \? pendingMentionPhraseResult\(entry, contract\) : null\)/);
  assert.match(card, /const predictionMatches = legs\.map\(\(\{ selection \}, index\) => mentionPredictionMatch\(selection, phraseResults\[index\]\)\)/);
  assert.match(card, /result === "Under review" \? "entryCard__legResult entryCard__legResult--warning" : "entryCard__legResult"/);
  assert.match(css, /\.entryCard__copy \.mentionEntrySingleResult--warning \{ color: var\(--color-warning-content\); \}/);
  assert.match(css, /\.entryCard__legResult--warning \{ color: var\(--color-warning-content\); \}/);
  assert.match(pendingResult, /if \(!entry\.mentionPhraseResults\) return "Pending certification"/);
  assert.match(pendingResult, /entry\.mentionPhraseResults\[contract\.id\] \?\? "Under review"/);
  assert.match(fixture, /index === selections\.length - 1 \? "Under review" : contract \? mentionPhraseFact\(contract\) : "Pending certification"/);
  assert.match(fixture, /index < selectedContracts\.length - 1 \? result : liveSide/);
  assert.match(fixture, /const selectedContracts = contracts\.slice\(0, Math\.min\(legCount, contracts\.length\)\)/);
  assert.match(fixture, /const liveSide: TradeSide = \(index \+ offset\) % 2 === 0/);
  assert.match(inContextFixture, /market\.lifecycle === "closed"[\s\S]{0,120}mentionClosedPhraseResult\(market, contract\)/);
  assert.match(inContextFixture, /const unresolved = market\.contracts\.find\(\(contract\) => mentionClosedPhraseResult\(market, contract\) === "Under review"\)/);
  assert.doesNotMatch(coverage, /Pending\/Under review/);
  assert.match(coverage, /results: "Upcoming · Live · Pending · Won · Lost"/);
  assert.doesNotMatch(card, /state === "pending" \? "Under review"/);
  assert.doesNotMatch(card, /"In play"/);
});

test("Live Mention evidence demonstrates correct and incorrect selections without expanding resolved rows", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  const fixture = sliceTopLevelFunction(page, "mentionEntryForDocumentation");

  assert.match(specimen, /entry\.selections\.slice\(0, Math\.min\(2, entry\.selections\.length\)\)/, "the mixed Live preset must confirm enough phrases to show one correct and one incorrect pick");
  assert.match(fixture, /const liveSide: TradeSide = \(index \+ offset\) % 2 === 0 \? side : side === "yes" \? "no" : "yes";/, "confirmed Live facts must be compared against alternating submitted sides");
  assert.match(css, /\.mentionEntriesPanel \.entryCard__leg \{ min-height: 0; padding: 4px 0; \}/, "confirmed Mention legs must retain the compact unresolved-row rhythm");
});

test("Mention entries expose a scheduled pre-call state before call evidence exists", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const states = sliceBetween(page, "const ENTRIES_MENTIONS_STATES", "const ENTRIES_CRYPTO_TYPES");
  const panel = sliceTopLevelFunction(page, "MentionEntriesPanel");
  const card = sliceTopLevelFunction(page, "MentionEntryCard");
  const specimen = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MentionEventRail");

  assert.match(states, /key: "upcoming"[\s\S]{0,100}controlLabel: "Upcoming"/);
  assert.match(states, /no call results exist yet/);
  assert.match(panel, /market\.lifecycle === "scheduled" \|\| market\.lifecycle === undefined \? "upcoming" : "live"/);
  assert.match(card, /state: "upcoming" \| "live" \| "pending" \| "resolved"/);
  assert.doesNotMatch(card, /"Upcoming"/, "The pre-call entry state must not repeat itself as a card badge");
  assert.match(specimen, /state === "upcoming" \? "scheduled"/);
  assert.match(detail, /isScheduledMention \? <MentionEntriesPanel market=\{market\} entries=\{visibleEntries\} \/> : <MarketEntriesPanel/);
});

test("Mention detail and documentation share the compact entry card without repeating a single selection", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");
  const activityRail = sliceTopLevelFunction(page, "MentionEventRail");
  const documentation = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  const panel = sliceTopLevelFunction(page, "MentionEntriesPanel");
  const card = sliceTopLevelFunction(page, "MentionEntryCard");

  assert.match(detail, /visibleEntries\.length > 0 && \(isScheduledMention \? <MentionEntriesPanel market=\{market\} entries=\{visibleEntries\} \/> : <MarketEntriesPanel/);
  assert.match(activityRail, /entries\.length > 0 && <MentionEntriesPanel market=\{market\} entries=\{entries\} confirmedMentionIds=\{confirmedMentionIds\} \/>/);
  assert.match(documentation, /<MentionEntriesPanel market=\{market\} entries=\{entries\} confirmedMentionIds=\{confirmedMentionIds\} \/>/);
  assert.match(panel, /entries\.map\(\(entry\) => <MentionEntryCard/);
  assert.doesNotMatch(panel, /<MarketEntryCard/);
  assert.match(card, /const singleResult = legs\.length === 1/);
  assert.match(card, /singlePredictionMatched !== null && <EntryLegResultMark correct=\{singlePredictionMatched\}/);
  assert.match(card, /const singlePredictionMatched = legs\.length === 1 \? predictionMatches\[0\] : null/);
  assert.match(card, /legs\.length === 1 \? <>\{legs\[0\]\.contract\.label\}<span className="entryCard__legChoice"> • \{legs\[0\]\.selection\.side === "yes" \? "Yes" : "No"\}<\/span><\/>/);
  assert.match(card, /singleResult === "Under review" \? "mentionEntrySingleResult mentionEntrySingleResult--warning" : "mentionEntrySingleResult"/);
  assert.match(card, /<EntryLegResultMark correct=\{singlePredictionMatched\}/);
  assert.match(card, /\{legs\.length > 1 && <div className="entryCard__legs">/);
  assert.doesNotMatch(card, /"Active"/, "live Mention entries should not add the generic Active/Open row beneath the compact heading");
});

test("single-selection Portfolio surfaces omit the redundant Picks metric", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  assert.match(portfolio, /m\[1\]==='Picks'[\s\S]{0,120}\(t\.rows\|\|\[\]\)\.length===1/, "detail surfaces must hide Picks whenever the entry has one selection");
  assert.match(portfolio, /singleSelection && metric\[1\]==='Picks'/, "cards must hide the Picks metric for one-selection entries");
});
test("Mention entry selections stay subdued beside the phrase label", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const card = sliceTopLevelFunction(page, "MentionEntryCard");

  assert.match(card, /legs\.length === 1 \? <>\{legs\[0\]\.contract\.label\}<span className="entryCard__legChoice"> • \{legs\[0\]\.selection\.side === "yes" \? "Yes" : "No"\}<\/span><\/>/);
  assert.match(card, /<strong>\{contract\.label\}<span className="entryCard__legChoice"> • \{selection\.side === "yes" \? "Yes" : "No"\}<\/span><\/strong>/);
  assert.match(css, /\.entryCard__legChoice \{ color: var\(--color-text-secondary\); font-weight: 400; \}/);
});

test("sidepanel lost legs globally use the dedicated miss asset", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = await readFile(new URL("../docs/handoff/entries-scenarios.md", import.meta.url), "utf8");
  const mark = sliceTopLevelFunction(page, "EntryLegResultMark");
  const card = sliceTopLevelFunction(page, "MentionEntryCard");
  const sportsLeg = sliceTopLevelFunction(page, "SportsEntryLeg");
  const marketCard = sliceTopLevelFunction(page, "MarketEntryCard");

  assert.match(mark, /name="CheckCircle" className="entryCard__mark entryCard__mark--correct"/);
  assert.match(mark, /src="\/portfolio\/assets\/figma\/miss\.svg" alt="Miss"/);
  assert.doesNotMatch(mark, /LibraryIcon name="X"/);
  assert.match(card, /const predictionMatched = predictionMatches\[index\]/);
  assert.match(card, /predictionMatched !== null && <EntryLegResultMark correct=\{predictionMatched\}/);
  assert.match(card, /`\$\{predictionMatched \? "Correct pick" : "Missed pick"\}: \$\{result\}`/);
  assert.match(sportsLeg, /lostLeg \? <EntryLegResultMark correct=\{false\} \/>/);
  assert.match(sportsLeg, /liveBusted[\s\S]{0,100}<EntryLegResultMark correct=\{false\} \/>/);
  assert.doesNotMatch(sportsLeg, /LibraryIcon name="X"/);
  assert.match(marketCard, /correct !== null && <EntryLegResultMark correct=\{correct\} \/>/);
  assert.match(documentation, /every resolved row pairs its factual `Mentioned`\/`Not mentioned` result with a check[\s\S]{0,140}dedicated `miss\.svg` mark when it did not/);
});

test("mobile entry results center beside two-line legs", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.equal((css.match(/entryCard__legResult \{ grid-row: 1 \/ 3; grid-column: 3; align-self: center; \}/g) ?? []).length, 2);
  assert.equal((css.match(/entryCard__legCopy > small \{ grid-row: 2; grid-column: 2; \}/g) ?? []).length, 2);
});

test("My entries scenario fixtures are deterministic and render any positive submitted-entry count", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const counts = sliceBetween(page, "const ENTRIES_COUNT_OPTIONS", "const ENTRIES_SPORTS_TYPES");

  for (const name of ["SportsEntriesScenarioSpecimen", "MentionsEntriesScenarioSpecimen", "CryptoEntriesScenarioSpecimen", "CultureEntriesScenarioSpecimen"]) {
    const specimen = sliceTopLevelFunction(page, name);
    assert.doesNotMatch(specimen, /Math\.random|Date\.now|new Date\(/, `${name} must use stable review fixtures`);
    assert.match(specimen, /count/);
    assert.match(specimen, /entriesCountNumber\(count\)/, `${name} must derive an exact numeric card count`);
    assert.match(specimen, /Array\.from\(\{ length:/, `${name} must generate the requested number of cards`);
  }

  const mentions = sliceTopLevelFunction(page, "MentionsEntriesScenarioSpecimen");
  assert.match(mentions, /documentationContracts:[\s\S]*?\.slice\(0, 9\)/, "the nine-leg control needs nine deterministic phrase fixtures");

  assert.match(documentation, /entriesSportsCount/);
  assert.match(documentation, /entriesMentionsCount/);
  assert.match(documentation, /entriesCryptoCount/);
  assert.match(documentation, /entriesCultureCount/);
  assert.match(counts, /function entriesCountOption/);
  assert.match(counts, /No maximum\./);
  assert.doesNotMatch(counts, /Math\.min\(9/);
  assert.match(counts, /single: "1", multiple: "2"/);
});

test("shared scenario domain tabs own one accessible roving-focus pattern", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const tabs = sliceTopLevelFunction(page, "ScenarioDomainTabs");
  const reveal = sliceTopLevelFunction(page, "revealScenarioDomainTab");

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
  assert.match(tabs, /revealScenarioDomainTab\(tabIdFor\(next\), true\)/);
  assert.match(reveal, /if \(focus\) nextTab\.focus\(\{ preventScroll: true \}\)/);
  assert.match(reveal, /tablist\.scrollLeft/, "overflowing domain tabs should reveal focus without scrolling the document");
  assert.doesNotMatch(tabs, /scrollIntoView\(/, "ordinary tab changes must not move document scroll");
});

test("My entries configures the shared tabs as one URL-backed tabpanel", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const domains = sliceBetween(page, "const ENTRIES_DOMAIN_OPTIONS", "const ENTRIES_VIEWPORT_OPTIONS");
  const documentation = sliceTopLevelFunction(page, "SharedEntriesScenarioDocumentation");
  const controls = sliceBetween(documentation, '<div className={`entriesScenarioControls entriesScenarioControls--${domain.key}`}>', '<div className="scenarioDomainPanel entriesScenarioDomainPanel"');
  const panel = sliceBetween(documentation, '<div className="scenarioDomainPanel entriesScenarioDomainPanel"', '<section className="slipScenarioSection" id="entries-coverage">');

  for (const [key, label] of [["sports", "Sports"], ["mentions", "Mentions"], ["crypto", "Crypto"], ["culture", "Culture"]]) {
    assert.match(domains, new RegExp(`key: "${key}", label: "${label}"`));
  }
  assert.match(documentation, /useSpecimenUrlState\("entriesDomain", ENTRIES_DOMAIN_OPTIONS\)/);
  assert.doesNotMatch(documentation, /<small>\{viewport\.note\}<\/small>/);
  assert.equal([...documentation.matchAll(/ariaLabel="Entry scenario domains"/g)].length, 1, "the consolidated scenario selector needs one labelled shared tablist");
  assert.match(documentation, /<ScenarioDomainTabs ariaLabel="Entry scenario domains"[^>]*options=\{ENTRIES_DOMAIN_OPTIONS\}[^>]*value=\{domain\}[^>]*onChange=\{setDomain\}[^>]*tabIdPrefix="entries-domain"[^>]*panelId="entries-scenarios-panel"/);
  assert.match(documentation, /<div className=\{`entriesScenarioControls entriesScenarioControls--\$\{domain\.key\}`\}>\s*<ScenarioDomainTabs ariaLabel="Entry scenario domains"/);
  assert.equal((documentation.match(/<div className=\{`entriesScenarioControls entriesScenarioControls--\$\{domain\.key\}`\}>/g) ?? []).length, 1, "domain tabs and active controls should share one compact panel");
  assert.doesNotMatch(documentation, /entriesScenarioDomainIntro/);
  assert.equal([...documentation.matchAll(/role="tabpanel"/g)].length, 1, "only the selected domain panel should be mounted");
  const panelTag = documentation.match(/<[^>]+id="entries-scenarios-panel"[^>]*>/)?.[0] ?? "";
  assert.match(panelTag, /role="tabpanel"/);
  assert.match(panelTag, /aria-labelledby=\{`entries-domain-tab-\$\{domain\.key\}`\}/);

  assert.match(controls, /domain\.key === "sports"[\s\S]*ENTRIES_SPORTS_TYPES/);
  assert.match(controls, /domain\.key === "mentions"[\s\S]*<MentionsEntryCompositionControl/);
  assert.match(controls, /domain\.key === "crypto"[\s\S]*ENTRIES_CRYPTO_TYPES/);
  assert.match(controls, /ENTRIES_CULTURE_TYPES/);
  assert.match(panel, /domain\.key === "sports"[\s\S]*<SportsEntriesScenarioSpecimen/);
  assert.match(panel, /domain\.key === "mentions"[\s\S]*<MentionsEntriesScenarioSpecimen/);
  assert.match(panel, /domain\.key === "crypto"[\s\S]*<CryptoEntriesScenarioSpecimen/);
  assert.match(panel, /<CultureEntriesScenarioSpecimen/);
  assert.doesNotMatch(documentation, /id="entries-(?:sports|mentions|crypto|culture)"/, "domain tabs replace the former repeated scenario sections");
  assert.equal([...documentation.matchAll(/scrollIntoView\(/g)].length, 2, "comparison and coverage-row navigation may scroll; ordinary shared-tab changes must not");
});

test("My entries domain tabs use roving focus and the standard keyboard pattern", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const documentation = sliceTopLevelFunction(page, "ScenarioDomainTabs");
  const reveal = sliceTopLevelFunction(page, "revealScenarioDomainTab");
  const domainTabs = documentation;

  assert.match(domainTabs, /onKeyDown=\{\(event\) => \w+\(event, index\)\}/);
  for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
    assert.match(documentation, new RegExp(`["]${key}["]`), `domain tabs must handle ${key}`);
  }
  assert.match(documentation, /event\.preventDefault\(\)/);
  assert.match(documentation, /onChange\(next\)/);
  assert.match(documentation, /revealScenarioDomainTab\(tabIdFor\(next\), true\)/);
  assert.match(reveal, /if \(focus\) nextTab\.focus\(\{ preventScroll: true \}\)/);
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
    ["Culture", "culture", "binary", "entries-scenarios"],
    ["Culture", "culture", "multi-outcome", "entries-scenarios"],
  ]);
  assert.equal(new Set(rows.map(({ domain, type }) => `${domain}:${type}`)).size, 16, "coverage rows must not collapse distinct scenario controls");

  const marketFor = (domain, type) => rows.find((row) => row.domain === domain && row.type === type)?.market ?? "";
  assert.match(marketFor("Sports", "total-over"), /Over/i);
  assert.match(marketFor("Sports", "total-under"), /Under/i);
  assert.match(marketFor("Mentions", "single-yes"), /Yes/i);
  assert.match(marketFor("Mentions", "single-no"), /No/i);
  assert.match(marketFor("Crypto", "single-single"), /(?:1|single) window/i);
  assert.match(marketFor("Crypto", "single-multiple"), /(?:multiple|many) windows/i);
  assert.match(marketFor("Crypto", "multi-single"), /(?:1|single) window/i);
  assert.match(marketFor("Crypto", "multi-multiple"), /(?:multiple|many) windows/i);
  assert.match(marketFor("Culture", "binary"), /Binary/i);
  assert.match(marketFor("Culture", "multi-outcome"), /Multi-outcome/i);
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

  for (const setter of ["setDomain", "setSportsType", "setSportsLegCount", "setSportsCount", "setSportsState", "setMentionsSide", "setMentionsLegCount", "setMentionsCount", "setCryptoType", "setCryptoCount", "setCryptoState", "setCultureType", "setCultureCount"]) {
    assert.match(handler, new RegExp(`\\b${setter}\\b`), `${setter} must be updated by matrix navigation`);
  }
  for (const parameter of ["entriesDomain", "entriesSportsType", "entriesSportsLegs", "entriesSportsState", "entriesSportsCount", "entriesMentionsSide", "entriesMentionsLegs", "entriesMentionsCount", "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount", "entriesCultureType", "entriesCultureCount"]) {
    assert.match(handler, new RegExp(`"${parameter}"`), `${parameter} must be preserved in the navigated URL`);
  }
  assert.match(handler, /row\.domainKey/);
  assert.match(handler, /ENTRIES_DOMAIN_OPTIONS\.find\(\(item\) => item\.key === row\.domainKey\)/);
  assert.match(handler, /setDomain\([^)]*\)/);
  assert.match(handler, /searchParams\.set\("entriesDomain", row\.domainKey\)/);
  assert.match(handler, /searchParams\.set\([^,]+,\s*row\.type\)/);
  assert.match(handler, /row\.type === "single-no" \? "no" : "yes"/);
  assert.match(handler, /row\.type === "combo" \? "3" : "1"/);
  assert.match(handler, /setSportsLegCount\(ENTRIES_SPORTS_LEG_COUNTS\.find\(\(item\) => item\.key === \(row\.type === "combo" \? "3" : "1"\)\)/);
  assert.match(handler, /searchParams\.set\("entriesSportsLegs", row\.type === "combo" \? "3" : "1"\)/);
  for (const [count, setter, parameter] of [
    ["sportsCount", "setSportsCount", "entriesSportsCount"],
    ["mentionsCount", "setMentionsCount", "entriesMentionsCount"],
    ["cryptoCount", "setCryptoCount", "entriesCryptoCount"],
    ["cultureCount", "setCultureCount", "entriesCultureCount"],
  ]) {
    assert.match(handler, new RegExp(`if \\(${count}\\.key === "none"\\) ${setter}\\(oneEntryCount\\)`));
    assert.match(handler, new RegExp(`if \\(${count}\\.key === "none"\\) url\\.searchParams\\.set\\("${parameter}", "1"\\)`));
    assert.equal([...handler.matchAll(new RegExp(`\\b${setter}\\b`, "g"))].length, 1, `${setter} must leave an existing numeric count untouched`);
    assert.equal([...handler.matchAll(new RegExp(`"${parameter}"`, "g"))].length, 1, `${parameter} must remain untouched when count is already a positive integer`);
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

test("sports event exceptions propagate the terminal outcome to every entry fixture", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const outcomeMap = sliceBetween(page, "const sportsStateEntryOutcome", "const SPORTS_UNSTARTED_STATES");
  const entries = sliceTopLevelFunction(page, "sportsEntriesFor");
  const card = sliceTopLevelFunction(page, "SportsEntryCard");

  assert.match(outcomeMap, /state === "canceled" \|\| state === "no-contest" \? "void"/);
  assert.doesNotMatch(entries, /outcome:\s*outcome\s*\?\s*"won"\s*:\s*undefined/, "seeded entries must not coerce every terminal outcome to won");
  assert.ok((entries.match(/(?:outcome:\s*outcome|\boutcome\s*(?=[,}]))/g) ?? []).length >= 3, "multiple, earlier, and current entries must all preserve the supplied outcome");
  assert.match(card, /decidedOutcome === "void" \? entry\.stake/);
  assert.match(card, /const pill = !decided \|\| recalculated \? null : decidedOutcome === "won" \? "Win" : decidedOutcome === "lost" \? "Lost" : "Void";/);
  assert.match(card, /<strong>\{title\}<\/strong>/, "Sports combo cards must retain their N pick combo identity after the result tag");
  assert.match(card, /decidedOutcome === "void"[\s\S]*?\{formatGroupedEntryAmount\(entry\.stake\)\} refunded/, "voided Sports cards must state the refunded stake without a redundant arrow");
  assert.match(card, /decidedOutcome === "lost" \|\| decidedOutcome === "void"/, "lost and voided Sports cards must omit an unusable multiplier");
  assert.match(card, /simplifyVoid=\{!isCombo && outcome === "void"\}/, "single-selection voids must rely on the card result instead of repeating leg-level void UI");
  assert.match(card, /hideVoidIcon=\{isCombo && outcome === "void"\}/, "fully voided combos must not repeat the void icon on every selection");
});

test("single-selection sports voids omit the repeated leg icon and label", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const leg = sliceTopLevelFunction(page, "SportsEntryLeg");

  assert.match(leg, /voidLeg && !simplifyVoid/);
  assert.match(leg, /voidLeg && !simplifyVoid \? "Voided" : null/);
  assert.match(leg, /settled && !progress && !voidLeg[\s\S]*?<EntryLegResultMark correct \/>/, "voided legs must not fall through to the generic settled checkmark");
});

test("fully voided sports combos hide repeated icons while partial voids retain one", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const leg = sliceTopLevelFunction(page, "SportsEntryLeg");
  const card = sliceTopLevelFunction(page, "SportsEntryCard");

  assert.match(leg, /voidLeg && !simplifyVoid && !hideVoidIcon/);
  assert.match(card, /hideVoidIcon=\{isCombo && outcome === "void"\}/);
  assert.match(card, /outcome === "partial" && index === entry\.selections\.length - 1/);
});

test("live sports stat fixtures resolve points by league and metric", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const liveProgress = sliceTopLevelFunction(page, "liveSelectionProgress");

  assert.match(liveProgress, /selection\.league === "NHL" && \/\\bpoints\?\\b\//);
  assert.match(liveProgress, /unit: "points"[\s\S]{0,80}steps: \[1\]/, "NHL point progress must advance in one-point increments");
  assert.match(liveProgress, /selection\.league === "NBA" && \/\\bpoints\?\\b\/[\s\S]{0,120}current: 21/);
  assert.doesNotMatch(liveProgress, /const matched[\s\S]{0,120}\/point\//, "the basketball points value must not remain a league-neutral regex fallback");
});

test("sports event chat uses league-aware seeds in both desktop and mobile placements", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const messages = sliceTopLevelFunction(page, "sportsEventChatMessagesFor");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");
  const nflSeed = sliceBetween(page, "const EVENT_CHAT_MESSAGES", "function sportsEventChatMessagesFor");

  for (const league of ["NHL", "NBA"]) assert.match(messages, new RegExp(`game\\.league === "${league}"`));
  assert.match(messages, /return EVENT_CHAT_MESSAGES/);
  assert.match(nflSeed, /Kelce|kickoff|Chiefs/);
  assert.match(detail, /seedMessages=\{sportsEventChatMessagesFor\(game, gameState\)\}/);
  assert.match(page, /seedMessages=\{sportsEventChatMessagesFor\(sportsDetailGame, sportsDemoGameState\)\}/);
  assert.ok((page.match(/seedMessages=\{sportsEventChatMessagesFor\(/g) ?? []).length >= 2, "desktop and mobile event chat must consume the same league-aware source");
});

test("live NHL and NBA event sections are driven by market policy instead of a pregame-only gate", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const policy = sliceTopLevelFunction(page, "sportsScenarioFor");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");
  const sections = sliceBetween(detail, "const eventSections", "const activeEventSection");

  for (const state of ["nhl-power-play", "nhl-penalties", "nhl-two-man-advantage", "nhl-empty-net", "nhl-overtime", "nhl-playoff-overtime", "nba-bonus", "nba-bonus-both", "nba-overtime", "nba-double-overtime"]) {
    assert.match(policy, new RegExp(`"${state}"`), `${state} needs an explicit live-market policy`);
  }
  assert.match(detail, /const marketsVisible = marketMode === "pregame-open" \|\| marketMode === "live-open"/);
  assert.match(sections, /marketsVisible \? \[\{ key: "markets", label: "Markets" \}\]/);
  assert.doesNotMatch(sections, /gameState === "pregame" \? \[\{ key: "markets"/, "the Markets tab cannot be hard-gated to pregame");
  assert.match(detail, /\{marketsVisible && <div className="eventSection" data-section="markets">/);
  assert.doesNotMatch(detail, /\{gameState === "pregame" && <div className="eventSection" data-section="markets">/, "market content must follow eligibility rather than the old pregame-only condition");
});

test("sports market copy localizes NHL margin and total language without changing the shared key", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "SportsMatchupDetail");

  assert.match(detail, /game\.league === "NHL" \? "Puck line" : "Spread"/);
  assert.match(detail, /game\.league === "NHL" \? "Total goals" : "Total points"/);
  assert.match(detail, /AltLineEditor label=\{game\.league === "NHL" \? "Puck line" : "Spread"\}/);
  assert.match(detail, /Puck line and total-goals markets/);
  assert.match(page, /"NHL", "spread"/, "NHL keeps the shared internal spread key for selection and downstream routing");
});

test("league-specific scoreboard states own explicit coherent score snapshots", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const scenarios = sliceTopLevelFunction(page, "sportsScenarioFor");

  for (const state of [
    "nhl-overtime", "nhl-playoff-overtime", "nhl-shootout",
    "nba-end-quarter", "nba-end-third", "nba-halftime", "nba-overtime", "nba-double-overtime", "nba-final-ot", "nba-final-2ot",
  ]) {
    const stateFixture = scenarios.match(new RegExp(`"${state}"\\s*:\\s*\\{([\\s\\S]{0,320}?)\\}`))?.[1] ?? "";
    assert.match(stateFixture, /homeScore/,
      `${state} must override the generic live score with a state-coherent home score`);
    assert.match(stateFixture, /awayScore/,
      `${state} must override the generic live score with a state-coherent away score`);
  }
  assert.match(page, /sportsScenarioFor\(game, gameState\)/);
});

test("mobile Mention and Culture event pages share the sports-style section tabs", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const detail = sliceTopLevelFunction(page, "GenericMarketDetail");

  assert.match(detail, /useState<MarketEventSectionKey>\("markets"\)/);
  assert.match(detail, /const marketEventTabsRef = useRef<HTMLElement>\(null\)/);
  assert.match(detail, /const \[marketEventTabsStuck, setMarketEventTabsStuck\] = useState\(false\)/);
  assert.match(detail, /marketEventTabsProbeRef[\s\S]{0,900}new IntersectionObserver[\s\S]{0,360}setMarketEventTabsStuck\(!entry\.isIntersecting\)/, "the generic market rail should expose its pinned state using the Sports sentinel pattern");
  assert.match(detail, /section !== "chat"[\s\S]{0,220}marketEventTabsRef\.current\?\.scrollIntoView\(\{ block: "start" \}\)/, "opening Chat should pin its section rail before the feed is measured");
  assert.match(detail, /key: "markets"[\s\S]{0,260}key: "entries"[\s\S]{0,180}key: "info"[\s\S]{0,180}key: "chat"[\s\S]{0,220}key: "activity"/, "Culture and Mention mobile sections should reuse the Crypto order with Activity after Chat");
  assert.match(detail, /market\.lifecycle === "closed" \|\| market\.lifecycle === "resolved" \? "Results" : isMentionMarket \? "Mentions" : isCultureMarket \? "Picks" : "Markets"/, "open Culture event tabs should describe the selectable content as Picks");
  assert.match(detail, /data-tabs-stuck=\{marketEventTabsStuck \? "true" : undefined\}/);
  assert.match(detail, /ref=\{marketEventTabsRef\} className="eventSectionTabs marketEventSectionTabs" aria-label="Market event sections"[\s\S]{0,180}ref=\{marketEventTabsProbeRef\} className="eventTabsProbe"/);
  assert.match(detail, /<UnifiedTabs items=\{marketEventSections\} activeKey=\{activeMobileSection\} onChange=\{selectMobileSection\} ariaLabel="Market event sections" \/>/);
  assert.match(detail, /className="marketEventSection" data-section="markets"/);
  assert.match(detail, /className="marketEventSection marketEventSection--mobile" data-section="entries"/);
  assert.match(detail, /className="marketEventSection" data-section="info"/);
  assert.match(detail, /className="marketEventSection marketEventSection--mobile" data-section="activity"/);
  assert.match(detail, /className="marketEventSection marketEventSection--mobile" data-section="chat"/);
  assert.match(detail, /isMentionMarket \? <MentionEntriesPanel[\s\S]*?: <MarketEntriesPanel/);
  assert.match(detail, /isMentionMarket \? mentionChatMessagesFor\(market\) : marketChatMessagesFor\(market\)/);
  assert.doesNotMatch(detail, /mentionEventActivityMobile/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.genericMarketDetail > \.marketEventSectionTabs \{[\s\S]*?top: var\(--nav-height-mobile\);[\s\S]*?scroll-margin-top: var\(--nav-height-mobile\);/, "the auto-pinned generic market rail must stop below the global navigation");
  assert.match(css, /\.genericMarketDetail::before \{[\s\S]*?height: calc\(var\(--nav-height-mobile\) \+ var\(--event-tabs-height\)\);[\s\S]*?background: var\(--surface-canvas-scrolled\);[\s\S]*?backdrop-filter: blur\(20px\) saturate\(1\.15\);/, "generic market pinned chrome should use one shared glass slab");
  assert.match(css, /\.genericMarketDetail\[data-tabs-stuck="true"\] > \.marketEventSectionTabs \{[\s\S]*?background: transparent;[\s\S]*?backdrop-filter: none;[\s\S]*?border-bottom-color: transparent;/, "the pinned market rail must stop painting the second translucent band");
  assert.match(css, /\.appShell:has\(\.genericMarketDetail\[data-tabs-stuck="true"\]\) \.topNav \{[\s\S]*?background: transparent;[\s\S]*?backdrop-filter: none;/, "the nav must join the same pinned market slab instead of retaining its own band");
  assert.match(css, /\.genericMarketDetail\[data-event-section="markets"\] \.marketEventSection\[data-section="markets"\]/);
  assert.match(css, /\.genericMarketDetail\[data-event-section="activity"\] \.marketEventSection\[data-section="activity"\]/);
  assert.match(css, /\.genericMarketDetail\[data-event-section="chat"\] \.marketEventSection\[data-section="chat"\]/);
  assert.match(css, /\.marketEventSection--mobile \.mentionEntriesPanel \{ gap: 12px; \}/);
  assert.match(css, /:is\(\.matchupDetail, \.genericMarketDetail\) \.eventChat > \.marketListHead \{[\s\S]*?position: absolute;[\s\S]*?clip: rect\(0, 0, 0, 0\);/, "the active Chat tab should be the only visible Chat label in every event family");
  assert.match(css, /:is\(\.matchupDetail, \.genericMarketDetail\) \.eventChat__panel \{[\s\S]*?height: auto;[\s\S]*?border-radius: 0;[\s\S]*?background: none;[\s\S]*?overflow: visible;/, "mobile chat should sit directly on the page instead of inside a nested card");
  assert.match(css, /:is\(\.matchupDetail, \.genericMarketDetail\) \.eventChat__composerWrap \{[\s\S]*?position: fixed;[\s\S]*?bottom: 0;[\s\S]*?background: transparent;/, "every mobile event chat should keep its composer reachable at the viewport edge without painting a solid bar behind it");
  assert.match(css, /\.eventChatRow__actions--visible,[\s\S]*?max-height: 44px;/, "visible mobile reaction controls must not be clipped to the desktop chip height");
  assert.match(css, /\.eventChatReaction \{[\s\S]*?height: 44px;[\s\S]*?background: transparent;[\s\S]*?\.eventChatReaction::before \{[\s\S]*?inset: 7px 0;[\s\S]*?background: var\(--color-surface-subtle\);/, "mobile reactions should keep a 44px target while painting a compact 30px pill");
  assert.match(css, /\.eventChatAction \{ min-width: 44px; \}/, "mobile Chat reaction and reply controls must expose a 44px minimum target in both dimensions");
  assert.match(css, /\.genericMarketDetail\[data-event-section="chat"\] \.eventChat__feed \{ max-height: none; \}/, "generic market chat feeds should use the available event viewport above the fixed composer");
  assert.doesNotMatch(css, /\.genericMarketDetail\[data-event-section="chat"\] \.eventChat__composerWrap/, "generic market chat must not override the shared Sports composer position");
  assert.match(page, /data-event-detail=\{sportsDetailGame \|\| displayedDetailMarket \? "true" : undefined\}/, "the mobile footer guard must recognize Sports, Mention, and Culture detail pages");
  assert.match(css, /\.appShell\[data-event-detail="true"\] \.footerHat,[\s\S]*?\.appShell\[data-event-detail="true"\] \.lobbyFooter \{ display: none; \}/, "mobile event pages must not fall through into the marketing footer");
  assert.match(css, /\.appShell:has\(:is\(\.matchupDetail, \.genericMarketDetail\):not\(\[data-event-section="markets"\]\)\) \.mobileSlipBar \{ display: none; \}/, "the mobile slip launcher should not compete with Chat, Info, or My entries");
  assert.match(css, /\.sportsDemoControls--minimized \{[\s\S]{0,220}width: 32px;[\s\S]{0,120}min-height: 32px;/, "prototype review chrome should collapse to a compact phone target");
});

test("Culture mobile outcomes follow the compact Mention tab treatment without Mention semantics", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const rows = sliceBetween(page, "function MarketContractRow", "function MarketInfoPanel");
  const cultureResolved = sliceBetween(rows, 'if (market.category !== "Mention"', "const locked");

  assert.match(rows, /const isOpenCulture = market\.category === "More" && lifecycle === "scheduled"/);
  assert.match(rows, /isOpenCulture \? " contractRow--cultureOpen" : ""/);
  assert.match(css, /\.contractRow\.contractRow--mentionScheduled,\s*\.contractRow\.contractRow--cultureOpen \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) 152px;/);
  assert.match(css, /:is\(\.contractRow--mentionScheduled, \.contractRow--cultureOpen\) \.contractChance \{ display: none; \}/);
  assert.match(css, /:is\(\.contractRow--mentionScheduled, \.contractRow--cultureOpen\) \.contractActions \{[\s\S]*?grid-column: 2;[\s\S]*?grid-row: 1;/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.genericMarketDetail \.marketEventSection\[data-section="markets"\] \.contractRows \{[\s\S]*?overflow: visible;[\s\S]*?border-radius: 0;[\s\S]*?background: transparent;/, "mobile Mention and Culture outcomes should sit directly on the page surface without changing tablet or desktop cards");
  assert.match(css, /\.genericMarketDetail \.marketEventSection\[data-section="markets"\] \.contractRow \{[\s\S]*?padding-inline: 0;/, "mobile outcome rows should use the full content measure without card inset padding");
  assert.match(rows, /market\.category !== "Mention" && lifecycle === "resolved"[\s\S]*?"Resolved Yes" : "Resolved No"/);
  assert.match(css, /\.marketResolution \{[^}]*justify-self: end;[^}]*font-weight: 500;[^}]*text-align: right;/);
  assert.doesNotMatch(css, /\.marketResolution \{[^}]*border-radius|\.marketResolution \{[^}]*background:/, "Culture facts should be plain result text, not chips");
  assert.doesNotMatch(cultureResolved, /Mentioned|Not mentioned/, "Culture must retain its own factual result language");
});

test("Culture selections use artwork only when each outcome has a bespoke image", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const rows = sliceBetween(page, "const CULTURE_SELECTION_ARTWORK", "function MarketInfoPanel");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function MarketEventRail");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");
  const openDetail = sliceBetween(page, "const openDetailMarket", "const openSportsDetail");

  assert.match(page, /type CultureSelectionArtwork = "with-images" \| "without-images";/);
  assert.match(page, /useState<CultureSelectionArtwork>\("with-images"\)/);
  assert.match(rows, /"award-1": "\/assets\/markets\/film-poster-north-star\.jpg"/);
  assert.doesNotMatch(rows, /"more-moderna-events"/, "market-level Moderna identity must not repeat beside every outcome");
  assert.doesNotMatch(rows, /CULTURE_SELECTION_ARTWORK\[market\.id\]/, "outcome rows must never fall back to the market header image");
  assert.match(rows, /<img className="contractArtwork" src=\{artwork\} alt="" loading="lazy" \/>/, "selection art stays decorative so the contract label remains the accessible name");
  assert.match(detail, /showCultureArtwork=\{isCultureMarket && cultureSelectionArtwork === "with-images"\}/);
  assert.match(openDetail, /market\.category === "More"[\s\S]*?setCultureSelectionArtwork\(market\.contracts\.length > 1 \? "with-images" : "without-images"\)/, "single-outcome Culture details should default to text-only while multi-outcome details keep artwork");
  assert.match(controls, /<span>Selection artwork<\/span>[\s\S]*?With images[\s\S]*?Without images/);
  assert.match(css, /\.contractArtwork \{ width: 56px; aspect-ratio: 1;[\s\S]*?object-fit: cover;/);
  assert.match(css, /\.genericMarketDetail \.contractArtwork \{ width: 44px; aspect-ratio: 1;/);
});
