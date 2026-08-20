/* ============================================================
   predict.js - shared submit -> 5s bail-out countdown -> lock.
   1. BTC card (home + contests): only the submit slot morphs into the
      countdown, so "View details" stays visible. Then the card locks.
   2. Crypto Dailies page (via contest.js, which calls runCountdown).
   The countdown fill advances LEFT -> RIGHT (elapsed time).
   ============================================================ */
(function () {
  var DURATION = 5000;

  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  // Swap an element's innerHTML while smoothly animating its width between the
  // old and new content (pill grow/shrink between Submit <-> countdown states).
  // The container clips with a pill radius and the new content is pinned at its
  // final width, so the reveal reads as the pill itself growing - no hard
  // straight clip edge on the right.
  function morph(el, html) {
    // On mobile the submit controls are full-width, so the width grow/shrink
    // animation (a desktop pill effect) would briefly pin the new content at its
    // narrow intrinsic width before snapping back to 100%. Swap directly instead.
    if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) {
      el.innerHTML = html;
      return;
    }
    var w0 = el.getBoundingClientRect().width;
    el.style.transition = "none";
    el.style.width = "auto";
    el.innerHTML = html;
    var w1 = el.getBoundingClientRect().width;
    var child = el.firstElementChild;
    if (!w0 || !w1 || Math.abs(w1 - w0) < 1) { el.style.width = ""; el.style.transition = ""; return; }
    if (child) { child.style.width = w1 + "px"; child.style.flexShrink = "0"; }
    el.style.overflow = "hidden";
    el.style.borderRadius = "999px"; // rounded clip = looks like the pill growing
    el.style.width = w0 + "px";
    void el.offsetWidth; // reflow so the start width is committed
    el.style.transition = "width 300ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    el.style.width = w1 + "px";
    var cleanup = function (e) {
      if (e && e.propertyName && e.propertyName !== "width") return;
      el.style.transition = ""; el.style.width = ""; el.style.overflow = ""; el.style.borderRadius = "";
      if (child) { child.style.width = ""; child.style.flexShrink = ""; }
      el.removeEventListener("transitionend", cleanup);
    };
    el.addEventListener("transitionend", cleanup);
    setTimeout(cleanup, 360);
  }

  // Device-appropriate verb: "tap" on touch screens, "click" with a pointer.
  function pressVerb() {
    return window.matchMedia && window.matchMedia("(pointer: coarse)").matches ? "tap" : "click";
  }

  // Render the countdown into mountEl. Click/tap = onCancel; finish = onComplete.
  // `label` is the leading verb phrase (defaults to "Locking in"; the v2 daily
  // card passes "Submitting entry").
  function runCountdown(mountEl, onCancel, onComplete, label) {
    var verb = pressVerb();
    label = label || "Locking in";
    morph(mountEl,
      '<button class="countdown-pill" type="button" aria-label="' + label + ', ' + verb + ' to cancel">' +
        '<span class="countdown-pill__fill"></span>' +
        '<span class="countdown-pill__label">' +
          '<span>' + label + ' <span class="cd-sec">5</span>s</span>' +
          '<span class="countdown-pill__dot">·</span>' +
          '<span class="countdown-pill__edit">' + verb + ' to cancel</span>' +
        '</span>' +
      '</button>');

    var pill = mountEl.querySelector(".countdown-pill");
    var fill = mountEl.querySelector(".countdown-pill__fill");
    var sec = mountEl.querySelector(".cd-sec");

    // Grow left -> right over the full duration (elapsed time).
    fill.style.width = "0%";
    requestAnimationFrame(function () {
      fill.style.transition = "width " + DURATION + "ms linear";
      fill.style.width = "100%";
    });

    var count = 5;
    var tick = setInterval(function () { count--; if (count >= 0) sec.textContent = count; }, 1000);
    var done = setTimeout(function () { clearInterval(tick); onComplete(); }, DURATION);

    pill.addEventListener("click", function () {
      clearInterval(tick);
      clearTimeout(done);
      onCancel();
    });
  }

  window.LongshotPredict = { runCountdown: runCountdown, fmt: fmt, morph: morph };

  // ---- v2 daily card (contests page only): tap Predict -> 5s "click to cancel"
  //      countdown -> FINAL confirmed state. Entries can't be changed, so the
  //      countdown IS the only bail-out; once locked in it's read-only. Reuses
  //      the shared runCountdown/morph. No "Change prediction". ----
  function initCardV2(card, actions) {
    var P = window.LongshotPredict;
    var fmt = P.fmt;
    var rail = card.querySelector(".rail");
    var confirmRow = card.querySelector(".btc-card__result");
    var confirmValue = card.querySelector("[data-confirm-value]");
    var timerChip = card.querySelector("[data-timer-chip]");
    var input = rail ? rail.querySelector(".rail__value") : card.querySelector(".rail__value");
    var errorEl = card.querySelector("[data-rail-error]");
    var slot = actions.querySelector(".btc-card__submit-slot");

    // Query the submit button / CTA value fresh each time: the countdown morphs
    // the slot's innerHTML, so cached references would go stale after a cancel.
    function railValue() { return rail && rail.railApi ? rail.railApi.getValue() : 0; }
    function submitBtn() { return actions.querySelector("[data-submit-btn]"); }
    function updateCta() {
      var cv = actions.querySelector("[data-cta-value]");
      if (cv) cv.textContent = fmt(railValue());
    }

    // Inline feedback + submit guard (empty focused field / out-of-range typed).
    // range is captured from rail:change; null before the first change, so the
    // empty case is handled independently.
    var range = null;
    function showError(msg) {
      if (errorEl) { errorEl.textContent = msg; errorEl.hidden = false; }
      var b = submitBtn(); if (b) b.disabled = true;
    }
    function clearError() {
      if (errorEl) errorEl.hidden = true;
      var b = submitBtn(); if (b) b.disabled = false;
    }
    function validate() {
      if (!input) return;
      var digits = input.value.replace(/[^0-9]/g, "");
      if (document.activeElement === input && !digits) { showError("Enter a prediction"); return; }
      if (range && digits) {
        var typed = parseFloat(digits);
        if (typed < range.min || typed > range.max) {
          showError("Enter $" + fmt(range.min).slice(1) + "–$" + fmt(range.max).slice(1));
          return;
        }
      }
      clearError();
    }

    // Fade the confirmation in (btc-confirm-in). Skip under reduced motion so no
    // stuck is-entering class / dangling listener when the animation never fires.
    function popCheck() {
      if (!confirmRow) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      confirmRow.classList.add("is-entering");
      confirmRow.addEventListener("animationend", function done(e) {
        if (e.animationName && e.animationName !== "btc-confirm-in") return;
        confirmRow.classList.remove("is-entering");
        confirmRow.removeEventListener("animationend", done);
      });
    }

    // Final confirmed "Entered" state (Figma 1832:33382) — the entry is locked
    // in and can't be changed. Body/details stay; the rail is kept in the layout
    // (hidden via CSS `.is-confirmed .rail { visibility:hidden }`) so the card
    // height doesn't change, and the confirmation is absolutely overlaid on it.
    // The timer chip becomes an "Entered" chip and the Predict CTA becomes
    // "Share your entry"; "View contest" is untouched.
    function showConfirmed() {
      var val = railValue();
      if (confirmValue) confirmValue.textContent = fmt(val);
      if (confirmRow) confirmRow.hidden = false;
      if (timerChip) {
        timerChip.innerHTML =
          '<i class="ph ph-check"></i><span class="btc-chip__txt">Entered</span>';
        timerChip.classList.add("is-entered-flash");   // cheeky confirm flash
      }
      if (slot) slot.innerHTML =
        '<a class="btn btn-secondary" href="cryptocontest.html?state=done&pick=' + Math.round(val) + '">' +
        'Share your entry <i class="ph-fill ph-share-fat"></i></a>';
      card.classList.add("is-confirmed");
      if (rail && rail.railApi) rail.railApi.lock();
      popCheck();
    }

    function bindSubmit() {
      var b = submitBtn();
      if (b) b.addEventListener("click", onSubmit);
    }

    function onSubmit() {
      if (rail && rail.railApi) rail.railApi.lock();   // lock the slider while counting down
      // Let the countdown pill hug its content (View contest yields the width).
      actions.classList.add("is-submitting");
      var original = slot ? slot.innerHTML : "";
      P.runCountdown(
        slot,
        function () {                                   // click to cancel -> back to editable
          actions.classList.remove("is-submitting");
          if (rail && rail.railApi) rail.railApi.unlock();
          if (slot) P.morph(slot, original);
          bindSubmit();
          updateCta();
        },
        function () {                                   // locked in -> final confirmation
          actions.classList.remove("is-submitting");
          sessionStorage.setItem("btcPick", String(railValue()));
          showConfirmed();
        },
        "Submitting entry"
      );
    }

    if (rail) {
      rail.addEventListener("rail:change", function (e) {
        if (e.detail) range = { min: e.detail.min, max: e.detail.max };
        updateCta();
        validate();
      });
      // slider.js does NOT dispatch rail:change when the field is emptied, so
      // also validate on the input's own events to catch the empty state.
      if (input) input.addEventListener("input", validate);
    }

    updateCta();
    if (card.dataset.locked === "true") {
      showConfirmed();
    } else {
      bindSubmit();
    }
  }

  // ---- In-place card submit (home + contests BTC card) ----
  function initCards() {
    document.querySelectorAll(".btc-card__actions[data-card-submit]").forEach(function (actions) {
      var card = actions.closest(".btc-card");
      if (card && card.classList.contains("btc-card--daily-v2")) { initCardV2(card, actions); return; }
      var rail = card.querySelector(".rail");
      var slot = actions.querySelector(".btc-card__submit-slot");
      if (!slot) return;
      var original = slot.innerHTML;

      function bind() {
        var btn = slot.querySelector("[data-submit-btn]");
        if (btn) btn.addEventListener("click", onSubmit);
      }

      function onSubmit() {
        if (rail && rail.railApi) rail.railApi.lock();                     // lock the slider while counting down
        runCountdown(
          slot,
          function () {                                                    // click to cancel
            if (rail && rail.railApi) rail.railApi.unlock();
            morph(slot, original); bind();
          },
          function () {                                                    // submitted
            var val = rail && rail.railApi ? rail.railApi.getValue() : 81240;
            sessionStorage.setItem("btcPick", String(val));
            setTimeout(function () {
              // Shrink/fade the rail before replacing it with the submitted confirmation row.
              if (rail) rail.classList.add("is-submitting-out");
              setTimeout(function () {
                if (rail) {
                  rail.outerHTML =
                    '<div class="btc-card__confirm is-entering">' +
                      '<i class="ph-fill ph-check-fat btc-card__check"></i>' +
                      '<span>Entry submitted! Your prediction: ' + fmt(val) + '</span>' +
                    '</div>';
                }
                morph(slot,
                  '<a class="btn btn-secondary" href="cryptocontest.html?state=done&pick=' + Math.round(val) + '">' +
                  'Share your entry <i class="ph-fill ph-share-fat"></i></a>');
              }, 220);
            }, 120);
          }
        );
      }
      bind();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCards);
  } else {
    initCards();
  }
})();
