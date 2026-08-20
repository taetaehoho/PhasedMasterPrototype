/* ============================================================
   live-chart.js - growing real-time price sparkline + pulsing tip.
   Ported (simplified) from the CryptoChart LiveChart/LiveEngine:
   - Damped-velocity random walk (impulses accumulate into a decaying
     velocity, so the line trends smoothly instead of jittering).
   - The line grows left-to-right, then scrolls once it fills.
   - Auto-fits the y-range to the visible data (eases in/out on spikes).
   - A white tip dot with two staggered CSS "ping" rings (pulse).
   Targets any element with [data-live-chart="<base price>"].
   ============================================================ */
(function () {
  var hosts = document.querySelectorAll("[data-live-chart]");
  if (!hosts.length) return;

  var W = 294, H = 63;       // viewBox (matches the chart asset)
  var CAP = 420;             // points across the full 24h window (dense = smooth)
  var STEP_MS = 200;         // sample interval; tip advances slowly L->R
  var MARGIN = 0.18;         // top/bottom safe margin
  var SEED = Math.round(CAP * 0.1); // start near the left so it visibly grows over ~75s

  function makeChart(host) {
    host.innerHTML =
      '<svg class="live-chart__svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' +
        '<polyline class="live-chart__line" points="" />' +
      "</svg>" +
      '<span class="live-chart__tip"></span>' +
      '<span class="live-chart__pulse" aria-hidden="true"></span>';

    var line = host.querySelector(".live-chart__line");
    var tip = host.querySelector(".live-chart__tip");
    var pulse = host.querySelector(".live-chart__pulse");

    var base = parseFloat(host.getAttribute("data-live-chart")) || 84240;
    var price = base, vel = 0;
    var pts = [];
    var yMin = base - 90, yMax = base + 90;

    function gen() {
      vel = vel * 0.86 + (Math.random() - 0.5) * 2 * 4.2; // damped impulse
      price += vel + (base - price) * 0.02;               // mild mean-reversion
    }
    function fit() {
      var lo = Infinity, hi = -Infinity;
      for (var i = 0; i < pts.length; i++) {
        if (pts[i] < lo) lo = pts[i];
        if (pts[i] > hi) hi = pts[i];
      }
      var range = Math.max(hi - lo, 60), mid = (lo + hi) / 2;
      var total = range / (1 - 2 * MARGIN);
      return [mid - total / 2, mid + total / 2];
    }
    function render() {
      var spacing = W / (CAP - 1);
      var coords = "", tipX = 0, tipY = 0;
      for (var i = 0; i < pts.length; i++) {
        var x = i * spacing;
        var y = (yMax - pts[i]) / (yMax - yMin) * H;
        if (y < 2) y = 2; else if (y > H - 2) y = H - 2;
        coords += x.toFixed(1) + "," + y.toFixed(1) + " ";
        tipX = x; tipY = y;
      }
      line.setAttribute("points", coords);
      tip.style.left = pulse.style.left = (tipX / W * 100) + "%";
      tip.style.top = pulse.style.top = (tipY / H * 100) + "%";
    }

    // Mode "day": the x-axis is the WHOLE contest day and the right edge is the
    // finish line (the dashed 12am marker). The line fills only the elapsed
    // fraction, creeps toward the finish, and never crosses it; freeze()
    // completes it exactly at the line. Default mode "roll" = live ticker.
    var mode = host.getAttribute("data-live-chart-mode") || "roll";
    var progress = parseFloat(host.getAttribute("data-progress")) || 0.9;
    var seedN = mode === "day" ? Math.max(2, Math.round(CAP * progress)) : SEED;
    // Hold a visible standoff short of the finish until resolution closes it
    var maxLive = mode === "day" ? Math.round(CAP * 0.96) : Infinity;
    var stepMs = mode === "day" ? 6000 : STEP_MS;

    for (var i = 0; i < seedN; i++) { gen(); pts.push(price); }
    var f0 = fit(); yMin = f0[0]; yMax = f0[1];
    render();

    var walk = setInterval(function () {
      gen();
      if (mode === "day") {
        // grow toward the finish line; once near it, hold (wiggle in place)
        if (pts.length < maxLive) pts.push(price);
        else pts[pts.length - 1] = price;
      } else {
        pts.push(price);
        if (pts.length > CAP) pts.shift();
      }
      var f = fit();
      yMin += (f[0] - yMin) * 0.15;
      yMax += (f[1] - yMax) * 0.15;
      render();
    }, stepMs);

    // Contest resolved: complete the line to the full window, stop the walk,
    // drop the live pulse (nothing is live any more).
    return function freeze() {
      clearInterval(walk);
      while (pts.length < CAP) { gen(); pts.push(price); }
      var f = fit(); yMin = f[0]; yMax = f[1];
      render();
      pulse.style.display = "none";
    };
  }

  var freezers = [];
  hosts.forEach(function (h) { freezers.push(makeChart(h)); });
  window.LiveCharts = {
    freeze: function () { freezers.forEach(function (f) { try { f(); } catch (e) {} }); }
  };
})();
