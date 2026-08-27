/* ============================================================
   app.js - shared interactive behaviours
   - Streaks survivor rail (contests page)
   - Portfolio Active/Resolved tabs
   The cryptocontest submit -> countdown -> lock flow lives in contest.js.
   ============================================================ */
(function () {
  var ICON = {
    check: '<i class="ph-fill ph-check-fat"></i>',
    gift: '<i class="ph ph-gift"></i>',
    trophy: '<i class="ph ph-trophy"></i>',
    arrow: '<i class="ph-bold ph-arrow-right"></i>'
  };

  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  var mobileRail = window.matchMedia("(max-width: 720px)");

  function renderStreaksRail(el) {
    var done = parseInt(el.dataset.done, 10) || 0;
    var total = parseInt(el.dataset.total, 10) || 25;
    var href = el.dataset.cta || "cryptocontest.html";
    var gifts = [5, 10, 15];
    var frag = document.createDocumentFragment();

    // Mobile (source: streaks-prototype StreaksBannerMobile, phase 1):
    // compact 28px checks, flex empties to the $5 milestone, a 40x28 gift
    // pill, then 3 fading ghost slots behind a right-edge fade. No CTA row -
    // the description line carries the call to action.
    if (mobileRail.matches && done < 5) {
      el.classList.add("streaks-rail--mobile");
      var slots = 4, i, pill;
      for (i = 1; i <= Math.min(done, slots); i++) {
        pill = document.createElement("a");
        pill.href = href;
        pill.className = "streak-pill streak-pill--check streak-pill--sm";
        pill.innerHTML = ICON.check;
        frag.appendChild(pill);
      }
      for (i = done + 1; i <= slots; i++) {
        pill = document.createElement("a");
        pill.href = href;
        pill.className = "streak-pill streak-pill--empty streak-pill--flex-sm";
        frag.appendChild(pill);
      }
      pill = document.createElement("div");
      pill.className = "streak-pill streak-pill--milestone";
      pill.innerHTML = ICON.gift;
      frag.appendChild(pill);
      for (i = 0; i < 3; i++) {
        pill = document.createElement("div");
        pill.className = "streak-pill streak-pill--ghost";
        pill.style.opacity = String(1 - i * 0.2);
        frag.appendChild(pill);
      }
      el.innerHTML = "";
      el.appendChild(frag);
      return;
    }

    el.classList.remove("streaks-rail--mobile");
    for (var i = 1; i <= total; i++) {
      var pill;
      if (i <= done) {
        pill = document.createElement("div");
        pill.className = "streak-pill streak-pill--check";
        pill.innerHTML = ICON.check;
      } else if (i === done + 1) {
        pill = document.createElement("a");
        pill.className = "streak-pill streak-pill--cta";
        pill.href = href;
        pill.innerHTML = "Make your " + ordinal(i) + " pick" + ICON.arrow;
      } else if (i === total) {
        pill = document.createElement("div");
        pill.className = "streak-pill streak-pill--icon";
        pill.innerHTML = ICON.trophy;
      } else if (gifts.indexOf(i) !== -1) {
        pill = document.createElement("div");
        pill.className = "streak-pill streak-pill--icon";
        pill.innerHTML = ICON.gift;
      } else {
        pill = document.createElement("div");
        pill.className = "streak-pill streak-pill--empty";
      }
      frag.appendChild(pill);
    }
    el.innerHTML = "";
    el.appendChild(frag);
  }

  function initTabs(group) {
    var tabs = group.querySelectorAll("[data-tab]");
    var key = group.dataset.tabGroup;
    var isLeaderboard = group.classList.contains("lb-tabs");
    var isPortfolio = key === "portfolio";
    var panels = document.querySelectorAll('[data-tab-panel][data-tab-group="' + key + '"]');

    function moveIndicator(tab) {
      if (!isLeaderboard || !tab) return;
      group.dataset.activeTab = tab.dataset.tab;
    }

    function movePortfolioIndicator(tab) {
      if (!isPortfolio || !tab) return;
      group.dataset.activeTab = tab.dataset.tab;
      var groupBox = group.getBoundingClientRect();
      var tabBox = tab.getBoundingClientRect();
      var lineWidth = 62;
      var x = tabBox.left - groupBox.left + (tabBox.width - lineWidth) / 2;
      group.style.setProperty("--portfolio-line-x", x + "px");
    }

    if (isLeaderboard) {
      moveIndicator(group.querySelector(".is-active") || tabs[0]);
    }
    if (isPortfolio) {
      movePortfolioIndicator(group.querySelector(".is-active") || tabs[0]);
      window.addEventListener("resize", function () { movePortfolioIndicator(group.querySelector(".is-active")); });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.dataset.tab;
        if (tab.classList.contains("is-active")) return;
        tabs.forEach(function (t) {
          var selected = t === tab;
          t.classList.toggle("is-active", selected);
          t.setAttribute("aria-selected", selected ? "true" : "false");
        });
        moveIndicator(tab);
        movePortfolioIndicator(tab);
        panels.forEach(function (p) {
          p.classList.toggle("is-active", p.dataset.tabPanel === target);
        });
      });
    });
  }

  function init() {
    document.querySelectorAll(".streaks-rail[data-total]").forEach(renderStreaksRail);
    // Re-render rails when crossing the mobile breakpoint
    var onRail = function () {
      document.querySelectorAll(".streaks-rail[data-total]").forEach(renderStreaksRail);
    };
    if (mobileRail.addEventListener) mobileRail.addEventListener("change", onRail);
    else if (mobileRail.addListener) mobileRail.addListener(onRail);
    document.querySelectorAll("[data-tab-group]").forEach(function (g) {
      if (g.querySelector("[data-tab]")) initTabs(g);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
