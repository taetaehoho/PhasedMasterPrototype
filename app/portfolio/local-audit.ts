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
  const isMultiAsset = composition === "multi-window";
  const windowCount = isMultiAsset ? 2 : 8;
  const amount = isMultiAsset ? "$50" : "$10";
  const potentialPayout = isMultiAsset ? "$569.53" : "$16.13";
  const wonPayout = isMultiAsset ? "$569.53" : "$16.10";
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
  const settlementMetric = lifecycle === "voided" ? { value: amount, label: "Refunded" }
    : lifecycle === "lost" ? null
      : lifecycle === "won" ? { value: wonPayout, label: "Won" }
        : { value: potentialPayout, label: "Potential payout" };
  const rows = isMultiAsset
    ? [
        "10:05–10:10am · BTC Up · ETH Down · SOL Up",
        "10:10–10:15am · BTC Up · ETH Down · SOL Up",
      ]
    : [
        "11:35–11:40am · BTC Up",
        "11:40–11:45am · BTC Up",
        "11:45–11:50am · BTC Up",
        "11:50–11:55am · BTC Up",
        "11:55am–12pm · BTC Up",
        "12–12:05pm · BTC Up",
        "12:05–12:10pm · BTC Up",
        "12:10–12:15pm · BTC Up",
      ];
  const message = lifecycle === "settling" ? "Reference prices are being verified. Submitted terms are locked."
    : lifecycle === "voided" ? `Reference price unavailable. The ${amount} submitted amount was refunded.`
      : lifecycle === "lost" ? "Official results confirmed this entry lost."
        : lifecycle === "won" ? "Official results confirmed this entry won."
          : "Timed windows are still active.";

  return {
    title: isMultiAsset ? "Multi entry" : "BTC entry",
    context: isMultiAsset ? "BTC + ETH + SOL · 2 windows" : "Crypto · 8 windows",
    status,
    statusState: lifecycle,
    metrics: [
      { value: String(windowCount), label: "Windows" },
      { value: amount, label: "Amount" },
      ...(settlementMetric ? [settlementMetric] : []),
    ],
    rows: rows.map((label) => ({ label, result })),
    message,
  };
}
