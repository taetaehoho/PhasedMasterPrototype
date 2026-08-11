/* Fixture data for the Longshot Leaderboard prototype.

   DELIBERATE DEVIATION FROM FIGMA (user decision, 2026-07-16):
   The Figma frames repeat "44" / "+$4,600" on every row. The user asked for
   realistic DESCENDING values for the prototype's sake, so entryCount and pnl
   are authored below instead of mirroring the frame verbatim.

   Consequences, on purpose:
   - Entry count / PnL cells no longer pixel-match the Figma text. Every other
     dimension (row 40, pitch 88, cells 120 @ gap 48, type, colour) is unchanged,
     and the cells are fixed-width + tabular so alignment is unaffected.
   - Still fully DETERMINISTIC — no randomness. Same values every load, so
     pixel/layout QA stays reliable (prototype-kit requires this).

   KEPT FROM FIGMA verbatim:
   - Username_123 on every row, the "You" chip on rank 3
   - the payout tiers 2,500 / 1,500 / 500 / 100 / 75 / 25 (a real prize structure)
   - Weekly = 13 ranks with a "Payout cut" after 10; Daily/Monthly = 10 ranks, 2 cols
   - ranks below the cut: projected payout is unavailable, rank de-emphasised

   PnL is text/primary in the source, NOT green. Do not colourise it: green is
   gated and the source node does not use it. */

window.LB_FIXTURES = (function () {
  var NAME = "Username_123";

  /* belowCut: ranks under the "Payout cut" divider. Rank is de-emphasised
     (text/secondary #d6dce9). Figma renders the payout cell at opacity 0
     (invisible), but per user decision 2026-07-17 these ranks show a "-" to
     signal "does not meet the payout criteria" — a deliberate, clearer
     deviation from the source. The cell keeps its 120px slot either way. */
  function row(rank, entryCount, pnl, payout, chip, belowCut) {
    return {
      rank: rank,
      name: NAME,
      initial: "A",
      entryCount: String(entryCount),
      pnl: pnl,
      payout: payout || null,
      chip: chip || null,
      belowCut: !!belowCut
    };
  }

  /* Combo-multiplier contest rows — Figma "Combo leg variant" 6075:10441.
     Same row shape/geometry as PnL, only the three column values change:
     Combo legs (small int) / Multiplier (e.g. "456.23x") / Projected prize ($).
     Carried in a generic `cells` array so renderRow stays column-agnostic;
     the PnL datasets keep their entryCount/pnl/payout fields untouched. */
  function comboRow(rank, comboLegs, multiplier, prize, chip, belowCut) {
    return {
      rank: rank,
      name: NAME,
      initial: "A",
      cells: [String(comboLegs), multiplier, prize],
      chip: chip || null,
      belowCut: !!belowCut
    };
  }

  return {
    weekly: {
      id: "weekly",
      trophy: true,
      footerGap: 106,  /* content bottom 1568 -> footer 1674 */   /* Trophy lives on the Weekly pill in EVERY frame */
      label: "Weekly",
      title: "Weekly leaderboard",
      subtitle: "Top 10 split an additional $5,000 each week",
      brandHeader: true,
      timer: "5d 2h 14m",
      timerNote: "Contest rankings finalized Jul 31, 11:59pm ET",
      columns: ["Entry count", "Weekly PnL", "Projected winnings"],
      payoutCutAfter: 10,
      payoutCutLabel: "Payout cut",
      rows: [
        row("01", 44, "+$4,823", "$2,500"),
        row("02", 41, "+$4,102", "$1,500"),
        row("03", 44, "+$3,847", "$500", "You"),
        row("04", 38, "+$3,290", "$100"),
        row("05", 36, "+$2,976", "$100"),
        row("06", 33, "+$2,548", "$100"),
        row("07", 31, "+$2,113", "$75"),
        row("08", 29, "+$1,879", "$75"),
        row("09", 27, "+$1,455", "$25"),
        row("10", 24, "+$1,208", "$25"),
        row("11", 22, "+$984", null, null, true),
        row("12", 19, "+$742", null, null, true),
        row("13", 17, "+$531", null, null, true)
      ]
    },

    daily: {
      id: "daily",
      trophy: false,
      footerGap: 103,  /* content bottom 1364 -> footer 1467 */
      label: "Daily",
      title: "Daily Leaderboard",
      mobileTitle: "Daily PnL Leaderboard",
      subtitle: null,
      brandHeader: false,
      timer: "12h 14m",
      timerNote: "Rankings finalized",
      columns: ["Entry count", "Daily PnL"],
      payoutCutAfter: null,
      /* Daily is the only state with the "Join the leaderboard" CTA bar
         (Figma Frame 469, 6027:7361). Monthly's Frame 107 is 908 tall = filter
         44 + gap 32 + rows 832, with no room for it; Daily's is 1032. */
      joinBar: {
        title: "Join the leaderboard",
        body: "Enter your market predictions to join the leaderboard",
        cta: "View markets"
      },
      rows: [
        row("01", 12, "+$1,284"),
        row("02", 11, "+$1,067"),
        row("03", 11, "+$942"),
        row("04", 10, "+$811"),
        row("05", 9, "+$736"),
        row("06", 9, "+$654"),
        row("07", 8, "+$589"),
        row("08", 7, "+$473"),
        row("09", 6, "+$391"),
        row("10", 5, "+$318")
      ]
    },

    /* Combo variant of Daily — same geometry and Join CTA as PnL Daily, combo
       columns instead. No prize column: like its PnL set, Daily awards no
       payout (only Weekly does), so it runs 2 columns. */
    dailyCombo: {
      id: "daily",
      trophy: false,
      footerGap: 103,
      label: "Daily",
      title: "Daily Leaderboard",
      mobileTitle: "Daily Combo Leaderboard",
      subtitle: null,
      brandHeader: false,
      timer: "12h 14m",
      timerNote: "Rankings finalized",
      columns: ["Combo legs", "Multiplier"],
      payoutCutAfter: null,
      joinBar: {
        title: "Join the leaderboard",
        body: "Enter your market predictions to join the leaderboard",
        cta: "View markets"
      },
      rows: [
        comboRow("01", 6, "128.40x"),
        comboRow("02", 5, "96.75x"),
        comboRow("03", 5, "82.10x"),
        comboRow("04", 4, "64.30x"),
        comboRow("05", 4, "51.85x"),
        comboRow("06", 4, "43.20x"),
        comboRow("07", 3, "32.60x"),
        comboRow("08", 3, "24.15x"),
        comboRow("09", 2, "15.40x"),
        comboRow("10", 2, "9.80x")
      ]
    },

    /* Combo-multiplier Weekly — Figma 6075:10441 (Weekly-only variant).
       Same page geometry as PnL Weekly (1440x2119, header 152, 13 ranks,
       payout cut after 10). Only the subtitle + 3 columns/values differ.
       Selected by the prototype criteria toggle (PnL / Combo / Both). */
    weeklyCombo: {
      id: "weekly",
      trophy: true,
      footerGap: 106,
      label: "Weekly",
      title: "Weekly leaderboard",
      subtitle: "Land a winning combo. The 10 highest multipliers share an additional $5,000.",
      /* Mobile gets a shorter line so the Combo banner stays the same 68px as the
         PnL / no-subtitle ones — the full copy wraps to 2 lines at 361. */
      subtitleMobile: "Top 10 multipliers split an additional $5,000",
      brandHeader: true,
      timer: "5d 2h 14m",
      timerNote: "Contest rankings finalized Jul 31, 11:59pm ET",
      columns: ["Combo legs", "Multiplier", "Projected prize"],
      payoutCutAfter: 10,
      payoutCutLabel: "Payout cut",
      rows: [
        comboRow("01", 8, "456.23x", "$2,500"),
        comboRow("02", 6, "410.23x", "$1,500"),
        comboRow("03", 6, "312.13x", "$500", "You"),
        comboRow("04", 5, "213.13x", "$100"),
        comboRow("05", 5, "183.12x", "$100"),
        comboRow("06", 4, "145.50x", "$100"),
        comboRow("07", 4, "98.25x", "$75"),
        comboRow("08", 3, "67.40x", "$75"),
        comboRow("09", 3, "42.15x", "$25"),
        comboRow("10", 2, "12.80x", "$25"),
        comboRow("11", 3, "11.80x", null, null, true),
        comboRow("12", 3, "11.80x", null, null, true),
        comboRow("13", 2, "4x", null, null, true)
      ]
    },

    monthly: {
      id: "monthly",
      trophy: false,
      /* NEEDS DECISION: 41 is a 65px outlier vs Weekly 106 / Daily 103. Reads like
         a hand-dragged footer rather than intent. Matching the source; flag it. */
      footerGap: 41,   /* content bottom 1240 -> footer 1281 */
      label: "Monthly",
      title: "Monthly Leaderboard",
      mobileTitle: "Monthly PnL Leaderboard",
      subtitle: null,
      brandHeader: false,
      timer: "12h 14m",
      timerNote: "Rankings finalized",
      columns: ["Entry count", "Monthly PnL"],
      payoutCutAfter: null,
      rows: [
        row("01", 187, "+$18,940"),
        row("02", 174, "+$16,255"),
        row("03", 166, "+$14,782", null, "You"),
        row("04", 152, "+$12,908"),
        row("05", 141, "+$11,436"),
        row("06", 133, "+$9,875"),
        row("07", 120, "+$8,214"),
        row("08", 108, "+$7,063"),
        row("09", 97, "+$5,921"),
        row("10", 85, "+$4,488")
      ]
    },

    /* Combo variant of Monthly — combo columns, no prize column (see dailyCombo).
       Multipliers run higher than Daily/Weekly since they compound over a month. */
    monthlyCombo: {
      id: "monthly",
      trophy: false,
      footerGap: 41,
      label: "Monthly",
      title: "Monthly Leaderboard",
      mobileTitle: "Monthly Combo Leaderboard",
      subtitle: null,
      brandHeader: false,
      timer: "12h 14m",
      timerNote: "Rankings finalized",
      columns: ["Combo legs", "Multiplier"],
      payoutCutAfter: null,
      rows: [
        comboRow("01", 11, "1,842.60x"),
        comboRow("02", 10, "1,516.35x"),
        comboRow("03", 10, "1,284.90x", null, "You"),
        comboRow("04", 9, "1,073.25x"),
        comboRow("05", 9, "918.40x"),
        comboRow("06", 8, "764.15x"),
        comboRow("07", 8, "622.80x"),
        comboRow("08", 7, "495.30x"),
        comboRow("09", 6, "371.65x"),
        comboRow("10", 6, "248.20x")
      ]
    },

    order: ["daily", "weekly", "monthly"],

    /* Resolve a fixture set for the prototype criteria toggle. Every period has
       both a PnL and a Combo set, so the PnL|Combo toggle works on all three.
         pnl   -> all periods = PnL (default)
         combo -> all periods = Combo multiplier
         both  -> all periods = PnL, plus a *Extra Combo set the in-page
                  PnL|Combo toggle swaps to */
    resolve: function (criteria) {
      var c = criteria === "combo" || criteria === "both" ? criteria : "pnl";
      var F = {
        daily: this.daily,
        weekly: this.weekly,
        monthly: this.monthly,
        order: this.order,
        criteria: c
      };
      if (c === "combo") {
        F.daily = this.dailyCombo;
        F.weekly = this.weeklyCombo;
        F.monthly = this.monthlyCombo;
      }
      if (c === "both") {
        F.dailyExtra = this.dailyCombo;
        F.weeklyExtra = this.weeklyCombo;
        F.monthlyExtra = this.monthlyCombo;
      }
      return F;
    }
  };
})();
