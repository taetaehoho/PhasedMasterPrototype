export type LocalCryptoAuditLifecycle = "active" | "settling" | "won" | "lost" | "voided";
export type LocalCryptoAuditComposition = "single-window" | "multi-window";

export type LocalCryptoAuditPresentation = {
  title: string;
  context: string;
  status: string;
  statusState: LocalCryptoAuditLifecycle;
  metrics: Array<{ value: string; label: string }>;
  rows: Array<{ label: string; result: string }>;
  message: string;
};

export function buildLocalCryptoAuditPresentation({
  lifecycle,
  composition,
}: {
  lifecycle: LocalCryptoAuditLifecycle;
  composition: LocalCryptoAuditComposition;
}): LocalCryptoAuditPresentation {
  const windowCount = composition === "multi-window" ? 3 : 1;
  const status = lifecycle === "active" ? "Active"
    : lifecycle === "settling" ? "Settling"
      : lifecycle === "voided" ? "Voided"
        : lifecycle === "won" ? "Won"
          : "Lost";
  const result = lifecycle === "settling" ? "Pending"
    : lifecycle === "voided" ? "Void"
      : lifecycle === "lost" ? "Miss"
        : lifecycle === "won" ? "Hit"
          : "Live";
  const settlementMetric = lifecycle === "voided" ? { value: "$10", label: "Refunded" }
    : lifecycle === "lost" ? { value: "$0", label: "Return" }
      : lifecycle === "won" ? { value: "$32", label: "Won" }
        : { value: "$32", label: "Potential payout" };
  const rows = composition === "multi-window"
    ? ["10–10:05am · BTC Up", "10:05–10:10am · ETH Down", "10:10–10:15am · BTC Up"]
    : ["BTC Up · 10–10:05am"];
  const message = lifecycle === "settling" ? "Reference prices are being verified. Submitted terms are locked."
    : lifecycle === "voided" ? "Reference price unavailable. The submitted amount was refunded."
      : lifecycle === "lost" ? "Official results confirmed this entry lost."
        : lifecycle === "won" ? "Official results confirmed this entry won."
          : "Timed windows are still active.";

  return {
    title: composition === "multi-window" ? "BTC + ETH · 3 windows" : "BTC · 10–10:05am",
    context: "Crypto position",
    status,
    statusState: lifecycle,
    metrics: [
      { value: String(windowCount), label: windowCount === 1 ? "Window" : "Windows" },
      { value: "$10", label: "Amount" },
      settlementMetric,
    ],
    rows: rows.map((label) => ({ label, result })),
    message,
  };
}
