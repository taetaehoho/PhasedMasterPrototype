import type { ReactNode } from "react";
import type {
  PortfolioArchetype,
  PortfolioDetailBlock,
  PortfolioItemViewModel,
  PortfolioLifecycle,
  PortfolioMasterItemViewModel,
} from "./model";

export type PortfolioMasterLifecycle = "active" | "settling" | "won" | "lost" | "voided";

export const PORTFOLIO_MASTER_ARCHETYPES: Array<{ key: PortfolioArchetype; label: string }> = [
  { key: "market-entry", label: "Market entry" },
  { key: "contest-entry", label: "Contest entry" },
  { key: "streak-entry", label: "Streak entry" },
];

export const PORTFOLIO_MASTER_LIFECYCLES: Array<{ key: PortfolioMasterLifecycle; label: string }> = [
  { key: "active", label: "Active" },
  { key: "settling", label: "Settling" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
  { key: "voided", label: "Voided" },
];

const MASTER_LIFECYCLE: Record<PortfolioMasterLifecycle, PortfolioLifecycle> = {
  active: "active",
  settling: "pending-resolution",
  won: "won",
  lost: "lost",
  voided: "voided",
};

const MASTER_STATUS: Record<PortfolioMasterLifecycle, string> = {
  active: "Active",
  settling: "Settling",
  won: "Won",
  lost: "Lost",
  voided: "Voided",
};

function masterMetrics(archetype: PortfolioArchetype, lifecycle: PortfolioMasterLifecycle) {
  if (archetype === "contest-entry") return [
    { key: "position", label: "Position", value: lifecycle === "won" ? "1st" : "12th" },
    { key: "entry", label: "Entry", value: "$25" },
    { key: "prize", label: lifecycle === "won" ? "Won" : "Prize", value: lifecycle === "won" ? "$2,500" : "$10,000" },
  ];
  if (archetype === "streak-entry") return [
    { key: "progress", label: "Progress", value: lifecycle === "won" ? "25 / 25" : "8 / 25" },
    { key: "entry", label: "Entry", value: "$10" },
    { key: "reward", label: lifecycle === "won" ? "Won" : "Reward", value: lifecycle === "won" ? "$25,000" : "$25,000" },
  ];
  return [
    { key: "multiplier", label: "Multiplier", value: "1.74x" },
    { key: "amount", label: "Amount", value: "$25" },
    {
      key: "payout",
      label: lifecycle === "won" ? "Won" : lifecycle === "lost" ? "Returned" : lifecycle === "voided" ? "Refunded" : "Payout",
      value: lifecycle === "lost" ? "$0" : lifecycle === "voided" ? "$25" : "$43.50",
    },
  ];
}

function masterDetailBlocks(archetype: PortfolioArchetype): PortfolioDetailBlock[] {
  if (archetype === "contest-entry") return [
    { kind: "contest-entry-switcher", entryIds: ["Entry 1", "Entry 2"], selectedEntryId: "Entry 1" },
    { kind: "contest-roster", entryIds: ["Roster selection", "Roster selection", "Roster selection"] },
  ];
  if (archetype === "streak-entry") return [
    { kind: "streak-progress", completed: 8, target: 25 },
    { kind: "streak-history", pickIds: ["Completed pick", "Completed pick", "Current pick"] },
  ];
  return [
    { kind: "pick-list", pickIds: ["Selection label", "Selection label"] },
    { kind: "numeric-progress", current: 1, target: 2, unit: "resolved" },
  ];
}

export function buildMasterPortfolioItem(archetype: PortfolioArchetype, lifecycle: PortfolioMasterLifecycle): PortfolioMasterItemViewModel {
  const common = {
    id: `master-${archetype}-${lifecycle}`,
    domain: "master" as const,
    identity: {
      title: archetype === "contest-entry" ? "Contest name" : archetype === "streak-entry" ? "Streak name" : "Entry title",
      subtitle: archetype === "contest-entry" ? "Contest context" : archetype === "streak-entry" ? "Current challenge" : "Event or source context",
    },
    lifecycle: MASTER_LIFECYCLE[lifecycle],
    displayStatus: MASTER_STATUS[lifecycle],
    metrics: masterMetrics(archetype, lifecycle),
    detailBlocks: masterDetailBlocks(archetype),
    capabilities: archetype === "streak-entry" ? ["view-history" as const, "make-pick" as const] : archetype === "contest-entry" ? ["switch-entry" as const, "share" as const] : ["open-details" as const, "share" as const],
  };
  if (archetype === "contest-entry") return { ...common, archetype };
  if (archetype === "streak-entry") return { ...common, archetype };
  return { ...common, archetype };
}

function MasterDetailBlock({ block }: { block: PortfolioDetailBlock }) {
  if (block.kind === "contest-entry-switcher") return <section className="portfolioMasterBlock portfolioMasterBlock--switcher" aria-label="Entry switcher"><span>Entries</span><div>{block.entryIds.map((entryId) => <button key={entryId} type="button" aria-pressed={entryId === block.selectedEntryId}>{entryId}</button>)}</div></section>;
  if (block.kind === "contest-roster") return <section className="portfolioMasterBlock"><span>Contest roster</span><div className="portfolioMasterRows">{block.entryIds.map((entryId, index) => <div key={`${entryId}-${index}`}><span>{entryId}</span><strong>{index === 0 ? "Captain" : "Starter"}</strong></div>)}</div></section>;
  if (block.kind === "streak-progress") return <section className="portfolioMasterBlock"><span>Progress</span><div className="portfolioMasterProgress"><i style={{ width: `${Math.round((block.completed / block.target) * 100)}%` }} /><strong>{block.completed} / {block.target}</strong></div></section>;
  if (block.kind === "streak-history") return <section className="portfolioMasterBlock"><span>Pick history</span><div className="portfolioMasterRows">{block.pickIds.map((pickId, index) => <div key={`${pickId}-${index}`}><span>{pickId}</span><strong>{index === block.pickIds.length - 1 ? "Pending" : "Correct"}</strong></div>)}</div></section>;
  if (block.kind === "pick-list") return <section className="portfolioMasterBlock"><span>Selections</span><div className="portfolioMasterRows">{block.pickIds.map((pickId, index) => <div key={`${pickId}-${index}`}><span>{pickId}</span><strong>{index === 0 ? "Live" : "Pending"}</strong></div>)}</div></section>;
  if (block.kind === "numeric-progress") return <section className="portfolioMasterBlock"><span>Progress</span><div className="portfolioMasterProgress"><i style={{ width: `${Math.round((block.current / block.target) * 100)}%` }} /><strong>{block.current} of {block.target} {block.unit}</strong></div></section>;
  return null;
}

type PortfolioShellItem = PortfolioItemViewModel | PortfolioMasterItemViewModel;

function MasterIdentity({ item }: { item: PortfolioShellItem }) {
  const mark = item.archetype === "contest-entry" ? "C" : item.archetype === "streak-entry" ? "S" : "M";
  return <div className="portfolioMasterIdentity"><span aria-hidden="true">{mark}</span><div><strong>{item.identity.title}</strong><small>{item.identity.subtitle}</small></div></div>;
}

function MasterMetrics({ item }: { item: PortfolioShellItem }) {
  return <div className="portfolioMasterMetrics">{item.metrics.map((metric) => <div key={metric.key}><strong>{metric.value}</strong><small>{metric.label}</small></div>)}</div>;
}

export function PortfolioItemShell({ item, surface, mobile = false, children }: { item: PortfolioShellItem; surface: "card" | "detail"; mobile?: boolean; children?: ReactNode }) {
  return <div className={`portfolioItemShell portfolioItemShell--${surface}${mobile ? " portfolioItemShell--mobile" : ""}`}>
    {surface === "detail" && mobile ? <span className="portfolioItemShell__handle" aria-hidden="true" /> : null}
    <header><MasterIdentity item={item} /><span className={`portfolioItemShell__status portfolioItemShell__status--${item.lifecycle}`}>{item.displayStatus}</span>{surface === "detail" ? <button className="portfolioItemShell__close" type="button" aria-label="Close entry details">×</button> : null}</header>
    <MasterMetrics item={item} />
    {children}
    <footer><button type="button">{surface === "card" ? "Details" : item.archetype === "streak-entry" ? "View history" : item.archetype === "contest-entry" ? "Share entry" : "Share"}</button></footer>
  </div>;
}

function PortfolioMasterCard({ item, mobile }: { item: PortfolioMasterItemViewModel; mobile: boolean }) {
  const firstBlock = item.detailBlocks[0];
  return <PortfolioItemShell item={item} surface="card" mobile={mobile}><div className="portfolioMasterSummary"><span>{item.archetype === "market-entry" ? "Selection summary" : item.archetype === "contest-entry" ? "Roster summary" : "Current pick"}</span><strong>{firstBlock?.kind === "streak-progress" ? `${firstBlock.completed} of ${firstBlock.target}` : item.archetype === "contest-entry" ? "5 selections" : "2 selections"}</strong></div></PortfolioItemShell>;
}

function PortfolioMasterDetail({ item, mobile }: { item: PortfolioMasterItemViewModel; mobile: boolean }) {
  return <PortfolioItemShell item={item} surface="detail" mobile={mobile}><div className="portfolioMasterBlocks">{item.detailBlocks.map((block, index) => <MasterDetailBlock key={`${block.kind}-${index}`} block={block} />)}</div></PortfolioItemShell>;
}

function PortfolioMasterSurface({ item, mobile, label }: { item: PortfolioMasterItemViewModel; mobile: boolean; label: "Desktop" | "Responsive" | "Mobile" }) {
  return <div className={`portfolioMasterSurface${mobile ? " portfolioMasterSurface--mobile" : ""}`}>
    <article><header><span>{label} card</span><strong>Universal shell</strong></header><div><PortfolioMasterCard item={item} mobile={mobile} /></div></article>
    <article><header><span>{mobile ? "Mobile bottom sheet" : `${label} sidepanel`}</span><strong>Same normalized item</strong></header><div><PortfolioMasterDetail item={item} mobile={mobile} /></div></article>
  </div>;
}

export function PortfolioMasterPair({ item, viewport }: { item: PortfolioMasterItemViewModel; viewport: "both" | "desktop" | "responsive" | "mobile" }) {
  if (viewport === "both") return <div className="portfolioMasterPair portfolioMasterPair--both"><PortfolioMasterSurface item={item} mobile={false} label="Desktop" /><PortfolioMasterSurface item={item} mobile label="Mobile" /></div>;
  if (viewport === "mobile") return <div className="portfolioMasterPair portfolioMasterPair--mobile"><PortfolioMasterSurface item={item} mobile label="Mobile" /></div>;
  return <div className={`portfolioMasterPair portfolioMasterPair--${viewport}`}><PortfolioMasterSurface item={item} mobile={false} label={viewport === "responsive" ? "Responsive" : "Desktop"} /></div>;
}
