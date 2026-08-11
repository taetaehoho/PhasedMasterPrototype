/* Shared rendering for the Longshot Leaderboard prototype.
   Figma FNhmRKYix4o0qZX4PPQafw — see ../EXTRACTION.md */

(function () {
  "use strict";

  var NAV_LINKS = [
    { label: "Home", href: "index.html" },
    { label: "Contests", href: null },
    { label: "Markets", href: null },
    { label: "Portfolio", href: null },
    { label: "Leaderboard", href: "leaderboard.html" },
    { label: "Refer & Earn", href: null },
    { label: "Docs", href: null }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Avatar — Figma component 2700:3511: gradient fill + centered initial. */
  function avatar(initial, withDot) {
    return (
      '<span class="avatar avatar--36">' +
      '<img class="avatar__bg" src="assets/img/avatar-gradient.png" alt="">' +
      '<span class="avatar__initial">' + esc(initial) + "</span>" +
      (withDot ? '<img class="avatar__dot" src="assets/img/notification-dot.svg" alt="">' : "") +
      "</span>"
    );
  }

  /* Top nav — Figma 6027:6586 */
  function renderNav(activeLabel) {
    var links = NAV_LINKS.map(function (l) {
      var cls = "nav__link" + (l.label === activeLabel ? " is-active" : "");
      var attrs = 'class="' + cls + '"' + (l.label === activeLabel ? ' aria-current="page"' : "");
      return l.href
        ? '<a href="' + l.href + '" ' + attrs + ">" + esc(l.label) + "</a>"
        : '<a href="#" ' + attrs + ">" + esc(l.label) + "</a>";
    }).join("");

    return (
      '<nav class="nav" aria-label="Primary">' +
      '<div class="nav__left">' +
      '<a href="index.html" aria-label="Longshot home">' +
      '<img class="nav__logo" src="assets/img/longshot-logo.svg" alt="Longshot">' +
      "</a>" +
      '<div class="nav__links">' + links + "</div>" +
      "</div>" +
      '<div class="nav__right">' +
      '<span class="nav__balance num">$0.00</span>' +
      '<button class="btn-primary" type="button">' +
      '<span class="btn-primary__icon icon"></span>Add funds' +
      "</button>" +
      avatar("A", true) +
      // Mobile only — Figma 6005:4477 right group: balance, avatar, List 32.
      // No "Add funds" button on the 393 frame.
      '<button class="nav__menu" type="button" aria-label="Open menu">' +
      '<span class="nav__menu-icon icon"></span></button>' +
      "</div>" +
      "</nav>"
    );
  }

  /* Page header — Figma 6027:6508 (Weekly, brand) / 6027:6692 (Daily) */
  function renderHeader(ds) {
    var title = ds.mobileTitle
      ? '<span class="lb-title-copy lb-title-copy--desktop">' + esc(ds.title) + '</span>' +
        '<span class="lb-title-copy lb-title-copy--mobile">' + esc(ds.mobileTitle) + '</span>'
      : esc(ds.title);

    return (
      '<header class="lb-header' + (ds.brandHeader ? " lb-header--brand" : "") + (ds.subtitle ? " lb-header--has-subtitle" : "") + '">' +
      '<div class="lb-header__copy">' +
      '<h1 class="lb-header__title num">' + title + "</h1>" +
      (ds.subtitle
        ? '<p class="lb-header__subtitle num">' +
          (ds.subtitleMobile
            ? '<span class="lb-header__subtitle-desktop">' + esc(ds.subtitle) + "</span>" +
              '<span class="lb-header__subtitle-mobile">' + esc(ds.subtitleMobile) + "</span>"
            : esc(ds.subtitle)) +
          "</p>"
        : "") +
      "</div>" +
      '<div class="lb-header__timers">' +
      // NOT .num — Figma applies lnum/tnum to the Steradian title/subtitle and the
      // row cells, but NOT to the Inter timer nodes (6027:6517 / 6027:6519 carry no
      // fontFeatureSettings). Tabular digits are wider, which measured +4.2% / +3.0%
      // against the source before this was corrected.
      '<div class="lb-timer">' +
      '<span class="lb-timer__icon icon"></span>' +
      "<span>" + esc(ds.timer) + "</span>" +
      "</div>" +
      '<div class="lb-timer lb-timer--note"><span>' + esc(ds.timerNote) + "</span></div>" +
      "</div>" +
      "</header>"
    );
  }

  /* Column headers — right block, cells 120 / gap 48 */
  function renderCols(ds) {
    return (
      '<div class="lb-cols" aria-hidden="true">' +
      ds.columns.map(function (c) {
        return '<span class="lb-cols__cell">' + esc(c) + "</span>";
      }).join("") +
      "</div>"
    );
  }

  /* State filter — Figma 6027:7086. Selected = surface + Trophy; the
     label does NOT mute (see EXTRACTION.md). */
  function renderFilter(F, activeId) {
    var pills = F.order.map(function (id) {
      var ds = F[id];
      var sel = id === activeId;
      return (
        '<button class="pill' + (sel ? " is-selected" : "") + '" type="button" role="tab"' +
        ' id="tab-' + id + '" aria-controls="panel-' + id + '"' +
        ' aria-selected="' + sel + '" tabindex="' + (sel ? "0" : "-1") + '"' +
        ' data-lb-tab="' + id + '">' +
        // Trophy is a PERMANENT marker on the Weekly pill (the prize contest),
        // NOT a selection indicator. Verified: on the Daily page (6027:6708) the
        // Daily pill carries the selected bg while the Weekly pill still shows
        // the Trophy with no bg. Selection = background only.
        (ds.trophy ? '<span class="pill__icon icon"></span>' : "") +
        "<span>" + esc(ds.label) + "</span>" +
        "</button>"
      );
    }).join("");

    return '<div class="state-filter" role="tablist" aria-label="Leaderboard period">' + pills + "</div>";
  }

  function renderRow(r, ds) {
    // Combo rows carry a generic `cells` array; PnL rows use their named
    // fields. Either way, slice to the dataset's column count.
    var cells = (r.cells || [r.entryCount, r.pnl, r.payout]).slice(0, ds.columns.length);

    var cellHtml = cells.map(function (v, i) {
      // Last cell below the cut (projected payout / projected prize): show
      // unavailable as a dash while preserving the column slot.
      var emptyPayout = r.belowCut && i === cells.length - 1 && v == null;
      return (
        '<span class="lb-row__cell num' + (emptyPayout ? " is-empty-payout" : "") + '">' +
        esc(emptyPayout ? "-" : (v == null ? "" : v)) +
        "</span>"
      );
    }).join("");

    return (
      '<div class="lb-row' + (r.belowCut ? " lb-row--below-cut" : "") + '" tabindex="0">' +
      '<div class="lb-row__left">' +
      '<span class="lb-row__rank num">' + esc(r.rank) + "</span>" +
      '<div class="lb-row__identity">' +
      avatar(r.initial, false) +
      '<span class="lb-row__name num">' + esc(r.name) + "</span>" +
      (r.chip ? '<span class="chip">' + esc(r.chip) + "</span>" : "") +
      "</div>" +
      "</div>" +
      '<div class="lb-row__right">' + cellHtml + "</div>" +
      "</div>"
    );
  }

  /* Rows, with dividers between. Figma: row 40, gap 24, divider, gap 24. */
  function renderRowGroup(rows, ds, extraClass) {
    var html = rows.map(function (r) { return renderRow(r, ds); }).join('<hr class="lb-divider">');
    return '<div class="lb-rows' + (extraClass ? " " + extraClass : "") + '">' + html + "</div>";
  }

  /* "Join the leaderboard" bar — Figma Frame 469 (6027:7361), Daily only.
     NOTE the button surface: this node binds `action/secondary/bg` = #f5f7fa
     (LIGHT) with `action/secondary/text` = #0c0c0e. That is a DIFFERENT Figma
     variable from `color/action/secondary/bg` = #202228 used by the filter pill.
     Two similarly-named variables, two values — do not conflate them. */
  function renderJoinBar(j) {
    return (
      '<div class="join">' +
      '<div class="join__card">' +
      '<span class="join__icon icon"></span>' +
      '<div class="join__text">' +
      '<p class="join__title num">' + esc(j.title) + "</p>" +
      '<p class="join__body">' + esc(j.body) + "</p>" +
      "</div>" +
      '<button class="btn-secondary" type="button">' + esc(j.cta) +
      '<span class="btn-secondary__icon icon"></span></button>' +
      "</div></div>"
    );
  }

  /* One contest variant: header + toolbar (state filter + optional contest tabs
     + column headers) + rows + payout cut + join bar. `contestTabs` (Both mode,
     Weekly only) sits in the toolbar right of the Daily/Weekly/Monthly filter. */
  function renderVariantBody(ds, contestTabs) {
    var cut = ds.payoutCutAfter;
    var body;

    if (cut && ds.rows.length > cut) {
      body =
        renderRowGroup(ds.rows.slice(0, cut), ds) +
        '<div class="lb-payout-cut"><span class="lb-payout-cut__label">' +
        esc(ds.payoutCutLabel) + "</span></div>" +
        renderRowGroup(ds.rows.slice(cut), ds, "lb-rows--after-cut");
    } else {
      body = renderRowGroup(ds.rows, ds);
    }
    if (ds.joinBar) body += renderJoinBar(ds.joinBar);

    return (
      renderHeader(ds) +
      '<div class="lb-toolbar' + (contestTabs ? " lb-toolbar--has-contest" : "") + '">' +
      "__FILTER__" +
      (contestTabs || "") +
      '<div class="lb-toolbar__spacer"></div>' +
      renderCols(ds) +
      "</div>" +
      body
    );
  }

  /* `ds` is already the selected contest's dataset; `contestTabs` is the
     PnL|Combo switcher (Both mode, Weekly), rendered inside the toolbar. */
  function renderPanel(ds, activeId, contestTabs) {
    return (
      '<section class="lb-panel" id="panel-' + ds.id + '" role="tabpanel"' +
      ' aria-labelledby="tab-' + ds.id + '">' +
      renderVariantBody(ds, contestTabs) +
      "</section>"
    );
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function filterIndicatorMetrics(root, id) {
    var filter = root.querySelector(".state-filter");
    if (!filter) return null;
    var tab = filter.querySelector('[data-lb-tab="' + id + '"]');
    if (!tab) return null;
    return { x: tab.offsetLeft, width: tab.offsetWidth };
  }

  function setFilterIndicator(root, id, previousMetrics, animate) {
    var filter = root.querySelector(".state-filter");
    if (!filter) return;

    var next = filterIndicatorMetrics(root, id);
    if (!next) return;

    if (animate && previousMetrics) {
      // Commit prev with motion off, re-enable motion, then set the final
      // position synchronously — animates without depending on rAF firing.
      filter.classList.add("state-filter--no-motion");
      filter.style.setProperty("--lb-filter-indicator-x", previousMetrics.x + "px");
      filter.style.setProperty("--lb-filter-indicator-width", previousMetrics.width + "px");
      filter.offsetWidth;
      filter.classList.remove("state-filter--no-motion");
      filter.offsetWidth;
    } else {
      filter.classList.add("state-filter--no-motion");
    }

    filter.style.setProperty("--lb-filter-indicator-x", next.x + "px");
    filter.style.setProperty("--lb-filter-indicator-width", next.width + "px");

    if (!(animate && previousMetrics)) {
      filter.offsetWidth;
      filter.classList.remove("state-filter--no-motion");
    }
  }

  /* Contest-tab (PnL|Combo) sliding indicator — same "moving selected
     background" motion contract as the state filter (INTERACTION_STATES.md:
     segmented control). `root` is any container holding a `.contest-tabs`. */
  function contestIndicatorMetrics(root) {
    var tabs = root.querySelector(".contest-tabs");
    if (!tabs) return null;
    var active = tabs.querySelector(".contest-tab.is-active");
    if (!active) return null;
    return { x: active.offsetLeft, width: active.offsetWidth };
  }

  function setContestIndicator(root, previousMetrics, animate) {
    var tabs = root.querySelector(".contest-tabs");
    if (!tabs) return;
    var next = contestIndicatorMetrics(root);
    if (!next) return;

    if (animate && previousMetrics) {
      // Commit the previous position with motion off, then re-enable motion and
      // set the final position synchronously — the committed prev is the
      // transition's start, so it animates without depending on rAF firing.
      tabs.classList.add("contest-tabs--no-motion");
      tabs.style.setProperty("--lb-ctab-indicator-x", previousMetrics.x + "px");
      tabs.style.setProperty("--lb-ctab-indicator-width", previousMetrics.width + "px");
      tabs.offsetWidth; // commit prev with no transition
      tabs.classList.remove("contest-tabs--no-motion");
      tabs.offsetWidth; // commit the transition-enabled state
    } else {
      tabs.classList.add("contest-tabs--no-motion");
    }

    tabs.style.setProperty("--lb-ctab-indicator-x", next.x + "px");
    tabs.style.setProperty("--lb-ctab-indicator-width", next.width + "px");

    if (!(animate && previousMetrics)) {
      tabs.offsetWidth;
      tabs.classList.remove("contest-tabs--no-motion");
    }
  }

  function applyTableRevealStagger(panel) {
    if (!panel) return;

    var delay = 0;
    var toolbar = panel.querySelector(".lb-toolbar");
    if (toolbar) toolbar.style.animationDelay = delay + "ms";

    delay = 28;
    panel.querySelectorAll(".lb-row, .lb-divider, .lb-payout-cut").forEach(function (el) {
      if (el.classList.contains("lb-row")) {
        el.querySelectorAll(".lb-row__identity, .lb-row__right").forEach(function (part) {
          part.style.animationDelay = delay + "ms";
        });
        delay += 28;
      } else if (el.classList.contains("lb-payout-cut")) {
        el.style.animationDelay = delay + "ms";
        delay += 28;
      }
    });
  }

  function headerCopyRect(root) {
    var copy = root.querySelector(".lb-header__copy");
    return copy ? copy.getBoundingClientRect() : null;
  }

  function animateHeaderCopy(root, previousRect) {
    var copy = root.querySelector(".lb-header__copy");
    if (!copy || !previousRect) return;

    var nextRect = copy.getBoundingClientRect();
    var deltaY = previousRect.top - nextRect.top;
    if (Math.abs(deltaY) < 1) return;

    copy.style.setProperty("--lb-header-copy-y", deltaY + "px");
    copy.classList.add("lb-header__copy--morph");
    copy.addEventListener("animationend", function cleanup() {
      copy.classList.remove("lb-header__copy--morph");
      copy.style.removeProperty("--lb-header-copy-y");
    }, { once: true });
  }

  /* One state owner: selected label, aria-selected, indicator (surface +
     Trophy), tabindex and visible panel all update together.
     INTERACTION_STATES.md, Tabs/Navigation contract. */
  function mount(root, F, initialId) {
    var activeId = initialId;
    var switching = false;
    // Both mode only: which contest the Weekly panel is showing (PnL/Combo).
    var contestType = "pnl";

    // Only the active panel is rendered. Rendering all three and hiding two
    // would duplicate every tab id (3 tablists, 9 buttons) and break focus:
    // querySelector would return the copy inside a display:none panel.
    // animate=false on first paint so the resting layout is measured clean.
    function paint(activeId, animate, previousHeaderCopyRect, previousFilterMetrics, previousContestMetrics) {
      // "Both" mode: the PnL|Combo toggle sits right of the Daily/Weekly/Monthly
      // filter on EVERY period, and each period has its own Combo set.
      var bothMode = !!F.weeklyExtra;
      var comboDs = F[activeId + "Extra"];
      var ds = bothMode && contestType === "combo" && comboDs ? comboDs : F[activeId];
      var contestTabs = bothMode ? contestTabsHTML(contestType) : null;

      // Figma hand-places the footer per frame, so the content->footer gap is a
      // per-state value, not a constant. See fixtures.js.
      if (ds.footerGap != null) {
        document.documentElement.style.setProperty("--lb-footer-gap", ds.footerGap + "px");
      }
      root.innerHTML = renderPanel(ds, activeId, contestTabs)
        .replace("__FILTER__", renderFilter(F, activeId));
      setFilterIndicator(root, activeId, previousFilterMetrics, animate && !reducedMotion());
      setContestIndicator(root, previousContestMetrics, animate && !reducedMotion());
      if (animate) {
        var live = root.querySelector(".lb-panel");
        if (live) {
          live.classList.add("lb-panel--table-reveal");
          applyTableRevealStagger(live);
        }
        animateHeaderCopy(root, previousHeaderCopyRect);
      }
    }

    paint(initialId, false);

    root.addEventListener("click", function (e) {
      // Contest-type tab (Both mode, Weekly): swap PnL <-> Combo. Slides the
      // selected background and reveals the new table top-to-bottom, matching
      // the state-filter motion contract.
      var ctab = e.target.closest("[data-ctab]");
      if (ctab) {
        var v = ctab.getAttribute("data-ctab");
        if (v === contestType) return;
        if (reducedMotion()) { contestType = v; paint(activeId, false); return; }
        var prevContest = contestIndicatorMetrics(root);
        var prevHeader = headerCopyRect(root);
        var prevFilter = filterIndicatorMetrics(root, activeId);
        contestType = v;
        paint(activeId, true, prevHeader, prevFilter, prevContest);
        return;
      }
      var btn = e.target.closest("[data-lb-tab]");
      if (!btn) return;
      select(btn.getAttribute("data-lb-tab"));
    });

    // Keyboard: arrow keys move between tabs, per the tabs contract.
    root.addEventListener("keydown", function (e) {
      var btn = e.target.closest("[data-lb-tab]");
      if (!btn) return;
      var i = F.order.indexOf(btn.getAttribute("data-lb-tab"));
      var next = null;
      if (e.key === "ArrowRight") next = F.order[(i + 1) % F.order.length];
      if (e.key === "ArrowLeft") next = F.order[(i - 1 + F.order.length) % F.order.length];
      if (e.key === "Home") next = F.order[0];
      if (e.key === "End") next = F.order[F.order.length - 1];
      if (!next) return;
      e.preventDefault();
      select(next, true);
    });

    function select(id, focus) {
      if (!F[id] || id === activeId || switching) return;
      if (reducedMotion()) {
        activeId = id;
        paint(id, false);
        history.replaceState(null, "", "#" + id);
        if (focus) {
          var reducedTarget = root.querySelector('[data-lb-tab="' + id + '"]');
          if (reducedTarget) reducedTarget.focus();
        }
        return;
      }

      switching = true;
      var previousHeaderCopyRect = headerCopyRect(root);
      var previousFilterMetrics = filterIndicatorMetrics(root, activeId);

      activeId = id;
      paint(id, true, previousHeaderCopyRect, previousFilterMetrics);
      if (focus) {
        var t = root.querySelector('[data-lb-tab="' + id + '"]');
        if (t) t.focus();
      }

      history.replaceState(null, "", "#" + id);

      setTimeout(function () {
        switching = false;
      }, 240);
    }

    window.addEventListener("resize", function () {
      setFilterIndicator(root, activeId, null, false);
      // The contest tabs stretch to fill the toolbar row, so their width tracks
      // the viewport — re-snap or the indicator keeps its mount-time size.
      setContestIndicator(root, null, false);
    });

    return { select: select };
  }

  /* Home preview table — Figma 6001:2832. First N rows of a dataset, no page
     header. Reuses the verified row components and each row's real (descending)
     values — it is a teaser of the actual leaderboard. The identity chip (e.g.
     "You") is stripped so the preview reads as a clean top-N list. */
  function renderPreviewTable(ds, limit) {
    var slim = {};
    for (var k in ds) slim[k] = ds[k];
    slim.rows = ds.rows.slice(0, limit).map(function (r) {
      var previewRow = {};
      for (var key in r) previewRow[key] = r[key];
      if (r.cells) previewRow.cells = r.cells.slice();
      previewRow.chip = "";
      return previewRow;
    });
    slim.payoutCutAfter = null;   // preview is above the cut

    // No state filter on Home — Figma 6001:2832 renders only a header row,
    // and shows a visible "Rank" label that the Leaderboard page omits.
    return (
      '<div class="lb-toolbar lb-toolbar--preview">' +
      '<span class="lb-cols__cell lb-cols__cell--rank">Rank</span>' +
      '<div class="lb-toolbar__spacer"></div>' + renderCols(slim) + "</div>" +
      renderRowGroup(slim.rows, slim).replace(/ tabindex="0"/g, "")
    );
  }

  function mountPreview(root, ds, limit) {
    root.innerHTML = renderPreviewTable(ds, limit);
  }

  /* Home preview subtitle. Desktop and mobile carry different copy (one shown per
     breakpoint). The mobile lines are kept short enough to sit on ONE line at
     393 — both variants, so the card doesn't change height when the PnL|Combo
     tab is switched. */
  function previewSubtitleHTML(variant) {
    var sub = variant === "combo"
      ? '<span class="home-lb__subtitle-desktop">Land a winning combo. The 10 highest multipliers share an additional $5,000.</span>' +
        '<span class="home-lb__subtitle-mobile">Top 10 multipliers split an extra $5,000</span>'
      : '<span class="home-lb__subtitle-desktop">Top 10 prediction market PnL split an additional $5,000</span>' +
        '<span class="home-lb__subtitle-mobile">Top 10 weekly PnLs split an extra $5,000</span>';
    return '<p class="home-lb__subtitle">' + sub + "</p>";
  }

  /* Home preview head (title + subtitle + "Full leaderboard" link). `asLink`
     makes the "Full leaderboard" affordance a real <a> — used by the tabbed
     Both card, where the whole card is NOT a link (so the tabs stay clickable).
     `tabsHTML`, when present (Both mode), sits left of the link in the head. */
  function previewHeadHTML(variant, asLink, tabsHTML) {
    var link = asLink
      ? '<a class="home-lb__link" href="leaderboard.html#weekly"><span>Full leaderboard</span><span class="link-arrow icon"></span></a>'
      : '<span class="home-lb__link"><span>Full leaderboard</span><span class="link-arrow icon"></span></span>';
    // Tabbed head: titles + tabs + link are direct children so flex-wrap can drop
    // the tabs to their own full-width row on mobile while the link/arrow stays up
    // in the head. Single-mode head is just titles + link.
    return (
      '<div class="home-lb__head' + (tabsHTML ? " home-lb__head--tabbed" : "") + '">' +
      '<div class="home-lb__titles">' +
      '<p class="home-lb__title"><span class="home-lb__title-desktop">Weekly leaderboard contest</span>' +
      '<span class="home-lb__title-mobile">Leaderboard contest</span></p>' +
      previewSubtitleHTML(variant) + "</div>" +
      (tabsHTML || "") + link + "</div>"
    );
  }

  /* Contest-type tab switcher (PnL | Combo) — shown only in "Both" mode.
     Shared by the Home preview and the Leaderboard Weekly panel. */
  function contestTabsHTML(active) {
    return (
      '<div class="contest-tabs" role="tablist" aria-label="Contest type">' +
      ["pnl", "combo"].map(function (v) {
        var on = v === active;
        // Two labels: the short one everywhere, the long one on the Home card's
        // full-width mobile tabs (the leaderboard toolbar has no room for it).
        var shortLabel = v === "pnl" ? "PnL" : "Combo";
        var longLabel = v === "pnl" ? "Highest weekly PnL" : "Highest weekly combo";
        return '<button type="button" class="contest-tab' + (on ? " is-active" : "") +
          '" data-ctab="' + v + '" role="tab" aria-selected="' + on + '">' +
          '<span class="contest-tab__short">' + shortLabel + "</span>" +
          '<span class="contest-tab__long">' + longLabel + "</span>" +
          "</button>";
      }).join("") +
      "</div>"
    );
  }

  /* A complete single Home preview card (whole card is a link). */
  function previewBlockHTML(variant, ds, limit) {
    return (
      '<a class="home-lb" href="leaderboard.html#weekly" aria-label="Open the full weekly leaderboard">' +
      previewHeadHTML(variant, false) +
      '<div class="home-lb__table">' + renderPreviewTable(ds, limit) + "</div>" +
      "</a>"
    );
  }

  /* Renders the Home leaderboard preview for the active criteria into `host`.
       pnl   -> one PnL card (whole-card link)
       combo -> one Combo card (whole-card link)
       both  -> one card with a PnL|Combo tab that swaps the view in place */
  function mountHomePreview(host, LBF, criteria, limit) {
    var c = criteria === "combo" || criteria === "both" ? criteria : "pnl";
    if (c === "pnl")  { host.innerHTML = previewBlockHTML("pnl", LBF.weekly, limit); return; }
    if (c === "combo") { host.innerHTML = previewBlockHTML("combo", LBF.weeklyCombo, limit); return; }

    // Both: a single tabbed card. Switching slides the selected background and
    // reveals the new table (content transition), per the motion contract.
    var datasets = { pnl: LBF.weekly, combo: LBF.weeklyCombo };
    var active = "pnl";
    function render() {
      // The card is a <div> so the tabs stay independently clickable. A stretched
      // overlay link makes the rest of the card navigate to the leaderboard (the
      // tabs are raised above it in CSS). The visual arrow is decorative here —
      // the overlay is the real link — so it is rendered as a <span>.
      host.innerHTML =
        '<div class="home-lb home-lb--tabbed">' +
        '<a class="home-lb__headlink" href="leaderboard.html#weekly" aria-label="View the full weekly leaderboard"></a>' +
        previewHeadHTML(active, false, contestTabsHTML(active)) +
        '<div class="home-lb__table">' + renderPreviewTable(datasets[active], limit) + "</div>" +
        "</div>";
    }
    render();
    setContestIndicator(host, null, false);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setContestIndicator(host, null, false); });
    }
    // The tabs are full-width on mobile, so their width tracks the viewport.
    // Re-snap the indicator on resize or it stays at its mount-time width.
    window.addEventListener("resize", function () {
      setContestIndicator(host, null, false);
    });
    host.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ctab]");
      if (!b) return;
      e.preventDefault();
      var v = b.getAttribute("data-ctab");
      if (v === active) return;
      var reduce = reducedMotion();
      var prev = reduce ? null : contestIndicatorMetrics(host);
      active = v;
      render();
      setContestIndicator(host, prev, !reduce);
      if (!reduce) {
        var table = host.querySelector(".home-lb__table");
        if (table) table.classList.add("home-lb__table--reveal");
      }
    });
  }

  /* ---------------------------------------------------------------
     Prototype criteria toggle (PnL / Combo / Both). Utilitarian dev
     control — NOT product UI. Persists via URL ?criteria= and localStorage;
     auto-hidden when the page is embedded (e.g. the qa/ overlay iframe) so it
     never pollutes pixel QA. Changing it reloads with the new criteria. */
  var CRITERIA = ["pnl", "combo", "both"];
  var CRITERIA_LABEL = { pnl: "PnL", combo: "Combo", both: "Both" };

  function getCriteria() {
    var url = new URLSearchParams(location.search).get("criteria");
    if (CRITERIA.indexOf(url) !== -1) {
      try { localStorage.setItem("lb-criteria", url); } catch (e) {}
      return url;
    }
    var stored;
    try { stored = localStorage.getItem("lb-criteria"); } catch (e) {}
    return CRITERIA.indexOf(stored) !== -1 ? stored : "pnl";
  }

  function setCriteria(c) {
    try { localStorage.setItem("lb-criteria", c); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set("criteria", c);
    location.href = u.toString();
  }

  function mountCriteriaControl() {
    // Hide inside an iframe (qa/ overlay embeds the pages) so QA stays clean.
    if (window.self !== window.top) return;
    if (document.querySelector(".proto-criteria")) return;
    var current = getCriteria();
    var el = document.createElement("div");
    el.className = "proto-criteria";
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Prototype: contest scoring");
    el.innerHTML =
      '<span class="proto-criteria__label">Contest</span>' +
      CRITERIA.map(function (c) {
        return '<button type="button" class="proto-criteria__btn' +
          (c === current ? " is-active" : "") + '" data-criteria="' + c + '"' +
          (c === current ? ' aria-pressed="true"' : ' aria-pressed="false"') +
          ">" + CRITERIA_LABEL[c] + "</button>";
      }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-criteria]");
      if (!b) return;
      var c = b.getAttribute("data-criteria");
      if (c !== current) setCriteria(c);
    });
    document.body.appendChild(el);
  }


  /* Footer — Figma "Navigation / Footer" 6027:6585 (desktop) / 6005:5495 (mobile).
     All labels verbatim from get_design_context, not layer names.
     Desktop and mobile disagree on two Contests links, so both labels are
     rendered and CSS chooses the frame-appropriate copy. */
  var FOOTER_COLS = [
    { head: "Contests", links: ["Streaks", { desktop: "Daily BTC", mobile: "Daily" }, { desktop: "Outcast", mobile: "Survivor" }] },
    { head: "Markets", links: ["Crypto", "Mentions"] },
    { head: "Platform", links: ["Portfolio", "Leaderboard", "Vault", "Refer & Earn"], mod: "platform" }
  ];

  function renderFooter() {
    var cols = FOOTER_COLS.map(function (c) {
      var links = c.links.map(function (l) {
        var text = typeof l === "string" ? l : l.desktop;
        var referral = text === "Refer & Earn";
        var label = typeof l === "string"
          ? esc(l)
          : '<span class="footer__label-desktop">' + esc(l.desktop) + '</span><span class="footer__label-mobile">' + esc(l.mobile) + "</span>";
        return '<a href="#" class="footer__link' + (referral ? " footer__link--referral" : "") + '">' +
               label + "</a>";
      }).join("");
      return '<div class="footer__col' + (c.mod ? " footer__col--" + c.mod : "") + '">' +
             '<div class="footer__col-head">' + esc(c.head) + "</div>" +
             '<div class="footer__col-links">' + links + "</div>" +
             "</div>";
    }).join("");

    return (
      '<footer class="footer">' +
      '<div class="footer__main">' +
      '<div class="footer__brand">' +
      '<img class="footer__mark" src="assets/img/longshot-mark.svg" alt="">' +
      '<img class="footer__wordmark" src="assets/img/longshot-wordmark-footer.svg" alt="Longshot">' +
      '<p class="footer__tagline">Some shots are worth taking.</p>' +
      '<div class="footer__social">' +
      // social-x-badge.svg is the whole Social/X Badge component: a 40x40 rect
      // rx=8 filled surface/overlay #1a1b20 plus the XLogo glyph (verified the X
      // BRAND mark, not the X close icon — they are distinct assets).
      '<a class="footer__badge" href="#" aria-label="Longshot on X">' +
      '<img src="assets/img/social-x-badge.svg" alt="" width="40" height="40"></a>' +
      '<span class="footer__handle">@longshot</span>' +
      "</div>" +
      "</div>" +
      '<div class="footer__links">' + cols + "</div>" +
      "</div>" +
      '<div class="footer__legal">' +
      '<span class="footer__copy">\u00a9 Longshot 2026. All rights reserved.</span>' +
      '<span class="footer__legal-links">' +
      '<a href="#" class="footer__legal-link">Terms of Service</a>' +
      '<a href="#" class="footer__legal-link">Privacy Policy</a>' +
      "</span>" +
      "</div>" +
      "</footer>"
    );
  }

  window.LB = {
    renderNav: renderNav, renderFooter: renderFooter,
    mount: mount, mountPreview: mountPreview, mountHomePreview: mountHomePreview,
    getCriteria: getCriteria, setCriteria: setCriteria, mountCriteriaControl: mountCriteriaControl,
    avatar: avatar, esc: esc
  };
})();
