/* ============================================================
   leaderboard.js - Predictions standings ranked live by closeness to
   the current BTC price (window.LivePrice). When the price moves and
   the order changes, rows re-sort with a FLIP slide animation and the
   rank numbers update. Also renders the static Prize payout panel.
   ============================================================ */
(function () {
  var lbTop = document.getElementById("lb-top");
  var lbPayout = document.getElementById("lb-payout");
  if (!lbTop) return;

  // name, prediction ($), avatar colour
  var standings = [
    { name: "Xenon Knight", pred: 84180, color: "#f4622e" },
    { name: "Yeti Explorer", pred: 84510, color: "#2e7df4" },
    { name: "Zenith Voyager", pred: 83900, color: "#9b5cf4" },
    { name: "Astro Nomad", pred: 84720, color: "#f43e9d" },
    { name: "Blaze Tracker", pred: 83600, color: "#16a36b" },
    { name: "Cosmic Wanderer", pred: 85050, color: "#f4a52e" },
    { name: "Dragonfly Spirit", pred: 83300, color: "#2eb8f4" },
    { name: "Eclipse Phantom", pred: 85400, color: "#7a8190" },
    { name: "Frost Guardian", pred: 82900, color: "#46c9b8" },
    { name: "Gale Pioneer", pred: 85900, color: "#c94646" }
  ];

  function money(n) { return "$" + n.toLocaleString("en-US"); }

  function rowHTML(s, rank) {
    return '<div class="lb-row" data-key="' + s.name + '">' +
      '<span class="lb-row__rank">' + rank + '</span>' +
      '<span class="lb-row__identity">' +
        '<span class="lb-row__avatar" style="background:' + s.color + '">' + s.name.charAt(0) + '</span>' +
        '<span class="lb-row__name">' + s.name + '</span>' +
        '<span class="lb-row__tag" aria-label="Shared on X"><i class="ph ph-x-logo"></i></span>' +
      '</span>' +
      '<span class="lb-row__val">' + money(s.pred) + '</span></div>';
  }

  // Closest prediction to the live price ranks first.
  function sortedBy(p) {
    return standings.slice().sort(function (a, b) {
      var d = Math.abs(a.pred - p) - Math.abs(b.pred - p);
      return d !== 0 ? d : a.pred - b.pred;
    });
  }

  var current = window.LivePrice ? LivePrice.get() : 84240;
  lbTop.innerHTML = sortedBy(current).map(function (s, i) { return rowHTML(s, i + 1); }).join("");

  function rowMap() {
    var m = {};
    Array.prototype.forEach.call(lbTop.children, function (el) { m[el.getAttribute("data-key")] = el; });
    return m;
  }
  function orderUnchanged(order) {
    for (var i = 0; i < order.length; i++) {
      var el = lbTop.children[i];
      if (!el || el.getAttribute("data-key") !== order[i].name) return false;
    }
    return true;
  }

  var frozen = false;

  function rerank(p) {
    if (frozen) return;
    var order = sortedBy(p);
    if (orderUnchanged(order)) return;
    var map = rowMap();
    // FLIP: record current (first) positions
    var firsts = {};
    order.forEach(function (s) { firsts[s.name] = map[s.name].getBoundingClientRect().top; });
    // Re-order the DOM + update rank numbers
    order.forEach(function (s, i) {
      var el = map[s.name];
      el.querySelector(".lb-row__rank").textContent = i + 1;
      lbTop.appendChild(el);
    });
    // FLIP: jump each row back to its old position...
    order.forEach(function (s) {
      var el = map[s.name];
      var dy = firsts[s.name] - el.getBoundingClientRect().top;
      el.style.transition = "none";
      el.style.transform = dy ? "translateY(" + dy + "px)" : "";
      el.style.zIndex = "1";
    });
    void lbTop.offsetWidth; // commit the jump
    // ...then release so it slides to its new position
    order.forEach(function (s) {
      var el = map[s.name];
      el.style.transition = "transform 460ms cubic-bezier(0.2, 0.8, 0.2, 1)";
      el.style.transform = "";
    });
    setTimeout(function () {
      order.forEach(function (s) {
        var el = map[s.name];
        el.style.transition = ""; el.style.transform = ""; el.style.zIndex = "";
      });
    }, 500);
  }

  if (window.LivePrice) LivePrice.subscribe(rerank);

  // ---- Resolution: freeze + final standings with You row and payouts ----
  var PAYOUTS = [300, 200, 120, 90, 65, 60, 50, 40, 35, 25];
  var MEDALS = ["is-gold", "is-silver", "is-bronze"];
  var TOTAL_ENTRIES = 123;

  window.LongshotLeaderboard = {
    resolve: function (finalPrice, userPick) {
      frozen = true;
      var all = standings.concat([{ name: "You", pred: userPick, color: "var(--avatar)", you: true }]);
      all.sort(function (a, b) {
        var d = Math.abs(a.pred - finalPrice) - Math.abs(b.pred - finalPrice);
        return d !== 0 ? d : a.pred - b.pred;
      });
      var userRank = 0;
      for (var u = 0; u < all.length; u++) { if (all[u].you) { userRank = u + 1; break; } }

      function rowHTML(s, rank, pinned) {
        var prize = rank <= PAYOUTS.length ? PAYOUTS[rank - 1] : 0;
        // Podium (1-3) = trophy, other paid places (4-10) = medal, unpaid = number
        var lead;
        if (rank <= 3) {
          lead = '<span class="lb-trophy ' + MEDALS[rank - 1] + '"><i class="ph-fill ph-trophy"></i></span>';
        } else if (rank <= PAYOUTS.length) {
          lead = '<i class="ph ph-medal lb-medal" aria-hidden="true"></i>';
        } else {
          lead = '<span class="lb-row__rank">' + rank + '</span>';
        }
        return '<div class="lb-row' + (s.you ? " lb-row--you" : "") + (pinned ? " lb-row--you-pin" : "") +
          '" data-key="' + (pinned ? "you-pin" : s.name) + '">' +
          lead +
          '<span class="lb-row__identity">' +
            '<span class="lb-row__avatar" style="background:' + s.color + '">' + s.name.charAt(0) + '</span>' +
            '<span class="lb-row__name">' + s.name + '</span>' +
            (s.you ? "" : '<span class="lb-row__tag" aria-label="Shared on X"><i class="ph ph-x-logo"></i></span>') +
          '</span>' +
          (prize ? '<span class="lb-row__prize">+$' + prize + '</span>' : "") +
          '<span class="lb-row__val">' + money(s.pred) + '</span></div>';
      }

      // Pin the user's own row at the top (highlighted) so they see where they
      // landed without scrolling. The field below keeps each entrant's true rank
      // and omits the duplicate "You" row.
      var pinned = rowHTML(all[userRank - 1], userRank, true);
      var list = all.map(function (s, i) { return s.you ? "" : rowHTML(s, i + 1, false); }).join("");
      lbTop.innerHTML = pinned + list;
      var tab = document.querySelector('.lb-tab[data-tab="top"]');
      if (tab) tab.innerHTML = 'Final standings <span class="lb-tab__count">• ' + TOTAL_ENTRIES + "</span>";
      var note = document.querySelector(".lb-note > span");
      if (note) note.innerHTML = "Contest resolved at <b>" + money(finalPrice) + "</b>. Closest predictions won the payouts.";
      var rank = 0;
      for (var i = 0; i < all.length; i++) { if (all[i].you) { rank = i + 1; break; } }
      return { rank: rank, total: TOTAL_ENTRIES, prize: rank > 0 && rank <= PAYOUTS.length ? PAYOUTS[rank - 1] : 0 };
    }
  };

  // ---- Prize payout (static) ----
  if (lbPayout) {
    var payouts = PAYOUTS;
    var medal = MEDALS;
    var medalIcon = '<i class="ph ph-medal lb-medal" aria-hidden="true"></i>';
    lbPayout.innerHTML = payouts.map(function (amt, i) {
      var icon = i < 3
        ? '<span class="lb-trophy ' + medal[i] + '"><i class="ph-fill ph-trophy"></i></span>'
        : medalIcon;
      return '<div class="lb-row lb-payout-row">' + icon +
        '<span class="lb-rank-label">Rank #' + (i + 1) + '</span>' +
        '<span class="lb-row__pay">$' + amt + '</span></div>';
    }).join("");
  }
})();
