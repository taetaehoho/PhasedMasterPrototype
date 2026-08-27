/* ============================================================
   slider.js - the prediction "Progress rail" control.
   - Knob drags along the track to set a predicted price.
   - Range is current price +/- 20% (clamped); snaps to a $10 step.
   - When data-editable="true", the value is a typeable input,
     clamped to the slider range and reformatted on blur.
   - Emits a "rail:change" event and persists to sessionStorage
     (key from data-store) so Home -> cryptocontest carries the value.
   ============================================================ */
(function () {
  var BAND = 0.20; // +/- 20% around current price
  var STEP_DEFAULT = 10;

  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function initRail(rail) {
    if (rail.__railInit) return;
    rail.__railInit = true;

    var current = parseFloat(rail.dataset.current);
    var min = Math.round(current * (1 - BAND));
    var max = Math.round(current * (1 + BAND));
    var step = parseFloat(rail.dataset.step) || STEP_DEFAULT;
    var storeKey = rail.dataset.store || null;
    var editable = rail.dataset.editable === "true";

    // Initial value: stored pick > data-value > current
    var stored = storeKey ? sessionStorage.getItem(storeKey) : null;
    var value = clamp(
      parseFloat(stored != null ? stored : (rail.dataset.value || current)),
      min, max
    );

    var track = rail.querySelector(".rail__track");
    var slider = rail.querySelector(".rail__slider");
    var knob = rail.querySelector(".rail__knob");
    var fill = rail.querySelector(".rail__fill");
    var valueEl = rail.querySelector(".rail__value");
    var field = rail.querySelector(".rail__field");

    function snap(v) { return Math.round(v / step) * step; }

    function render(persist) {
      var pct = (value - min) / (max - min);
      knob.style.left = (pct * 100) + "%";
      if (fill) fill.style.width = (pct * 100) + "%";
      if (valueEl && document.activeElement !== valueEl) {
        if (valueEl.tagName === "INPUT") valueEl.value = fmt(value);
        else valueEl.textContent = fmt(value);
      }
      if (persist && storeKey) sessionStorage.setItem(storeKey, String(value));
      rail.dispatchEvent(new CustomEvent("rail:change", { detail: { value: value, min: min, max: max } }));
    }

    function setFromClientX(clientX) {
      var r = track.getBoundingClientRect();
      var pct = clamp((clientX - r.left) / r.width, 0, 1);
      value = clamp(snap(min + pct * (max - min)), min, max);
      render(true);
    }

    // --- Dragging ---
    var dragging = false;
    function onDown(e) {
      if (rail.classList.contains("is-locked")) return;
      dragging = true;
      rail.classList.add("is-dragging");
      setFromClientX(e.clientX != null ? e.clientX : e.touches[0].clientX);
      e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      setFromClientX(e.clientX != null ? e.clientX : e.touches[0].clientX);
    }
    function onUp() {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("is-dragging");
    }
    knob.addEventListener("pointerdown", onDown);
    track.addEventListener("pointerdown", onDown);
    if (slider) slider.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    // --- Keyboard on knob ---
    knob.tabIndex = 0;
    knob.addEventListener("keydown", function (e) {
      if (rail.classList.contains("is-locked")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { value = clamp(value + step, min, max); render(true); e.preventDefault(); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { value = clamp(value - step, min, max); render(true); e.preventDefault(); }
    });

    // --- Typed input (clamped, reformat on blur) ---
    if (editable && valueEl && valueEl.tagName === "INPUT") {
      var keypad = null;
      var keypadOpen = false;
      var scrollLockY = null;
      var scrollLockTimer = null;
      function shouldUsePrototypeKeypad() {
        return window.matchMedia("(max-width: 720px)").matches;
      }
      function getStickyOffset() {
        var nav = document.querySelector(".top-nav");
        return nav ? Math.ceil(nav.getBoundingClientRect().height) : 0;
      }
      function lockPageScroll() {
        if (!shouldUsePrototypeKeypad() || scrollLockY !== null) return;
        scrollLockY = window.scrollY || window.pageYOffset || 0;
        document.body.classList.add("is-mobile-keypad-locked");
        document.body.style.position = "fixed";
        document.body.style.top = "-" + scrollLockY + "px";
        document.body.style.left = "0";
        document.body.style.right = "0";
        document.body.style.width = "100%";
      }
      function unlockPageScroll() {
        if (scrollLockTimer) {
          window.clearTimeout(scrollLockTimer);
          scrollLockTimer = null;
        }
        if (scrollLockY === null) return;
        var y = scrollLockY;
        scrollLockY = null;
        document.body.classList.remove("is-mobile-keypad-locked");
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        window.scrollTo(0, y);
      }
      function alignControlsAboveKeypad() {
        if (!keypad) return;
        var fieldGroup = rail.querySelector(".rail__field-group");
        var sliderBox = rail.querySelector(".rail__slider");
        var fieldRect = (fieldGroup || rail).getBoundingClientRect();
        var sliderRect = (sliderBox || rail).getBoundingClientRect();
        var controls = {
          top: Math.min(fieldRect.top, sliderRect.top),
          bottom: Math.max(fieldRect.bottom, sliderRect.bottom)
        };
        controls.height = controls.bottom - controls.top;
        var keypadHeight = keypad.getBoundingClientRect().height || 0;
        var topLimit = getStickyOffset() + 16;
        var bottomLimit = window.innerHeight - keypadHeight - 12;
        var desiredTop = Math.max(topLimit, bottomLimit - controls.height);
        var targetY = Math.max(0, window.scrollY + controls.top - desiredTop);
        window.scrollTo(0, targetY);
        if (scrollLockTimer) window.clearTimeout(scrollLockTimer);
        scrollLockTimer = window.setTimeout(lockPageScroll, 0);
      }
      function onDocumentPointerDown(e) {
        if (!keypadOpen) return;
        if (keypad && keypad.contains(e.target)) return;
        if (rail.contains(e.target)) return;
        valueEl.blur();
        hidePrototypeKeypad();
      }
      function commitTypedValue() {
        var digits = valueEl.value.replace(/[^0-9]/g, "");
        var raw = digits ? parseFloat(digits) : value;
        value = clamp(snap(raw), min, max);
        render(true);
        // Force the clamped value into the field (render() skips this while the
        // input still holds focus, e.g. on Enter/keypad Done)
        valueEl.value = fmt(value);
      }
      function setInputDigits(digits) {
        if (!digits) {
          valueEl.value = "$";
          keepCurrencyPrefix();
          return;
        }
        value = clamp(snap(parseFloat(digits)), min, max);
        render(true);
        valueEl.value = fmt(value);
        keepCurrencyPrefix();
      }
      function hidePrototypeKeypad() {
        if (!keypad) return;
        keypadOpen = false;
        keypad.classList.remove("is-open");
        document.body.classList.remove("has-mobile-keypad");
        document.removeEventListener("pointerdown", onDocumentPointerDown, true);
        unlockPageScroll();
      }
      function showPrototypeKeypad() {
        if (!shouldUsePrototypeKeypad()) return;
        if (!keypad) {
          keypad = document.createElement("div");
          keypad.className = "mobile-keypad";
          keypad.setAttribute("role", "group");
          keypad.setAttribute("aria-label", "Prediction number pad");
          keypad.innerHTML =
            '<div class="mobile-keypad__grid">' +
              [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) {
                return '<button type="button" data-key="' + n + '">' + n + '</button>';
              }).join("") +
              '<button type="button" data-key="clear">Clear</button>' +
              '<button type="button" data-key="0">0</button>' +
              '<button type="button" data-key="delete">Delete</button>' +
            '</div>' +
            '<button class="mobile-keypad__done" type="button" data-key="done">Done</button>';
          keypad.addEventListener("pointerdown", function (e) { e.preventDefault(); });
          keypad.addEventListener("click", function (e) {
            var btn = e.target.closest("button[data-key]");
            if (!btn) return;
            var key = btn.dataset.key;
            var digits = valueEl.value.replace(/[^0-9]/g, "");
            if (key === "done") {
              hidePrototypeKeypad();
              valueEl.blur();
              return;
            }
            if (key === "clear") digits = "";
            else if (key === "delete") digits = digits.slice(0, -1);
            else digits += key;
            setInputDigits(digits);
            valueEl.focus();
          });
          document.body.appendChild(keypad);
        }
        keypadOpen = true;
        keypad.classList.add("is-open");
        document.body.classList.add("has-mobile-keypad");
        document.addEventListener("pointerdown", onDocumentPointerDown, true);
        window.requestAnimationFrame(alignControlsAboveKeypad);
      }
      if (field) {
        field.addEventListener("pointerdown", function (e) {
          if (rail.classList.contains("is-locked")) return;
          if (e.target !== valueEl) valueEl.focus();
        });
        field.addEventListener("click", function () {
          if (rail.classList.contains("is-locked")) return;
          valueEl.focus();
        });
      }
      function keepCurrencyPrefix() {
        if (valueEl.value.charAt(0) !== "$") valueEl.value = "$" + valueEl.value.replace(/^\$+/, "");
        if (valueEl.selectionStart != null && valueEl.selectionStart < 1) {
          valueEl.setSelectionRange(1, 1);
        }
      }
      // Reflect the typed number as-is (comma-formatted) and live-preview the
      // slider. Don't clamp/snap mid-edit - that fights the user (e.g. deleting a
      // digit would snap the field to min). Clamping happens on blur instead.
      valueEl.addEventListener("input", function () {
        var digits = valueEl.value.replace(/[^0-9]/g, "");
        if (digits) {
          valueEl.value = "$" + parseInt(digits, 10).toLocaleString("en-US");
          // Move the knob/fill to the clamped value for preview; leave text as typed.
          value = clamp(snap(parseFloat(digits)), min, max);
          render(true); // render() won't overwrite the focused input's text
        } else {
          valueEl.value = "$";
        }
        keepCurrencyPrefix();
      });
      // Clamp to the valid range and reformat once the user finishes editing.
      valueEl.addEventListener("blur", function () {
        commitTypedValue();
        hidePrototypeKeypad();
      });
      valueEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter") valueEl.blur();
        if ((e.key === "Backspace" || e.key === "Delete") && valueEl.value.replace(/[^0-9]/g, "") === "") {
          e.preventDefault();
          valueEl.value = "$";
          valueEl.setSelectionRange(1, 1);
        }
      });
      valueEl.addEventListener("click", function () {
        keepCurrencyPrefix();
        showPrototypeKeypad();
      });
      valueEl.addEventListener("focus", function () {
        keepCurrencyPrefix();
        showPrototypeKeypad();
      });
      // Block non-numeric keys (incl. "e", "+", "-") before they register.
      valueEl.addEventListener("beforeinput", function (e) {
        if (e.data && /[^0-9]/.test(e.data)) e.preventDefault();
      });
    }

    // Expose a small API for the page (lock after submit, read value)
    rail.railApi = {
      getValue: function () { return value; },
      lock: function () { rail.classList.add("is-locked"); if (valueEl && valueEl.tagName === "INPUT") valueEl.readOnly = true; },
      unlock: function () { rail.classList.remove("is-locked"); if (valueEl && valueEl.tagName === "INPUT") valueEl.readOnly = false; }
    };

    render(false);
  }

  function initAll() {
    document.querySelectorAll(".rail[data-current]").forEach(initRail);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
  window.initRail = initRail;
})();
