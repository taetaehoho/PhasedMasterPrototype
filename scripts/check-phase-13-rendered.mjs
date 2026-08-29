import fs from "node:fs";
import { chromium } from "playwright-core";

const baseUrl = process.env.PHASE_13_AUDIT_URL;
if (!baseUrl) {
  console.error("Set PHASE_13_AUDIT_URL to the deployed or locally served candidate.");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(new URL("../app/phase-13-audit-manifest.json", import.meta.url), "utf8"));
const launchOptions = { headless: true };
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(launchOptions);
const errors = [];
const fail = (scenario, width, message) => errors.push(`${scenario.id} · ${width}px: ${message}`);

for (const scenario of manifest.scenarios) {
  for (const width of manifest.requiredWidths) {
    const page = await browser.newPage({ viewport: { width, height: 1100 } });
    await page.goto(new URL(scenario.route, baseUrl).href, { waitUntil: "domcontentloaded" });
    const readySelector = scenario.route.includes("section=components") ? ".phaseActualComponent" : ".genericMarketDetail";
    await page.locator(readySelector).first().waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
    await page.evaluate(async () => { await document.fonts?.ready; await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))); });

    if (scenario.kind === "activity-panel") {
      const panel = page.locator(".marketSocialPanel:visible").first();
      if (!await panel.count()) {
        fail(scenario, width, "canonical MarketSocialPanel did not render.");
        await page.close();
        continue;
      }
      const panelHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
      const expectedHeight = width > 900 ? 440 : 520;
      if (Math.abs(panelHeight - expectedHeight) > .5) fail(scenario, width, `panel is ${panelHeight.toFixed(1)}px high; expected ${expectedHeight}px.`);
      const tabs = panel.locator('[role="tab"]:visible');
      const labels = await tabs.allTextContents();
      if (labels.join("|") !== "Activity|Chat|Resolution rules") fail(scenario, width, `expected Activity|Chat|Resolution rules tab order, found ${labels.join("|") || "none"}.`);
      const tabHeights = await tabs.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
      if (tabHeights.some((height) => height + .01 < 44) || Math.max(...tabHeights) - Math.min(...tabHeights) > .5) fail(scenario, width, `tabs must be equal 44px targets; found ${tabHeights.map((height) => height.toFixed(1)).join(", ")}.`);
      const visiblePanels = await panel.locator('[role="tabpanel"]:visible').count();
      if (visiblePanels !== 1) fail(scenario, width, `expected one visible tabpanel, found ${visiblePanels}.`);
      const questions = panel.locator(".marketPredictionActivityRow__question:visible");
      if (!await questions.count()) fail(scenario, width, "loaded Activity contains no authored questions.");
      const expectedType = width > 900 ? "14px" : "12px";
      const questionTypes = await questions.evaluateAll((nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).fontSize))]);
      if (questionTypes.some((size) => size !== expectedType)) fail(scenario, width, `question type must be ${expectedType}; found ${questionTypes.join(", ")}.`);
      const sides = await panel.locator(".marketPredictionActivityRow__side:visible").allTextContents();
      if (!sides.length || sides.some((side) => side !== "Yes" && side !== "No")) fail(scenario, width, "every authored question must retain an explicit Yes or No side.");
      const shortRow = panel.locator(".marketPredictionActivityRow__selection:visible").filter({ has: page.locator(".marketPredictionActivityRow__question:not(.marketPredictionActivityRow__question--overflowing)") }).first();
      if (await shortRow.count()) {
        const gap = await shortRow.evaluate((node) => {
          const text = node.querySelector(".marketPredictionActivityRow__questionTicker")?.firstChild;
          const side = node.querySelector(".marketPredictionActivityRow__side");
          if (!text || !side) return Number.NaN;
          const range = document.createRange();
          range.selectNodeContents(text);
          return side.getBoundingClientRect().left - range.getBoundingClientRect().right;
        });
        if (Math.abs(gap - 12) > 1) fail(scenario, width, `short question-to-chip gap is ${gap.toFixed(1)}px; expected 12px.`);
      }
      const overflowQuestion = panel.locator(".marketPredictionActivityRow__question--overflowing:visible").first();
      if (await overflowQuestion.count()) {
        await overflowQuestion.focus();
        const focusShadow = await overflowQuestion.evaluate((node) => getComputedStyle(node).boxShadow);
        if (focusShadow === "none") fail(scenario, width, "overflowing Activity question has no paintable focus indicator.");
        await overflowQuestion.hover();
        const motion = await overflowQuestion.evaluate((node) => {
          const ticker = node.querySelector(".marketPredictionActivityRow__questionTicker");
          const style = ticker ? getComputedStyle(ticker) : null;
          const distance = style ? Number.parseFloat(style.getPropertyValue("--activity-question-ticker-distance")) : Number.NaN;
          const duration = style ? Number.parseFloat(style.animationDuration) : Number.NaN;
          return { name: style?.animationName ?? "none", distance, duration };
        });
        if (motion.name === "none") fail(scenario, width, "overflowing Activity question does not animate on hover.");
        const expectedDuration = Math.max(4, motion.distance / (24 * .85));
        if (Math.abs(motion.duration - expectedDuration) > .05) fail(scenario, width, `Activity ticker duration is ${motion.duration.toFixed(2)}s; expected ${expectedDuration.toFixed(2)}s for its 24px/s travel and four-second minimum.`);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await overflowQuestion.focus();
        const reduced = await overflowQuestion.evaluate((node) => {
          const ticker = node.querySelector(".marketPredictionActivityRow__questionTicker");
          return { animation: ticker ? getComputedStyle(ticker).animationName : "none", mask: getComputedStyle(node).maskImage, whiteSpace: ticker ? getComputedStyle(ticker).whiteSpace : "" };
        });
        if (reduced.animation !== "none" || reduced.mask !== "none" || reduced.whiteSpace !== "normal") fail(scenario, width, "reduced motion does not provide the static unmasked Activity-question reveal.");
      }
      const text = await panel.textContent() || "";
      if (/\b(?:stake|payout|balance|USDC)\b/i.test(text) || (scenario.market !== "Resolved" && /\$\d/.test(text))) fail(scenario, width, "public Activity exposes private financial data.");
      if (scenario.market === "Resolved" && !/won \$\d/.test(text)) fail(scenario, width, "resolved winners feed does not expose the documented attributed public winnings result.");
      if (scenario.market === "Mention" && await panel.locator(".marketPredictionActivityRow__selections").count() && !/pick/i.test(text)) fail(scenario, width, "Mention combo does not retain grouped pick context.");
      if (await tabs.count() >= 2) {
        await tabs.nth(0).focus();
        await page.keyboard.press("ArrowRight");
        const moved = await tabs.nth(1).evaluate((node) => node === document.activeElement || node.getAttribute("aria-selected") === "true");
        if (!moved) fail(scenario, width, "ArrowRight did not move or select the Chat tab.");
        await tabs.nth(1).click();
        const afterHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
        if (Math.abs(afterHeight - panelHeight) > .5) fail(scenario, width, "Activity → Chat changed the outer panel height.");
        await tabs.nth(2).click();
        const rulesHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
        if (Math.abs(rulesHeight - panelHeight) > .5) fail(scenario, width, "Chat → Resolution rules changed the outer panel height.");
      }
    }

    if (scenario.kind === "per-market-rules") {
      const specimen = page.locator(".phase13RulesSpecimen:visible").first();
      if (!await specimen.count()) {
        fail(scenario, width, "exact per-market Rules specimen did not render.");
      } else {
        const rows = specimen.locator(".contractRow");
        const group = specimen.locator(".marketResolutionAccordions");
        const accordions = group.locator(".marketResolutionAccordion");
        const summaries = accordions.locator("summary");
        const rulesText = await specimen.locator(".rulesContent").innerText();
        if (await rows.count() !== 0) fail(scenario, width, `Resolution-rules documentation must not render trading rows; found ${await rows.count()}.`);
        if (await group.count() !== 1 || await accordions.count() !== 5) fail(scenario, width, `Moderna must render one grouped Resolution-rules section with five accordions; found ${await group.count()} groups/${await accordions.count()} accordions.`);
        if (/How this event resolves|Each question resolves independently|Market rules/i.test(rulesText)) fail(scenario, width, "rules must begin directly with the per-market accordions without the retired intro or group label.");
        const surfaceStyles = await specimen.evaluate((node) => {
          const groupNode = node.querySelector(".marketResolutionAccordions");
          const cards = [...node.querySelectorAll(".marketResolutionAccordion")];
          const style = (element) => element ? getComputedStyle(element) : null;
          return {
            gap: style(groupNode)?.gap,
            groupBorder: style(groupNode)?.borderWidth,
            cardBorders: cards.map((card) => style(card)?.borderWidth),
            cardBackgrounds: cards.map((card) => style(card)?.backgroundColor),
            summaryWeights: cards.map((card) => style(card.querySelector("summary"))?.fontWeight),
            summaryClamps: cards.map((card) => style(card.querySelector("summary > span"))?.getPropertyValue("-webkit-line-clamp")),
          };
        });
        if (!surfaceStyles.gap || surfaceStyles.gap === "0px") fail(scenario, width, "market accordions need spacing between their independent surfaces.");
        if (surfaceStyles.groupBorder !== "0px" || surfaceStyles.cardBorders.some((value) => value !== "0px")) fail(scenario, width, "rules surfaces must not use wrapper or card strokes.");
        if (surfaceStyles.cardBackgrounds.some((value) => value === "rgba(0, 0, 0, 0)")) fail(scenario, width, "surface color must separate the rules cards.");
        if (surfaceStyles.summaryWeights.some((value) => value !== "400")) fail(scenario, width, `market-rule summaries must use regular weight; found ${surfaceStyles.summaryWeights.join(", ")}.`);
        if (surfaceStyles.summaryClamps.some((value) => value !== "2")) fail(scenario, width, `market-rule summaries must clamp to two visible lines; found ${surfaceStyles.summaryClamps.join(", ")}.`);
        const openStates = await accordions.evaluateAll((nodes) => nodes.map((node) => node.hasAttribute("open")));
        if (openStates.some(Boolean)) fail(scenario, width, "per-market Rules accordions must default collapsed.");
        const summaryGeometry = await summaries.evaluateAll((nodes) => nodes.map((node) => {
          const style = getComputedStyle(node);
          return { height: node.getBoundingClientRect().height, label: node.getAttribute("aria-label"), controls: node.getAttribute("aria-controls"), fontSize: style.fontSize, lineHeight: style.lineHeight };
        }));
        if (summaryGeometry.some((item) => item.height + .01 < 44)) fail(scenario, width, `Rules summaries must be at least 44px; found ${summaryGeometry.map((item) => item.height.toFixed(1)).join(", ")}.`);
        if (width <= 720 && summaryGeometry.some((item) => item.fontSize !== "12px" || item.lineHeight !== "16px")) fail(scenario, width, `phone Rules summaries must use 12px / 16px type; found ${summaryGeometry.map((item) => `${item.fontSize}/${item.lineHeight}`).join(", ")}.`);
        if (summaryGeometry.some((item) => !item.label?.startsWith("Rules for ") || !item.controls)) fail(scenario, width, "every Rules summary needs a contract-specific accessible name and associated panel.");
        const controls = summaryGeometry.map((item) => item.controls);
        if (new Set(controls).size !== controls.length) fail(scenario, width, "Rules summary-to-panel IDs are not unique.");
        const regions = accordions.locator('[role="region"]');
        const regionAssociations = await regions.evaluateAll((nodes) => nodes.map((node) => ({ id: node.id, labelledBy: node.getAttribute("aria-labelledby") })));
        if (regionAssociations.some((item) => !item.id || !item.labelledBy) || new Set(regionAssociations.map((item) => item.id)).size !== regionAssociations.length) fail(scenario, width, "Rules panels must expose unique labelled regions.");
        if (await summaries.count() >= 2) {
          await summaries.nth(0).click();
          await summaries.nth(1).click();
          const firstTwoOpen = await accordions.evaluateAll((nodes) => nodes.slice(0, 2).every((node) => node.hasAttribute("open")));
          if (!firstTwoOpen) fail(scenario, width, "opening a second Rules accordion closed its sibling; multiple grouped disclosures must remain open.");
          const firstRule = await accordions.nth(0).locator(".marketResolutionAccordion__copy").innerText();
          const secondRule = await accordions.nth(1).locator(".marketResolutionAccordion__copy").innerText();
          if (!firstRule || !secondRule || firstRule === secondRule) fail(scenario, width, "Moderna contract-specific criteria are missing or duplicated across grouped disclosures.");
          const openedSources = accordions.locator(".marketResolutionAccordion__source:visible");
          if (await openedSources.count() < 2) fail(scenario, width, "an opened market rule is missing its associated resolution source.");
          const sourcePresentation = await openedSources.evaluateAll((nodes) => nodes.slice(0, 2).map((node) => {
            const style = getComputedStyle(node);
            const logo = node.querySelector('[role="img"][aria-label="Longshot"]');
            const sourceBounds = node.getBoundingClientRect();
            const logoBounds = logo?.getBoundingClientRect();
            return {
              background: style.backgroundColor,
              padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
              hasLongshotLogo: Boolean(logo),
              hasTextWordmark: Boolean([...node.querySelectorAll("strong")].find((item) => item.textContent?.trim() === "Longshot")),
              logoWidth: logoBounds?.width,
              logoHeight: logoBounds?.height,
              logoRightGap: logoBounds ? Math.abs(sourceBounds.right - logoBounds.right) : null,
            };
          }));
          if (sourcePresentation.some((item) => item.background !== "rgba(0, 0, 0, 0)" || item.padding.some((value) => value !== "0px"))) fail(scenario, width, "Qualifying source must stay flat on the accordion surface without an inset fill or padding.");
          if (sourcePresentation.some((item) => !item.hasLongshotLogo || item.hasTextWordmark)) fail(scenario, width, "Longshot qualifying sources must render the approved logo instead of a text wordmark.");
          const expectedLogoSize = width <= 720 ? { width: 60, height: 16 } : { width: 74, height: 20 };
          if (sourcePresentation.some((item) => Math.abs(item.logoWidth - expectedLogoSize.width) > .5 || Math.abs(item.logoHeight - expectedLogoSize.height) > .5 || item.logoRightGap === null || item.logoRightGap > 1)) fail(scenario, width, `Longshot qualifying-source logos must use the ${expectedLogoSize.width}×${expectedLogoSize.height} size and align to the right edge.`);
        }
        if (await specimen.locator(".rulesContent > .resolutionSource").count() !== 0) fail(scenario, width, "per-market Rules must not append a redundant common Resolution source row.");
        await page.emulateMedia({ reducedMotion: "reduce" });
        const reducedTransition = await accordions.first().locator(".universalAccordion__reveal").evaluate((node) => getComputedStyle(node).transitionDuration);
        if (reducedTransition !== "0s") fail(scenario, width, `reduced-motion Rules reveal still transitions (${reducedTransition}).`);
        const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (horizontalOverflow > 1) fail(scenario, width, `Rules specimen overflows horizontally by ${horizontalOverflow}px.`);
      }
    }

    if (scenario.kind === "activity-state") {
      const panel = page.locator(".marketSocialPanel:visible").first();
      if (!await panel.count()) fail(scenario, width, "canonical MarketSocialPanel did not render.");
      else if (scenario.state === "empty") {
        const tabs = panel.locator('[role="tab"]:visible');
        if ((await tabs.allTextContents()).join("|") !== "Chat|Resolution rules") fail(scenario, width, "empty Activity must retain Chat and Resolution rules without an Activity tab.");
        if (!await panel.locator(".eventChat:visible").count()) fail(scenario, width, "empty Activity did not preserve Chat.");
        if (await panel.locator(".eventChat > .marketListHead:not(.srOnly):visible").count()) fail(scenario, width, "zero-activity state introduced a duplicate visible Chat heading.");
        await tabs.nth(1).click();
        if (!await panel.locator(".rulesSection--embedded:visible").count()) fail(scenario, width, "empty Activity did not preserve Resolution rules.");
      } else {
        const tabs = panel.locator('[role="tab"]:visible');
        if ((await tabs.allTextContents()).join("|") !== "Activity|Chat|Resolution rules") fail(scenario, width, `${scenario.state} must preserve Activity, Chat, and Resolution rules tabs.`);
        if (scenario.state === "loading" && await panel.locator('[aria-busy="true"]:visible').count() !== 1) fail(scenario, width, "loading state does not expose one busy Activity feed.");
        if (scenario.state === "error") {
          const retry = panel.getByRole("button", { name: "Retry" });
          if (!await retry.count()) fail(scenario, width, "Activity error has no Retry control.");
          else { await retry.click(); if (!await panel.locator(".marketPredictionActivityRow:visible").count()) fail(scenario, width, "Retry did not restore Activity rows."); }
        }
        await tabs.nth(1).click();
        if (!await panel.locator(".eventChat:visible").count()) fail(scenario, width, `${scenario.state} blocks Chat.`);
      }
    }

    if (scenario.kind === "lifecycle-layout" || scenario.kind === "entry-panel") {
      const detail = page.locator(".genericMarketDetail:visible").first();
      if (!await detail.count()) {
        fail(scenario, width, "canonical In-context market detail did not render.");
        await page.close();
        continue;
      }

      const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (horizontalOverflow > 1) fail(scenario, width, `page overflows horizontally by ${horizontalOverflow}px.`);

      if (width >= 721) {
        const panel = detail.locator(".marketSocialPlacement--desktop .marketSocialPanel:visible").first();
        if (!await panel.count()) fail(scenario, width, "desktop/tablet main-column MarketSocialPanel did not render.");
        else {
          const panelHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
          const expectedHeight = width > 900 ? 440 : 520;
          if (Math.abs(panelHeight - expectedHeight) > .5) fail(scenario, width, `In-context panel is ${panelHeight.toFixed(1)}px high; expected ${expectedHeight}px.`);
          const tabs = panel.locator('[role="tab"]:visible');
          const labels = await tabs.allTextContents();
          if (labels.join("|") !== "Activity|Chat|Resolution rules") fail(scenario, width, `expected Activity|Chat|Resolution rules tab order, found ${labels.join("|") || "none"}.`);
          for (let index = 1; index < 3; index += 1) {
            await tabs.nth(index).click();
            const switchedHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
            if (Math.abs(switchedHeight - panelHeight) > .5) fail(scenario, width, `${labels[index]} changed the outer panel height.`);
          }
          const placementOrder = await detail.evaluate((node) => {
            const social = node.querySelector(".marketSocialPlacement--desktop");
            const related = node.querySelector(".relatedMarkets");
            if (!social || !related) return "missing";
            return social.compareDocumentPosition(related) & Node.DOCUMENT_POSITION_FOLLOWING ? "before" : "after";
          });
          if (placementOrder !== "before") fail(scenario, width, "community panel does not precede related markets in the main column.");
        }
      } else {
        if (await detail.locator(".marketSocialPanel:visible").count()) fail(scenario, width, "phone In-context layout rendered the desktop/tablet panel shell.");
        const sectionTabs = detail.locator(".marketEventSectionTabs:visible [role=tab]");
        const labels = (await sectionTabs.allTextContents()).map((label) => label.replace(/\d+$/, "").trim());
        const expectedLabels = scenario.market === "Mention"
          ? "Mentions|Info|Chat|Activity"
          : scenario.kind === "entry-panel"
            ? "My entries|Info|Chat|Activity"
            : "Info|Chat|Activity";
        if (labels.join("|") !== expectedLabels) fail(scenario, width, `expected phone sections ${expectedLabels}, found ${labels.join("|") || "none"}.`);
        const tabHeights = await sectionTabs.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
        if (tabHeights.some((height) => height + .01 < 44) || Math.max(...tabHeights) - Math.min(...tabHeights) > .5) fail(scenario, width, `phone section tabs must be equal 44px targets; found ${tabHeights.map((height) => height.toFixed(1)).join(", ")}.`);
        const chatTab = detail.getByRole("tab", { name: "Chat", exact: true });
        if (!await chatTab.count()) fail(scenario, width, "phone Chat destination is absent.");
        else {
          await chatTab.click();
          if (!await detail.locator('.marketEventSection[data-section="chat"] .eventChat:visible').count()) fail(scenario, width, "phone Chat section did not render the shared EventChat content.");
        }
        const activityTab = detail.getByRole("tab", { name: "Activity", exact: true });
        if (!await activityTab.count()) fail(scenario, width, "phone Activity destination is absent despite qualifying public entries.");
        else {
          await activityTab.click();
          const activitySection = detail.locator('.marketEventSection[data-section="activity"]:visible');
          if (!await activitySection.locator(".marketPredictionActivity:visible").count()) fail(scenario, width, "phone Activity section did not render the shared activity content.");
          if (await activitySection.locator('[role="tablist"]').count()) fail(scenario, width, "phone Activity contains a nested support tablist.");
        }
      }

      if (scenario.id === "P13-CULTURE-LIVE-01") {
        if (!await detail.locator(".detailLiveStatus--metadata:visible").count()) fail(scenario, width, "Culture Live status is not inline with market metadata.");
        if (await detail.locator(".contractRows:visible").count()) fail(scenario, width, "Culture Live still renders the outcome region.");
        if (await page.locator(".tradeTicket:visible").count()) fail(scenario, width, "Culture Live still renders a Slip.");
        if ((await detail.locator(".marketEventSectionTabs:visible [role=tab]").allTextContents()).includes("Picks")) fail(scenario, width, "Culture Live still exposes the mobile Picks destination.");
        if (await detail.locator(".contractRow .universalAccordion").count()) fail(scenario, width, "Culture Live rendered an accordion beneath an outcome row.");
      }

      if (scenario.id === "P13-MENTION-LIVE-01") {
        if (!await detail.locator(".mentionLiveAudio:visible").count()) fail(scenario, width, "Mention Live audio is absent.");
        if (!await detail.locator(".contractRow--mentionLive").count()) fail(scenario, width, "Mention Live phrase evidence is absent.");
        if (await detail.locator(".contractAction:visible").count()) fail(scenario, width, "Mention Live still renders selection controls.");
        if (await detail.locator(".contractRow--mentionLive .universalAccordion").count()) fail(scenario, width, "Mention Live rendered an accordion beneath a phrase row.");
      }

      if (scenario.id === "P13-CULTURE-LIVE-01" || scenario.id === "P13-MENTION-LIVE-01") {
        if (width >= 721) {
          const rulesTab = detail.getByRole("tab", { name: "Resolution rules", exact: true });
          if (await rulesTab.count()) await rulesTab.click();
        } else {
          const infoTab = detail.getByRole("tab", { name: "Info", exact: true });
          if (await infoTab.count()) await infoTab.click();
        }
        const grouped = detail.locator(".marketResolutionAccordions:visible .marketResolutionAccordion");
        if (!await grouped.count()) fail(scenario, width, "the complete grouped market-rules set did not persist in Resolution rules / Info for the live lifecycle.");
        if (width <= 720) {
          const mobileRules = detail.locator(".marketInfoPlacement--mobile .rulesSection--marketAccordions:visible").first();
          const mobilePresentation = await mobileRules.evaluate((node) => {
            const sectionStyle = getComputedStyle(node);
            const contentStyle = getComputedStyle(node.querySelector(".rulesContent--marketAccordions"));
            return {
              background: sectionStyle.backgroundColor,
              radius: sectionStyle.borderRadius,
              overflow: sectionStyle.overflow,
              padding: [contentStyle.paddingTop, contentStyle.paddingRight, contentStyle.paddingBottom, contentStyle.paddingLeft],
            };
          });
          if (mobilePresentation.background !== "rgba(0, 0, 0, 0)" || mobilePresentation.radius !== "0px" || mobilePresentation.overflow !== "visible" || mobilePresentation.padding.some((value) => value !== "0px")) fail(scenario, width, "mobile Info nested the market accordions inside a second padded rules container.");
        }
      }

      if (scenario.id === "P13-NO-ENTRY-WIDTH-01" && width >= 721) {
        const layout = page.locator(".detailLayout:visible").first();
        if (!await layout.evaluate((node) => node.classList.contains("detailLayout--singleColumn"))) fail(scenario, width, "no-entry Live layout did not expand to one column.");
        if (await layout.locator(":scope > .detailTradeRail:visible").count()) fail(scenario, width, "no-entry Live layout retained an empty right rail.");
      }

      if (scenario.id === "P13-CULTURE-ENTRY-01") {
        if (width <= 720) {
          const entriesTab = detail.getByRole("tab", { name: /^My entries/ });
          if (!await entriesTab.count()) fail(scenario, width, "entry-present phone layout has no My entries destination.");
          else await entriesTab.click();
        }
        const entryPanel = page.locator('.entriesPanel[data-entry-domain="culture"]:visible').first();
        if (!await entryPanel.count()) fail(scenario, width, "Culture entry panel is absent.");
        else {
          if (await entryPanel.locator(".entryCard__legs").count()) fail(scenario, width, "single Culture entry repeats its selection as a leg list.");
          if (!await entryPanel.locator(".entryCard__statLine strong").count()) fail(scenario, width, "single Culture entry does not show its multiplier.");
          if (!await entryPanel.locator(".entryCard__payout").count() || !/→/.test(await entryPanel.locator(".entryCard__payout").innerText())) fail(scenario, width, "single Culture entry does not show stake-to-payout anatomy.");
        }
        if (width > 900) {
          const layout = page.locator(".detailLayout:visible").first();
          if (await layout.evaluate((node) => node.classList.contains("detailLayout--singleColumn"))) fail(scenario, width, "entry-present Live layout incorrectly collapsed to one column.");
          if (!await layout.locator(":scope > .detailTradeRail:visible").count()) fail(scenario, width, "entry-present Live layout lost its right rail.");
        } else if (width >= 721 && await page.locator(".detailTradeRail:visible").count()) {
          fail(scenario, width, "tablet entry layout retained the narrow desktop right rail instead of stacking My entries in the main flow.");
        }
      }
    }

    if (scenario.kind === "comment-chip") {
      const chips = page.locator(".commentPickChipSpec .eventChatPosition:visible");
      if (await chips.count() < 4) fail(scenario, width, "fit, combo, overflow, and long-combo chip examples did not render.");
      for (const chip of await chips.all()) {
        const geometry = await chip.evaluate((node) => {
          const style = getComputedStyle(node);
          const prefix = node.querySelector("b");
          const statement = node.querySelector(".eventChatPosition__viewport");
          const probe = document.createElement("span");
          probe.style.color = "var(--color-text-secondary)";
          document.body.append(probe);
          const neutralColor = getComputedStyle(probe).color;
          probe.remove();
          return { height: node.getBoundingClientRect().height, left: style.paddingLeft, right: style.paddingRight, flex: style.flex, name: node.getAttribute("aria-label"), title: node.getAttribute("title"), prefixColor: prefix ? getComputedStyle(prefix).color : "", statementColor: statement ? getComputedStyle(statement).color : "", neutralColor };
        });
        if (Math.abs(geometry.height - 24) > .5 || geometry.left !== "10px" || geometry.right !== "10px") fail(scenario, width, `chip geometry is ${geometry.height.toFixed(1)}px with ${geometry.left}/${geometry.right} padding.`);
        if (!geometry.name || !/^(Yes|No) position on /.test(geometry.name)) fail(scenario, width, "chip does not expose the complete side and statement as its accessible name.");
        if (geometry.title) fail(scenario, width, "chip uses a browser title tooltip.");
        if (geometry.prefixColor !== geometry.statementColor) fail(scenario, width, `all chip text must use the same direction color token; found ${geometry.prefixColor}/${geometry.statementColor}.`);
        if (geometry.prefixColor === geometry.neutralColor) fail(scenario, width, `chip text resolved to the neutral token ${geometry.neutralColor} instead of its direction token.`);
        if (!geometry.flex.startsWith("0 1")) fail(scenario, width, `chip must remain shrinkable at flex: 0 1 auto; found ${geometry.flex}.`);
      }
      const overflow = page.locator(".eventChatPosition--overflowing:visible").first();
      const combo = page.locator(".commentPickChipSpec .eventChatPosition__additional", { hasText: "+2" });
      if (!await combo.count()) fail(scenario, width, "the explicit +2 combo chip fixture did not render.");
      if (!await overflow.count()) fail(scenario, width, "long chip was not classified from measured overflow.");
      else {
        await overflow.hover();
        const animation = await overflow.locator(".eventChatPosition__ticker").evaluate((node) => getComputedStyle(node).animationName);
        if (animation === "none") fail(scenario, width, "normal-motion overflow chip does not animate on hover.");
        await page.emulateMedia({ reducedMotion: "reduce" });
        const reducedAnimation = await overflow.locator(".eventChatPosition__ticker").evaluate((node) => getComputedStyle(node).animationName);
        if (reducedAnimation !== "none") fail(scenario, width, "reduced-motion overflow chip still animates.");
      }
    }
    await page.close();
  }
}

await browser.close();
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log(`Phase 13 rendered contract passes ${manifest.scenarios.length} canonical scenarios at ${manifest.requiredWidths.join(", ")}px.`);
