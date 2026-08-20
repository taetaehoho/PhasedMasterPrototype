/* ============================================================
   chrome.js - injects the shared top nav + footer on every page.
   Reads the active nav item from <body data-nav="...">.
   Footer renders into <div id="site-footer"></div> when present.
   ============================================================ */
(function () {
  // Home, Contests, Portfolio route to real pages. Markets/Vault/Leaderboard/
  // Refer & Earn are shown for fidelity but are intentionally non-routing.
  var NAV = [
    { key: "home", label: "Home", href: "home.html" },
    { key: "contests", label: "Contests", href: "contests.html" },
    { key: "markets", label: "Markets", dropdown: [
      { label: "Crypto", sub: "Build up/down parlays on crypto assets" },
      { label: "Mentions", sub: "Predict what will be said at an event" }
    ] },
    { key: "portfolio", label: "Portfolio", href: "portfolio.html" },
    { key: "vault", label: "Vault" },
    { key: "leaderboard", label: "Leaderboard" },
    { key: "refer", label: "Refer & Earn" }
  ];

  var FOOTER_LINKS = [
    { title: "Contests", links: [["Streaks", "contests.html"], ["Daily", "contests.html"], ["Survivor", "contests.html"]] },
    { title: "Markets", links: [["Crypto", "#"], ["Mentions", "#"]] },
    { title: "Platform", links: [["Portfolio", "portfolio.html"], ["Leaderboard", "#"], ["Vault", "#"], ["Refer & Earn", "#"]] }
  ];

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function buildNavLink(item, active) {
    var isActive = item.key === active;
    if (item.dropdown) {
      var wrap = el("div", "nav-dd");
      var trigger = el("button", "nav-link is-static" + (isActive ? " is-active" : ""), item.label);
      var menu = el("div", "nav-dd__menu");
      item.dropdown.forEach(function (d) {
        var it = el("button", "nav-dd__item");
        it.appendChild(el("div", "nav-dd__item-title", d.label));
        it.appendChild(el("div", "nav-dd__item-sub", d.sub));
        menu.appendChild(it);
      });
      wrap.appendChild(trigger);
      wrap.appendChild(menu);
      return wrap;
    }
    if (item.href) {
      var a = el("a", "nav-link" + (isActive ? " is-active" : ""), item.label);
      a.href = item.key === "contests" ? "#" : item.href;
      if (item.key === "contests") a.addEventListener("click", function (event) {
        event.preventDefault();
        window.parent.postMessage({ type: "longshot:open-contest-lobby" }, window.location.origin);
      });
      return a;
    }
    // Non-routing item
    var span = el("span", "nav-link is-static" + (isActive ? " is-active" : ""), item.label);
    return span;
  }

  function buildNav(active) {
    var nav = el("header", "top-nav");
    var inner = el("div", "top-nav__inner");

    // Left: logo + links
    var left = el("div", "nav-left");
    var logo = el("a", "nav-logo");
    logo.href = "#";
    logo.addEventListener("click", function (event) {
      event.preventDefault();
      window.parent.postMessage({ type: "longshot:open-contest-lobby" }, window.location.origin);
    });
    logo.innerHTML = '<img src="assets/img/longshot-logo.svg" alt="Longshot">';
    left.appendChild(logo);
    var links = el("nav", "nav-links");
    NAV.forEach(function (item) { links.appendChild(buildNavLink(item, active)); });
    left.appendChild(links);

    // Right: balance + add funds + avatar panel
    var right = el("div", "nav-right");
    right.appendChild(el("span", "nav-balance", "$71.08"));
    var addFunds = el("button", "nav-addfunds",
      '<i class="ph-bold ph-plus"></i><span>Add funds</span>');
    right.appendChild(addFunds);
    right.appendChild(buildAccount());
    var menuBtn = el("button", "nav-menu", '<i class="ph ph-list"></i>');
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "Menu");
    menuBtn.setAttribute("aria-expanded", "false");
    right.appendChild(menuBtn);

    // Hamburger drawer (source of truth: streaks-prototype top nav).
    // Full-screen overlay below the bar; large flat links; "Markets" is
    // flattened to its two market links; hamburger swaps to an X while open.
    var drawer = el("div", "nav-drawer");
    var drawerInner = el("div", "nav-drawer__inner");
    NAV.forEach(function (item) {
      if (item.dropdown) {
        ["Crypto Markets", "Mention Markets"].forEach(function (label) {
          var m = el("a", "nav-drawer__link", label);
          m.href = "#";
          m.addEventListener("click", closeDrawer);
          drawerInner.appendChild(m);
        });
        return;
      }
      var cls = "nav-drawer__link" + (item.key === active ? " is-active" : "") +
                (item.key === "refer" ? " nav-drawer__link--refer" : "");
      var a = el("a", cls, item.label);
      a.href = item.key === "contests" ? "#" : (item.href || "#");
      if (item.key === "contests") a.addEventListener("click", function (event) {
        event.preventDefault();
        window.parent.postMessage({ type: "longshot:open-contest-lobby" }, window.location.origin);
      });
      a.addEventListener("click", closeDrawer);
      drawerInner.appendChild(a);
    });
    drawer.appendChild(drawerInner);
    function setMenuIcon(open) {
      menuBtn.innerHTML = open ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    function closeDrawer() {
      drawer.classList.remove("is-open");
      setMenuIcon(false);
    }
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = drawer.classList.toggle("is-open");
      setMenuIcon(open);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    nav.appendChild(drawer);

    inner.appendChild(left);
    inner.appendChild(right);
    nav.appendChild(inner);
    return nav;
  }

  function buildAccount() {
    var account = el("div", "nav-account");
    var avatar = el("button", "nav-avatar", 'A<span class="nav-avatar__dot"></span>');
    // Account dropdown with the balance widget (source: balance-widget-prototype,
    // adapted to the design system: token surfaces, Phosphor icons, pill actions).
    var panel = el("div", "nav-panel");
    panel.innerHTML =
      '<div class="acct-tabs">' +
        '<button class="acct-tab" type="button">Notifications</button>' +
        '<button class="acct-tab is-selected" type="button">Account</button>' +
      '</div>' +
      '<div class="acct-profile">' +
        '<div class="acct-profile__avatar">A</div>' +
        '<div class="acct-profile__id">' +
          '<div class="acct-profile__name">gambloor <button class="acct-edit" type="button" aria-label="Edit profile"><i class="ph ph-pencil-simple"></i></button></div>' +
          '<div class="acct-profile__handle">@gambloor</div>' +
        '</div>' +
      '</div>' +
      '<div class="acct-balance">' +
        '<div class="acct-balance__label">Total balance</div>' +
        '<div class="acct-balance__value">$71.08 <span class="acct-balance__ccy">USDC</span></div>' +
        '<div class="acct-bonus">' +
          '<div class="acct-bonus__copy">' +
            '<span class="acct-bonus__title">Bonus credits <i class="ph ph-info" title="Bonus credits are promotional and not withdrawable."></i></span>' +
            '<span class="acct-bonus__caption">Promo, not withdrawable</span>' +
          '</div>' +
          '<span class="acct-bonus__value">$23.00 USDC</span>' +
        '</div>' +
        '<div class="acct-actions">' +
          '<button class="btn btn-primary" type="button"><i class="ph-bold ph-plus"></i>Deposit</button>' +
          '<button class="btn btn-tertiary" type="button"><i class="ph ph-arrow-line-down"></i>Withdraw</button>' +
        '</div>' +
      '</div>' +
      '<div class="acct-address">' +
        '<div><div class="acct-address__eyebrow">My address</div><div class="acct-address__value">0x14F2...A0b8</div></div>' +
        '<button class="acct-copy" type="button" aria-label="Copy address"><i class="ph ph-copy"></i></button>' +
      '</div>' +
      '<div class="nav-panel__list">' +
        '<a class="nav-panel__row" href="portfolio.html"><span><i class="ph ph-user-circle"></i>Portfolio</span></a>' +
        '<div class="nav-panel__row"><span><i class="ph ph-user-plus"></i>Refer &amp; Earn</span></div>' +
        '<div class="nav-panel__row"><span><i class="ph ph-gear"></i>Settings</span></div>' +
        '<div class="nav-panel__row nav-panel__row--logout"><span><i class="ph ph-sign-out"></i>Log out</span></div>' +
      '</div>';
    avatar.addEventListener("click", function (e) {
      e.stopPropagation();
      panel.classList.toggle("is-open");
    });
    document.addEventListener("click", function (e) {
      if (!account.contains(e.target)) panel.classList.remove("is-open");
    });
    account.appendChild(avatar);
    account.appendChild(panel);
    return account;
  }

  function buildFooter() {
    var footer = el("footer", "site-footer");

    var top = el("div", "site-footer__top");
    var brand = el("div", "site-footer__brand");
    brand.innerHTML =
      '<img src="assets/img/longshot-logo.svg" alt="Longshot">' +
      '<div class="site-footer__tagline">Some shots are worth taking.</div>' +
      '<a class="site-footer__social" href="#"><i class="ph-fill ph-x-logo"></i>@longshot</a>';

    var cols = el("div", "site-footer__links");
    FOOTER_LINKS.forEach(function (c) {
      var col = el("div", "site-footer__col");
      col.appendChild(el("div", "site-footer__col-title", c.title));
      c.links.forEach(function (pair) {
        var cls = "site-footer__link" + (pair[0] === "Refer & Earn" ? " site-footer__link--accent" : "");
        var a = el("a", cls, pair[0]);
        a.href = pair[1];
        col.appendChild(a);
      });
      cols.appendChild(col);
    });
    top.appendChild(brand);
    top.appendChild(cols);

    var bottom = el("div", "site-footer__bottom");
    bottom.innerHTML =
      '<span class="site-footer__copy">© Longshot 2026. All rights reserved.</span>' +
      '<span class="site-footer__legal"><a href="#">Terms of Service</a><a href="#">Privacy Policy</a></span>';

    footer.appendChild(top);
    footer.appendChild(bottom);
    return footer;
  }

  // ---- Geoblock banner ----
  // Always-on restricted-jurisdiction notice. Fixed strip directly below the
  // top nav; informational only (not dismissible). Height is variable because
  // the copy wraps, so init() measures it and publishes --geo-banner-h.
  function buildGeoBanner() {
    var banner = el("div", "geo-banner");
    banner.setAttribute("role", "alert");
    banner.innerHTML =
      '<div class="geo-banner__inner">' +
        '<p class="geo-banner__text">' +
          "Longshot isn't available in your region. We restrict access from certain " +
          'jurisdictions, including sanctioned locations. See our ' +
          '<a class="geo-banner__link" href="#">Terms of Use</a> for details. ' +
          'If this seems wrong, refresh the page or ' +
          '<a class="geo-banner__link" href="#">reach out to us</a>.' +
        '</p>' +
      '</div>';
    return banner;
  }

  // ---- Live countdown timers ----
  // Decrements any "Nd Nh Nm Ns"-style duration once a second, preserving the
  // original format (whether days / seconds were shown) and any icon sibling.
  function initCountdowns() {
    var sels = [".btc-card__timer", ".contest-band__resolves", ".streaks-banner__timer"];
    document.querySelectorAll(sels.join(",")).forEach(function (host) {
      // Find the text node that carries the duration.
      var node = null;
      host.childNodes.forEach(function (c) {
        if (c.nodeType === 3 && /\d+\s*[dhms]/.test(c.nodeValue)) node = c;
      });
      if (!node) return;

      var raw = node.nodeValue;
      var pre = raw.match(/^\s*/)[0], post = raw.match(/\s*$/)[0];
      var hasDay = /\d+\s*d/.test(raw), hasSec = /\d+\s*s/.test(raw);
      function grab(re) { var m = re.exec(raw); return m ? parseInt(m[1], 10) : 0; }
      var secs = grab(/(\d+)\s*d/) * 86400 + grab(/(\d+)\s*h/) * 3600 +
                 grab(/(\d+)\s*m/) * 60 + grab(/(\d+)\s*s/);
      if (secs <= 0) return;

      function fmt(t) {
        var d = Math.floor(t / 86400); t -= d * 86400;
        var h = Math.floor(t / 3600); t -= h * 3600;
        var m = Math.floor(t / 60); var s = t - m * 60;
        if (hasDay) return d + "d " + h + "h " + m + "m";
        if (hasSec) return h + "h " + m + "m " + s + "s";
        return h + "h " + m + "m";
      }
      function paint() { node.nodeValue = pre + fmt(secs) + post; }
      paint();
      var id = setInterval(function () {
        secs -= 1;
        if (secs <= 0) { secs = 0; paint(); clearInterval(id); return; }
        paint();
      }, 1000);
    });
  }

  function init() {
    var active = document.body.getAttribute("data-nav") || "";

    // Top nav
    document.body.insertBefore(buildNav(active), document.body.firstChild);

    // Scrolled state
    var nav = document.querySelector(".top-nav");
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 0); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Geoblock banner (fixed strip below the nav). Its wrapped height varies by
    // width, so publish it as --geo-banner-h for the .page-body content offset.
    var geoBanner = buildGeoBanner();
    document.body.insertBefore(geoBanner, nav.nextSibling);
    var geoBannerH = 0;
    var measureGeoBanner = function () {
      geoBannerH = geoBanner.getBoundingClientRect().height;
      document.body.style.setProperty("--geo-banner-h", geoBannerH + "px");
    };
    measureGeoBanner();
    window.addEventListener("resize", measureGeoBanner, { passive: true });

    // Live countdown timers (e.g. "4h 22m 50s", "1d 2h 14m", "12h 12m 30s")
    initCountdowns();

    // Ground the sticky contest band once it pins under the nav
    var band = document.querySelector(".contest-band");
    if (band) {
      var onBand = function () {
        var navHeight = nav ? nav.getBoundingClientRect().height : 80;
        var stickyTop = (window.matchMedia("(max-width: 720px)").matches ? navHeight + 16 : 96) + geoBannerH;
        var stuck = band.getBoundingClientRect().top <= stickyTop + 1;
        band.classList.toggle("is-stuck", stuck);
        document.body.classList.toggle("is-contest-band-stuck", stuck);
      };
      onBand();
      window.addEventListener("resize", onBand, { passive: true });
      window.addEventListener("scroll", onBand, { passive: true });
    }

    // Footer
    var slot = document.getElementById("site-footer");
    if (slot) slot.appendChild(buildFooter());

    // Reveal (drop first-paint transition guard)
    requestAnimationFrame(function () { document.body.classList.add("is-ready"); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
