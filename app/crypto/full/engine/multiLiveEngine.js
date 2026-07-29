// Multi-asset simulated live price engine.
//
// Generalizes the single-series CryptoChart LiveEngine to N correlated assets
// that share one clock, one time-window grid, one countdown, and one auto-fit
// y-range. Each asset is a damped-velocity random walk; every step combines a
// SHARED market impulse with a per-asset idiosyncratic impulse, mixed at `corr`
// (~0.8) so the lines move together ~80% of the time — which is exactly what the
// "avg market co-movement" stat reports.
//
// All times are in ms; the sim clock tracks real wall-clock time.

const MIN = 60000;

export class MultiLiveEngine {
  constructor(opts = {}) {
    this.ids = opts.ids ?? ["btc", "eth", "sol"];
    this.windowMs = opts.windowMs ?? 5 * MIN;
    this.pointMs = opts.pointMs ?? 200;
    this.base = opts.base ?? 79750;
    this.step = opts.step ?? 4.2;
    this.momentum = opts.momentum ?? 0.86;
    this.revert = opts.revert ?? 0.0011;
    this.corr = opts.corr ?? 0.8; // market vs idiosyncratic mix -> co-movement
    // Smaller pad = the price band fills more of the height (zoomed in), so the
    // co-moving asset lines separate enough to tell apart.
    this.safeFrac = opts.safeFrac ?? 0.08;
    this.minRange = opts.minRange ?? 70;
    this.panesLeft = opts.panesLeft ?? 2;
    // Fit the y-range over the most recent windows only (tighter → more vertical
    // separation between the co-moving lines) while still covering visible data.
    this.fitWindows = opts.fitWindows ?? this.panesLeft;
    this.panesRight = opts.panesRight ?? 2;
    this.historyWindows = opts.historyWindows ?? 10; // generated + retained history (for scroll)
    this.slideMs = opts.slideMs ?? 800;

    // Which assets are currently visible (drives the shared y-fit). Defaults to all.
    this.active = new Set(this.ids);

    const baseMin = opts.baseMinute ?? 600; // 10:00am, aligned to the window grid
    this.liveStart = Math.floor((baseMin * MIN) / this.windowMs) * this.windowMs;
    this.simAtStart = this.liveStart + (opts.initialElapsedFrac ?? 0.28) * this.windowMs;
    this.now = this.simAtStart;

    this.startWall = null;
    this.lastWall = null;

    this.market = 0; // shared market velocity
    this.series = {}; // id -> [{ t, price }]
    this.price = {}; // id -> latest price
    this.vel = {}; // id -> velocity
    // Spread the assets' starting prices slightly so the lines don't perfectly stack.
    const spread = [-1, 0, 1];
    this.ids.forEach((id, i) => {
      this.series[id] = [];
      this.price[id] = this.base + (spread[i] ?? 0) * 18;
      this.vel[id] = 0;
    });

    this.lastPointT = this.liveStart - this.historyWindows * this.windowMs - this.pointMs;
    while (this.lastPointT + this.pointMs <= this.now) {
      this.lastPointT += this.pointMs;
      this._gen();
      for (const id of this.ids) this.series[id].push({ t: this.lastPointT, price: this.price[id] });
    }

    this.slidePhase = 0;
    const [lo, hi] = this._fit();
    this.yMin = lo;
    this.yMax = hi;
  }

  setActive(ids) {
    this.active = new Set(ids && ids.length ? ids : this.ids);
  }

  _gen() {
    // Shared market move, then each asset = corr*market + sqrt(1-corr^2)*idio.
    this.market = this.market * this.momentum + (Math.random() - 0.5) * 2 * this.step;
    const k = Math.sqrt(Math.max(0, 1 - this.corr * this.corr));
    for (const id of this.ids) {
      const idio = (Math.random() - 0.5) * 2 * this.step;
      const impulse = this.corr * this.market + k * idio;
      this.vel[id] = this.vel[id] * this.momentum + impulse;
      this.price[id] += this.vel[id] + (this.base - this.price[id]) * this.revert;
    }
  }

  get displayLiveStart() {
    return this.liveStart + this.slidePhase;
  }
  get tLeft() {
    return this.displayLiveStart - this.panesLeft * this.windowMs;
  }
  get tRight() {
    return this.displayLiveStart + (this.panesRight + 1) * this.windowMs;
  }
  get countdownSecs() {
    return Math.max(0, Math.ceil((this.liveStart + this.windowMs - this.now) / 1000));
  }
  get liveStartMinute() {
    return Math.round(this.liveStart / MIN);
  }

  // Auto-fit over the visible (active) assets, padded so data sits in the middle.
  _fit() {
    const tl = this.displayLiveStart - this.fitWindows * this.windowMs;
    let lo = Infinity;
    let hi = -Infinity;
    for (const id of this.ids) {
      if (!this.active.has(id)) continue;
      const s = this.series[id];
      for (let i = s.length - 1; i >= 0; i--) {
        if (s[i].t < tl) break;
        const p = s[i].price;
        if (p < lo) lo = p;
        if (p > hi) hi = p;
      }
      if (this.price[id] < lo) lo = this.price[id];
      if (this.price[id] > hi) hi = this.price[id];
    }
    if (lo === Infinity) {
      lo = this.base - 100;
      hi = this.base + 100;
    }
    const range = Math.max(hi - lo, this.minRange);
    const mid = (lo + hi) / 2;
    const total = range / (1 - 2 * this.safeFrac);
    return [mid - total / 2, mid + total / 2];
  }

  // Rolling average pairwise correlation of recent returns -> the co-movement %.
  comovement(samples = 160) {
    const ids = this.ids.filter((id) => this.active.has(id));
    if (ids.length < 2) return null;
    const rets = {};
    for (const id of ids) {
      const s = this.series[id];
      const n = Math.min(samples, s.length - 1);
      if (n < 8) return 80;
      const r = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = s[s.length - 1 - i];
        const b = s[s.length - 2 - i];
        r[i] = a.price - b.price;
      }
      rets[id] = r;
    }
    let sum = 0;
    let pairs = 0;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        sum += pearson(rets[ids[i]], rets[ids[j]]);
        pairs++;
      }
    }
    const avg = pairs ? sum / pairs : 0.8;
    return Math.max(0, Math.min(100, Math.round(avg * 100)));
  }

  update(nowWall) {
    if (this.startWall == null) {
      this.startWall = nowWall;
      this.lastWall = nowWall;
    }
    const dt = Math.min(100, Math.max(0, nowWall - this.lastWall));
    this.lastWall = nowWall;
    this.now = this.simAtStart + (nowWall - this.startWall);

    while (this.lastPointT + this.pointMs <= this.now) {
      this.lastPointT += this.pointMs;
      this._gen();
      for (const id of this.ids) this.series[id].push({ t: this.lastPointT, price: this.price[id] });
    }

    if (this.now >= this.liveStart + this.windowMs) {
      this.liveStart += this.windowMs;
      this.slidePhase = -this.windowMs;
    }
    if (this.slidePhase < 0) {
      this.slidePhase = Math.min(0, this.slidePhase + (this.windowMs / this.slideMs) * dt);
    }

    const cutoff = this.displayLiveStart - this.historyWindows * this.windowMs;
    for (const id of this.ids) {
      const s = this.series[id];
      let drop = 0;
      while (drop < s.length && s[drop].t < cutoff) drop++;
      if (drop > 0) s.splice(0, drop);
    }

    const lerp = 1 - Math.pow(1 - 0.08, dt / 16.67);
    const [tlo, thi] = this._fit();
    this.yMin += (tlo - this.yMin) * lerp;
    this.yMax += (thi - this.yMax) * lerp;
  }
}

function pearson(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < n; i++) {
    sa += a[i];
    sb += b[i];
  }
  const ma = sa / n;
  const mb = sb / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - ma;
    const y = b[i] - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  const den = Math.sqrt(da * db);
  return den === 0 ? 0 : num / den;
}
