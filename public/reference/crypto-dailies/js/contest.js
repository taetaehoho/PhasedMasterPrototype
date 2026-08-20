/* ============================================================
   contest.js - Crypto Dailies submit flow (uses predict.js runCountdown).
   - Submit free pick -> 5s "Locking in Ns - tap to edit" -> lock + reveal
     the "Your prediction is in" confirmation.
   - ?state=done : arrive pre-locked (used when the pick was already
     submitted in place on the Home/Contests card).
   ============================================================ */
(function () {
  function init() {
    var rail = document.querySelector(".predict-card .rail");
    var area = document.getElementById("submit-area");
    if (!area) return;
    var P = window.LongshotPredict;

    document.querySelectorAll("[data-open-contest-lobby]").forEach(function (control) {
      control.addEventListener("click", function (event) {
        event.preventDefault();
        window.parent.postMessage({ type: "longshot:open-contest-lobby" }, window.location.origin);
      });
    });
    document.querySelectorAll("[data-open-featured-contest]").forEach(function (control) {
      control.addEventListener("click", function () {
        window.parent.postMessage({ type: "longshot:open-featured-contest" }, window.location.origin);
      });
    });

    // Prototype state switcher: highlight the active state chip
    (function () {
      var links = document.querySelectorAll(".proto-states a");
      if (!links.length) return;
      var q = location.search;
      var key = /state=resolved/.test(q) ? (/pick=84100/.test(q) ? "Won" : "No win")
              : /state=done/.test(q) ? "Post" : "Pre";
      links.forEach(function (a) {
        a.classList.toggle("is-active", a.textContent.trim() === key);
      });
    })();

    var latestPrice = 84240; // current BTC price the prediction is measured against
    var submittedVal = null;

    function setOffset(val, livePrice) {
      var pct = document.getElementById("summary-pct");
      if (!pct) return;
      var basis = Math.max(1, livePrice || latestPrice);
      var off = Math.abs((val - basis) / basis * 100).toFixed(1);
      pct.className = "up"; // distance from current; always the market-up accent per design
      pct.textContent = off + "% off";
    }

    function setSummary(val) {
      var sv = document.getElementById("summary-value");
      if (sv) sv.textContent = P.fmt(val);
      setOffset(val, latestPrice);
    }

    window.addEventListener("liveprice:update", function (event) {
      latestPrice = event.detail && event.detail.price ? event.detail.price : latestPrice;
      if (submittedVal != null) setOffset(submittedVal, latestPrice);
    });

    function reveal(val, animate) {
      if (rail && rail.railApi) rail.railApi.lock();
      submittedVal = val;
      setSummary(val);
      sessionStorage.setItem("btcPick", String(val));
      if (!animate) {
        document.body.setAttribute("data-state", "done");
        return;
      }
      document.body.classList.add("is-state-transitioning");
      requestAnimationFrame(function () {
        document.body.setAttribute("data-state", "done");
        setTimeout(function () {
          document.body.classList.remove("is-state-transitioning");
        }, 700);
      });
    }

    function currentVal() {
      return rail && rail.railApi ? rail.railApi.getValue() : 81240;
    }

    function showSubmit() {
      if (rail && rail.railApi) rail.railApi.unlock(); // editable again after a cancel
      P.morph(area, '<button class="btn btn-secondary" id="submit-btn" type="button">Submit prediction</button>');
      document.getElementById("submit-btn").addEventListener("click", startCountdown);
    }

    function startCountdown() {
      if (rail && rail.railApi) rail.railApi.lock();   // lock the slider while counting down
      P.runCountdown(area, showSubmit, function () {
        // Brief confirmation beat before flipping to the post-submission state.
        P.morph(area,
          '<span class="btn btn-secondary submit-confirm">' +
            '<i class="ph-fill ph-check-fat"></i> Entry submitted!' +
          '</span>');
        setTimeout(function () {
          reveal(currentVal(), true);
        }, 4000);
      });
    }

    // Contest resolved: final price locked, standings frozen, placement shown.
    // e.g. ?state=resolved&final=84120&pick=81240
    if (/[?&]state=resolved/.test(location.search)) {
      var fm = location.search.match(/[?&]final=(\d+)/);
      var FINAL = fm ? parseFloat(fm[1]) : 84120;
      var pm = location.search.match(/[?&]pick=(\d+)/);
      var storedPick = sessionStorage.getItem("btcPick");
      var pick = pm ? parseFloat(pm[1]) : (storedPick != null ? parseFloat(storedPick) : currentVal());

      if (window.LivePrice && LivePrice.freeze) LivePrice.freeze(FINAL);
      if (window.LiveCharts) LiveCharts.freeze();
      latestPrice = FINAL;
      reveal(pick, false);
      document.body.classList.add("is-resolved");

      // Relabel the receipt for the final outcome
      var cl = document.getElementById("summary-current-label");
      if (cl) cl.textContent = "Final price";
      var sd = document.getElementById("summary-date");
      if (sd) sd.textContent = "Resolved Jun 9, 12am";
      // Band: resolved stamp instead of the live countdown
      var bl = document.querySelector(".contest-band__resolves-label");
      if (bl) bl.textContent = "Resolved";
      var bv = document.querySelector(".contest-band__resolves");
      if (bv) bv.textContent = "Jun 9, 12am";

      // Freeze the standings and pin the user's highlighted row at the top
      if (window.LongshotLeaderboard) LongshotLeaderboard.resolve(FINAL, pick);
      return;
    }

    // Already submitted (card flow, or arriving from a locked Portfolio entry).
    if (/[?&]state=done/.test(location.search)) {
      var m = location.search.match(/[?&]pick=(\d+)/);
      var stored = sessionStorage.getItem("btcPick");
      var val = m ? parseFloat(m[1]) : (stored != null ? parseFloat(stored) : currentVal());
      reveal(val, false);
      return;
    }

    showSubmit();

    // Optional: auto-start the countdown on arrival.
    if (/[?&]submit=1/.test(location.search)) startCountdown();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
