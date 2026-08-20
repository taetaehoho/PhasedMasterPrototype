/* ============================================================
   ticker.js - shared live BTC price + "Current price" odometer.
   - window.LivePrice: one simulated random walk that many things
     subscribe to (the Current-price displays AND the leaderboard),
     so they all move off the same number.
   - Odometer: each digit is a vertical 0-9 strip translated by
     translateY so value changes roll smoothly; the figure flashes
     up/down (market colour) on each tick, then eases back to white.
   Targets any element with [data-live-price].
   ============================================================ */
(function () {
  var INTERVAL = 1500; // ms between ticks
  var STEP = 40;       // max per-tick move ($)
  var BAND = 1500;     // +/- range so the digit count stays fixed
  var BASE = 84240;

  // ---- Shared price: one random walk, many subscribers ----
  var price = BASE, prev = BASE, subs = [];
  function notify(p, dir) {
    for (var i = 0; i < subs.length; i++) { try { subs[i](p, dir); } catch (e) {} }
    window.dispatchEvent(new CustomEvent("liveprice:update", {
      detail: { price: p, direction: dir }
    }));
  }
  var walk = setInterval(function () {
    var next = price + (Math.random() - 0.5) * 2 * STEP;
    next = Math.max(BASE - BAND, Math.min(BASE + BAND, next));
    var dir = next >= prev ? "up" : "down";
    prev = next;
    price = next;
    notify(price, dir);
  }, INTERVAL);
  function emit() { notify(price, price >= prev ? "up" : "down"); }
  window.LivePrice = {
    get: function () { return price; },
    subscribe: function (fn) { subs.push(fn); },
    // Jump to a specific price (e.g. to sync to a real feed); notifies subscribers.
    set: function (p) { prev = price; price = p; emit(); },
    // Contest resolved: stop the walk and pin the final price.
    freeze: function (p) {
      clearInterval(walk);
      if (p != null) { prev = price; price = p; emit(); }
    }
  };

  // ---- "Current price" odometer displays ----
  var hosts = document.querySelectorAll("[data-live-price]");
  if (!hosts.length) return;

  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function cells() {
    var s = "";
    for (var d = 0; d <= 9; d++) s += '<span class="tk-cell">' + d + "</span>";
    return s;
  }
  function usePlainPrice() {
    return window.matchMedia("(max-width: 720px)").matches;
  }
  function build(host, str) {
    if (usePlainPrice()) {
      host.textContent = str;
      return;
    }
    var html = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (/\d/.test(ch)) {
        html += '<span class="tk-digit"><span class="tk-col" style="transform:translateY(' +
          (-ch * 10) + '%)">' + cells() + "</span></span>";
      } else {
        html += '<span class="tk-static">' + ch + "</span>";
      }
    }
    host.innerHTML = '<span class="tk-roll">' + html + "</span>";
  }
  function update(host, str) {
    if (usePlainPrice()) {
      host.textContent = str;
      return;
    }
    var roll = host.querySelector(".tk-roll");
    if (!roll || roll.children.length !== str.length) { build(host, str); return; }
    for (var i = 0; i < str.length; i++) {
      var ch = str[i], node = roll.children[i];
      if (/\d/.test(ch)) {
        var col = node.querySelector(".tk-col");
        if (!col) { build(host, str); return; }
        col.style.transform = "translateY(" + (-ch * 10) + "%)";
      } else if (node.textContent !== ch) {
        build(host, str); return;
      }
    }
  }

  hosts.forEach(function (host) {
    build(host, fmt(price));
    window.LivePrice.subscribe(function (p, dir) {
      update(host, fmt(p));
      host.classList.remove("tk-up", "tk-down");
      void host.offsetWidth; // reflow so the flash re-triggers each tick
      host.classList.add(dir === "up" ? "tk-up" : "tk-down");
      setTimeout(function () { host.classList.remove("tk-up", "tk-down"); }, 200);
    });
  });
})();
